// Minimal Clausewitz parser with source positions, plus shared reference data for Anemoia de-vanilla work.
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(f, 'latin1');

function tokenize(src) {
  const toks = [];
  const re = /#[^\n]*|"(?:[^"\\\n]|\\.)*"|[{}]|[<>!=]=?|[^\s{}=<>!"#]+/g;
  let m;
  while ((m = re.exec(src))) if (m[0][0] !== '#') toks.push({ t: m[0], s: m.index, e: m.index + m[0].length });
  return toks;
}
// node: {k, kTok, op, v (string|array), vTok, s, e, parent}
function parse(src) {
  const toks = tokenize(src);
  let i = 0;
  const OPS = new Set(['=', '<', '>', '<=', '>=', '!=', '==', '?=']);
  function block(parent) {
    const out = [];
    while (i < toks.length) {
      const tk = toks[i];
      if (tk.t === '}') { i++; return { out, end: tk.e }; }
      if (tk.t === '{') { i++; const n = { k: null, s: tk.s, parent }; const b = block(n); n.v = b.out; n.e = b.end; out.push(n); continue; }
      if (toks[i + 1] && OPS.has(toks[i + 1].t)) {
        const op = toks[i + 1].t;
        i += 2;
        const n = { k: tk.t, kTok: tk, op, s: tk.s, parent };
        if (toks[i] && toks[i].t === '{') { i++; const b = block(n); n.v = b.out; n.e = b.end; }
        else if (toks[i]) { n.v = toks[i].t; n.vTok = toks[i]; n.e = toks[i].e; i++; }
        out.push(n);
      } else { out.push({ k: null, v: tk.t, vTok: tk, s: tk.s, e: tk.e, parent, bare: true }); i++; }
    }
    return { out, end: src.length };
  }
  const root = { k: '#root', parent: null };
  root.v = block(root).out;
  return root;
}

function topKeysOf(f) { return parse(read(f)).v.filter(n => n.k).map(n => n.k); }

function refData(V, M) {
  const tagsrc = read(path.join(V, 'common/country_tags/00_countries.txt'));
  const tags = new Set(parse(tagsrc).v.filter(n => n.k && /^[A-Z][A-Z0-9]{2}$/.test(n.k)).map(n => n.k));
  ['REB', 'PIR', 'NAT', 'PAP'].forEach(t => tags.delete(t));
  const modNames = new Set();
  for (const f of ['area.txt', 'region.txt', 'superregion.txt', 'continent.txt']) topKeysOf(path.join(M, 'map', f)).forEach(k => modNames.add(k));
  const geo = new Set();
  for (const f of ['area.txt', 'region.txt', 'superregion.txt', 'continent.txt']) topKeysOf(path.join(V, 'map', f)).forEach(k => { if (!modNames.has(k)) geo.add(k); });
  let maxProv = 722;
  const dm = read(path.join(M, 'map/definition.csv')).split(/\r?\n/).slice(1).filter(Boolean).map(l => +l.split(';')[0]);
  maxProv = Math.max(...dm);
  return { tags, geo, maxProv };
}

module.exports = { read, tokenize, parse, refData, topKeysOf };
