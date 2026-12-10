const fs=require('fs'),path=require('path');const root=process.argv[2];
const rd=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/^\uFEFF/,'');
const ls=d=>fs.existsSync(path.join(root,d))?fs.readdirSync(path.join(root,d)).map(f=>d+'/'+f):[];
const strip=t=>t.replace(/#[^\n]*/g,'');
// loc
const loc=new Set();for(const f of ls('localisation').filter(f=>f.endsWith('.yml')).concat(ls('localisation/replace')))for(const m of rd(f).matchAll(/^ ([A-Za-z0-9_.\-]+):\d* "/gm))loc.add(m[1]);
// events
const evIds=new Set();for(const f of ls('events'))for(const m of strip(rd(f)).matchAll(/\bid\s*=\s*([A-Za-z0-9_.]+)/g))evIds.add(m[1]);
const newFiles=process.argv.slice(3);let bad=0;const miss=(w,k)=>{console.log('MISSING',w,k);bad++};
const effects=new Set(),triggers=new Set();for(const f of ls('common/scripted_effects'))for(const m of strip(rd(f)).matchAll(/^([a-z_0-9]+)\s*=\s*\{/gm))effects.add(m[1]);
for(const f of ls('common/scripted_triggers'))for(const m of strip(rd(f)).matchAll(/^([a-z_0-9]+)\s*=\s*\{/gm))triggers.add(m[1]);
const mods=new Set();for(const f of ls('common/event_modifiers').concat(ls('common/triggered_modifiers')))for(const m of strip(rd(f)).matchAll(/^([a-z_0-9]+)\s*=\s*\{/gm))mods.add(m[1]);
const ops=new Set();for(const f of ls('common/opinion_modifiers'))for(const m of strip(rd(f)).matchAll(/^([a-z_0-9]+)\s*=\s*\{/gm))ops.add(m[1]);
const V='C:/Program Files (x86)/Steam/steamapps/common/Europa Universalis IV';
const vop=fs.readFileSync(V+'/common/opinion_modifiers/00_opinion_modifiers.txt','utf8');
for(const f of newFiles){const t=strip(rd(f));
 // event references
 for(const m of t.matchAll(/(?:country_event|province_event)\s*=\s*\{\s*id\s*=\s*([A-Za-z0-9_.]+)/g))if(!evIds.has(m[1]))miss('event',m[1]+' in '+f);
 for(const m of t.matchAll(/on_(?:start|end)\s*=\s*([A-Za-z0-9_.]+)/g))if(!evIds.has(m[1]))miss('event',m[1]);
 for(const m of t.matchAll(/\b\d+\s*=\s*(anm_[a-z_]+\.\d+)/g))if(!evIds.has(m[1]))miss('event',m[1]);
 for(const m of t.matchAll(/\b(anm_[a-z0-9_]+)\s*=\s*(yes|\{\s*site)/g)){const k=m[1];if(!effects.has(k)&&!triggers.has(k))miss('scripted',k+' in '+f)}
 for(const m of t.matchAll(/(?:name|has_country_modifier|has_ruler_modifier|has_province_modifier|remove_country_modifier|remove_province_modifier)\s*=\s*(anm_[a-z0-9_]+)(?![.a-z0-9_])/g)){const k=m[1];if(!mods.has(k))miss('modifier',k+' in '+f)}
 for(const m of t.matchAll(/(?:add_opinion|remove_opinion|reverse_add_opinion|reverse_remove_opinion|has_opinion_modifier)\s*=\s*\{[^}]*modifier\s*=\s*([a-z0-9_]+)/g)){const k=m[1];if(!ops.has(k)&&!new RegExp('^'+k+' = ','m').test(vop))miss('opinion',k)}
 // loc for events
 if(f.startsWith('events/'))for(const m of t.matchAll(/\b(title|desc|name)\s*=\s*([A-Za-z0-9_.]+)/g)){if(m[1]==='name'&&!/\./.test(m[2]))continue;if(!loc.has(m[2]))miss('loc',m[2])}
 for(const m of t.matchAll(/tooltip\s*=\s*([A-Za-z0-9_.]+)/g))if(!loc.has(m[1]))miss('loc',m[1]);
 if(f.startsWith('decisions/'))for(const m of t.matchAll(/^\t([a-z0-9_]+)\s*=\s*\{/gm)){for(const s of ['_title','_desc'])if(!loc.has(m[1]+s))miss('loc',m[1]+s)}
 if(/event_modifiers|triggered_modifiers|opinion_modifiers|disasters|cb_types|wargoal_types/.test(f))for(const m of t.matchAll(/^([a-z0-9_]+)\s*=\s*\{/gm)){if(!loc.has(m[1]))miss('loc',m[1])}
 for(const m of t.matchAll(/war_name\s*=\s*([A-Z_]+)/g))if(!loc.has(m[1]))miss('loc',m[1]);
}
console.log(bad?'PROBLEMS '+bad:'xref ok');
