# Anemoia – EU4 total conversion (v0.38)

## Current state (v0.38, checked 10 Dec 2026)
This section is the source of truth. The version notes further down are kept as history and describe each change
as it was made, so older notes can be out of date (for example v0.25-v0.26 removed the HRE, which v0.37 restored).

- Map: 565 land provinces (38 wasteland), 18 navigable Inland Sea zones, 139 lake zones (the Monster Deeps),
  99 areas, 23 regions, 5 superregions, 3 continents, 19 trade nodes (end nodes Pharia and Asterburg).
- Countries: 59 at the 11 November 1444 start, plus two formables (Turan S12, Nordveldi N05). Tags are a letter plus
  two digits.
- Religions (v0.34-v0.36): Anemoia's own five faiths in `common/religions/anemoia_religions.txt`:
  - Solian (`solarian`) and Lunian (`lunarium`) (Celestial group): Tyentia and the Pharian coast; Rovental, Ovrassa, Maioria, Menenheim
  - Velteran (`waltenbaum`, Old Ways): the north, with six personal deities (`common/personal_deities/`)
  - Uhrsang (`vorfahrin`, Forebear): Asterreich and Nellindor, with five patriarch rites
  - Cthonic (Desert Spirits): the steppe and desert, with the Rise of a Dark Jinn disaster (`common/disasters/`)
  - Jinn (`anm_jinn`, Desert Spirits): Karakent's war cult
  The base game's religions are still loaded underneath, so base-game scripts that name them don't break.
- The Pharian Empire (v0.37): the game's HRE, renamed. The Hetarchy of Pharia (H01) is emperor, Solarian is the
  locked imperial religion, and a safety event returns the crown to Pharia if it is lost
  (`events/anemoia_pharian_empire_events.txt`, `history/diplomacy/hre.txt`).
- The Hetarchy is a plutocratic monarchy (it must be a monarchy for the emperor safety event).
- Formables (`decisions/anemoia_decisions.txt`): Karakent forms Turan by owning 20 of 50 listed steppe and desert
  provinces; Azervaten forms Nordveldi by owning 34 of 84 listed northern provinces. Both become empires and gain
  permanent claims on the listed provinces they don't own.
- Main characters with national ideas: Asterreich, Nellindor, Tyentia, the Hetarchy, Azervaten (and Nordveldi),
  Karakent (and Turan), and Ovrassa.
- Base-game content removed (remove-vanilla branch, after v0.38), the way Anbennar does it:
  - Vanilla country tags are gone: `common/country_tags/00_countries.txt` overrides the base game's and keeps only REB,
    PIR, NAT and PAP. The ~970 placeholder history files for base-game tags were deleted.
  - Vanilla events, decisions and missions are replaced (`replace_path`). The generic ones, which name no vanilla tag,
    province or map area, were copied back unchanged: 93 events files, 38 decisions files and
    `missions/00_Generic_missions.txt`. The list and reasons are in `docs/vanilla_audit.md`.
  - `common/on_actions/00_on_actions.txt` is the base game's with calls to removed events taken out; it also fires the
    mod's hidden start-up events on_startup. Its tag-specific script still has to be rewritten.
  - Still to do: base-game `common/` files (disasters, rebel types, government reforms, incidents and others) call
    removed events or name vanilla tags; they log errors until they are replaced.

## Version history

- v0.30 (1 Nov 2026): Karakent holds cores (so the Reconquest casus belli) on every owned province of the Great
  Steppe and South Desert regions (42 provinces), and each of its own 5 provinces gains +1 tax and +5 manpower.
- v0.29 (1 Nov 2026): Karakent's khan Tughril is 6/6/6, Karakent gains 1,500 ducats from its start event, and
  Rovental and Karakent are allies and historical friends.
