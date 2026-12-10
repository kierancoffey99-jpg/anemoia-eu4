# Anemoia project notes (started 9 Dec 2026)

Working notes for whoever (Coffy or Claude) picks the mod up next. README.md "Current state" describes the mod's
content; this file describes how the project is run.

## Goal
Build Anemoia into a full total conversion, using Anbennar (https://github.com/JayBean/Anbennar-PublicFork) as the
benchmark: its own tags, events, decisions, missions and on_actions, with base-game content removed rather than
left loading underneath.

## Setup
- Mod folder: `Documents/Paradox Interactive/Europa Universalis IV/mod/anemoia_eu4` (this git repo).
- Launcher descriptor: `mod/anemoia.mod`, which is outside the repo. Keep it in step with `descriptor.mod`.
- Base game: EU4 1.37.5 in the Steam folder. Read only.
- Backups: `Documents/Anemoia_backups/` (zip per milestone).
- Branches: `main` = v0.38 baseline. `remove-vanilla` = base-game tags, events, decisions and missions removed.
  The game loads whatever branch is checked out. Note that `anemoia.mod` is not versioned: it currently has the
  `replace_path` lines for events, decisions and missions, which belong to `remove-vanilla`.

## Foundation status
1. Done: backup, git, vanilla audit (`docs/vanilla_audit.md`).
2. Done on `remove-vanilla`: vanilla country tags, placeholder history files, vanilla events/decisions/missions
   (generic ones kept), on_actions cleaned of removed events.
3. Next: test in game (start as Asterreich, 10 years at speed 5, check `error.log`); then replace base-game `common/`
   files that call removed events or name vanilla tags (disasters, rebel types, government reforms, incidents,
   imperial incidents, scripted effects), and rewrite the tag-specific parts of on_actions.

## Testing routine
Launch with only Anemoia enabled, start as Asterreich (A01), run 10 years at speed 5, then send
`Documents/Paradox Interactive/Europa Universalis IV/logs/error.log`.

## Log
- 2026-12-09: first test of remove-vanilla ran without crashing (Asterreich, several autosaves); error.log 150k lines
  of load-time noise. Cleanup on `remove-vanilla`: max_provinces 723; 123 base-game `common/` files de-vanilla'd
  (`tools/devanilla/`); achievements emptied; 92 core event files restored de-vanilla'd (idea groups, personalities,
  republics/elections, colonial nations, institutions, estate disasters, civil war, revolution, HRE/incidents...);
  on_actions rebuilt; dead mission checks and calls to missing events removed; Anemoia lucky nations.
- 2026-12-09 (late): the cleanup build crashed while executing history (EXCEPTION_ACCESS_VIOLATION after "Executing
  History from 2.01.01 to 1444.11.11"). Likely cause: max_provinces 723 while base-game monuments, mercenary home
  provinces, institution start provinces and province_names still used ids up to 4941. Fix: max_provinces back to
  4942 (safety), monuments emptied, mercenary home provinces dropped, institution start provinces set to Anemoia
  capitals, replace_path common/province_names, customizable_localization de-vanilla'd. Retry 723 later.
- 2026-12-10: remove-vanilla merged into main (fast-forward); the folder is on main. The game launches with it.
