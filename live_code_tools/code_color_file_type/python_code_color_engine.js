export function highlightPython(source = '') {
  const esc = source
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return esc
    .replace(/(#.*$)/gm, '<span style="color:#64748B">$1</span>')
    .replace(/('''[\s\S]*?'''|"""[\s\S]*?"""|'[^']*'|"[^"]*")/g, '<span style="color:#FFE699">$1</span>')
    .replace(/\b(def|class|return|import|from|as|if|elif|else|for|in|while|try|except|with|pass|True|False|None)\b/g, '<span style="color:#34D399">$1</span>');
}
