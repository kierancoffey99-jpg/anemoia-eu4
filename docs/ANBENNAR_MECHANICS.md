# What Anemoia can learn from Anbennar's mechanics (10 Dec 2026)

Source: the public fork at https://github.com/JayBean/Anbennar-PublicFork (branch `new-master`, EU4 1.37.5): its file
tree, its `.mod` file and a few sample files. Each idea below names the Anbennar files to study and what an Anemoia
version could be. Effort: **S** = an evening, **M** = a few sessions, **L** = a project.

## Scale, for perspective

| | Anbennar | Anemoia now |
|---|---:|---:|
| events files | 700 | 96 vanilla generic + 92 restored + 3 own |
| decisions files | 224 | 38 vanilla generic + 1 own |
| missions files | 291 | 1 (vanilla generic) |
| `common/` files | 3,717 | ~180 |
| estates | 42 (vanilla 15 + 27 own) | vanilla only |
| government mechanics (power bars) | 44 (17 vanilla + 27 own) | vanilla only |
| church aspects / personal deities files | 34 / 16 | 0 / 1 (Waltenbaum) |
| disasters | 76 | 1 own (Dark Jinn) + vanilla |

The gap is mostly content, not technique. Almost everything Anbennar does uses EU4's own systems, filled with its
own data. The exceptions are races, magic and long-lived rulers, which are built from scripted effects, variables and
events.

## 1. Foundation habits worth copying now

- **Its `.mod` replaces whole folders,** not files: `common/ideas`, `government_names`, `disasters`, `rebel_types`,
  `countries`, `mercenary_companies`, `great_projects`, `church_aspects`, `personal_deities`, `fetishist_cults`,
  `province_names`, `custom_gui`, plus `events`, `missions`, `decisions`, the history folders, `gfx/loadingscreens` and
  `tutorial`. Anemoia already replaces events/decisions/missions/history/province_names. Once Anemoia has its own
  versions of the others, switch to `replace_path` for them too and delete the de-vanilla'd copies.
  - **Quick win (S):** `replace_path="tutorial"` removes the tutorial's 42 parsing errors. `gfx/loadingscreens` lets you
    use Anemoia loading screens.
- **Same file names to override, `anb_` prefix for new files.** Anemoia does the same with `anemoia_` / `anm_`. Keep
  it up: it is what makes later vanilla patches mergeable.
- **One `scripted_triggers` / `scripted_effects` file per system** (magic, racial, adventurers, each region). Do this
  from day one instead of growing a single file.

## 2. Basic content systems (vanilla mechanics, Anemoia data). Best value first

1. **Mission trees (L, highest value).** Anbennar: `missions/` (291 files), with shared helpers in
   `scripted_triggers/02_scripted_triggers_for_mission_conditions.txt` and
   `scripted_effects/03_scripted_effects_for_mission_rewards.txt`. Anemoia: one generic tree per culture group (Northern,
   Littoral, Steppe, High Men, Elven), then one tree for each of the seven main characters. This is the single biggest
   thing that makes a total conversion feel like a game rather than a map.
2. **National and group ideas for every country (M).** Anbennar: `ideas/anb_country_ideas.txt`,
   `anb_group_ideas.txt`. Anemoia has ideas for the main characters. Add one set per culture group (the fallback every
   minor gets), then the minors that matter.
3. **Monuments (S–M).** The vanilla monuments were just emptied, so the slot is free. Anbennar:
   `great_projects/anb_monuments_*.txt` (one file per region). Anemoia: 6–10 to start, e.g. Pharia's harbour, the
   Asterian imperial seat, a Waltenbaum sacred grove, a steppe kurgan, an elven grove in Nellindor, and the Jinn Wall
   (anm_jinn.10 already makes a wall modifier in Tyeentia; it could be a monument instead).
4. **Regional mercenary companies (S).** Anbennar: `mercenary_companies/0_anb_*.txt`. Vanilla companies are now all
   local. Add Anemoia companies with `home_province` on Anemoia provinces: Pharian marines, Norse huscarls, steppe riders,
   elven rangers.
5. **Dynamic province names (S per culture group).** Anbennar: `common/province_names/` (67 files, named after
   cultures). A province's name changes with the owner's culture. Anemoia renamed 358 provinces per zone; a Pharian
   conqueror could rename Asterian towns, and back.
6. **Government reforms and names (M).** Anbennar adds its own reforms into the vanilla files
   (`government_reforms/00-06`) and replaces `government_names`. Anemoia: a Hetaireia "plutocratic merchant
   monarchy" reform with its own perks, a Pharian imperial reform, a khaganate reform for Burahan/Karakent, and Norse
   jarldom titles in `government_names`.
7. **Custom rebels and disasters (M).** Anbennar replaces `rebel_types` and `disasters` wholesale. Anemoia: rebels per
   faith (Solarian zealots, Cthonic cultists, Waltenbaum old-way risings) and a few setting disasters next to the Dark
   Jinn, e.g. a Pharian succession crisis or a Monster Deeps surge.
