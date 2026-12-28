export function runPythonPreview(code = '') {
  const diagnostics = [];
  const lines = code.split('\n');
  lines.forEach((line, idx) => {
    if (/^\s*(def|class|if|elif|else|for|while|try|except|with)\b/.test(line) && !line.trim().endsWith(':')) {
      diagnostics.push(`Line ${idx + 1}: expected ':' at end of block statement.`);
    }
  });
  return { ok: diagnostics.length === 0, mode: 'static-check', language: 'python', diagnostics };
}
