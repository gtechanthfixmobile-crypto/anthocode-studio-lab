// anthocode-ai-brain.js
export const EXPO_LIMITS = Object.freeze({
  objective: 3,
  explanation: 4
});

export class AnthoCodeAIBrain {
  constructor({ language = "JavaScript", endpoint = null, onMemoryUpdate = null } = {}) {
    this.language = language;
    this.endpoint = endpoint || window.GOMO_AI_ENDPOINT || null;
    this.onMemoryUpdate = onMemoryUpdate || (() => {});
    this.memoryBank = [];
    this.expoState = {
      objectiveUsed: 0,
      explanationUsed: 0
    };
  }

  getExpoStatus() {
    return {
      objectiveRemaining: Math.max(0, EXPO_LIMITS.objective - this.expoState.objectiveUsed),
      explanationRemaining: Math.max(0, EXPO_LIMITS.explanation - this.expoState.explanationUsed),
      objectiveLimit: EXPO_LIMITS.objective,
      explanationLimit: EXPO_LIMITS.explanation
    };
  }

  recordTrainingNote(topic, summary, source = "live-web") {
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      language: this.language,
      topic,
      summary: String(summary || "").slice(0, 1200),
      source,
      timestamp: Date.now()
    };
    this.memoryBank.unshift(entry);
    this.memoryBank = this.memoryBank.slice(0, 40);
    this.onMemoryUpdate(this.memoryBank);
    return entry;
  }

  async fetchLiveEncyclopedia(topic) {
    const clean = String(topic || this.language).trim();
    const qUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=4&srsearch=${encodeURIComponent(clean)}`;
    const res = await fetch(qUrl);
    if (!res.ok) throw new Error(`Search HTTP ${res.status}`);
    const data = await res.json();
    const hits = (data?.query?.search || []).map((h) => ({
      title: h.title,
      snippet: String(h.snippet || "").replace(/<[^>]+>/g, ""),
      url: `https://en.wikipedia.org/wiki/${encodeURIComponent(h.title.replace(/ /g, "_"))}`
    }));
    if (hits.length) {
      this.recordTrainingNote(clean, hits.map((h) => `${h.title}: ${h.snippet}`).join(" | "), "wikipedia-search");
    }
    return hits;
  }

  async askBrain(question, contextText = "") {
    const q = String(question || "").trim();
    if (!q) return "Ask a specific question about history, architecture, trade-offs, or how to pitch this language.";

    if (this.endpoint) {
      try {
        const r = await fetch(this.endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: this.language,
            question: q,
            context: contextText.slice(0, 2500),
            learnedNotes: this.memoryBank.slice(0, 6)
          })
        });
        if (r.ok) {
          const payload = await r.json();
          const answer = payload.answer || payload.reply || payload.text;
          if (answer) {
            this.recordTrainingNote(q, answer, "gomo-endpoint");
            return answer;
          }
        }
      } catch (_) {}
    }

    const hits = await this.fetchLiveEncyclopedia(`${this.language} ${q}`);
    if (!hits.length) {
      return `No live results returned for "${q}" in ${this.language}. Try broader keywords.`;
    }
    const synthesis = hits
      .slice(0, 3)
      .map((h, i) => `${i + 1}. ${h.title} — ${h.snippet} (${h.url})`)
      .join("\n\n");
    this.recordTrainingNote(q, synthesis, "live-synthesis");
    return synthesis;
  }

  // Expo #1 (max 3): Objective / answer-choice elimination expo
  async useObjectiveExpo(questionText, options = []) {
    if (this.expoState.objectiveUsed >= EXPO_LIMITS.objective) {
      return {
        allowed: false,
        message: `Objective Expo limit reached (${EXPO_LIMITS.objective}/${EXPO_LIMITS.objective} used).`
      };
    }
    this.expoState.objectiveUsed += 1;
    const insight = await this.askBrain(`objective multiple choice answer ${questionText}`);
    return {
      allowed: true,
      used: this.expoState.objectiveUsed,
      remaining: EXPO_LIMITS.objective - this.expoState.objectiveUsed,
      optionsCount: options.length,
      message: `Objective Expo (${this.expoState.objectiveUsed}/${EXPO_LIMITS.objective}):\n${insight}`
    };
  }

  // Expo #2 (max 4): Theory & deep explanation expo
  async useExplanationExpo(questionText, mode = "theory") {
    if (this.expoState.explanationUsed >= EXPO_LIMITS.explanation) {
      return {
        allowed: false,
        message: `Explanation Expo limit reached (${EXPO_LIMITS.explanation}/${EXPO_LIMITS.explanation} used).`
      };
    }
    this.expoState.explanationUsed += 1;
    const insight = await this.askBrain(`${mode} explanation ${questionText}`);
    return {
      allowed: true,
      used: this.expoState.explanationUsed,
      remaining: EXPO_LIMITS.explanation - this.expoState.explanationUsed,
      message: `Explanation Expo (${this.expoState.explanationUsed}/${EXPO_LIMITS.explanation}):\n${insight}`
    };
  }
}
