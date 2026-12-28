export const TS_SHORT_SNIPPETS = {
  iface: 'interface $1 {\n  $2\n}',
  fn: 'export function $1($2): $3 {\n  $4\n}',
  type: 'type $1 = $2;'
};

export function expandTypeScriptSnippet(key) {
  return TS_SHORT_SNIPPETS[key] || '';
}
