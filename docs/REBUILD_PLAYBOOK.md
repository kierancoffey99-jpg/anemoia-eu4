# Rebuild playbook: an Anbennar-style total conversion from the ground up

Written 10 Dec 2026, after taking Anemoia from v0.38 to "vanilla removed" plus four custom mechanics, all tested in
game. Use this for a full rebuild of Anemoia (or any EU4 total conversion). It records what worked, the order
to do things in, reusable formulas for mechanics, and the mistakes that cost a launch.

Companion files: `CLAUDE.md` (working rules), `docs/ANBENNAR_MECHANICS.md` (what to borrow from Anbennar),
`docs/vanilla_audit.md` (what was removed and why), `tools/devanilla/` and `tools/checks/` (scripts).

---

## 1. The order of a rebuild

Build in layers; never start a layer until the one beneath it loads cleanly in game.

1. **Skeleton (one evening).** Descriptor with every `replace_path` from the start (section 2), the four special
   tags (REB, PIR, NAT, PAP) in `common/country_tags/00_countries.txt`, an empty `on_actions` of your own.
   Test: the game reaches the main menu.
2. **Map.** `provinces.bmp` + `definition.csv`, `default.map`, positions, terrain, climate, areas, regions,
   superregions, continents, trade nodes. Keep the canvas at the vanilla size (5632 x 2048): 6912 x 2560 crashed.
   Test: a new game starts and every province can be clicked.
3. **History.** Countries, provinces, diplomacy, wars, one bookmark. Test: 10 years at speed 5 without a crash.
4. **Identity data.** Cultures, religions, tech groups, government reforms and names, ideas. These are lists that
   everything later refers to, so fix their keys before writing any script.
5. **Start-up script.** Everything that must be true on day one, done in `on_startup` (section 4.1).
6. **Systems,** one per branch: parties, disasters, races and dynasties, relics and ruins, estates, power bars.
7. **Content:** missions, events, decisions per country and region. This is most of the work and it never ends.

## 2. Cut vanilla out on day one

Patching vanilla away afterwards was the most expensive part of this project (two branches, ~200 files, one crash).
In a rebuild, do it before writing anything else.

- **`replace_path` in BOTH descriptors** (`descriptor.mod` inside the folder and `../anemoia.mod` in the launcher
  folder; the launcher reads the outer one). Anbennar's set: `events`, `decisions`, `missions`, `history/*`,
  `common/ideas`, `common/government_names`, `common/disasters`, `common/rebel_types`, `common/countries`,
  `common/mercenary_companies`, `common/great_projects`, `common/church_aspects`, `common/personal_deities`,
  `common/fetishist_cults`, `common/province_names`, `common/custom_gui`, `gfx/loadingscreens`, `tutorial`.
- **Tag list:** override `common/country_tags/00_countries.txt` with only REB, PIR, NAT, PAP. Tags that exist only
  in history files with no tag entry spawn broken countries.
- **Do not `replace_path` folders whose vanilla files hold core systems** (`common/on_actions`,
  `common/scripted_effects`, `common/scripted_triggers`, estates, colonial nations, the HRE, elections). Copy those
  files under the same names and strip the vanilla tags out instead (`tools/devanilla/`). A file that *names* a
  vanilla tag is not necessarily tag-specific.
- **Religions:** keep vanilla's loaded underneath only if you must; better, give every faith your own key and
  comment out vanilla's file, as Anbennar does.

## 3. Hard-won lessons (each one cost a launch or a debugging session)

| Lesson | What happened |
|---|---|
| `max_provinces` must cover every province id any loaded file names | Lowering it to 723 while monuments, mercenaries, institutions and province names still named ids up to 4941 crashed the 1444 setup (EXCEPTION_ACCESS_VIOLATION after "Executing History"). Empty those files first, then lower it. |
| Map canvas stays 5632 x 2048 | A bigger canvas crashed on startup. |
| Two descriptors | Only the outer `.mod` is read by the launcher; a `replace_path` in only one of them silently does nothing. |
| Mixed line endings | Base-game files copied in are CRLF, new files LF. Both load, but text-anchored edits must match either (`\r?\n`). |
| Localisation needs a UTF-8 BOM and ` key:0 "text"` lines | Without the BOM the whole file is ignored. `tools/checks/check.js` catches it. |
| `on_startup` also fires when a save is loaded | Guard every start-up event with a flag (`NOT = { has_country_flag = x_setup_done }`) and `NOT = { is_year = 1450 }`. |
| `fire_only_once` is global, not per country | Use it for one-shot world setup (placing ruins); use a country flag for per-country setup. |
| `prerequisites` casus belli are automatic | They appear and vanish with flags. Prefer them to `add_casus_belli` for anything tied to a state (party membership, an open crisis). |
| Shared files cause merge conflicts | Each feature's casus belli, war goals, modifiers and localisation go in their own `anm_<feature>_*` files. Only `on_actions` is shared, and each branch inserts its lines at a different anchor. |
| Safety-net events can undo a mechanic | The "crown returns to Pharia" event would have taken the crown back after a succession war. When a mechanic changes who holds something, search for every event that also sets it. |
| Test protocol | Only the mod enabled, start as the bookmark lead, 10 years at speed 5, then read `error.log`. Most of error.log is written at load: compare line counts before and after a change, not the absolute number. |

