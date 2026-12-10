// De-vanilla a base-game common/ file: neutralise references to vanilla tags, vanilla-only map names and vanilla
// province ids, keeping the runtime meaning (those things never exist in Anemoia, so triggers on them are false and
// effects on them do nothing).
//   trigger context: the reference becomes `always = no`
//   effect context : the reference is removed
//   a parameter of a call (has_opinion = { who = FRA }, give_claims = { area = x }) -> the whole call is treated
// Usage: node devanilla.js <V> <M> <relPathUnderCommon> [--write] [--default=trigger|effect]
const fs = require('fs');
const path = require('path');
const { read, parse, refData } = require('./pdx.js');
const args = process.argv.slice(2);
const [V, M, REL] = args;
const WRITE = args.includes('--write');
const defArg = (args.find(a => a.startsWith('--default=')) || '').split('=')[1] || null;
const { tags, geo } = refData(V, M);

const TRIG = new Set(['limit', 'trigger', 'potential', 'allow', 'is_valid', 'can_start', 'can_stop', 'can_end', 'can_select',
  'can_embrace', 'can_upgrade', 'condition', 'visible', 'is_visible', 'requirements', 'ai_will_do', 'chance', 'can_use',
  'possible', 'prerequisites', 'will_accept', 'provinces_to_highlight', 'is_shown', 'can_be_given', 'can_revoke', 'can_take',
  'can_raise', 'modifier', 'happened', 'history', 'task_requirements', 'nation_designer_trigger', 'tooltip_potential', 'prerequisites_self', 'allowed_provinces', 'objectives', 'can_use_modifiers_trigger', 'can_upgrade_trigger', 'major_trigger', 'ai_weight', 'is_allowed', 'valid_for_subject', 'can_end_trigger', 'can_have', 'can_appoint',
  'can_finish', 'can_create', 'can_keep', 'keep_trigger', 'is_enabled', 'can_add', 'can_activate', 'can_be_moved',
  'build_trigger', 'can_build', 'can_use_trigger', 'kick_out_trigger', 'can_kick_out', 'can_be_enacted', 'enabled',
  'upgrade_trigger', 'potential_on_load', 'can_be_used', 'can_select_trigger', 'trigger_to_be_valid', 'ai_acceptance',
  'progress', 'can_enact', 'can_revoke_trigger', 'hidden_trigger', 'has_dlc_trigger', 'can_cancel', 'can_start_incident',
  'is_capital_trigger', 'ai_chance', 'can_join', 'available', 'can_complete', 'can_upgrade_trigger', 'loyalty', 'influence']);
const EFF = new Set(['effect', 'on_start', 'on_end', 'on_activation', 'on_deactivation', 'on_granted', 'on_revoked', 'on_invalid',
  'on_enacted', 'immediate', 'option', 'after', 'on_completed', 'hidden_effect', 'on_monthly', 'on_yearly', 'on_add', 'on_remove',
  'on_upgrade', 'on_downgrade', 'on_won', 'on_lost', 'on_complete', 'on_cancel', 'on_success', 'on_failure', 'on_expire',
  'on_invalid_revoked', 'on_granted_province', 'on_revoked_province', 'on_invalid_province', 'on_upgraded', 'on_destroyed',
  'on_built', 'on_obtained', 'on_lost_ownership', 'on_won_effect', 'on_lost_effect', 'on_end_effect', 'on_start_effect',
  'on_enabled', 'on_disabled', 'on_finished', 'on_triggered', 'on_destroy', 'removed_effect', 'on_promotion',
  'on_demotion', 'on_spawn', 'on_ended', 'executive', 'on_agenda_completed', 'on_agenda_failed', 'fail_effect',
  'pre_effects', 'post_effects', 'on_selected', 'on_accept', 'on_decline', 'on_merge']);