- v0.28 (1 Nov 2026): reconquest claims from the author's circles. Asterreich holds cores (so the Reconquest casus belli)
  on all of Rovental, Ovrassa, Maioria and the five marches (60 provinces; it already had Menenheim). The
  Hetarchy holds cores on 51 provinces of the old Pharian shore it doesn't own: Kampeia (5), Kalagia (5),
  Anatolion (10), Periya (3), Lisareia (2), Mesoria (1), Akritia's capital, Tyentia's eastern coast with Tyento
  (6), the Lindau and Tilsenau coast (17) and Samblken (1).
- v0.27 (1 Nov 2026), from the author's circles on an in-game screenshot:
  - Forts: 112 `fort_15th` forts. Every country's capital has one (59), the Turyar and Baldag land bridge has two, and
    51 sit on borders, preferring mountains, hills and passes beside wastelands, about one per six provinces, spaced
    so a realm's forts are not neighbours.
  - Tyentia has three vassals: Escatia (I02), Halimonte (I03, now the green circle: Halimonte, Calenza, Alento and
    Aloona from Escatia) and Riasolia (I04, Halimonte's old northern lands: 182 194 285 313 501, capital Riasolia).
  - Kampeia (H09), a Pharian oligarchic republic, is a neutral buffer between Tyentia and the Hetarchy: 9 provinces
    taken from Tyentia, capital Belrance (the trade-node seat). Both Tyentia and the Hetarchy guarantee it.
  - The north-west is 14 states instead of 7: Kirsngarben (B08), Plibischken (B09) and Skalwitten (B10) split from
    Rauschenland; Pomeslauken (B11) from Wehlenburg; Dirschehlen (B12) from Pillkau; Samblwalde (B13) from Ragnitten;
    Goldapau (N13) from Romowlauken. All 14 capitals are 20-25 development with a fort.
  - Ovrassa has five one-province marches on its north-eastern border with Menenheim: Odalasco (A06), Ermengo (A07),
    Walac (A08), Fardesco (A09) and Aldaga (A10), each with a fort. Ovrassa gets national ideas built around its
    subjects (less liberty desire, more vassal income and force limit, cheaper forts).
  - Trade: Sternhafen (the `wyton` node) now flows to both end nodes, Asterburg and Pharia.
- Culture colours (v0.26): EU4 gives each culture group a colour from `common/region_colors` in load order. The
  mod's culture file now loads first and the mod replaces that list, so the five groups read clearly apart on the
  culture map: Northmen blue, Littoral gold, Steppe rust, High Men purple, Elven green. Asterreich is now among
  the bookmark's featured countries.
- The Monster Deeps (v0.21): the outer oceans are haunted by sea monsters and cannot be sailed. Only the Inland Sea's
  18 zones are navigable sea; the other 131 ocean zones are lakes, which no fleet can enter, which give no ports and
  which are never part of a trade node. 111 provinces have ports on the Inland Sea; 117 former ocean-coast provinces
  have none. The Inland Sea zones use inland_ocean terrain (galleys fight best there). Files touched: `default.map`
  (sea_starts and lakes), `terrain.txt`, the trade node member lists, and the ocean region names ("The Monster Deeps":
  Northern, Southern, Eastern and Western Deeps).
- The Inland Sea economy (v0.22): the only navigable sea is the world's trade heart. Every one of its 111 ports gains
  +2 production, every centre of trade +2 to +4 more, and the end-node seats Pharia and Asterburg +4 on top
  (+278 production in all). Ovrassa's coast and hinterland is wine country (36 wine provinces), and the Inland Sea
  shores carry richer goods: murex dye, wine and glass on the Greek shores, cloth in the Asterian and Gaudric port towns,
  wine and salt in Tyentia, cotton on the steppe shore.
- Trade goods plan (v0.23): every province's good is set by region and terrain (see `goods_plan` notes in the design
  record), with lore rules: naval supplies only around the Inland Sea (19 provinces), fish only on the Inland Sea and
  lake shores, Brusian amber (gems) on the old ocean shore, one gold mine each for the Asterian, Iberian, Norse and
  steppe lands, and the 19 centre-of-trade seats hand-set (cloth, glass, paper, silk, dyes, wine, fur).
