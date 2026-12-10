const fs=require('fs');const path=require('path');
const root=process.argv[2];
const strip=s=>s.replace(/#[^\n]*/g,'');
function blocks(file){const t=strip(fs.readFileSync(path.join(root,file),'utf8'));const re=/([a-z_0-9]+)\s*=\s*\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g;const out={};let m;while((m=re.exec(t))){out[m[1]]=m[2];}return out;}
const areas=blocks('map/area.txt');const p2a={};for(const[a,b] of Object.entries(areas)){for(const n of (b.match(/\b\d+\b/g)||[]))p2a[n]=a;}
const regs=blocks('map/region.txt');const a2r={};for(const[r,b] of Object.entries(regs)){const am=b.match(/areas\s*=\s*\{([^}]*)\}/);if(am)for(const a of am[1].trim().split(/\s+/))if(a)a2r[a]=r;}
const names={};for(const f of fs.readdirSync(path.join(root,'localisation/replace'))){const t=fs.readFileSync(path.join(root,'localisation/replace',f),'utf8');for(const m of t.matchAll(/^\s*PROV(\d+):\d*\s*"([^"]*)"/gm))names[m[1]]=m[2];}
const prov={};for(const f of fs.readdirSync(path.join(root,'history/provinces'))){const id=f.match(/^(\d+)/)[1];const t=strip(fs.readFileSync(path.join(root,'history/provinces',f),'utf8'));const g=k=>{const m=t.match(new RegExp('^\\s*'+k+'\\s*=\\s*(\\S+)','m'));return m?m[1]:''};prov[id]={id,name:names[id]||f,owner:g('owner'),culture:g('culture'),religion:g('religion'),hre:/hre\s*=\s*yes/.test(t),area:p2a[id],region:a2r[p2a[id]],dev:(+g('base_tax')||0)+(+g('base_production')||0)+(+g('base_manpower')||0),goods:g('trade_goods'),cot:g('center_of_trade')};}
fs.writeFileSync(process.argv[3],JSON.stringify(prov));
