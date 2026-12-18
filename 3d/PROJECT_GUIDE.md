---
name: gravewave-3d
description: Full working knowledge of Fares's zombie survival game FR Survival 3.0 (formerly Gravewave 3D; repo SA-502/the-II-zombie-game, 3d/ folder) - module map, Vite/PWA build, Rapier3D/Recast/Post/Quarks/Howler stack, test, Hostinger deploy, Blender models, audio sprites, design numbers, lessons learned, preferences and roadmap. Read alongside 3d/HANDOFF_V3.md before touching the game.
---

# FR Survival 3.0 (formerly Gravewave 3D) - project guide

Read this whole file **and [`3d/HANDOFF_V3.md`](HANDOFF_V3.md)** before you change anything. It replaces a very long conversation.
The same text lives in the repo at `3d/PROJECT_GUIDE.md` (keep both in sync when the project changes).

The game is named **FR Survival** (FR = Fares, the creator; the logo is an orange FR badge + SURVIVAL,
Latin letters in both languages). Internal names keep `gravewave` on purpose: the docker project, the
repo, older storage keys. Do not rename those (saves and deploys depend on them).

The owner is Fares (فارس), Riyadh. Talk to him in **Arabic**, natural and human (not a report).
Any English word inside an Arabic reply goes **in parentheses**. Never put **music** in anything
(sound effects only). Keep chat replies short; he reads on a phone.

Fares works on the game with more than one AI: Claude (this guide) and Google Antigravity (Gemini).
Version 2.0 (commit `91a53db`, 11 Dec 2026) split the single `main.js` into ~35 modules.
Version 3.0 (18 Dec 2026, built in Antigravity on `claude/3d-prototype`, see `3d/HANDOFF_V3.md`)
migrated the build to Vite 8 + PWA (`3d/dist/`), added Rapier3D WASM physics, Recast/Detour NavMesh,
`pmndrs/postprocessing`, `three.quarks` VFX, `howler.js` audio sprites, `miniplex` ECS, `zustand` HUD store,
`nipplejs` dual touch sticks, Fresnel water, calibrated PMREM IBL, GLZ model pruning (~4 MB saved), Vitest unit tests,
and fixed GPU skeleton leaks & Phase 1 gameplay bugs. **Always `git fetch` and read the latest commits before working**:
the other AI may have pushed since this guide was written.

## 1. What the game is

- Top-down 3D zombie **survival** for the browser (phone first, landscape and portrait, also PC).
  Najdi / Saudi desert identity, low-poly stylised look (never "just boxes"). Open-ended, day/night,
  weather, every night harder. You start with fists at the Homestead Camp.
- Loop: gather from nature -> craft tools -> build the camp on a free grid -> travel to regions from the
  world map -> break into buildings and loot rooms -> level up, unlock blueprints -> repair the pickup
  truck and radio tower to reach far regions -> bosses. Night raids attack the camp walls every few days.
- The original 2D game lives at the repo root (index.html, js/, css/, assets/) with a Node multiplayer
  server (server/server.js, WebSocket rooms, co-op). The 3D game is `3d/`, linked from the 2D menu.

## 2. Where things are

| Thing | Value |
| --- | --- |
| Repo | `SA-502/the-II-zombie-game` (GitHub). Guide: `https://github.com/SA-502/the-II-zombie-game/blob/claude/3d-prototype/3d/PROJECT_GUIDE.md` |
| Work branch | `claude/3d-prototype` |
| Deploy branch | `claude/friendly-goodall-njen4s` (push the tested commit there: `git push origin <sha>:refs/heads/claude/friendly-goodall-njen4s`) |
| Live server | Hostinger VPS id `2082532`, docker project `gravewave` (clones the deploy branch on start) |
| Live URL | `https://game.srv2082532.hstgr.cloud/3d/` (2D at `/`) |
| Deploy step | after push: Hostinger `vps_docker_restart {virtualMachineId: 2082532, projectName: "gravewave"}`, then `vps_docker_logs` must show a new "Cloning" + "serving" line. Never touch other docker projects on that VPS (n8n, solar, taqat, huroof, shifra...). |
| Preview artifact | claude.ai artifact slug `fc31671a-981e-44c2-9b0c-2b3d398f3804`, title "FR Survival" (owner-only; publish `index.html`, `game.bundle.js`, `models/models.json`, `audio/pack.json`; files must be under /home, not /tmp). Not updated to 2.0 yet. |
| Regions plan doc | `https://claude.ai/artifact/7JhYASar1FWMNR1Ymaaj9n` (Claude Doc, the pre-2.0 plan; 2.0 implemented its own larger version) |
| Commit trailer | `Co-Authored-By: Claude ... <noreply@anthropic.com>` + session line |

