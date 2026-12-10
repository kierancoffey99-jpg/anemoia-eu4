// Vanilla audit for Anemoia: classify vanilla events/decisions/missions/on_actions files as
// generic vs tag/province specific. Usage: node audit.js <vanillaDir> <modDir> <outJson>
const fs = require('fs');
const path = require('path');
const [, , V, M, OUT] = process.argv;

const read = f => fs.readFileSync(f, 'latin1');

function tokenize(src) {
  const toks = [];
  const re = /#[^\n]*|"(?:[^"\\]|\\.)*"|[{}]|[<>!=]=?|[^\s{}=<>!"#]+/g;
  let m;
  while ((m = re.exec(src))) {
    const t = m[0];
    if (t[0] === '#') continue;
    toks.push(t);
  }
  return toks;
}

// parse into nodes: {k, op, v} where v is string or array of nodes; bare values => {k:null, v}
function parse(toks) {
  let i = 0;
  const OPS = new Set(['=', '<', '>', '<=', '>=', '!=', '==']);
  function block() {
    const out = [];
    while (i < toks.length) {
      const t = toks[i];
      if (t === '}') { i++; return out; }
      if (t === '{') { i++; out.push({ k: null, v: block() }); continue; }
      if (OPS.has(toks[i + 1])) {
        const op = toks[i + 1];
        i += 2;
        if (toks[i] === '{') { i++; out.push({ k: t, op, v: block() }); }
        else { out.push({ k: t, op, v: toks[i] }); i++; }
      } else { out.push({ k: null, v: t }); i++; }
    }
    return out;
  }
  return block();
}

const parseFile = f => parse(tokenize(read(f)));
const topKeys = f => parseFile(f).filter(n => n.k).map(n => n.k);

// ---- reference data
const vanillaTags = new Set(topKeys(path.join(V, 'common/country_tags/00_countries.txt')));
const KEPT = new Set(['REB', 'PIR', 'NAT', 'PAP']);
const NOTTAG = new Set(['NOT', 'AND', 'OR']);
const modNames = new Set();
for (const f of ['area.txt', 'region.txt', 'superregion.txt', 'continent.txt']) {
  const p = path.join(M, 'map', f);
  if (fs.existsSync(p)) topKeys(p).forEach(k => modNames.add(k));
}
for (const d of ['common/tradenodes']) {
  const p = path.join(M, d);
  if (fs.existsSync(p)) fs.readdirSync(p).forEach(f => topKeys(path.join(p, f)).forEach(k => modNames.add(k)));
}
const geo = new Map(); // name -> kind
for (const [f, kind] of [['area.txt', 'area'], ['region.txt', 'region'], ['superregion.txt', 'superregion'], ['continent.txt', 'continent']])
  topKeys(path.join(V, 'map', f)).forEach(k => { if (!modNames.has(k)) geo.set(k, kind); });
fs.readdirSync(path.join(V, 'common/tradenodes')).forEach(f =>
  topKeys(path.join(V, 'common/tradenodes', f)).forEach(k => { if (!modNames.has(k)) geo.set(k, 'tradenode'); }));

const PROVKEYS = new Set(['province_id', 'capital', 'owns', 'owns_core_province', 'controls',
  'owns_or_non_sovereign_subject_of', 'owns_or_subject_of', 'owns_or_vassal_of', 'is_core', 'is_claim',
  'add_core', 'remove_core', 'add_claim', 'add_permanent_claim', 'remove_claim', 'cede_province',
  'province', 'target_province', 'area', 'region', 'has_discovered', 'discover_province', 'set_capital']);
const isNum = s => typeof s === 'string' && /^\d+$/.test(s);

function scan(nodes, res, parentKey, switchOn) {
  for (const n of nodes) {
    const check = t => {
      if (typeof t !== 'string' || t[0] === '"') return;
      if (/^[A-Z][A-Z0-9]{2}$/.test(t) && vanillaTags.has(t) && !KEPT.has(t) && !NOTTAG.has(t)) res.tags.add(t);
      if (geo.has(t)) res.geo.add(t);
    };
    check(n.k);
    if (typeof n.v === 'string') {
      check(n.v);
      if (n.k && PROVKEYS.has(n.k) && isNum(n.v)) res.provs.add(n.v);
    }
    if (Array.isArray(n.v)) {
      if (n.k && isNum(n.k)) {
        const weighted = parentKey === 'random_list' ||
          (parentKey === 'trigger_switch' && !(switchOn && PROVKEYS.has(switchOn)));
        if (!weighted) res.provs.add(n.k);
      }
      let on = null;
      if (n.k === 'trigger_switch') { const o = n.v.find(x => x.k === 'on_trigger'); on = o && o.v; }
      scan(n.v, res, n.k, on);
    }
  }
}

function classify(f) {
  const res = { tags: new Set(), provs: new Set(), geo: new Set() };
  scan(parseFile(f), res, null, null);
  return { tags: [...res.tags].sort(), provs: [...res.provs].sort((a, b) => a - b), geo: [...res.geo].sort(),
    generic: res.tags.size + res.provs.size + res.geo.size === 0 };
}

const out = { folders: {}, modTagRefs: {}, eventIndex: {} };
for (const d of ['events', 'decisions', 'missions', 'common/on_actions']) {
  const dir = path.join(V, d);
  out.folders[d] = fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort().map(f => ({ file: f, ...classify(path.join(dir, f)) }));
}
// event id -> file (vanilla)
for (const f of fs.readdirSync(path.join(V, 'events'))) {
  for (const n of parseFile(path.join(V, 'events', f)))
    if (Array.isArray(n.v) && /_event$/.test(n.k || '')) { const id = n.v.find(x => x.k === 'id'); if (id) out.eventIndex[id.v] = f; }
}
// vanilla tags referenced from the mod's own files (excluding the placeholder history files)
function walk(dir, acc) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc); else acc.push(p);
  }
  return acc;
}
for (const sub of ['common', 'events', 'decisions', 'history', 'missions']) {
  const p = path.join(M, sub);
  if (!fs.existsSync(p)) continue;
  for (const f of walk(p, [])) {
    if (!f.endsWith('.txt') || /is missing a history file\.txt$/.test(f)) continue;
    const toks = tokenize(read(f));
    for (const t of toks) if (vanillaTags.has(t) && !NOTTAG.has(t)) {
      const rel = path.relative(M, f).replace(/\\/g, '/');
      (out.modTagRefs[t] = out.modTagRefs[t] || new Set()).add(rel);
    }
  }
}
for (const k in out.modTagRefs) out.modTagRefs[k] = [...out.modTagRefs[k]].sort();
out.vanillaTagCount = vanillaTags.size;
out.geoCount = geo.size;
fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
for (const d in out.folders) {
  const a = out.folders[d];
  console.log(d, 'total', a.length, 'generic', a.filter(x => x.generic).length);
}
console.log('vanilla tags', vanillaTags.size, 'vanilla-only geo names', geo.size, 'events indexed', Object.keys(out.eventIndex).length);
console.log('mod refs', JSON.stringify(out.modTagRefs, null, 0).slice(0, 3000));
