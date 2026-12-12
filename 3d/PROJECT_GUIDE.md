---
name: gravewave-3d
description: Full working knowledge of Fares's zombie survival game FR Survival 2.0 (formerly Gravewave 3D; repo SA-502/the-II-zombie-game, 3d/ folder) - module map, build, test, Hostinger deploy, Blender models, audio, design numbers, lessons learned, his preferences and the roadmap. Read before touching the game.
---

# FR Survival 2.0 (formerly Gravewave 3D) - project guide

Read this whole file before you change anything. It replaces a very long conversation.
The same text lives in the repo at `3d/PROJECT_GUIDE.md` (keep both in sync when the project changes).

The game is named **FR Survival** (FR = Fares, the creator; the logo is an orange FR badge + SURVIVAL,
Latin letters in both languages). Internal names keep `gravewave` on purpose: the docker project, the
repo, older storage keys. Do not rename those (saves and deploys depend on them).

The owner is Fares (فارس), Riyadh. Talk to him in **Arabic**, natural and human (not a report).
Any English word inside an Arabic reply goes **in parentheses**. Never put **music** in anything
(sound effects only). Keep chat replies short; he reads on a phone.

Fares works on the game with more than one AI: Claude (this guide) and Google Antigravity (Gemini).
Version 2.0 (commit `91a53db`, 11 Dec 2026, "FR Survival 2.0 survival overhaul") was written in Antigravity:
it split the single `main.js` into ~35 modules and added regions, enterable buildings, a base grid, raids,
wildlife, a dog, quests and levels. **Always `git fetch` and read the latest commits before working**:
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
- `src/ai/` - `zombies.js` (8 classes + 2 bosses on the 10 skinned Blender variants), `wildlife.js` (hares, gazelles, wolves),
  `companion.js` (dog Raad, rescued in Palm Wadi).
- `src/combat/` - `combat.js` (melee arcs, backstab, dodge, hit-stop, arrows, bullets, acid, barrels), `injuries.js` (bleed, infection, sprain, poison, armour).
- `src/inventory/` - `items.js` (items, weapons, armour, packs, 49 recipes, loot tables), `containers.js` (grid bag 16-48 slots, stacks to 50, toolbelt, quick-stack).
- `src/progression/` - `blueprints.js` (levels 1-30, skill tree, perks), `quests.js` (5 chapters, 25 quests, notes).
- `src/render/` - `pipeline.js` (renderer, camera, dark nights, quality governor), `terrain.js` (biome splats, footstep surfaces),
  `vision.js` (roof cut-away, room darkness, line of sight), `weather.js` (clear, mist, sandstorm, thunderstorm).
- `src/assets/` - `loader.js` (GLZ/GLB loader, vertex-colour baking, materials; loads packs nature, objects, weapons,
  zombies, hero - buildings and vehicles packs are NOT loaded in 2.0), `procModels.js` (procedural walls, doors, roofs,
  stations, animal rigs).
- `src/audio/soundscape.js` - CC0 samples, indoor occlusion, surface footsteps, heartbeat/breathing. Zero music.
- `src/ui/` - `hud.js` (HUD, radar, slots, build bar, iOS-safe `onTap`), `inventoryModal.js`, `baseModal.js`,
  `journalModal.js`, `worldMapModal.js`, `icons.js` (SVG icons, no crosses).
- `game.bundle.js` - built output, committed (~1 MB). `index.html` - DOM HUD + CSS (RTL Arabic).
- `models/*.glz` + `*.json` (gzip Blender packs + metadata; raw `.glb` gitignored), `audio/*.mp3` + `manifest.json` + `CREDITS.md`.
- Repo `tools/check_3d_world.js` - data integrity check (prefabs, regions, recipes obtainable, save migration). Must print `OK`.
- Repo `tools/pack_models.py` - writes `.glz`, `models/models.json` and `audio/pack.json` (the last two for the artifact only).
- Repo `tools/blender3d/v2/` - Blender kit and `build_*.py` per category (see section 6).
- Repo `server/server.js` - static server + multiplayer. **It whitelists 3d paths** with a regex
  (`3d/(index.html|game.bundle.js|models/*.(glb|glz|json)|audio/*.(mp3|json))`) and maps `/3d` and `/3d/` to `3d/index.html`.
  Any new file type or folder under 3d MUST be added there or it is 404 on the live site.

## 3. Build, run, test

```
cd 3d && npm install && npm run build      # = esbuild src/main.js --bundle --minify --format=iife --target=es2019 --outfile=game.bundle.js
node ../tools/check_3d_world.js             # must print OK
PORT=8125 node ../server/server.js           # REAL server rules (catches whitelist 404s); open http://127.0.0.1:8125/3d/
```
- Query flags: `?autostart&continue&touch&debug&pr=1&lang=ar|en&daylen=<sec per day>&hour=`.
- Debug API `window.__gw`: `S, zombies, wildlife, containers, RES, REGIONS, player, input, camera, scene,
  travel(id,'walk'|'drive'), enterFloor(id), setHour(h), setWeather(k), startRaid(), spawn(n,type,state,dist),
  tp(x,z), item(id,n), give(id), rescueDog(), unlockAll(), buildPiece(p), act(), open('bag'|'journal'|'map'|'fire'|'bench'|'tent'|'pickup'|'radio'...),
  closePanel(), save(), load(), die(), respawn(), stats()`.
- Headless tests: Playwright + `/usr/bin/google-chrome` with SwiftShader flags
  (`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`). 5-20 fps,
  dt capped, so wait for state (game running, no intro walk) rather than fixed sleeps. Test phone sizes
  (844x390 landscape, 390x800 portrait, touch). Record every response >= 400 to catch missing files.
- ALWAYS look at screenshots of real play (walking in 4 directions, gathering, fighting, building, entering a
  building, travel, night, death, menus on a phone viewport). Number-only checks once missed an obvious bug.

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

- 2.0 is live (deployed 11 Dec 2026 from `91a53db`). Claude checked only that it builds, the checker passes,
  the menu loads and a new game starts in the camp with no errors and no 404s through the real server.
  Travel, buildings, base grid, raids, weather, dog, bosses and save migration on a real phone were NOT tested by Claude.
- Next: a full visual play-test of 2.0 on phone sizes; update the preview artifact; mobile performance on a real
  iPhone; balance pass per region; 3D co-op on the existing server; pixelfx effects.