### Files in `3d/`
- `src/main.js` (~1660 lines) - orchestrator: boot, game loop, input, travel, panels, debug API.
- `src/core/` - `config.js` (CFG balance, SET settings in `gw3dSet`, DAY_LEN, looks), `state.js` (serialisable `S`),
  `save.js` (`gw3dSave4`, migrates `gw3dSave3`/`gw3dSave2`), `i18n.js` (Arabic first, `tr`, `T`), `utils.js` (PRNG, math).
- `src/world/` - `regions.js` (pure data: 7 regions, 3 underground floors, 2 timed events, 25 resource node types),
  `worldBuilder.js` (builds one region/floor at a time).
- `src/buildings/` - `prefabs.js` (pure data, 13 enterable buildings), `interiors.js` (doors, windows, cracked walls, room shrouds).
- `src/base/` - `gridBuilder.js` (22x22 free grid, 2 m cells, wall tiers wood / mud-stone / iron, doors, windows, traps,
  stations, chests), `projects.js` (pickup truck, radio tower), `raids.js` (night sieges; never destroy chests).
- `src/physics/physicsWorld.js` - Rapier3D WASM static BVH physics & raycasts across `b.wallSegs`, base walls/doors, props (`world.free()` per region).
- `src/ai/` - `zombies.js` (8 classes + 2 bosses on the 10 skinned Blender variants, `skeleton.dispose()`), `navMesh.js` (Recast/Detour solo NavMesh, 4 queries/frame budget), `wildlife.js` (hares, gazelles, wolves), `companion.js` (dog Raad, rescued in Palm Wadi).
- `src/combat/` - `combat.js` (melee arcs, backstab, dodge, hit-stop, arrows, bullets, acid, barrels), `injuries.js` (bleed, infection, sprain, poison, armour).
- `src/inventory/` - `items.js` (items, weapons, armour, packs, 49 recipes, loot tables), `containers.js` (grid bag 16-48 slots, stacks to 50, toolbelt, quick-stack, cooler 4x spoilage slowdown).
- `src/progression/` - `blueprints.js` (levels 1-30, skill tree, perks), `quests.js` (5 chapters, 25 quests, notes).
- `src/render/` - `pipeline.js` (renderer, camera, dark nights, calibrated gradient PMREM IBL, sky dome, quality governor), `post.js` (`pmndrs/postprocessing`: Bloom, Vignette, ACES Filmic, SMAA), `vfx.js` (`three.quarks` GPU particles: campfire flames/embers/smoke, explosions, muzzle flash), `terrain.js` (biome splats, Fresnel water + foam shader, footstep surfaces), `vision.js` (roof cut-away, room darkness, line of sight), `weather.js` (clear, mist, sandstorm, thunderstorm).
- `src/assets/` - `loader.js` (GLZ/GLB loader via `DecompressionStream('gzip')`, vertex-colour baking, TBDR Early-Z opaque materials), `procModels.js` (procedural walls, doors, roofs, stations, animal rigs).
- `src/audio/soundscape.js` - `howler.js` Web Audio sprite engine (4 sheets in `audio/sprites/`), iOS `'interrupted'` recovery, indoor lowpass occlusion, surface footsteps, heartbeat/breathing. Zero music.
- `src/ui/` - `store.js` (vanilla `zustand` HUD store), `hud.js` (HUD, radar, slots, build bar, iOS-safe `onTap`), `inventoryModal.js`, `baseModal.js`, `journalModal.js`, `worldMapModal.js`, `icons.js` (SVG + Nano Banana atlas icons, no crosses).
- `src/core/ecs.js` - `miniplex` entity registry (`liveZombies`, `liveWildlife`, `liveContainers`).
- `dist/` - Vite 8 + PWA production build output, **MUST be committed** (Docker does NOT run `npm run build`). `game.bundle.js` is legacy fallback only (`npm run build:legacy`).
- `models/*.glz` + `*.json` (pruned gzip Blender packs + metadata; raw `.glb` gitignored; `buildings.glz` 66 KB, `vehicles.glz` 1.15 MB; dead `player/zombie/props` removed).
- `audio/sprites/*.mp3` + `manifest.json` (4 packed audio sprites, 2.43 MB total, built by `python3 tools/pack_audio_sprites.py` from source `audio/*.mp3` + `CREDITS.md`).
- `icons/` (`pwa_192.png`, `pwa_512.png`, `apple-touch-icon.png`, `items_atlas.webp`, `build_atlas.webp`, `world_map.webp`).
- `tests/core.test.js` + `vitest.config.js` - unit tests for save migration, spoilage, capacity, rotation math, region gating.
- Repo `tools/check_3d_world.js` - data integrity check (prefabs, regions, recipes obtainable, save migration). Must print `OK`.
- Repo `tools/pack_audio_sprites.py` - packs `3d/audio/*.mp3` into `3d/audio/sprites/{core,combat,world,ambient}.mp3` + `manifest.json`.
- Repo `tools/pack_models.py` - writes `.glz`, `models/models.json` and `audio/pack.json` (the last two for the artifact only).
- Repo `tools/blender3d/v2/` - Blender kit and `build_*.py` per category (see section 6).
- Repo `server/server.js` - static server + multiplayer. **Serves `3d/dist/` first** and whitelists 3d paths with a regex (including `sw.js`, `manifest.webmanifest`, `assets/*`, `audio/(?:sprites/)?*.(mp3|m4a|ogg|json)`), with HTTP `206` byte-range streaming for audio. Any new file type or folder under `3d/` MUST be added there or it is 404 on the live site.
- Root `sw.js` (`gravewave-v11`) excludes `/3d` so Vite's `3d/dist/sw.js` owns `/3d/`.

