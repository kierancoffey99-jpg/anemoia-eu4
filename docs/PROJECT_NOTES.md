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
- 2026-12-10: four Anbennar-style mechanics built, one branch each off main (small commits), plus
  `anm-four-mechanics`, which merges all four for a single in-game test. Not merged into main until Coffy tests.
  - `anm-sun-moon`: Sun and Moon parties. Solarian states start in the Sun party (Hetarchy leads), Lunarium states
    in the Moon party (Rovental leads); Asterreich chooses. Feud casus belli between the parties, omens (eclipse, red
    moon) at most once a decade, join/leave/council decisions. Ends when one party holds the other's banner city
    (Pharia 482 / Osaris 508) at peace, or in 1544 ("The Long Twilight").
  - `anm-elven-rulers`: elven rulers (Nellen, Sidhean) get the immortal personality for a span of 150-300 years,
    then fade. Vorfahrin rulers of the pure line need an elven consort (triggered modifiers +/- legitimacy, decision
    "Seek an Elven Consort"); heirs are born blessed (stat bonus, longer life) or mad (the heir can be hidden away).
    Konrad of Asterreich starts with a Nellen consort and a blessed heir. Unverified in game: that
    immortal_personality really stops natural death, and the define_consort `name` parameter.
  - `anm-pharian-succession`: disaster for the emperor in Pharia when the line is weak; Akritia and Asterreich may
    press claims (casus belli on Pharia). Ends when a claimant holds Pharia at peace (it may take the crown, moving
    its capital if outside the empire), the emperor holds out ten years, or after twenty. anm_pharia.2 (the crown
    safety net) now waits for it.
  - `anm-ruins-of-pharia`: twelve buried great sites across the old empire; excavation decision (100 ducats, 50 adm,
    two years) ends in a great find (unique permanent modifier), treasure (the site stays buried), or "Echoes Below"
    (the other side leaks through: fill it in or go deeper). Lesser sites turn up by chance, at most one a decade.
  - Lore rule from Coffy: magic is limited, passive or a curse, lived out in another dimension; never a controllable
    system. Mechanics show it only as omens, blessings, madness and echoes.
  - Branches that add casus belli or war goals keep them in their own files, so the branches merge cleanly.
- 2026-12-10 (late): Coffy tested `anm-four-mechanics` in game: 10 years as Asterreich, no crash; elven rulers do not
  die of old age (immortal_personality works) and Konrad's consort is named Eithne (define_consort `name` works).
  The four branches are ready to merge into main when Coffy says so. Lessons from this work are in
  `docs/REBUILD_PLAYBOOK.md`; the checkers used are in `tools/checks/`.
- 2026-12-13: Branch `claude/project-thread-yar9w3`: northern Solarian frontier. Rulers of Rauschenland B01, Wehlenburg B04,
  Ragnitten B05, Kirsngarben B08, Skalwitten B10, Samblwalde B13 and Wehlischken N06 are now Solarian; 11 of their
  provinces (capitals 97, 220, 563, 310 plus western 163, 400, 522, 554, 138, 88, 376) converted, the rest stay
  Waltenbaum, thinning eastward (B13 and N06 keep all-Waltenbaum lands). Pending Coffy's in-game test.
- 2026-12-13: Same branch, PR #2: new religion Jinn (`anm_jinn`, Desert Spirits group, icon 14 borrowed) for Karakent S08
  and its 5 provinces; Rise of a Dark Jinn and anm_jinn events now check religion_group = anm_underworld. Lunarium
  bleeds into Asterreich: 22 A01 provinces on the west coast, the west island and the south border (Coffy's map).
- 2026-12-13: Faith display names changed (localisation only, script keys unchanged): Solarian -> Solian, Lunarium -> Lunian,
  Waltenbaum -> Velteran, Vorfahrin -> Uhrsang. Use the old keys (solarian, lunarium, waltenbaum, vorfahrin) in script.
- 2026-12-14: Studied the starter toolkit, the TC modding guide and the 14 Dec audit; practised one of each template (M01 Ostwacht, scratch only, patch in project files anemoia/practice/). Lessons in `docs/EU4_CHEATSHEET.md`. Open risk: tags S01-S09 sit in the engine's spectator range (Anbennar starts at S11). The toolkit comment that fire_only_once is per country is wrong: it is global.
- 2026-12-14: Steppe tags moved out of the spectator range S00-S09: S01-S09 -> S13-S21 (Burahan S13, Sarytau S14, Karabek S15, Dashtabad S16, Kumtepe S17, Yashil S18, Bahrestan S19, Karakent S20, Ushkand S21). Older saves won't load the right countries. Pending Coffy's in-game test.
- 2026-12-17: Dec 14 audit fixes applied on branch `claude/project-thread-rufccl` (five commits off main 0498627): Dark Jinn host can be annexed without blocking the disaster forever (P2-1); Forebear heir effects and anm_line.1 skip personal-union juniors (P2-2); Pharian Succession ends after 60 days with no claimant (P2-3); jinn news only to the jinn's neighbours and theirs (P2-4); seven start-up events triggered-only (P3, patch 05 redone by hand for the S08->S20 rename). eu4lint: warnings unchanged at 198; 14 info notes gone; one new info note, global flag anm_dark_jinn_abroad is now set but never checked (harmless, can be removed later). Pending Coffy's in-game test (usual protocol, plus annex the Dark Jinn host and a personal union over a Forebear heir).
