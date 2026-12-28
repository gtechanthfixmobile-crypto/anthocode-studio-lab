export function highlightC(source = '') {
  const esc = source.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc
    .replace(/(\/\*[\s\S]*?\*\/|\/\/.*$)/gm, '<span style="color:#64748B">$1</span>')
    .replace(/("[^"]*"|'[^']*')/g, '<span style="color:#FFE699">$1</span>')
    .replace(/(#\w+)/g, '<span style="color:#C084FC">$1</span>')
    .replace(/\b(int|char|float|double|void|struct|return|if|else|for|while|switch|case|break|const)\b/g, '<span style="color:#38BDF8">$1</span>');
}
