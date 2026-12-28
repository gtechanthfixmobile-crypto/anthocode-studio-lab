export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const raw = process.env.FIREBASE_CONFIG;
  if (!raw) {
    return res.status(200).json({
      ok: false,
      exists: false,
      vercelEnv: process.env.VERCEL_ENV || 'unknown',
      error: 'FIREBASE_CONFIG is missing in this environment.'
    });
  }

  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
    return res.status(200).json({
      ok: true,
      exists: true,
      vercelEnv: process.env.VERCEL_ENV || 'unknown',
      keys: Object.keys(parsed || {}),
      config: parsed
    });
  } catch (err) {
    return res.status(200).json({
      ok: false,
      exists: true,
      vercelEnv: process.env.VERCEL_ENV || 'unknown',
      parseError: err && err.message ? err.message : String(err),
      rawPreview: String(raw).slice(0, 200)
    });
  }
}
