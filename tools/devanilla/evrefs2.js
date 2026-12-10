const fs=require('fs'),path=require('path');const {read,parse}=require('./pdx.js');
const [,,V,M]=process.argv; const audit=require('./audit.json');
function walk(d,a){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name); if(e.isDirectory()) walk(p,a); else if(p.endsWith('.txt')) a.push(p);} return a;}
const present=new Set(fs.readdirSync(path.join(M,'events')));
const srcs=[];
for(const f of walk(path.join(M,'common'),[])) srcs.push(['mod:'+path.relative(M,f).replace(/\\/g,'/'),f]);
for(const f of walk(path.join(V,'common'),[])){const rel=path.relative(V,f).replace(/\\/g,'/'); if(!fs.existsSync(path.join(M,rel))) srcs.push(['van:'+rel,f]);}
for(const d of ['events','decisions','missions']) for(const f of fs.readdirSync(path.join(M,d))) srcs.push(['mod:'+d+'/'+f,path.join(M,d,f)]);
srcs.push(['orig:on_actions',path.join(V,'common/on_actions/00_on_actions.txt')]);
const byFile={};
for(const [lab,f] of srcs){ const src=read(f).replace(/#[^\n]*/g,'');
  for(const id of new Set(src.match(/[A-Za-z_][A-Za-z0-9_]*\.\d+/g)||[])){ const vf=audit.eventIndex[id]; if(!vf||present.has(vf)) continue;
    byFile[vf]=byFile[vf]||{ids:new Set(),from:new Set()}; byFile[vf].ids.add(id); byFile[vf].from.add(lab.replace(/^(\w+:[^/]+(\/[^/]+)?).*/,'$1')); } }
const spec=Object.fromEntries(audit.folders.events.map(x=>[x.file,x]));
const rows=Object.entries(byFile).filter(([vf])=>!/^flavou?r/i.test(vf)).sort((a,b)=>b[1].ids.size-a[1].ids.size);
for(const [vf,o] of rows){const s=spec[vf]; console.log(String(o.ids.size).padStart(4), vf.padEnd(44), `t${s.tags.length} p${s.provs.length} g${s.geo.length}`, '<-', [...o.from].join(',').slice(0,140));}
console.log('non-flavor referenced files:',rows.length);
