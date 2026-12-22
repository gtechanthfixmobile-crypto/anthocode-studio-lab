import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  push,
  get,
  onValue
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";

const ENV_KEY = "FIREBASE_CONFIG";
const STORAGE_CONFIG_KEY = "gtech_anthoflock_FIREBASE_CONFIG";
const STORAGE_QUEUE_KEY = "gtech_anthoflock_rtdb_queue";
const CHANNEL_NAME = "gtech_anthoflock_firebase_sync";

const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL_NAME) : null;

let appInstance = null;
let dbInstance = null;
let isInitialized = false;

function readRawConfigString() {
  if (typeof window !== "undefined") {
    if (typeof window[ENV_KEY] === "string" && window[ENV_KEY].trim()) {
      return window[ENV_KEY].trim();
    }
    if (typeof window.__FIREBASE_CONFIG_STRING__ === "string" && window.__FIREBASE_CONFIG_STRING__.trim()) {
      return window.__FIREBASE_CONFIG_STRING__.trim();
    }
    try {
      const stored = window.localStorage?.getItem(STORAGE_CONFIG_KEY);
      if (typeof stored === "string" && stored.trim()) {
        return stored.trim();
      }
    } catch (_) {}
  }

  if (typeof process !== "undefined" && process.env && typeof process.env[ENV_KEY] === "string") {
    return process.env[ENV_KEY].trim();
  }

  return "";
}

function parseStrictConfig(rawInput) {
  let parsed = rawInput;

  if (typeof rawInput === "string") {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      throw new Error("FIREBASE_CONFIG is empty");
    }
    parsed = JSON.parse(trimmed);
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("FIREBASE_CONFIG must be a JSON object");
  }

  const config = {
    apiKey: String(parsed.apiKey || "").trim(),
    authDomain: String(parsed.authDomain || "").trim(),
    databaseURL: String(parsed.databaseURL || "").trim(),
    projectId: String(parsed.projectId || "").trim(),
    storageBucket: String(parsed.storageBucket || "").trim(),
    messagingSenderId: String(parsed.messagingSenderId || "").trim(),
    appId: String(parsed.appId || "").trim()
  };

  if (!config.apiKey || !config.projectId) {
    throw new Error("FIREBASE_CONFIG missing required fields");
  }

  return config;
}

function emitStatus(type, detail = {}) {
  const safeDetail = {
    type,
    ts: Date.now(),
    path: detail.path || null,
    mode: detail.mode || null,
    queued: typeof detail.queued === "number" ? detail.queued : undefined
  };

  if (channel) {
    channel.postMessage(safeDetail);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("anthoflock:firebase-status", { detail: safeDetail }));
  }
}

export function setFirebaseConfigJson(jsonString, { persistLocal = true } = {}) {
  if (typeof jsonString !== "string") {
    throw new Error("FIREBASE_CONFIG must be provided as a JSON string");
  }

  const config = parseStrictConfig(jsonString);

  if (persistLocal && typeof window !== "undefined") {
    try {
      window.localStorage?.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
    } catch (_) {}
  }

  return initFirebase(JSON.stringify(config));
}

export function initFirebase(overrideJsonString = null) {
  const raw = typeof overrideJsonString === "string" ? overrideJsonString : readRawConfigString();
  const config = parseStrictConfig(raw);

  appInstance = getApps().length ? getApp() : initializeApp(config);
  dbInstance = config.databaseURL ? getDatabase(appInstance, config.databaseURL) : getDatabase(appInstance);
  isInitialized = true;

  emitStatus("ready");
  return { app: appInstance, db: dbInstance };
}

function readQueue() {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage?.getItem(STORAGE_QUEUE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function writeQueue(queue) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(STORAGE_QUEUE_KEY, JSON.stringify(queue));
  } catch (_) {}
}

export async function saveAndSync(path, data, { mode = "set" } = {}) {
  const cleanPath = String(path || "").replace(/^\/+/, "");
  if (!cleanPath) {
    throw new Error("Path is required");
  }

  if (typeof window !== "undefined") {
    try {
      window.localStorage?.setItem(`rtdb_cache:${cleanPath}`, JSON.stringify({ data, updatedAt: Date.now() }));
    } catch (_) {}
  }

  try {
    if (!isInitialized || !dbInstance) {
      initFirebase();
    }

    const targetRef = ref(dbInstance, cleanPath);
    const payload = {
      data,
      updatedAt: Date.now(),
      studio: "AnthoCode Studio Lab"
    };

    if (mode === "push") {
      await push(targetRef, payload);
    } else {
      await set(targetRef, payload);
    }

    emitStatus("synced", { path: cleanPath, mode });
    return { ok: true, offline: false };
  } catch (_) {
    const queue = readQueue();
    queue.push({ path: cleanPath, data, mode, queuedAt: Date.now() });
    writeQueue(queue);
    emitStatus("queued_offline", { path: cleanPath, mode, queued: queue.length });
    return { ok: false, offline: true };
  }
}

export async function flushOfflineQueue() {
  const queue = readQueue();
  if (!queue.length) return { flushed: 0, remaining: 0 };

  const remaining = [];
  let flushed = 0;

  for (const item of queue) {
    const res = await saveAndSync(item.path, item.data, { mode: item.mode });
    if (res.ok) {
      flushed += 1;
    } else {
      remaining.push(item);
    }
  }

  writeQueue(remaining);
  emitStatus("queue_flushed", { queued: remaining.length });
  return { flushed, remaining: remaining.length };
}

export async function readSynced(path) {
  const cleanPath = String(path || "").replace(/^\/+/, "");
  if (!isInitialized || !dbInstance) {
    initFirebase();
  }
  const snap = await get(ref(dbInstance, cleanPath));
  return snap.exists() ? snap.val() : null;
}

export function subscribeSynced(path, callback) {
  const cleanPath = String(path || "").replace(/^\/+/, "");
  if (!isInitialized || !dbInstance) {
    initFirebase();
  }
  return onValue(ref(dbInstance, cleanPath), (snap) => {
    callback(snap.exists() ? snap.val() : null);
  });
}

if (typeof window !== "undefined") {
  window.AnthoFlockFirebase = Object.freeze({
    setConfigJson: setFirebaseConfigJson,
    init: initFirebase,
    saveAndSync,
    flushOfflineQueue,
    readSynced,
    subscribeSynced,
    isReady: () => isInitialized
  });

  window.addEventListener("online", () => {
    flushOfflineQueue().catch(() => {});
  });

  try {
    if (readRawConfigString()) {
      initFirebase();
      flushOfflineQueue().catch(() => {});
    }
  } catch (_) {}
}
