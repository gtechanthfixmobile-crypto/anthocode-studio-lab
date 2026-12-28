import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import {
  getDatabase,
  ref,
  set,
  update,
  push,
  get,
  onValue
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-database.js";

const ENV_KEY = "FIREBASE_CONFIG";
const STORAGE_CONFIG_KEY = "gtech_anthoflock_FIREBASE_CONFIG";
const STORAGE_QUEUE_KEY = "gtech_anthoflock_rtdb_queue";
const CHANNEL_NAME = "gtech_anthoflock_firebase_sync";

const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL_NAME) : null;

// Private module-scoped state (never attached to window or logged)
let appInstance = null;
let dbInstance = null;
let authInstance = null;
let isInitialized = false;

function normalizePath(path) {
  return String(path || "").replace(/^\/+|\/+$/g, "");
}

function cacheKey(cleanPath) {
  return `rtdb_cache:${cleanPath}`;
}

function readCachedSnapshot(cleanPath) {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage?.getItem(cacheKey(cleanPath));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && Object.prototype.hasOwnProperty.call(parsed, "data") ? parsed.data : null;
  } catch (_) {
    return null;
  }
}

function writeCachedSnapshot(cleanPath, data) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(
      cacheKey(cleanPath),
      JSON.stringify({ data, updatedAt: Date.now() })
    );
  } catch (_) {}
}

function readRawConfigString() {
  if (typeof window !== "undefined") {
    const winConfig = window[ENV_KEY];
    if (typeof winConfig === "string" && winConfig.trim()) {
      return winConfig.trim();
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

function broadcastMessage(payload) {
  if (channel) {
    try {
      channel.postMessage(payload);
    } catch (_) {}
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("anthoflock:firebase-status", { detail: payload }));
  }
}

function emitStatus(type, detail = {}) {
  broadcastMessage({
    kind: "status",
    type,
    ts: Date.now(),
    path: detail.path || null,
    mode: detail.mode || null,
    queued: typeof detail.queued === "number" ? detail.queued : undefined
  });
}

function emitDataSync(cleanPath, data, source = "remote") {
  writeCachedSnapshot(cleanPath, data);
  broadcastMessage({
    kind: "data",
    path: cleanPath,
    data,
    source,
    ts: Date.now()
  });
}

export function setFirebaseConfigJson(jsonString, { persistLocal = true } = {}) {
  if (typeof jsonString !== "string") {
    throw new Error("FIREBASE_CONFIG must be provided as a JSON string");
  }

  const config = parseStrictConfig(jsonString);
  const serialized = JSON.stringify(config);

  if (persistLocal && typeof window !== "undefined") {
    try {
      window.localStorage?.setItem(STORAGE_CONFIG_KEY, serialized);
    } catch (_) {}
  }

  return initFirebase(serialized);
}

export function initFirebase(overrideJsonString = null) {
  const raw = typeof overrideJsonString === "string" ? overrideJsonString : readRawConfigString();
  const config = parseStrictConfig(raw);

  appInstance = getApps().length ? getApp() : initializeApp(config);
  authInstance = getAuth(appInstance);
  dbInstance = config.databaseURL
    ? getDatabase(appInstance, config.databaseURL)
    : getDatabase(appInstance);
  isInitialized = true;

  // Scrub any accidental global config exposure
  if (typeof window !== "undefined") {
    try {
      delete window[ENV_KEY];
      delete window.__FIREBASE_CONFIG_STRING__;
    } catch (_) {}
  }

  emitStatus("ready");
  return { app: appInstance, auth: authInstance, db: dbInstance };
}

export function getAuthClient() {
  if (!isInitialized || !authInstance) {
    initFirebase();
  }
  return authInstance;
}

export const authActions = {
  signInEmail: (email, password) => signInWithEmailAndPassword(getAuthClient(), email, password),
  signUpEmail: (email, password) => createUserWithEmailAndPassword(getAuthClient(), email, password),
  signInGoogle: () => signInWithPopup(getAuthClient(), new GoogleAuthProvider()),
  signOut: () => firebaseSignOut(getAuthClient()),
  onAuthChange: (cb) => onAuthStateChanged(getAuthClient(), cb)
};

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

async function writeToRtdb(cleanPath, data, mode) {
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
  } else if (mode === "update" && data && typeof data === "object" && !Array.isArray(data)) {
    await update(targetRef, { ...data, updatedAt: Date.now() });
  } else {
    await set(targetRef, payload);
  }
}

export async function saveAndSync(path, data, { mode = "set" } = {}) {
  const cleanPath = normalizePath(path);
  if (!cleanPath) {
    throw new Error("Path is required");
  }

  emitDataSync(cleanPath, data, "local");

  try {
    await writeToRtdb(cleanPath, data, mode);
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
    try {
      await writeToRtdb(item.path, item.data, item.mode || "set");
      flushed += 1;
      emitStatus("synced", { path: item.path, mode: item.mode || "set" });
    } catch (_) {
      remaining.push(item);
    }
  }

  writeQueue(remaining);
  emitStatus("queue_flushed", { queued: remaining.length });
  return { flushed, remaining: remaining.length };
}

export async function readSynced(path, { preferCacheOnError = true } = {}) {
  const cleanPath = normalizePath(path);
  if (!cleanPath) return null;

  try {
    if (!isInitialized || !dbInstance) {
      initFirebase();
    }
    const snap = await get(ref(dbInstance, cleanPath));
    const val = snap.exists() ? snap.val() : null;
    if (val !== null) {
      emitDataSync(cleanPath, val, "remote");
    }
    return val;
  } catch (_) {
    return preferCacheOnError ? readCachedSnapshot(cleanPath) : null;
  }
}

export function subscribeSynced(path, callback) {
  const cleanPath = normalizePath(path);
  if (!cleanPath) return () => {};

  // Immediately deliver cached data so other pages/tabs render fast
  const cached = readCachedSnapshot(cleanPath);
  if (cached !== null) {
    callback(cached);
  }

  // Listen to cross-tab / cross-page broadcasts from BroadcastChannel
  const onChannelMsg = (event) => {
    const msg = event?.data;
    if (msg && msg.kind === "data" && msg.path === cleanPath) {
      callback(msg.data);
    }
  };
  if (channel) {
    channel.addEventListener("message", onChannelMsg);
  }

  let unsubscribeRtdb = () => {};
  try {
    if (!isInitialized || !dbInstance) {
      initFirebase();
    }
    unsubscribeRtdb = onValue(
      ref(dbInstance, cleanPath),
      (snap) => {
        const val = snap.exists() ? snap.val() : null;
        if (val !== null) {
          emitDataSync(cleanPath, val, "rtdb");
        }
        callback(val);
      },
      () => {
        const fallback = readCachedSnapshot(cleanPath);
        if (fallback !== null) callback(fallback);
      }
    );
  } catch (_) {}

  return () => {
    if (channel) channel.removeEventListener("message", onChannelMsg);
    unsubscribeRtdb();
  };
}

// Intentionally omit raw config getters and console dumps from window
if (typeof window !== "undefined") {
  window.AnthoFlockFirebase = Object.freeze({
    setConfigJson: setFirebaseConfigJson,
    init: initFirebase,
    auth: authActions,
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