Verified in game (10 Dec 2026), so they can be relied on:
- `add_ruler_personality = immortal_personality` stops natural death of a ruler; `remove_ruler_personality` restores it.
- `define_consort = { name = "X" female = yes culture = c religion = r country_of_origin = TAG }` works.
- `ruler_culture = <culture>` and `consort_culture = <culture>` take a culture key (not a group).

## 4. Formulas: reusable mechanic templates

Every mechanic below is one branch with this file set (replace `feature` with the feature's name):

```
common/event_modifiers/anm_feature_modifiers.txt
common/opinion_modifiers/anm_feature_opinions.txt        (if it changes opinions)
common/scripted_effects/anm_feature_effects.txt           (join/leave/resolve effects)
common/scripted_triggers/anm_feature_triggers.txt         (who counts as X)
common/cb_types/anm_feature_cb_types.txt + wargoal_types/anm_feature_wargoal_types.txt (if it makes wars)
common/disasters/anm_feature.txt                          (if it is a crisis)
events/anm_feature_events.txt                             (namespace anm_feature)
decisions/anm_feature_decisions.txt
localisation/anm_feature_l_english.yml                    (UTF-8 BOM)
+ hook lines in common/on_actions/00_on_actions.txt
```

### 4.1 Start-up setup
```
# on_actions: on_startup = { events = { anm_feature.1 } }
country_event = {
	id = anm_feature.1  hidden = yes  is_triggered_only = yes
	trigger = { NOT = { has_country_flag = anm_feature_setup_done } NOT = { is_year = 1450 } <who> }
	option = { set_country_flag = anm_feature_setup_done  <effects> }
}
```
For world setup (placing things on provinces) add `fire_only_once = yes` and a global flag.

### 4.2 Factions / parties (Sun and Moon)
- **State:** a country flag per faction (`anm_sun_party`), a leader flag, a permanent member modifier.
- **Join/leave effects** apply opinion modifiers both ways with `every_country` + `add_opinion` / `reverse_add_opinion`,
  and the reverse with `remove_opinion` / `reverse_remove_opinion`. Opinion modifiers without decay last until removed.
- **Rivalry:** a `prerequisites` casus belli valid while ROOT and FROM hold opposite flags.
- **Leaderless party:** an MTTH event picks a new leader, weighted to the holder of the banner city.
- **End condition that the map can reach:** "a member of A holds B's banner city at peace", plus a date fallback.
  Comparing faction strength with variables is possible but fragile; a city on the map is simple and visible.
- **End effects:** set a global `ended` flag first, then send each member a result event that applies the outcome
  and calls the leave effect.

### 4.3 Crisis disaster (Pharian Succession)
- `potential`: who can have it, plus a cooldown (`had_global_flag = { flag = x_last days = 18250 }`).
- `can_start`: the weak condition (no heir, weak heir, regency, low legitimacy). `can_stop`: the cure.
- `progress`: summed factors, each a cause; one negative factor for strength.
- `on_start` event sets a global `active` flag, marks the defender, invites claimants; claimants that accept get a
  flag and a `prerequisites` casus belli against the defender.
- **Three exits, always:** the challenger wins (holds the prize at peace), the defender holds out (N years with
  the cure), and a time-out (20 years). Plus a safety exit when nobody on either side exists any more.
  `can_end` = the `active` flag is gone. One resolve effect clears every flag.

### 4.4 Lifespans and blood (elves, the pure line)
- Classify at birth in `on_new_heir` and store it as a **country flag** (`heir_blessed` / `heir_mad`); clear it in
  `on_heir_death`; convert it to a **ruler modifier** in `on_new_monarch` (ruler modifiers end with the ruler).
- Long life: `immortal_personality` plus a variable countdown in `on_yearly_pulse`; when it reaches 0, remove the
  personality and add a ruler modifier with `monarch_lifespan = -0.9` (the fading).
- Conditions that hold "while true" (an elven consort) are **triggered modifiers**, not events.

### 4.5 Relics and ruins
- Place sites at start with a scripted effect taking a parameter (`anm_place_ruin_site_effect = { site = x }`):
  a province flag naming the site plus a visible "buried" modifier.
- A decision starts the work: cost, a temporary "underway" modifier, and
  `province_event = { id = x days = 730 }` to resolve it.
- The resolve event rolls a `random_list` of outcome events: great find (grant the site's own modifier through an
  if/else_if chain on the flag), partial (money, site stays), and a risk with a choice.
- Chance discoveries: an MTTH country event with a global cooldown flag (at most one per decade worldwide).

### 4.6 Lore rule for magic (Anemoia)
Magic is never wielded. It appears as omens (sky events for whole factions), blessings and curses in the blood
(heir classification), and echoes from the other side (ruin risks). When borrowing an Anbennar magic system, keep
its *structure* (who is affected, how often, what it costs) and drop the controls.

## 5. Checks before every test

```
node tools/checks/check.js . $(git diff main --name-only)
node tools/checks/xref.js  . $(git diff main --name-only -- '*.txt')
```
Then the in-game protocol (section 3). Keep a branch per feature and a combined test branch
(`anm-four-mechanics` style) so one launch tests everything and any feature can still be dropped.

## 6. What to do differently in the rebuild

- Use `on_startup` and scripted effects from the start; no 1-day MTTH setup events.
- Use areas and regions, not province lists, for claims, formables and triggers (`anm_in_old_pharian_lands`).
- Decide the lore rules (races, magic, faiths) before any mechanics; write them in `PROJECT_NOTES.md`.
- Give every culture group ideas and a generic mission tree before any country-specific content.
- Keep one scripted_effects and one scripted_triggers file per system, named after it.