const LOGIC = /^(AND|OR|NOT|if|else|else_if|any_\w+|every_\w+|all_\w+|random_\w+|owner|controller|capital_scope|ROOT|FROM|PREV|THIS|FROMFROM|PREVPREV|FROMFROMFROM|emperor|overlord|custom_trigger_tooltip|calc_true_if|while|tooltip|event_target:\w+|lowest_\w+|highest_\w+|colonial_parent|strongest_trade_power|most_province_trade_power|home_trade_node|location|trade_company_scope|area_for_scope_province|region_for_scope_province|religious_school|subject_\w+|[A-Z][A-Z0-9]{2}|\d+|\w+_(area|region|superregion)|trigger_switch|random_list)$/;
const PROVKEYS = new Set(['province_id', 'owns', 'owns_core_province', 'controls', 'owns_or_non_sovereign_subject_of',
  'owns_or_vassal_of', 'owns_or_subject_of', 'capital', 'has_discovered', 'add_permanent_claim', 'add_core', 'add_claim',
  'target_province', 'discover_province', 'set_capital']);
const isNum = s => typeof s === 'string' && /^\d+$/.test(s);
const isTag = s => !process.env.MISSIONS && tags.has(s);
const missions = new Set(process.env.MISSIONS ? fs.readFileSync(process.env.MISSIONS, 'utf8').split(/\r?\n/).filter(Boolean) : []);
const ONLY_MISSIONS = !!process.env.MISSIONS;
const isGeo = s => !ONLY_MISSIONS && geo.has(s);

const MODROOT = args.includes('--modroot');
const VANROOT = args.includes('--vanroot');
const file = VANROOT ? path.join(V, REL) : MODROOT ? path.join(M, REL) : path.join(args.includes('--from-mod') ? M : V, 'common', REL);
const src = read(file);
const root = parse(src);
const folder = (MODROOT || VANROOT) ? (REL.startsWith('common/') ? REL.split('/')[1] : REL.split('/')[0]) : REL.split('/')[0];
const DATA_TOP = new Set(['client_states', 'country_colors', 'revolt_triggers', 'historial_lucky.txt']);
const folderDefault = defArg || ({ scripted_triggers: 'trigger', scripted_effects: 'effect', on_actions: 'effect' })[folder] || null;

function context(n) {
  for (let a = n.parent; a && a.k !== '#root'; a = a.parent) {
    if (TRIG.has(a.k)) return 'trigger';
    if (EFF.has(a.k)) return 'effect';
  }
  return folderDefault;
}
const isTop = n => n.parent && n.parent.k === '#root';
// is `b` a call/parameter block (not a logic/scope block or a definition)?
function isParamBlock(b) {
  if (!b || b.k === '#root' || !b.k) return false;
  if (isTop(b)) return false;
  if (TRIG.has(b.k) || EFF.has(b.k) || LOGIC.test(b.k) || /^(and|or|not|from|root|prev|this|if|else|else_if|unit_owner)$/i.test(b.k)) return false;
  return true;
}
const actions = []; // {node, act: 'false'|'remove', why}
const unknown = [];
function hit(n, why) {
  let target = n;
  if (n.parent && n.parent.k === 'trigger_switch') { actions.push({ node: n, act: 'remove', why }); return; }
  if (typeof n.v === 'string' && isParamBlock(n.parent)) target = n.parent;
  const ctx = context(target);
  if (!ctx) {
    if (n.k === 'primary' && why === 'tag') { actions.push({ node: n, act: 'remove', why: 'data' }); return; }
    if (DATA_TOP.has(folder)) { let t = n; while (!isTop(t)) t = t.parent; actions.push({ node: t, act: 'remove', why: 'data' }); return; }
    unknown.push({ n, why }); return;
  }
  actions.push({ node: target, act: ctx === 'trigger' ? 'false' : 'remove', why });
}
function visit(n) {
  if (Array.isArray(n.v)) {
    if (n.k && (isTag(n.k) || isGeo(n.k))) { hit(n, isTag(n.k) ? 'tag' : 'geo'); return; }
    if (!ONLY_MISSIONS && n.k && isNum(n.k) && !isTop(n) && n.parent.k !== 'random_list' &&
        !(n.parent.k === 'trigger_switch' && !(n.parent.v.find(x => x.k === 'on_trigger') && PROVKEYS.has(n.parent.v.find(x => x.k === 'on_trigger').v)))) {
      const ctx = context(n); if (ctx) { hit(n, 'prov'); return; }
    }
    n.v.forEach(visit);
    return;
  }
  if (typeof n.v !== 'string' || n.bare) {
    if (n.bare && (isTag(n.v) || isGeo(n.v))) unknown.push({ n, why: 'bare' });
    return;
  }
  if (/^(localisation_key|name|desc|title|custom_tooltip|tooltip|picture)$/.test(n.k)) return;
  if (missions.has(n.v) && n.k === 'mission_completed') hit(n, 'mission');
  else if (isTag(n.v)) hit(n, 'tag');
  else if (isGeo(n.v)) hit(n, 'geo');
  else if (!ONLY_MISSIONS && n.k && PROVKEYS.has(n.k) && isNum(n.v) && context(n)) hit(n, 'prov');
  else if (n.k === 'on_trigger') { /* trigger_switch selector */ }
}
root.v.forEach(visit);