- The main characters (v0.24): Asterreich, Nellindor, Tyentia, the Hetarchy of Pharia, Azervaten and Karakent
  (the bookmark features exactly these six). Files: `common/ideas/anemoia_ideas.txt`, `common/event_modifiers/`,
  `events/anemoia_events.txt`, `decisions/anemoia_decisions.txt`, `localisation/anemoia_characters_l_english.yml`.
  - each has its own national ideas (Karakent's and Azervaten's are deliberately strong)
  - Asterreich has lost its vassals; Rovental, Ovrassa and Maioria are independent; Nellindor stays in personal union
  - Karakent is now a khanate (its capital lost its port in v0.21) with a 5/4/6 khan, a 5-shock general, a richer
    heartland, claims on the 49 steppe and desert provinces of its rivals, and "The Rise of Karakent" (20 years:
    morale, discipline, manpower, force limit, cheap cores and conquests, low aggressive expansion)
  - Azervaten is now a kingdom with a 4/5/6 king, a general, a richer heartland, claims on the 74 provinces of
    Rimitin, Kaltmeden, Wormholz and Tilsenau, and "The Rise of Azervaten" (the same 20-year boost)
  - formable nations: Karakent forms Turan (S12); Azervaten forms
    Nordveldi (N05) (see Current state for today's requirements). Both become empires and gain
    claims on the rest of their realm.
  - Tyentia and the Hetarchy are historical rivals bound by a Hundred Years' Truce: a hidden event renews their
    truce whenever it lapses until 1544, and both carry a 100-year "Hundred Years' Truce" modifier. Their old
    alliance is gone.
- The political shake-up (v0.25), 46 countries plus two formables:
  - Tyentia keeps its lands but rules part of them through two vassals, Escatia (I02) and Halimonte (I03).
  - The Hetarchy has broken up: Kalagia (H07) and Anatolion (H08) are now merchant republics of their own.
  - No Holy Roman Empire (removed in v0.26): every province is outside it, there is no emperor and no electors.
  - The north is ten jarldoms and duchies where Kaltmeden, Rimitin and Wormholz were: those three plus Wehlischken,
    Garinberg, Apenwalde, Ragnes, Audvatin, Romowlauken and Radautin (N06-N12). Azervaten claims all of them and
    Tilsenau, and forms Nordveldi by holding all eleven capitals.
  - Menenheim (A05): the southern march has risen. Asterreich (attacker) is at war to take it back, the "Menenheim
    War of Independence" (`history/wars/`), with the mod's own "Reconquest of Menenheim" casus belli and war goal
    (`common/cb_types/`, `common/wargoal_types/`). Asterreich keeps cores on the march; Menenheim gets "The Maanlinge
    Rise" (10 years: morale, manpower, force limit, defensiveness) to give it a fighting chance.
  - Rovental, Ovrassa and Maioria won their freedom: allied with each other, historical friends, historical rivals
    of Asterreich, in truce with Asterreich at the start, and "Hard-Won Freedom" for 10 years.
  - The steppe and desert states (all eleven, and Turan) follow Shia Islam, a stand-in until Anemoia's own religions.
- `map/` – otherwise unchanged since v0.17, which is confirmed loading in EU4 1.37.5:
  - `provinces.bmp` + `definition.csv` – 565 land provinces, 8 lakes, 149 sea zones (722 total) on a 5632 x 2048
    canvas, the base game's size (v0.16's 6912 x 2560 crashed on startup). No sea zone is over ~120,000 px.
  - relief, terrain, trees, rivers, colormaps, climate (38 impassable wastelands), positions, adjacencies, lakes
  - geography: 3 continents, 5 superregions, 23 land regions, 99 land areas, 38 sea areas, 1 lake area
