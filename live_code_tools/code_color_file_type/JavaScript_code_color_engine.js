export function highlightJavaScript(source = '') {
  const esc = source
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return esc
    .replace(/(\/\/.*$)/gm, '<span style="color:#64748B">$1</span>')
    .replace(/('[^']*'|"[^"]*"|`[^`]*`)/g, '<span style="color:#FFE699">$1</span>')
    .replace(/\b(const|let|var|function|return|import|export|from|async|await|if|else|for|of|try|catch)\b/g, '<span style="color:#38BDF8">$1</span>')
    .replace(/\b(\d+(?:\.\d+)?)\b/g, '<span style="color:#C084FC">$1</span>');
}
