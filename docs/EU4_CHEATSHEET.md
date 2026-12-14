# EU4 scripting cheat sheet for Anemoia

Written 14 Dec 2026 after studying the starter toolkit, `EU4_TC_MODDING_GUIDE.md` and the 14 Dec audit, and building
one practice example of each template (country, culture, religion, mission tree, events) against real Anemoia ids.
Read it with `REBUILD_PLAYBOOK.md`. Where this sheet and the toolkit comments differ, this sheet is right for Anemoia.

## Files and encodings
- Script `.txt` files: Windows-1252 (plain ASCII is safest), no BOM.
- Localisation `.yml`: UTF-8 with BOM, first line `l_english:`, entries ` key:0 "Text"` (one space indent), file name
  ends `_l_english.yml`. No plain `"` inside text. Overrides of base-game keys go in `localisation/replace/`.
- `common/on_actions/00_on_actions.txt` mixes CRLF and LF lines. Anchor text edits with `\r?\n`, and keep the line
  ending of the block you insert into.

## Syntax reminders
- `x = N` in a trigger means "at least N". "Less than" is `NOT = { x = N }`. `NOT = { A B }` means neither.
- Triggers go in `trigger`, `potential`, `allow`, `limit`. Effects go in `effect`, `immediate`, `option`, `on_convert`.
  A condition inside an effect needs `if = { limit = { ... } ... }`.
- `every_*` / `random_*` are effects, `any_*` / `all_*` are triggers. Every `every_country` needs a narrow `limit`.
- Area and region names are scopes: `east_shore_west_area = { type = all owned_by = ROOT }` (trigger) or
  `east_shore_region = { limit = { NOT = { owned_by = ROOT } } add_permanent_claim = ROOT }` (effect).

## Start-up and timing (the toolkit gets one of these wrong)
- `fire_only_once` is GLOBAL: once in the whole world, not once per country. The toolkit's comment says "once per
  country"; that is wrong. Only use it for world setup or a single named tag (`trigger = { tag = X }`).
- Per-country setup: `is_triggered_only = yes`, fired from `on_startup`, guarded by
  `NOT = { has_country_flag = anm_x_setup_done }` and setting that flag. `on_startup` also runs on every save load.
- `NOT = { is_year = 1450 }` guards (playbook 4.1) also skip the setup on a later custom start. The audit prefers
  the flag alone. Ask Coffy before changing existing ones.
- Each event needs exactly one of `is_triggered_only` or `mean_time_to_happen`, and at least one `option` (hidden
  events too). If every option has a `trigger`, one must always be true.
- Prefer a pulse to MTTH: add the id to `on_yearly_pulse` `events = { }` and put `tag`/flag first in its trigger.
- One `on_startup` block only (in `00_on_actions.txt`). Add ids to it; never make a second file with another one.

## Tags
- Letter + two digits, never a vanilla tag. The engine creates its own tags with these letters: C (colonial),
  K (client), E (estate), F00-F19 (federation), T (trade city), D (custom nation), O (observer), S00-S09 (spectator).
- **Open risk:** Anemoia uses S01-S09 for real steppe countries (Karakent is S08), inside the spectator range.
  Anbennar starts its S tags at S11. Not seen to break anything in single player yet; don't add new tags below S10.
- New country = 6 pieces: `common/country_tags` line, `common/countries/<Name>.txt`, `history/countries/TAG - Name.txt`
  (file name starts with the tag), at least one province with `owner` AND `controller`, `gfx/flags/TAG.tga`
  (128x128 32-bit), loc `TAG` and `TAG_ADJ`.

## Map facts for practice and content
- The unowned land provinces in Anemoia's interior are mostly impassable mountains (`map/climate.txt` `impassable`,
  e.g. 33, 122, 180). Never give them an owner. Pick land with `node tools/checks/province_table.js . out.json`.
- Anemoia still uses vanilla units, tech groups (`western`), `feudalism_reform`, idea groups and ruler personalities,
  so those vanilla names are valid here.

## Religions, cultures, modifiers
- Religion keys are not display names (`solarian` shows as "Solian"; see the project's faith list).
- Vanilla `00_religion.txt` still loads. Anemoia's icon frames in use: 5, 11, 12, 13, 14, 18. Any other frame is
  also a vanilla faith's icon, so a new religion looks like that faith until new art exists.
- Religion loc: group, religion, `<religion>_religion_desc`, heretic keys. `harmonized_modifier` must point at an
  event modifier with `religion = yes`.
- Culture and group keys need loc; group-level `dynasty_names` fill cultures that have none. Prefix `anm_`.
- Modifiers: always give `duration` (`-1` = permanent). Country keys in a province modifier may do nothing (the ruins
  issue). Loc `key` and optional `desc_key`.

## Missions
- Anemoia has no mission trees of its own yet (only `00_Generic_missions.txt`).
- `slot` 1-5, one non-generic series per slot per country, unique `position` within a series, no requirement loops.
  Keys `anm_<tag>_...`; every mission needs `_title` and `_desc` loc. Highlight with `provinces_to_highlight`.

## Design traps from the audit
- PU juniors also run `on_new_monarch` / `on_new_heir`: guard with `is_lesser_in_union = no`.
- A global flag set by a country that can be annexed must have a cleanup path.
- Disaster `potential` must stay true for the host until `can_end`, or the disaster vanishes without `on_end`.
- Safety nets must cover "nobody acted", not only "everybody is gone".

## Checks before asking for a test
- `node tools/checks/check.js . <files>` (braces, loc format) and `node tools/checks/xref.js . <files>` (events,
  modifiers, loc). In the cloud, xref needs the vanilla path: copy it, point `V` at a folder holding an empty
  `common/opinion_modifiers/00_opinion_modifiers.txt`.
- `mapchk.py` and `locchk.py` in the project files (`python3 -I <script> .`).
- `eu4lint` cannot run yet: it needs `pdxparse.js` and `data/eu4_rules.json`, which were not uploaded.
- Then the in-game protocol in `CLAUDE.md`.
