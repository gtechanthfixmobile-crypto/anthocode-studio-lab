export function runGoPreview(code = '') {
  const diagnostics = [];
  if (!/package\s+\w+/.test(code)) diagnostics.push('Warning: missing package declaration.');
  if (!/func\s+main\s*\(/.test(code)) diagnostics.push('Info: no func main() entry point found.');
  return { ok: diagnostics.length === 0, mode: 'static-check', language: 'go', diagnostics };
}
