# Anemoia – working rules for Claude

Anemoia is Coffy's EU4 total conversion (EU4 1.37.5). Anbennar (github.com/JayBean/Anbennar-PublicFork) is the
benchmark for structure and mechanics. Read `docs/PROJECT_NOTES.md` (or the project's
`/mnt/project-files/anemoia/PROJECT_NOTES.md`) before starting any task, and add a dated line to it when you finish.
Before writing script, read `docs/EU4_CHEATSHEET.md` (syntax, start-up rules, tag ranges, traps).

## Where things live
- PC: `C:\Users\kiera\Documents\Paradox Interactive\Europa Universalis IV\mod\anemoia_eu4` (this repo).
  Launcher descriptor `..\anemoia.mod` sits OUTSIDE the repo and must carry the same replace_path lines as
  `descriptor.mod`.
- Vanilla install (read only, never edit): `C:\Program Files (x86)\Steam\steamapps\common\Europa Universalis IV`.
- Logs: `Documents\Paradox Interactive\Europa Universalis IV\logs\error.log`; crashes in `...\crashes\`.
- GitHub: kierancoffey99-jpg/anemoia-eu4 (private). Claude can't push from the PC; Coffy runs `git push`.

## Conventions
- Tags: one letter + two digits (A01 Asterreich, G01 Nellindor, I01 Tyentia, H01 Hetarchy of Pharia, N03 Azervaten,
  S20 Karakent; formables S12 Turan, N05 Nordveldi). Never reuse a vanilla tag, and avoid the engine's letters (C, D, E, K, O, T, F00-F19, S00-S09).
- Every new key, modifier, event namespace and file name uses the `anm_` prefix (exception: culture `nellen`).
- Overriding a vanilla file = same file name in the same folder. Neutralise vanilla tags/areas/provinces
  (`always = no` in triggers, removed in effects), as `tools/devanilla/` does.
- Start-up setup goes in `common/on_actions/00_on_actions.txt` `on_startup`, as `is_triggered_only` events.
  `fire_only_once` is global (once in the world): use it only for world setup or one named tag; guard per-country
  setup with a country flag instead.
- Claims and requirements by area/region scopes, not long province lists.
- Every script key needs English localisation in `localisation/` (UTF-8 with BOM, `l_english:`).
- One feature per branch, small commits, branch off main. Merge only after Coffy's in-game test.

## Hard-won lessons
- Do NOT lower `max_provinces` in `map/default.map` below 4942 while any loaded file still references province ids
  above 722 (monuments, mercenaries, institutions, province names). It crashed the 1444 setup on 10 Dec 2026.
- A file "naming a vanilla tag somewhere" is not the same as tag-specific: core systems (elections, colonial
  nations, HRE/Pharian Empire, estates) live in such files. Clean them, don't drop them.
- Test protocol: only Anemoia enabled, start as Asterreich, 10 years at speed 5, then read error.log.
  Most error.log lines are written at load; compare counts before and after a change.
