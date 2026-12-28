export function runTypeScriptPreview(code = '') {
  const diagnostics = [];
  const openB = (code.match(/\{/g) || []).length;
  const closeB = (code.match(/\}/g) || []).length;
  if (openB !== closeB) diagnostics.push(`Syntax Error: mismatched braces (${openB} open, ${closeB} close).`);
  return { ok: diagnostics.length === 0, mode: 'static-check', language: 'typescript', diagnostics };
}