## 3. Build, run, test

```
cd 3d && npm ci && npm run build             # Vite 8 + PWA -> 3d/dist/ (commit 3d/dist/!)
npm run check                                # node ../tools/check_3d_world.js -> must print OK
npm test                                     # vitest run (11 core tests)
cd .. && PORT=8125 node server/server.js     # REAL server rules (whitelist + HTTP 206); open http://127.0.0.1:8125/3d/
```
- Query flags: `?autostart&continue&touch&debug&pr=1&lang=ar|en&daylen=<sec per day>&hour=`.
- Debug API `window.__gw` (gated behind `?debug` or Vite `DEV` — hidden in production!): `S, zombies, wildlife, containers, RES, REGIONS, enterableBuildings, player, input, camera, scene,
  travel(id,'walk'|'drive'), enterFloor(id), setHour(h), setWeather(k), startRaid(), spawn(n,type,state,dist),
  tp(x,z), item(id,n), give(id), rescueDog(), unlockAll(), buildPiece(p), act(), raycast(...), open('bag'|'journal'|'map'|'fire'|'bench'|'tent'|'pickup'|'radio'...),
  closePanel(), save(), load(), die(), respawn(), stats()`.
- Headless tests: Playwright + Chromium with SwiftShader flags
  (`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist --no-sandbox`). Test phone sizes
  (`932x430` landscape, `430x932` portrait, touch). Record every response >= 400 to catch missing files.
- ALWAYS look at screenshots of real play (day, night, interior, water, boss, map, build dock, portrait). Number-only checks once missed daytime overexposure and stray campfire VFX.

## 4. Regions (2.0)

