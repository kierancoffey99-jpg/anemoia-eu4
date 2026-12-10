// Remove calls to events that do not exist in the mod. Usage: node danglers.js <V> <M> <relFromModRoot> [--write] [--from-vanilla]
const fs = require('fs');
const path = require('path');
const { read, parse } = require('./pdx.js');
const args = process.argv.slice(2);
const [V, M, REL] = args;
const WRITE = args.includes('--write');
const audit = require('./audit.json');
const present = new Set();
for (const f of fs.readdirSync(path.join(M, 'events'))) {
  for (const n of parse(read(path.join(M, 'events', f))).v) if (Array.isArray(n.v)) { const id = n.v.find(x => x.k === 'id'); if (id) present.add(id.v); }
}
const missing = id => typeof id === 'string' && /^[A-Za-z_]\w*\.\d+$/.test(id) && !present.has(id) && audit.eventIndex[id];
const list = REL.startsWith("@") ? fs.readFileSync(REL.slice(1), "utf8").split(/\r?\n/).filter(Boolean) : [REL];
for (const REL of list) {
  if (args.includes("--skip-existing") && fs.existsSync(path.join(M, REL))) continue;
  const src = read(path.join(args.includes('--from-vanilla') ? V : M, REL));
  const root = parse(src);
  const acts = []; const unhandled = [];
  (function visit(nodes) {
    for (const n of nodes) {
      if (Array.isArray(n.v)) { visit(n.v); continue; }
      if (!missing(n.v)) continue;
      const p = n.parent;
      if (n.k === 'id' && p && /event/.test(p.k || '')) acts.push(p);
      else if (n.bare && p && /events$/.test(p.k || '')) acts.push(n);
      else if (n.k && /^\d+$/.test(n.k) && p && /events$/.test(p.k || '')) acts.push(n);
      else if (n.k && !n.bare) acts.push(n);
      else unhandled.push(n.v);
    }
  })(root.v);
  const outer = acts.filter(a => !acts.some(b => b !== a && b.s <= a.s && b.e >= a.e));
  outer.sort((a, b) => b.s - a.s);
  let out = src;
  for (const a of outer) {
    const ls = out.lastIndexOf('\n', a.s - 1) + 1;
    let le = out.indexOf('\n', a.e); if (le < 0) le = out.length;
    if (/^[ \t]*$/.test(out.slice(ls, a.s)) && /^[ \t]*(#.*)?\r?$/.test(out.slice(a.e, le))) out = out.slice(0, ls) + out.slice(le + 1);
    else out = out.slice(0, a.s) + out.slice(a.e);
  }
  const bal = t => { const s2 = t.replace(/"[^"\n]*"/g, '').replace(/#[^\n]*/g, ''); return (s2.match(/\{/g) || []).length - (s2.match(/\}/g) || []).length; };
  if (bal(out) !== bal(src)) { console.error('BRACE MISMATCH', REL); continue; }
  console.log(REL, 'removed', outer.length, 'unhandled', unhandled.length, unhandled.slice(0, 5).join(' '));
  if (WRITE && outer.length) { fs.mkdirSync(path.dirname(path.join(M, REL)), { recursive: true }); fs.writeFileSync(path.join(M, REL), out, 'latin1'); }
  
}
