---
name: eu4-mechanic-template
description: Build one new EU4 game mechanic (faction, crisis disaster, lifespan/blood, relics, power bar) as a self-contained, mergeable feature branch with the standard file set, start-up hook, localisation and static checks. Use when asked to add a mechanic or system to an EU4 mod.
---

# Build an EU4 mechanic as a feature branch

1. Read the mod's `CLAUDE.md`, `docs/PROJECT_NOTES.md` (lore rules!) and `docs/REBUILD_PLAYBOOK.md` section 4.
2. Pick the closest formula in the playbook (4.2 factions, 4.3 crisis disaster, 4.4 lifespans and blood,
   4.5 relics and ruins). Study the matching Anbennar file if one is named in `docs/ANBENNAR_MECHANICS.md`.
3. `git checkout -b anm-<feature> main`.
4. Create only the files the formula needs, all named `anm_<feature>_*`, never appending to shared files:
   modifiers, opinions, scripted effects/triggers, cb_types + wargoal_types, disaster, events (namespace
   `anm_<feature>`), decisions, localisation (`anm_<feature>_l_english.yml`, UTF-8 BOM).
5. Hook it into `common/on_actions/00_on_actions.txt` at an anchor no other branch uses (match `\r?\n`).
6. Every mechanic needs: a guarded start-up (flag + `NOT = { is_year = 1450 }`), an end or cooldown, a safety
   exit for when the countries involved no longer exist, and AI weights on every option and decision.
7. Search for existing events that set the same thing (emperor, capital, ruler) and make them wait for yours.
8. Run `node tools/checks/check.js . <changed files>` and `node tools/checks/xref.js . <changed .txt files>`;
   fix everything they report.
9. Commit in two steps (data files, then events/decisions/localisation/on_actions), each undoable.
10. Merge into a combined test branch, add a dated line to PROJECT_NOTES.md listing what is unverified, and ask
    for the in-game test. Do not merge into main or push until the person says so.
