/**
 * Server-side Firebase config loader for AnthoCode Studio Lab V7.
 * Reads FIREBASE_CONFIG from Vercel environment variables and normalizes it.
 */

function parseFirebaseConfig(rawValue) {
  if (!rawValue) {
    throw new Error("Missing FIREBASE_CONFIG environment variable.");
  }

  let parsed = rawValue;

  if (typeof rawValue === "string") {
    const trimmed = rawValue.trim();
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      // Fallback if someone pasted JS-style unquoted keys in the env var
      const normalized = trimmed
        .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
        .replace(/'/g, '"');
      parsed = JSON.parse(normalized);
    }
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("FIREBASE_CONFIG must resolve to an object.");
  }

  const {
    apiKey,
    authDomain,
    databaseURL,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
    measurementId,
    ...rest
  } = parsed;

  const config = {
    ...rest,
    ...(apiKey ? { apiKey } : {}),
    ...(authDomain ? { authDomain } : {}),
    ...(databaseURL ? { databaseURL } : {}),
    ...(projectId ? { projectId } : {}),
    ...(storageBucket ? { storageBucket } : {}),
    ...(messagingSenderId ? { messagingSenderId } : {}),
    ...(appId ? { appId } : {}),
    ...(measurementId ? { measurementId } : {}),
  };

  if (!config.apiKey || !config.projectId || !config.appId) {
    throw new Error("FIREBASE_CONFIG is missing required Firebase fields.");
  }

  return config;
}

export function getFirebaseConfig() {
  return parseFirebaseConfig(process.env.FIREBASE_CONFIG);
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  // Basic same-origin / referer guard (note: curl/Postman can still spoof headers)
  const origin = req.headers.origin || "";
  const allowedOrigins = new Set([
    "https://anthocode-studio-lab.vercel.app",
  ]);

  if (origin && !allowedOrigins.has(origin)) {
    return res.status(403).json({ error: "Forbidden origin" });
  }

  // Prevent browser/CDN caching of config responses
  res.setHeader("Cache-Control", "no-store, max-age=0");
  res.setHeader("X-Content-Type-Options", "nosniff");

  try {
    const firebaseConfig = getFirebaseConfig();
    return res.status(200).json({ ok: true, config: firebaseConfig });
  } catch {
    return res.status(500).json({ error: "Firebase configuration unavailable" });
  }
}
