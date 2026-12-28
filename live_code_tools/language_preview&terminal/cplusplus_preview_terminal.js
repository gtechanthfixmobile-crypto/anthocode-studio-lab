export function runCppPreview(code = '') {
  const diagnostics = [];
  if (!/#include\s*</.test(code)) diagnostics.push('Warning: no #include directives detected.');
  if (!/int\s+main\s*\(/.test(code)) diagnostics.push('Info: int main() not found.');
  return { ok: diagnostics.length === 0, mode: 'static-check', language: 'cpp', diagnostics };
}
