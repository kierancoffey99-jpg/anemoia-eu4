const fs=require('fs'),path=require('path');const {read,parse,refData}=require('./pdx.js');
const [,,V,M,list]=process.argv;const {tags,geo}=refData(V,M);let tot=0;
for(const rel of fs.readFileSync(list,'utf8').split(/\r?\n/).filter(Boolean)){
 const f=path.join(M,'common',rel); if(!fs.existsSync(f)) {console.log('MISSING',rel);continue;}
 let n=0; const ex=new Set(); const visit=x=>{ for(const t of [x.k, typeof x.v==='string'?x.v:null]) if(t&&(tags.has(t)||geo.has(t))){n++;ex.add(t);} if(Array.isArray(x.v)) x.v.forEach(visit); };
 parse(read(f)).v.forEach(visit); if(n) console.log(rel,n,[...ex].slice(0,8).join(' ')); tot+=n; }
console.log('remaining vanilla refs:',tot);
