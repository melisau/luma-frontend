// Squeeze formatted code back into one dense line so tests can match source text without
// depending on formatting: drops comments, whitespace between tokens (a single space stays
// only between two words, as in `return value`), trailing commas and the last semicolon
// before a closing brace. String, template and regex literals are kept as they are.
const word = c => /[\w$\u00c0-\uffff]/.test(c || '');

function compact(source) {
  let out = '';
  let pendingSpace = false;
  const emit = text => {
    if (pendingSpace && word(out[out.length - 1]) && word(text[0])) out += ' ';
    pendingSpace = false;
    out += text;
  };
  const lastSignificant = () => out.replace(/\s+$/, '').slice(-1);
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    const next = source[i + 1];
    if (/\s/.test(c)) { pendingSpace = true; continue; }
    if (c === '/' && next === '/') { const end = source.indexOf('\n', i); i = end < 0 ? source.length : end - 1; pendingSpace = true; continue; }
    if (c === '/' && next === '*') { i = source.indexOf('*/', i) + 1; pendingSpace = true; continue; }
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      let depth = 0;
      for (; j < source.length; j++) {
        if (source[j] === '\\') { j++; continue; }
        if (c === '`' && source[j] === '$' && source[j + 1] === '{') { depth++; j++; continue; }
        if (c === '`' && depth && source[j] === '}') { depth--; continue; }
        if (source[j] === c && !depth) break;
      }
      emit(source.slice(i, j + 1));
      i = j;
      continue;
    }
    if (c === '/' && (out === '' || '(,=:[!&|?{};+-*%<>~^'.includes(lastSignificant()) || /(?:return|typeof|case)$/.test(out))) {
      let j = i + 1;
      let inClass = false;
      for (; j < source.length; j++) {
        if (source[j] === '\\') { j++; continue; }
        if (source[j] === '[') inClass = true;
        else if (source[j] === ']') inClass = false;
        else if (source[j] === '/' && !inClass) break;
      }
      while (/[a-z]/.test(source[j + 1] || '')) j++;
      emit(source.slice(i, j + 1));
      i = j;
      continue;
    }
    if ('}])'.includes(c)) {
      if (c === '}' && out.endsWith(';')) out = out.slice(0, -1);
      if (out.endsWith(',')) out = out.slice(0, -1);
    }
    emit(c);
  }
  return out;
}

module.exports = { compact };