| id | Arabic name | skulls (danger) | size | travel walk / drive | needs |
| --- | --- | --- | --- | --- | --- |
| camp | مخيم القاعدة | 0 | 140 x 140 m | - | - |
| najdi_quarter | حي الأطلال والقرية النجدية | 1.5 | 160 x 160 | 1.5 h / 0.4 h | - |
| palm_wadi | وادي النخيل وواحة الصيد | 1.5 | 180 x 180 | 1.5 / 0.4 | - |
| highway_rest | استراحة الطريق ومحطة الوقود | 2.5 | 180 x 180 | 2.5 / 0.7 | level 4 + workbench 1 |
| highland_woods | غابات المرتفعات الضبابية | 3 | - | 3.5 / 1.0 | - |
| quarry_mine | المحجر والمنجم العميق | 4 | - | drive only (1.2 h) | pickup truck repaired |
| sector_zero | المخبأ العسكري — القطاع صفر | 5 | - | drive only (1.5 h) | pickup + radio tower code |

Underground floors: `mine_b1` (from the quarry lift), `bunker_f1`, `bunker_f2` (vault). Timed events:
`event_airdrop`, `event_convoy`. Each region has exits to the world map, roads, fixed loot and a survivor note.
Enterable buildings (13 prefabs): Najdi courtyard house, Najdi elder house, suburban house, minimart, clinic,
shepherd mud hut, gas station office, mechanic garage, hunter wood cabin, lumber mill shed, quarry foreman
office, mine tunnel vault (+1). Roofs cut away when you enter; closed rooms stay dark until opened or a weak wall is broken.

## 5. Design and balance (CFG in core/config.js)

- Movement: walk 4.4, sprint 6.4 (stamina 14/s), crouch 2.6 (enemy sight x0.45). Dodge 3.2 m, i-frames 0.26 s, cost 22.
  Backstab x3 (knife x3.5).
- Needs per in-game hour: hunger 1.65, thirst 3.0, energy 1.15. Bag 16 slots base (up to 48). Campfire 3 h per wood, max 14.
- Raids every 4 days at 21:00, 12 h warning. Containers respawn 28 h, nodes 42 h, your death bag lasts 36 h.
- Zombie classes: walker, runner, screamer, bloater, worker, soldier, stalker (fears torch and fire), brute;
  bosses garage_boss and bunker_boss.
- Kept from v3: no ammo early, guns only from police crates / military areas, every material obtainable
  (the checker verifies recipes), Arabic first, no music.

## 6. Models (Blender pipeline)

- Headless Blender: `/home/claude/bpyenv/bin/python script.py` (bpy 4.5) in the Claude sandbox; 2 cores, no GPU.
- Naming: props `Prop_*`, weapons `W_*`, zombies `Z_*`, hero parts `P_* H_* B_*`. Blender (x,y,z) -> three (x,z,-y);
  model front = three +Z; collider `[x,y,r]` in JSON -> game `[x,-y,r]`.
- Glow parts = materials `glow_flame / glow_ember / glow_lamp / glow_eye*`. Lamp light point = empty `Lamp_Light`.
- Packs: nature 73, objects 67, buildings 61, vehicles 18, weapons/tools 36, zombies 10 skinned variants
  (one Rig, clips Idle Walk Run Attack Hit Death), hero (parts toggled by node name, clips Idle Walk Run Swing
  Gather Shoot Hurt Death; grip = Hand_R). 2.0 builds buildings procedurally and does not load the buildings/vehicles packs.
- Budgets: props 100-900 tris, trees under ~900, bushes under 300, buildings 800-4500, characters 1800-3200.
- After any export: `python3 tools/pack_models.py`, rebuild, test, commit the `.glz` + `.json`.

## 7. Audio pipeline

- Only real CC0 recordings (OpenGameArt packs via the zuujis-cc0 GitHub mirrors, Kenney). Mono 32 kHz mp3.
  `manifest.json`: id -> files, gain, pitch, loop, bus, category. 275 files, ~3.5 MB.
- Missing in the original set (2.0 may have added): heartbeat, owl, horn, bell. Never fake with synth tones.
- Claude sandbox network: only GitHub, npm, PyPI work; freesound/opengameart/kenney sites are blocked.

## 8. Lessons learned (do not repeat these)