- `common/tradenodes/00_tradenodes.txt` – 19 hand-drawn trade nodes; end nodes Pharia and Asterburg. Since v0.21 no ocean
  zone belongs to any node, so every node's label sits over its land and carries its centre's name.
- `common/cultures/00_anemoia_cultures.txt` – five culture groups and 21 regional cultures; each language zone is split
  into two or three cultures that share their family's names:
  - Northmen: Jarnish, Hrimic, Svalish (Norse, zone 1); Sambian, Nadrovian, Skalvian (Brusian, East Prussian, zone 2)
  - Littoral: Tyentine, Aeminan (Iberian Latin, zone 3); Pharian, Kyrenthian, Osarian (Greek, zone 4)
  - Steppe: Burahani, Sulnabadi, Ushgari (Turkic-Persian, zone 5)
  - High Men: Wisigaud, Ostrogaud (Gothic-Lombard, zone 6); Upper Asterian, Lower Asterian, Ostmarker (High German, zone 7)
  - Elven: Nellen, Sidhean (Gaelic, zone 8)
- `history/provinces/` – one file per province (722): owner, cores, culture, religion, development and trade goods for
  all 527 settled provinces (the 38 wastelands stay empty); centre-of-trade levels for the 19 node seats; discovered by
  the western, eastern and nomad tech groups everywhere. 358 provinces were renamed in their zone's style.
- 46 countries at 11 November 1444, plus two formable nations (`common/country_tags/`, `common/countries/`, `history/countries/`, `gfx/flags/`):
  - tags are a letter plus two digits (A01, H01, S01...), a pattern the base game never uses, so nothing can clash
    with its own ~970 tags. The v0.18 tags moved: ASR->A01, PYR->A02, AKR->A03, AWD->A04, NLN->G01
  - the Asterian realm: Asterreich (A01, empire) with Nellindor in personal union; Rovental, Ovrassa and Maioria
    are independent since v0.24
  - the Hetarchy of Pharia (H01), the Greek merchant republic, holding Pharia and three trading posts on the eastern
    north shore; Akritia (H02), rump of the old Pharian kings, and four Greek city-states
  - Tyentia (I01), the Iberian kingdom; four Norse and seven Brusian states in the north; the Burahan Khaganate (S01)
    and ten khanates, emirates and city-states on the steppe, three of them its tributaries
  - Pharia carries claims from Akritia and Asterreich: the three heirs of the old empire
  - colours by bloc: crimson-to-violet Asterian realm, green elves, gold Tyentia, ivory Hetarchy with Aegean-blue
    Greek cities, sand-and-brown steppe, steel-blue north-east, olive north-west
- `history/diplomacy/anemoia_1444.txt` – the Nellindor union, steppe tributaries, alliances and royal marriages
- `common/bookmarks/anemoia_bookmarks.txt` – "The Asterian Empire" bookmark featuring the six main characters
- `localisation/replace/` – names for every province, area, region, trade node, country and culture

## Install
1. Delete the old `mod/anemoia_eu4` folder first: files from older versions would point at tags that no longer exist.
2. Unzip into `Documents/Paradox Interactive/Europa Universalis IV/mod/` so you end up with `mod/anemoia.mod` and
   the folder `mod/anemoia_eu4/`.
3. Enable "Anemoia" in the launcher, start the game, pick "The Asterian Empire" bookmark and any country.
4. After a crash or odd behaviour, open `Documents/Paradox Interactive/Europa Universalis IV/logs/error.log`.

## Expect on first launch
- Anemoia's countries follow the mod's five faiths There is no Pope country.
- Asterreich is about 1,000 development and will likely start over governing capacity.
- Base-game `common/` scripts that call removed events or name vanilla tags will log errors; those are harmless and
  get cleaned up as content is replaced (see `docs/vanilla_audit.md`).
- Trade-node arrow shapes and city/unit positions are auto-placed; tidy them with the in-game Nudge tool (`-nudge`).
