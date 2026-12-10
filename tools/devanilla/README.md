# De-vanilla tools

These Node scripts were used to remove base-game content from Anemoia (Dec 2026). EU4 ignores this folder. Re-run them
after an EU4 patch to refresh the copies of base-game files. Run them from this folder with `node`. V is the EU4
install folder and M is the mod folder (`anemoia_eu4`).

| Script | What it does |
|---|---|
| `pdx.js` | Small Clausewitz-script parser with source positions, plus the reference data (vanilla tags, vanilla-only map names). |
| `audit.js V M audit.json` | Sorts vanilla events/decisions/missions/on_actions into generic and tag/province-specific. Writes `audit.json`, which the other scripts read. |
| `report.js V audit.json out.md` | Writes `docs/vanilla_audit.md` from `audit.json`. |
| `devanilla.js V M <path under common> [--write]` | Copies a base-game file into the mod with every vanilla tag, vanilla-only area/region/superregion/continent and vanilla province id neutralised. In triggers the reference becomes `always = no`; in effects it is removed; a call that takes one as a parameter (`has_opinion = { who = FRA }`) is handled as a whole. Behaviour is unchanged, because those things never exist in Anemoia. `--vanroot` / `--modroot` take a path from the game or mod root (e.g. `events/x.txt`). `--from-mod` re-processes the mod's copy. With `MISSIONS=list.txt` it only neutralises `mission_completed` checks for the missions in the list. |
| `onactions.js V/common/on_actions/00_on_actions.txt M out` | Rebuilds the on_actions file from vanilla, keeping only calls to events the mod has, and adds Anemoia's start-up events. Run `devanilla.js ... on_actions/00_on_actions.txt --from-mod --write` afterwards. |
| `danglers.js V M <path from mod root> [--write] [--from-vanilla]` | Removes calls to events that don't exist in the mod. |
| `evrefs2.js V M` | Lists the missing vanilla event files that loaded content still calls. |
| `verify.js V M list.txt` | Counts the vanilla references left in the listed `common/` files (should be 0). |

Every script checks that braces still balance before it writes anything. Never point `--write` at the game folder.
