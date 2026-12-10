# Static checks (node, no dependencies)

Run them from the mod folder before every in-game test. They catch the mistakes that otherwise cost a launch.

| Script | What it checks | Usage |
|---|---|---|
| `check.js` | Brace balance in script files; BOM, `l_english:` header and line format in `.yml` files | `node tools/checks/check.js . <files...>` |
| `xref.js` | Every event id called, scripted effect/trigger used, modifier and opinion named, and the localisation each new event, decision, modifier, disaster, casus belli and war goal needs | `node tools/checks/xref.js . <files...>` |
| `bom.js` | Adds the UTF-8 BOM EU4 needs to localisation files that lack it | `node tools/checks/bom.js <files...>` |
| `province_table.js` | Writes a JSON table of every province: name, owner, culture, religion, area, region, development, goods | `node tools/checks/province_table.js . out.json` |

Tip: check only what a branch changed: `node tools/checks/xref.js . $(git diff main --name-only -- '*.txt')`.
`xref.js` reads vanilla opinion modifiers from the default Steam path; edit `V` at the top if the game lives elsewhere.
