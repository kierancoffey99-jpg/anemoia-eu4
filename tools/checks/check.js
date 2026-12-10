// Usage: node check.js <mod root> files...  : checks brace balance, BOM on yml, and loc keys
const fs=require('fs'),path=require('path');const root=process.argv[2];let bad=0;
for(const f of process.argv.slice(3)){const b=fs.readFileSync(path.join(root,f));let t=b.toString('utf8');
 if(f.endsWith('.yml')){if(!(b[0]==0xEF&&b[1]==0xBB&&b[2]==0xBF)){console.log('NO BOM',f);bad++}
   const lines=t.replace(/^﻿/,'').split(/\r?\n/);if(lines[0].trim()!=='l_english:'){console.log('bad header',f);bad++}
   lines.slice(1).forEach((l,i)=>{if(l.trim()&&!l.trim().startsWith('#')&&!/^ [A-Za-z0-9_.\-]+:\d* ".*"\s*$/.test(l)){console.log('bad loc line',f,i+2,l);bad++}});continue}
 t=t.replace(/#[^\n]*/g,'').replace(/"[^"\n]*"/g,'""');let d=0,ln=1;for(const c of t){if(c=='\n')ln++;if(c=='{')d++;if(c=='}'){d--;if(d<0){console.log('extra } ',f,ln);bad++;d=0}}}
 if(d!==0){console.log('unbalanced',f,d);bad++}}
console.log(bad?'PROBLEMS '+bad:'ok');
