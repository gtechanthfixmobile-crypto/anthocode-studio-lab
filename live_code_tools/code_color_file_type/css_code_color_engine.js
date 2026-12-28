export function highlightHTML(source = '') {
  return source
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/(&lt;\/?[a-zA-Z0-9-]+)/g, '<span style="color:#38BDF8">$1</span>')
    .replace(/([a-zA-Z-]+)(=)/g, '<span style="color:#FFE699">$1</span>$2');
}

export function highlightCSS(source = '') {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '<span style="color:#64748B">$&</span>')
    .replace(/([a-zA-Z-]+)(\s*:)/g, '<span style="color:#38BDF8">$1</span>$2')
    .replace(/(#[0-9a-fA-F]{3,8}\b)/g, '<span style="color:#FFE699">$1</span>');
}
