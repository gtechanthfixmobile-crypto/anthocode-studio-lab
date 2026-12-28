export function runJavaPreview(code = '') {
  const diagnostics = [];
  if (!/class\s+\w+/.test(code)) diagnostics.push('Warning: missing class declaration.');
  if (!/public\s+static\s+void\s+main/.test(code)) diagnostics.push('Info: main method not found.');
  return { ok: diagnostics.length === 0, mode: 'static-check', language: 'java', diagnostics };
}
