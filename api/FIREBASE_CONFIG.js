/**
 * Vercel Serverless Function: /api/FIREBASE_CONFIG
 * File path: api/FIREBASE_CONFIG.js
 *
 * 1. Safely parses Firebase config from process.env.FIREBASE_CONFIG
 *    (with individual FIREBASE_* env vars as fallback).
 * 2. Returns clean JSON for same-origin modules in the repository.
 * 3. Blocks direct browser navigation and cross-origin requests.
 */

const REQUIRED_KEYS = ['apiKey', 'authDomain', 'projectId'];

function parseEnvJson(raw) {
  if (!raw || typeof raw !== 'string') return null;

  let cleaned = raw.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }

  try {
    const parsed = JSON.parse(cleaned);
    return typeof parsed === 'string' ? JSON.parse(parsed) : parsed;
  } catch {
    return null;
  }
}

function loadFirebaseConfig() {
  const fromJson = parseEnvJson(process.env.FIREBASE_CONFIG);

  const raw = fromJson || {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    databaseURL: process.env.FIREBASE_DATABASE_URL,
    projectId: process.env.FIREBASE_PROJECT_ID,
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.FIREBASE_APP_ID,
    measurementId: process.env.FIREBASE_MEASUREMENT_ID
  };

  if (!raw || typeof raw !== 'object') {
    throw new Error('FIREBASE_CONFIG environment variable is missing or invalid JSON.');
  }

  const missing = REQUIRED_KEYS.filter(
    (key) => typeof raw[key] !== 'string' || !raw[key].trim()
  );
  if (missing.length > 0) {
    throw new Error(`Missing required Firebase config fields: ${missing.join(', ')}`);
  }

  const projectId = raw.projectId.trim();
  return {
    apiKey: raw.apiKey.trim(),
    authDomain: raw.authDomain.trim(),
    databaseURL:
      (typeof raw.databaseURL === 'string' && raw.databaseURL.trim()) ||
      `https://${projectId}-default-rtdb.firebaseio.com`,
    projectId,
    storageBucket: (raw.storageBucket || '').trim(),
    messagingSenderId: (raw.messagingSenderId || '').trim(),
    appId: (raw.appId || '').trim(),
    ...(raw.measurementId ? { measurementId: raw.measurementId.trim() } : {})
  };
}

function isSameOrigin(urlString, host) {
  if (!urlString || !host) return false;
  try {
    return new URL(urlString).host === host;
  } catch {
    return false;
  }
}

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Vary', 'Origin, Referer, Sec-Fetch-Dest, Sec-Fetch-Mode');

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const host = req.headers['x-forwarded-host'] || req.headers.host || '';
  const origin = req.headers.origin || '';
  const referer = req.headers.referer || '';
  const secFetchDest = (req.headers['sec-fetch-dest'] || '').toLowerCase();
  const secFetchMode = (req.headers['sec-fetch-mode'] || '').toLowerCase();
  const accept = (req.headers.accept || '').toLowerCase();

  const isDirectNavigation =
    secFetchDest === 'document' ||
    secFetchMode === 'navigate' ||
    (accept.includes('text/html') && !accept.includes('application/json'));

  if (isDirectNavigation) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const originAllowed = !origin || isSameOrigin(origin, host);
  const refererAllowed = !referer || isSameOrigin(referer, host);
  const hasSameOriginProof =
    isSameOrigin(origin, host) ||
    isSameOrigin(referer, host) ||
    req.headers['x-requested-with'] === 'anthocode-app';

  if (!originAllowed || !refererAllowed || !hasSameOriginProof) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  try {
    const firebaseConfig = loadFirebaseConfig();
    return res.status(200).json({ firebaseConfig });
  } catch (err) {
    console.error('[FIREBASE_CONFIG]', err.message);
    return res.status(500).json({ error: 'Server configuration unavailable' });
  }
}
