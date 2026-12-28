export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, private");
  res.setHeader("X-Robots-Tag", "noindex, nofollow");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const expectedToken = process.env.FIREBASE_CONFIG_TOKEN;
  const authHeader = req.headers.authorization || "";
  if (!expectedToken || authHeader !== `Bearer ${expectedToken}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const rawConfig = process.env.FIREBASE_CONFIG;
  if (!rawConfig) {
    return res.status(500).json({ error: "Missing FIREBASE_CONFIG" });
  }

  let config;
  try {
    config = typeof rawConfig === "string" ? JSON.parse(rawConfig) : rawConfig;
  } catch {
    return res.status(500).json({ error: "Invalid FIREBASE_CONFIG JSON" });
  }

  if (!config || typeof config !== "object" || !config.apiKey || !config.projectId) {
    return res.status(500).json({ error: "Incomplete FIREBASE_CONFIG" });
  }

  return res.status(200).json({ config });
}
