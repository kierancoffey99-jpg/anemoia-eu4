---
name: eu4-total-conversion-rebuild
description: Plan and run a ground-up rebuild of an EU4 total conversion in Anbennar's style, layer by layer (skeleton, map, history, identity data, start-up, systems, content), with vanilla cut out on day one. Use when starting a new total conversion or rebuilding Anemoia from scratch.
---

# Rebuild an EU4 total conversion

Follow `docs/REBUILD_PLAYBOOK.md`. In short:

1. **Skeleton first.** New repo, both descriptors (inner `descriptor.mod` and outer launcher `.mod`) with the full
   Anbennar `replace_path` set, tag list reduced to REB/PIR/NAT/PAP, own `on_actions`. Test: main menu.
2. **Map** at the vanilla canvas size (5632 x 2048). Keep `max_provinces` above every id any loaded file names.
   Test: new game starts.
3. **History**, one bookmark. Test: 10 years at speed 5.
4. **Identity data**: cultures, religions, tech groups, reforms, ideas. Freeze the keys.
5. **Start-up** in `on_startup` with guarded events and scripted effects.
6. **Systems**, one branch each, with the `eu4-mechanic-template` skill.
7. **Content**: group ideas and generic missions per culture group first, then countries.

At every layer: run `tools/checks/`, then the in-game protocol, then a dated line in PROJECT_NOTES.md.
Copy core vanilla systems (estates, elections, HRE, colonial nations) and strip their vanilla tags rather than
replacing their folders. Ask the person for every lore rule (races, magic, faiths) before writing mechanics.