// keep outermost actions only
const acts = actions.filter(a => !actions.some(b => b !== a && b.node.s <= a.node.s && b.node.e >= a.node.e && (b.node.s < a.node.s || b.node.e > a.node.e)));
const uniq = [...new Map(acts.map(a => [a.node.s + ':' + a.node.e, a])).values()].sort((a, b) => b.node.s - a.node.s);
let out = src;
for (const a of uniq) {
  const { s, e } = a.node;
  if (a.act === 'false') { out = out.slice(0, s) + 'always = no' + out.slice(e); continue; }
  const ls = out.lastIndexOf('\n', s - 1) + 1;
  let le = out.indexOf('\n', e); if (le < 0) le = out.length;
  if (/^[ \t]*$/.test(out.slice(ls, s)) && /^[ \t]*\r?$/.test(out.slice(e, le))) out = out.slice(0, ls) + out.slice(le + 1);
  else out = out.slice(0, s) + out.slice(e);
}
// sanity: braces balanced and the result still parses to the same top-level keys
const bal = t => { const s2 = t.replace(/"[^"\n]*"/g, '').replace(/#[^\n]*/g, ''); return (s2.match(/\{/g) || []).length - (s2.match(/\}/g) || []).length; };
if (bal(out) !== bal(src)) { console.error('BRACE MISMATCH', REL); process.exit(2); }
const k1 = root.v.map(n => n.k).join(','), k2 = parse(out).v.map(n => n.k).join(',');
const removedTop = uniq.filter(a => isTop(a.node) && a.act === 'remove').length;
if (k1 !== k2 && !removedTop) { console.error('TOP-LEVEL KEYS CHANGED', REL); process.exit(2); }
const by = {}; uniq.forEach(a => { const k = a.act + ':' + a.why + (a.node.k && typeof a.node.v !== 'string' && !isTag(a.node.k) && !isGeo(a.node.k) && !isNum(a.node.k) ? '@' + a.node.k : ''); by[k] = (by[k] || 0) + 1; });
console.log(REL, JSON.stringify(by), 'unknown:', unknown.length);
unknown.slice(0, +(process.env.SHOWUNK || 8)).forEach(u => {
  const chain = []; for (let a = u.n.parent; a && a.k !== '#root'; a = a.parent) chain.push(a.k);
  console.log('   ?', u.why, `${u.n.k} = ${typeof u.n.v === 'string' ? u.n.v : '{..}'}`, ' <- ', chain.slice(0, 5).join(' < '));
});
if (WRITE) {
  const dst = (MODROOT || VANROOT) ? path.join(M, REL) : path.join(M, 'common', REL);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, out, 'latin1');
}