1. The live server whitelist made new files 404 -> game crashed with "undefined is not an object (e.lit)" on iPhone. Test with the real `server/server.js`.
2. iOS: `touch-action: none` + a touchmove `preventDefault` eats clicks if the finger moves a hair. Use `onTap` (pointerup) for buttons.
3. Facing: bodies follow movement unless the player aims. Check in screenshots, 4 directions.
4. Every buildable needs ONE clear panel (have/need per material + where to find it + big button).
5. Every required material must be obtainable early (nails were not once). `check_3d_world.js` now guards this.
6. World-gen order decides what fits; spawn distance rules can silently block spawns; log counts.
7. Tall props in front of the camera hide the player: keep spawn areas clear, cut away roofs, see-through for trees.
8. Headless browser is slow; wait for state, not fixed sleeps. `python -m http.server` dies sometimes: restart it.
9. Artifact viewer cannot serve binaries well; `publish_files` takes max 256 files and only paths under /home -> base64 packs.
10. Background Blender/audio agents can hit rate limits: resume the same agent with SendMessage, never spawn duplicates.
11. Another AI may push to the same branch: fetch first, never force-push over its work.
12. Report honestly what was tested and what was not.
13. One thrown error inside `frame()` freezes the whole game every frame (a missing `lerp` import in the heartbeat sound froze players at low HP; a `const` used before its line in the zombie loop did the same). Before every push run ESLint with `no-undef` and `no-use-before-define` (variables) over `3d/src`, and test low HP + combat in the browser.
14. Combat 2.1: zombies wind up each swing (`ATK` table in ai/zombies.js) and only hit if you are still in reach and in front; walkers can grab (`S.grab`, mash attack/act/dodge or shove); runners lunge and stumble if they miss; zombies spawn and wake in packs (`gid`) and flank. Every swing costs stamina (`CFG.swingStamina`), hits cause hit-stop, knockback and stagger; shove = `CFG.shoveCost`.
15. Stealth 2.2: zombies only hear you standing close and moving; otherwise they must SEE you (cone in front) and suspicion builds ("?" = it comes to look, "!" = chase). Crouch beside/behind an unaware zombie -> red ring + "اغتيال" on the action button = silent instant kill (bosses/brutes: big hit + stun), slow-mo, wakes nobody. Melee has soft aim assist + a step-in, and every 3rd connected hit in a row is a heavy finisher. Tap any material chip (`data-src`) to open "where to get it" (ui/itemSources.js builds it from NDEF, RECIPES, LOOT, regions, wildlife). Coughing = toxic gas/sandstorm only; injury badges are tappable.

## 9. How Fares wants us to work

- Every update should be "radical" (big, real progress), at top quality (he compares to world-class games).
- Use parallel agents for big asset work (Blender categories, audio) and integrate their output.
- Deploy every finished update (push the deploy branch, restart docker, check logs) and tell him in a few Arabic lines.
- He plays on an iPhone in landscape. Big, clear buttons. Arabic UI first, English second.
- Catch obvious bugs yourself before he does: play-test visually after every change.

## 10. Status and next steps

- **FR Survival 3.0** is built, verified, and pushed to **`claude/3d-prototype`** (including `3d/dist/`). **NOT yet deployed** to Hostinger VPS — Claude handles deploy from `claude/3d-prototype` -> `claude/friendly-goodall-njen4s` (see `3d/HANDOFF_V3.md`).
- Verified in 3.0: `npm run build` (Vite 8 + PWA, 1.39 s), `npm run check` (`OK`), `npm test` (`11/11`), `server/server.js` whitelist + HTTP `206` Range audio streaming, production debug gate (`window.__gw` hidden without `?debug`), Rapier3D wall raycasts, Recast NavMesh across all 7 regions, `pmndrs/postprocessing` + calibrated gradient PMREM IBL, `three.quarks` VFX, zero console/page/HTTP errors, 14-travel GPU leak flatline (`rGeo: 210->212->200`, `rTex: 72->67->69`), and visual screenshot inspection (`932×430` landscape + `430×932` portrait).
- Next (v3.1+): fix `renderer.info.autoReset` so `?debug` FPS badge shows real draw calls instead of `1 dc`; real iPhone 14 Pro Max hardware profiling & PWA install test; optional CC0 glTF/KTX2 asset upgrades; 3D co-op on the existing WebSocket server.
