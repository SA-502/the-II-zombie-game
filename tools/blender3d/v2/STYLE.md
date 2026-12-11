# Gravewave 3D — Model Style Bible & Contract (v2)

Game: top-down (≈50° pitch) 3D survival, Saudi/desert-edge + wild-nature + ruined-settlement setting, zombies, day/night. Camera is ~14 m from the player, so the player sees
objects at 20–120 px on a phone. **Silhouette, colour and soft shading matter; micro-detail doesn't.** Style = *stylized low/mid-poly, hand-painted feel*
(think: Ooblets / Kenney-plus / Valheim-lite / Don't Starve 3D / Last Day on Earth models): chunky readable shapes, bevelled edges, irregular organic forms,
warm-vs-cool colour contrast. **NOT** cubes glued together, NOT photoreal. The user's complaint was: "it's all squares/geometric blocks" → every model must feel *sculpted/shaped*.

## Look rules (every model)
1. **No raw boxes.** Use `box(..., bevel>=0.02)` for hard-surface things, and `blob/cyl/lathe/capsule/tube/prism/gable_roof` for everything else. Add noise_displace / bend / taper to break straight lines.
2. **Silhouette first.** Add 3–6 secondary shapes: trim, roof overhang, door frame, windows with sills, chimney, planks with gaps, bolts, straps, cracks, moss patches, rust stains, bandages, etc. (small parts can be thin boxes/cyls.)
3. **Colour**: use the palette `PAL` (muted, slightly desaturated, friendly post-apoc). 3–5 materials per model, always with a darker "accent/trim" and a lighter "highlight" tone. Never pure #000/#fff.
   Material names are ROLES (`bark`, `leaf`, `stone`, `plaster`, `roof`, `glass`, `rust`, `skin`, `jacket` …).
   Glowing parts (flames, lamp bulbs, lit windows, zombie eyes, embers): material with `emit='#hex'` → game renders unlit/glowing, and turns them off/on at day/night where relevant. Name them `glow_*` (`glow_window`, `glow_flame`, `glow_eye`, `glow_lamp`).
4. **Vertex-colour baking is automatic** in `export_models()` (AO + height gradient + noise → COLOR_0). Build with proper concavities so AO has something to darken (roof overhangs, gaps between planks, bases of trees).
   Do not use textures/UV maps: the game ignores them.
5. **Budget** (triangles incl. everything): small props 80–600, medium props 300–1500, trees/bushes 300–1800, buildings 800–4500, vehicles 1000–3000, characters 1500–3500. Smooth shading (`smooth(ob)` / lathe/cyl default) for organic parts; flat for rocks/crates/walls.
6. **Scale: 1 unit = 1 metre.** Player ≈ 1.8 m tall; door 1.0×2.0 m; car 4.2 m long; tree 4–9 m; house 6–10 m wide; crate 0.8 m; barrel 0.9 m high. The game is stylized: you may exaggerate chunkiness ×1.1–1.3 for small things (tools, loot) so they read from far away.
7. **Origin = centre of footprint on the ground (z=0 in Blender). Front faces Blender −Y (door side / bonnet).** Nothing may go below z=0 except tiny sunk-in bases (≤5 cm).
8. **Variation**: when asked for variants (A/B/C), make them genuinely different (proportions, colours, damage), not scaled copies.
9. **No crosses / crucifix shapes** anywhere (religious sensitivity: graves = rounded/rectangular stones, no crosses).
10. **Closed meshes, no inverted normals**, no zero-size faces, no stray empties. All parts parented to the model root via `Model.add`.

## Tools (python, headless Blender 4.5 via `bpy` in a venv)
```
/home/claude/bpyenv/bin/python your_script.py          # builds + exports GLB (a few seconds)
python3 /home/claude/the-ii-zombie-game/tools/blender3d/v2/viewer/snap.py FILE.glb OUT.png [--names A,B] [--cols 4] [--view iso|front|side|top|back] [--yaw 30] [--night]
```
`snap.py` renders a contact sheet in the game's real lighting/tone-mapping/vertex-colour pipeline → **Read the PNG, look critically, iterate** (2–4 rounds per batch of models;
check at least `iso` and `front`; zoomed-out tiles show what the player will actually see). Library docs are in `gw_kit.py` docstrings: new_scene, mat, PAL/P, box, cyl, sphere, capsule, lathe, blob, prism,
gable_roof, tube, cone_stack, noise_displace, bend, subsurf, smooth/flat, join, dup, mirror_x, Model(name, collider=[(x,y,r)…], tags=[…], **meta), export_models(models, path), bake_colors.
You may `import bpy, bmesh` and do anything else (booleans, modifiers, curves) — just call `apply`/keep results as meshes. Put each category in ONE script file `build_<category>.py` under `/home/claude/the-ii-zombie-game/tools/blender3d/v2/` so it can be re-run.
Machine: 2 CPU cores shared by several agents → keep scripts light (AO rays ≈ 12; ≤ 60 models per export call is fine; export takes seconds).

## Output contract (props categories: nature / buildings / objects ...)
* `/home/claude/the-ii-zombie-game/3d/models/<category>.glb` + `<category>.json` written by `export_models()` (the JSON holds collider circles, tags, size, polys).
* Every model: top-level root Empty `Prop_<Name>` (assert in Model). Names: `Prop_Pine_A`, `Prop_Rock_Large_B`, `Prop_House_Sand_A` … unique across ALL categories (prefix with your category word if unsure: `Prop_N_…`? no – just be descriptive & unique; check with `grep -h '"Prop_' /home/claude/the-ii-zombie-game/3d/models/*.json`).
* `collider=[(x,y,r)]`: Blender-space circles in metres in the footprint (x right, y forward(-front)). Solid things (trees: trunk only r≈0.3–0.5, rocks, walls, cars, crates) get colliders; walk-through things (grass, bushes small, flowers, signs thin) none. Big buildings: several circles along the walls (r≈0.8–1.2) leaving the doorway/inside walkable only if the interior is modelled (otherwise cover the footprint).
* `tags`: any of `tree, bush, rock, grass, log, stump, plant, water, ground, building, ruin, wall, fence, gate, tower, grave, vehicle, loot, container, camp, workbench, light, sign, junk, deco, resource`.
* `meta` that helps the game: `h` (height m), `res` for resource nodes e.g. `res='wood'`, `kind` for loot containers (`kind='crate'|'cabinet'|'car'|'bin'|…`), `variant_of='Prop_Pine'`.
* Resource-node models (trees, rocks, ore, bushes with berries, reeds, mushrooms patches…) need a believable **depleted/stump version** if the survival design asks for it (e.g. `Prop_Pine_A` + `Prop_Stump_Pine`).

## Quality gate before you finish
* Contact sheet looks like a coherent set (same style across the category), no model is a plain box/cylinder, readable at small size.
* Count meets the quota; every model exported; JSON has colliders; no Blender warnings about missing materials; file sizes reasonable (< 3 MB per category).
* Final message to me (≤ 15 lines): the list of model names (grouped), polys total, any that you think are weak, the path of the script and glb/json.
