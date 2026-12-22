// Cut one whole top-level statement (or function declaration) out of a script, starting at the
// first place `start` appears. It follows brackets, strings, template literals and comments, so
// the result does not depend on how the code is formatted.
function statementAt(source, start) {
  const from = source.indexOf(start);
  if (from < 0) throw new Error(`not found: ${start}`);
  const isFunction = /^(async\s+)?function\b/.test(source.slice(from));
  const stack = [];
  let i = from;
  const skipString = quote => {
    for (i++; i < source.length; i++) {
      if (source[i] === '\\') { i++; continue; }
      if (source[i] === quote) return;
    }
  };
  const skipTemplate = () => {
    for (i++; i < source.length; i++) {
      if (source[i] === '\\') { i++; continue; }
      if (source[i] === '`') return;
      if (source[i] === '$' && source[i + 1] === '{') { i += 2; skipCode('}'); }
    }
  };
  const skipCode = close => {
    let depth = 0;
    for (; i < source.length; i++) {
      const c = source[i];
      if (c === "'" || c === '"') skipString(c);
      else if (c === '`') skipTemplate();
      else if (c === '{') depth++;
      else if (c === '}') { if (depth === 0 && close === '}') return; depth--; }
    }
  };
  for (; i < source.length; i++) {
    const c = source[i];
    const next = source[i + 1];
    if (c === '/' && next === '/') { i = source.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && next === '*') { i = source.indexOf('*/', i) + 1; continue; }
    if (c === "'" || c === '"') { skipString(c); continue; }
    if (c === '`') { skipTemplate(); continue; }
    if ('([{'.includes(c)) { stack.push(c); continue; }
    if (')]}'.includes(c)) {
      stack.pop();
      if (c === '}' && stack.length === 0 && isFunction) return source.slice(from, i + 1);
      continue;
    }
    if (c === ';' && stack.length === 0) return source.slice(from, i + 1);
  }
  return source.slice(from);
}

module.exports = { statementAt };
