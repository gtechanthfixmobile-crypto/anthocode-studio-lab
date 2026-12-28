// json_preview_terminal.js
export function validateJSONPreview(code) {
  try {
    const parsed = JSON.parse(code);
    return { ok: true, formatted: JSON.stringify(parsed, null, 2) };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}
