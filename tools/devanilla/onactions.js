// Copy vanilla 00_on_actions.txt, removing calls to events that are no longer present in the mod,
// and add the mod's hidden start-up events (only those with fire_only_once) to on_startup.
// Usage: node onactions.js <vanillaFile> <modDir> <outFile>
const fs = require('fs');
const path = require('path');
const [, , VF, M, OUT] = process.argv;
let src = fs.readFileSync(VF, 'latin1');

// event ids present in the mod, and which have fire_only_once
const present = new Set();
const once = new Set();
for (const f of fs.readdirSync(path.join(M, 'events'))) {
  const t = fs.readFileSync(path.join(M, 'events', f), 'latin1').replace(/#[^\n]*/g, '');
  // split into top-level event blocks by scanning braces
  let depth = 0, start = -1;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '{') { if (depth === 0) start = i; depth++; }
    else if (t[i] === '}') {
      depth--;
      if (depth === 0) {
        const body = t.slice(start, i);
        const id = (body.match(/(?:^|\s)id\s*=\s*([\w.]+)/) || [])[1];
        if (id) { present.add(id); if (/fire_only_once\s*=\s*yes/.test(body)) once.add(id); }
      }
    }
  }
}

// tokenize with positions
const re = /#[^\n]*|"(?:[^"\\]|\\.)*"|[{}]|[<>!=]=?|[^\s{}=<>!"#]+/g;
const toks = [];
let m;
while ((m = re.exec(src))) if (m[0][0] !== '#') toks.push({ t: m[0], s: m.index, e: m.index + m[0].length });

const isEvt = t => /^[A-Za-z_][A-Za-z0-9_]*\.\d+$/.test(t);
const cuts = []; // [start,end) ranges
const removed = new Set();
const stack = []; // {key, openTok, keyTok}
const unhandled = [];
for (let i = 0; i < toks.length; i++) {
  const t = toks[i].t;
  if (t === '{') { stack.push({ key: toks[i - 2] && toks[i - 1].t === '=' ? toks[i - 2].t : null, keyIdx: i - 2 }); continue; }
  if (t === '}') { const b = stack.pop(); if (b && b.cut) { cuts.push([toks[b.keyIdx].s, toks[i].e]); } continue; }
  if (!isEvt(t) || present.has(t)) continue;
  const top = stack[stack.length - 1];
  removed.add(t);
  if (toks[i - 1].t === '=' && toks[i - 2].t === 'id' && top && /_event$/.test(top.key)) { top.cut = true; }
  else if (toks[i - 1].t === '=' && /^\d+$/.test(toks[i - 2].t)) cuts.push([toks[i - 2].s, toks[i].e]);
  else if (top && top.key === 'events') cuts.push([toks[i].s, toks[i].e]);
  else unhandled.push(t);
}
// apply cuts from the end; drop a line entirely when nothing but whitespace/comment remains
const outer = cuts.filter(([s, e]) => !cuts.some(([s2, e2]) => (s2 < s && e2 >= e) || (s2 <= s && e2 > e)));
outer.sort((a, b) => b[0] - a[0]);
let lastStart = Infinity;
for (const [s, e] of outer) {
  if (e > lastStart) { console.error('overlap', s, e); continue; }
  const ls = src.lastIndexOf('\n', s - 1) + 1;
  let le = src.indexOf('\n', e); if (le < 0) le = src.length;
  const before = src.slice(ls, s), after = src.slice(e, le);
  if (/^\s*$/.test(before) && /^\s*(#.*)?\r?$/.test(after)) { src = src.slice(0, ls) + src.slice(le + 1); lastStart = ls; }
  else { src = src.slice(0, s) + src.slice(e); lastStart = s; }
}

// add mod start-up events to on_startup's events list
const want = ['anemoia.1', 'anemoia.2', 'anemoia.3', 'anemoia.4', 'anemoia.5', 'anemoia.6', 'anm_jinn.10', 'anm_pharia.1'];
const add = want.filter(id => once.has(id));
const skipped = want.filter(id => !once.has(id));
const os = src.indexOf('on_startup = {');
const ev = src.indexOf('events = {', os);
const nl = src.indexOf('\n', ev);
const lines = ['\t\t# Anemoia start-up events (hidden, fire_only_once)'].concat(add.map(id => '\t\t' + id)).join('\r\n') + '\r\n';
src = src.slice(0, nl + 1) + lines + src.slice(nl + 1);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, '# Copied from EU4 1.37.5 common/on_actions/00_on_actions.txt for Anemoia.\r\n# Calls to events that are no longer in the mod were removed; tag-specific script is still to be rewritten.\r\n' + src, 'latin1');
console.log('removed event ids:', removed.size, 'cut ranges:', cuts.length, 'unhandled:', unhandled.length, unhandled.slice(0, 20).join(' '));
console.log('added to on_startup:', add.join(' '), '| skipped (no fire_only_once):', skipped.join(' '));