8. **State edicts, policies, holy orders, golden bulls, hegemons (S each).** Anbennar has its own entries in each
   (`state_edicts/` 23 files, `policies/anb_policies.txt`, `holy_orders/anb_holy_orders.txt`,
   `golden_bulls/anb_golden_bulls.txt`). These are cheap flavour: e.g. a "Ward the Deeps" edict for provinces beside
   the Monster Deeps lakes, and a Solarian holy order.
9. **New diplomatic actions (M).** Anbennar: `new_diplomatic_actions/` (38 files: tributaries, spheres of influence,
   promotions). Anemoia: a Hetaireia "trade charter" for Pharian city-states, an Asterian "summons of the marches"
   for Akrosmark's march subjects.

## 3. Faith mechanics (Anemoia already has five faiths)

Anbennar gives almost every religion a vanilla "religious mechanic" with its own data:
`church_aspects/` (Protestant-style), `personal_deities/` (Hindu-style, which Anemoia already uses for Waltenbaum),
`fetishist_cults/`, `fervor/`, plus patriarch-style and harmony-style mechanics.

| Faith | Mechanic to borrow | Effort |
|---|---|---|
| Solarian | church aspects (church power), or fervor | S–M |
| Lunarium | fervor, or the harmony-style syncretism | S–M |
| Waltenbaum | personal deities already exist; add events for the six deities | S |
| Vorfahrin | patriarch rites exist; add ancestor-worship style aspects (Anbennar: `anb_ancestor_worship`, `anb_elven_forebears`) | S |
| Cthonic | fetishist cults (spirits of the desert), tied to the Dark Jinn disaster | S–M |

## 4. Niche systems that make Anbennar distinctive

Only worth it if they fit Anemoia's world. They are listed by how well they seem to fit.

1. **Long-lived rulers for elves (M).** Anbennar: `scripted_effects/anb_define_long_lived_heir_effects.txt`. It
   stores a birth date in a variable and defines heirs and rulers at ages that fit a race's lifespan, with
   `RacialPopEvents` / `anb_racial_pop_events_elven.txt` behind it. Anemoia has an Elven culture group (Nellen, Sidhean)
   in Nellindor. A simple version: when an elven country gets a new heir or ruler (on_actions), re-define it with a
   younger age, and give elven countries `heir_chance` and legitimacy modifiers.
2. **New estates (M each).** Anbennar adds 27, e.g. `estates/97_mages.txt` (trigger, loyalty/influence modifiers,
   privileges in `estate_privileges/estate_*_privileges.txt`, agendas, an estate disaster). The pattern is the vanilla
   estate pattern, so it is safe to copy. Anemoia ideas: a Hetaireia merchant-guild estate (the plutocrats), elven
   Elders for Nellindor, Jinn-binders for Cthonic countries, and a jarls' Thing for the Norse.
3. **Government mechanics (power bars) (S–M each).** Anbennar: `government_mechanics/anb_*.txt` (27 own). The smallest,
   `anb_adventurer_unity.txt` (~60 lines), is a single power bar from 0 to 100 that gives tax, manpower recovery and
   cheaper land maintenance, plus one interaction that buys unity with military power. It is a clean template.
   Anemoia: imperial authority for the Hetaireia's Pharian crown, a Saga/glory bar for the Norse, a Jinn-dread bar
   for steppe countries.
4. **Race and tolerance (L).** Anbennar: `scripted_triggers/anb_scripted_triggers_racial.txt` (346 KB),
   `scripted_effects/anb_scripted_effects_for_racial_tolerances.txt`, `Tolerance*.txt` events and per-race units. This is
   heavy machinery for a world with 20 races. With humans (High Men and others) and elves, a much lighter version
   would do: a country modifier for "elven tolerance", and a couple of events.
5. **Seasonal effects (S).** Anbennar: `scripted_effects/seasonal_scripted_effects.txt` (4 KB). Yearly modifiers by
   season. Northern winters for Waltenbaum lands would be a cheap, atmospheric fit.
6. **Region-wide calamities (M).** Anbennar: `anb_scripted_effects_for_deathwinds.txt` (11 KB), a recurring storm
   system with events. Anemoia: Monster Deeps surges on lake-shore provinces, or sandstorms tied to the Dark Jinn.
7. **Adventurer companies and spawnable countries (L).** Anbennar: `AdventurerSpawnables.txt`, `estate_adventurers`,
   `government_mechanics/anb_adventurer_unity.txt`. Only fits if Anemoia has an untamed region to settle (the 38
   wastelands?).
8. **Magic and artifice (L).** Anbennar: `estates/97_mages`, `99_artificers`, `Magic*.txt` events,
   `anb_scripted_effects_for_magic.txt`, `ArtificeResearch.txt`. This only fits if magic is part of Anemoia's world:
   Coffy to decide.

## 5. Suggested order

1. Quick wins: `replace_path` tutorial and loading screens; monuments; regional mercenaries; seasonal winters.
2. Culture-group ideas and generic mission trees for each culture group.
3. One faith mechanic per faith (table in section 3).
4. Main-character mission trees and reforms, one character at a time (Asterreich first, since it is the bookmark
   lead).
5. Niche systems that fit the world: long-lived elves, a Hetaireia estate, one power bar.
