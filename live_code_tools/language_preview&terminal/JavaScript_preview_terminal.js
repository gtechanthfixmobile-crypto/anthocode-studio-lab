// JavaScript_preview_terminal.js
export function runJavaScriptPreview(code, log = console.log) {
  const logs = [];
  const sandboxConsole = {
    log: (...a) => { const m = a.join(' '); logs.push(m); log(m); },
    error: (...a) => { const m = 'ERR: ' + a.join(' '); logs.push(m); log(m); }
  };
  try {
    new Function('console', code)(sandboxConsole);
    return { ok: true, logs };
  } catch (err) {
    logs.push(err.message);
    return { ok: false, logs };
  }
}
