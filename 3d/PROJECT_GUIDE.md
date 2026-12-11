---
name: gravewave-3d
description: Full working knowledge of Fares's zombie survival game FR Survival (formerly Gravewave 3D) (repo SA-502/the-II-zombie-game, 3d/ folder) - code layout, build, test, deploy to Hostinger, Blender model and audio pipelines, game design numbers, lessons learned, the owner's preferences and the roadmap. Read before touching the game.
---

# FR Survival (formerly Gravewave 3D) - project guide

The game is named **FR Survival** (FR = Fares, the creator; shown as an orange FR badge + SURVIVAL). Internal names keep `gravewave` on purpose: the docker project, localStorage keys (`gw3dSave3`, `gravewave.lang`), the repo name. Do not rename those (saves and deploys depend on them).

Read this whole file before you change anything. It replaces a very long conversation.
The owner is Fares (فارس), Riyadh. Talk to him in **Arabic**, natural and human (not a report).
Any English word inside an Arabic reply goes **in parentheses**. Never put **music** in anything
(sound effects only). Keep chat replies short; he reads on a phone.

## 1. What the game is

- Top-down 3D zombie **survival** for the browser (phone first, landscape and portrait, also PC).
  Low-poly stylised look (not hyper-real, but never "just boxes"). Open-ended: no rounds, day/night,
  every night harder. You start with fists beside a ruined tent.
- Loop: gather from nature (trees, rocks, plants, clay, flint, water, nests, hives) -> craft stone
  tools -> build/light the campfire -> repair workbench -> scavenge containers -> tent (sleep/save) ->
  snares for meat -> survive nights, hordes and graveyards.
- The original 2D game lives at the repo root (index.html, js/, css/, assets/) with a Node
  multiplayer server (server/server.js, WebSocket rooms, co-op). The 3D game is `3d/` and is
  linked from the 2D menu (`../index.html`).

## 2. Where things are

| Thing | Value |
| --- | --- |
| Repo | `SA-502/the-II-zombie-game` (GitHub) |
| Work branch | `claude/3d-prototype` |
| Deploy branch | `claude/friendly-goodall-njen4s` (fast-forward it to the work branch, push) |
| Live server | Hostinger VPS id `2082532`, docker project `gravewave` (clones the deploy branch on start) |
| Live URL | `https://game.srv2082532.hstgr.cloud/3d/` (2D at `/`) |
| Deploy step | after push: Hostinger `vps_docker_restart {virtualMachineId: 2082532, projectName: "gravewave"}`, check `vps_docker_logs` for "Cloning" + "serving". Never touch other docker projects on that VPS (n8n, solar, taqat, huroof, shifra...). |
| Preview artifact | claude.ai artifact slug `fc31671a-981e-44c2-9b0c-2b3d398f3804` (owner-only; publish `index.html`, `game.bundle.js`, `models/models.json`, `audio/pack.json`; files must be under /home, not /tmp) |
| Regions plan doc | `https://claude.ai/artifact/7JhYASar1FWMNR1Ymaaj9n` (Claude Doc) |
| Commit trailer | `Co-Authored-By: Claude ... <noreply@anthropic.com>` + session line |

### Files in `3d/`
- `src/main.js` - the WHOLE game in one ES module (~2600 lines). Three.js 0.187 from npm.
- `game.bundle.js` - built output, committed (the server serves it).
- `index.html` - DOM HUD + CSS (RTL Arabic), loads the bundle.
- `models/*.glz` - gzip of each Blender pack (committed). `*.json` - per-pack metadata (colliders, size,
  tags, kind, res, h). Raw `*.glb` of the new packs are gitignored (rebuilt by the Blender scripts);
  legacy `player.glb zombie.glb props.glb` are committed. `models/models.json` = base64 of all packs
  for the artifact viewer (gitignored, built by `tools/pack_models.py`).
- `audio/*.mp3` + `audio/manifest.json` + `audio/CREDITS.md` (275 CC0 recordings, ~3.5 MB).
  `audio/pack.json` = base64 copy for the artifact (gitignored).
- `PROJECT_GUIDE.md` - this file.
- Repo `tools/pack_models.py` - writes the .glz files, models.json and audio/pack.json. Run after any model/audio change.
- Repo `tools/blender3d/v2/` - Blender kit: `gw_kit.py`, `gw_char.py` (rig + clips), `STYLE.md`,
  `CHARACTERS.md`, `jobs/*.md`, `build_nature.py build_objects.py build_buildings.py build_vehicles.py
  build_weapons.py build_zombies.py build_player.py`, `viewer/` (contact-sheet renderer).
- Repo `server/server.js` - static server + multiplayer. **It whitelists 3d paths** with a regex:
  `3d/(index.html|game.bundle.js|models/*.(glb|glz|json)|audio/*.(mp3|json))`. Any new file type
  or folder under 3d MUST be added there or it is 404 on the live site.

## 3. Build, run, test

```
cd 3d && npx esbuild src/main.js --bundle --minify --format=iife --target=es2019 --outfile=game.bundle.js
python3 -m http.server 8123 --bind 127.0.0.1        # quick local test (serves everything)
PORT=8125 node ../server/server.js                    # REAL server rules (catches whitelist 404s)
```
- Query flags: `?autostart&continue&touch&debug&pr=1&lang=ar|en&daylen=<sec per day>&hour=`.
- Debug hook `window.__gw`: `S, zombies, containers, BASE, RES, SNARES, YARDS, SET, audio(), spawn(n,type,state,dist),
  setHour(h), tp(x,z), item(id,n), horde(), act(), save(), load(), die(), respawn(), open('bag'|'craft'|'tent'|'fire'|'site:bench'...),
  advance(hours), stats()`.
- Headless tests: Playwright + `/usr/bin/google-chrome` with SwiftShader flags
  (`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`).
  It runs at 5-20 fps and dt is capped at 0.05 s, so game time is slow: always wait until
  `__gw.S.running && !__gw.S.emerge` before acting. Test phone sizes (844x390 landscape, 390x800 portrait, `touch`).
- ALWAYS look at screenshots of real play (walking in 4 directions, gathering, fighting, night, death,
  menus on a phone viewport). Number-only checks missed an obvious bug once (player not facing walk
  direction). Run the build and play test after every change.

## 4. Code map of `src/main.js` (search these names)

- Audio: `loadAudio, loadSnd (queue of 3), snd(id,{x,z,vol,rate,cd,far,delay}), loopTo, updateAudio, stepSurface, SFXMAP`
  -> `sfx.<event>(x,z)`. Positional fade + stereo pan. Synth `SYNTH` only if the recordings fail to load.
- Rendering: `MAT_LIT` (vertex colours baked from Blender materials) + `MAT_GLOW`; `collect / bakeProps / bakeRig`;
  see-through shader patched into `MAT_LIT.onBeforeCompile` (uniforms `SEE.uP/uC/uOn`, discards fragments
  between camera and player above 0.75 m). Static props merged per 22 m chunk (`placeStatic, chunkFor,
  flushChunks`); resource nodes are per-model `InstancedMesh` (`addRes, setRes, finalizeRes, flushRes`).
- Assets: `loadAssets` (tries `models/<n>.glz` -> `.glb` -> `models/models.json`; packs `nature objects buildings
  vehicles`, `weapons`, skinned `zombies` + `hero`), `ensureProp / firstProp / STAND_IN / FBP` fallbacks
  (a missing model never crashes: `propMesh` returns an empty group).
- World: `WORLD = 34` (circle radius), `cwx` clamp, rings R0 0-10 (camp) R1 10-18 R2 18-27 R3 27-34,
  `buildWorld()` order: camp -> pond oasis (13,-7), well grove (-17,15), seep, hare tracks -> graveyards
  (crypt + chest, graves) -> abandoned buildings (`BLD`, each with its loot container) -> containers by ring
  (`CONT`), cars (`CARS`), police crates, barrels -> resource fill (`NCOUNT`) -> small flora, fruit/nests/hives
  on trees -> lamps, fence, treeline. Order matters: later steps only get the space left.
- Resources: `NDEF` (21 node types: verb, tool class axe/pick/knife, yields per tier hands/stone/metal,
  respawn in play-hours, noise, models), `TOOLS`, `gatherPlan, finishGather, fellTree, updateRes`.
- Items/crafting: `ITEM, RECIPES (st: hand|fire|grill|bench1-3), UPG (fire, bench[3], tent[2], grill, storage, sand), LOOT, rollLoot, CKIND`.
- Build panels: `SITE_INFO, pSite(kind), reqRows, SRC (where each material comes from), buildMarkers/updateMarkers` (hammer icons, green when ready).
- Actions: `nearestAct` (score = distance minus min(radius,1.5) so big camp sites never hide the plant at
  your feet), `actLabel, doAct, updateSearch, updateContainers, updateGatherAnim`.
- Population: `popTarget, spawnAmbient, updatePopulation, triggerHorde, updateHeat, updateYards`.
- Player: `updatePlayer` (body faces walking direction unless aiming by hand within 0.3 s touch / 1.2 s mouse;
  `input.aimAt`), skinned hero `initHeroSkinned, buildPlayerProto, makePlayer, pAction/updatePlayerAnim`,
  weapons `WMODEL` -> `W_*` models in `Hand_R` with `HAND_OFF`.
- Zombies: `ZTYPES (walker runner brute)`, skinned variants `ZV, initZombieSkinned, createZombie (scale 0.92 * variant scale), zPlay, setZ`.
- Time/save: `DAY_LEN` (600 s default), `S.play` (play seconds), `playH()` (timers run on play time, not
  sleep), `advanceClock, startSleep (energy < 70, one sleep per night), startEmerge/updateEmerge (step out of
  the tent, 45 s safety), applyAway (offline credit 0.2 h per minute away, cap 6 h, needs floor 20),
  SAVE_KEY 'gw3dSave3' (+ migration of 'gw3dSave2'), snapshot/loadGame/wipeWorld/resetGame/startGame`.
- UI: `T()/tr(ar,en)`, `applyLang`, `onTap(el, fn)` (pointerup taps - iOS drops clicks when the finger slides),
  `openPanel/renderPanel/PA.*`, settings, customization studio.

## 5. Design numbers (survival v3) - keep the balance

- Start: fists only, starter crate = 2 cloth, 2 dates, 1 dirty water. **No ammo anywhere early**; zombies never drop ammo or guns.
- Guns only from 2 police crates on the far edge, locked until 90 min play and day 6 ("distant sirens"), 4 % pistol per opening with pity on the 8th.
- Tools: stone axe (2 wood, 2 stone, 1 fibre), stone pick (2 wood, 3 stone, 1 fibre), flint knife, spear;
  iron axe/pickaxe at bench 2, machete bench 3. Stone tools repaired by hand (1 stone + 1 fibre). Tools wear 2 per hit.
- Campfire = build (5 wood, 4 stone) then light (1 wood + 1 flint); 3 h fuel per wood, max 12. Boil water costs 0.5 h fuel.
- Workbench L1 = 12 wood, 6 stone, 2 rope, 3 scrap. Tent L1 = 5 cloth, 4 wood, 2 rope. Clay oven = 6 clay, 4 stone, 2 wood.
  Storage (needs bench) = 10 wood, 4 nails, 1 rope. Nails: by hand 2 scrap + 1 stone -> 2, at bench 2 scrap -> 4, scrap heaps drop some.
- Population by day band; runners from day 3, brutes from day 6; hordes from day 4 (size 2 + day/2, cap 12);
  graveyards rise at night only near the player and never within 18 m of camp, one grave every 20-35 s.
- Perishable food spoils on `S.totalH`; mushrooms raw are poison (cook in clay oven).

## 6. Models (Blender pipeline)

- Headless Blender: `/home/claude/bpyenv/bin/python script.py` (bpy 4.5) in the Claude sandbox; machine has 2 cores, no GPU.
- Naming: props `Prop_*`, weapons `W_*`, zombies `Z_*`, hero parts `P_* H_* B_*`. Blender (x,y,z) -> three (x,z,-y);
  model front = three +Z; collider `[x,y,r]` in JSON -> game `[x,-y,r]`.
- Glow parts = materials named `glow_flame / glow_ember / glow_lamp / glow_eye*` (emissive). Lamp light point = empty `Lamp_Light`.
- Packs now: nature 73, objects (camp + containers + decor) 67, buildings 61 (houses, Najdi houses, ruins,
  walls, graveyard pieces - no crosses), vehicles 18, weapons/tools 36, zombies 10 skinned variants
  (one Rig, clips Idle Walk Run Attack Hit Death; Death holds last frame; Brute uses `scale`), hero
  (parts toggled by node name, clips Idle Walk Run Swing Gather Shoot Hurt Death; grip = Hand_R).
- Budgets: props 100-900 tris, trees under ~900, bushes under 300, buildings 800-4500, characters 1800-3200.
  Vertex colours carry AO and per-variant tints (the game keeps them).
- After any export: `python3 tools/pack_models.py`, rebuild, test, commit the .glz + .json.

## 7. Audio pipeline

- Only real CC0 recordings (sources: OpenGameArt packs via the zuujis-cc0 GitHub mirrors, Kenney). Mono 32 kHz mp3,
  one-shots ~-14 LUFS, loops 8.5 s crossfaded. `manifest.json`: id -> files, gain, pitch, loop, bus, category.
- Missing (do not fake with synth): heartbeat, owl, horn, bell. Weak: tree_fall, distant_howl, fire_ignite.
- Network in the sandbox: only GitHub, npm, PyPI work; freesound/opengameart/kenney sites are blocked.

## 8. Lessons learned (do not repeat these)

1. The live server whitelist made new files 404 -> game crashed with "undefined is not an object (e.lit)" on iPhone. Test with the real `server/server.js`.
2. iOS: `touch-action: none` + a touchmove `preventDefault` eats clicks if the finger moves a hair. Use `onTap` (pointerup) for buttons.
3. Facing: bodies follow movement unless the player aims. Check in screenshots, 4 directions.
4. Every buildable needs ONE clear panel (have/need per material + where to find it + big button). The broken workbench was un-repairable because its repair was hidden until level 1.
5. Every required material must be obtainable early (nails were not).
6. World-gen order decides what fits (containers/graveyards placed after the resource fill got no space).
7. Grave/zombie spawn distance rules can silently block spawns; log counts.
8. Tall props in front of the camera hide the player: keep R0 free of trees, use the see-through shader.
9. Headless browser is slow; wait for state, not fixed sleeps. The local `python -m http.server` dies sometimes: restart it.
10. Artifact viewer cannot serve binaries well and `publish_files` takes max 256 files and only paths under /home -> base64 packs.
11. Background Blender/audio agents can hit rate limits: resume the same agent with SendMessage, never spawn duplicates.
12. Report honestly what was tested and what was not.

## 9. How Fares wants us to work

- Every update should be "radical" (big, real progress), at top quality (he compares to world-class games).
- Use parallel agents for big asset work (Blender categories, audio) and integrate their output.
- Deploy every finished update (push both branches, restart docker, republish the preview) and tell him in a few Arabic lines.
- He plays on an iPhone in landscape. Big, clear buttons. Arabic UI first, English second.
- Catch obvious bugs yourself before he does: play-test visually after every change.

## 10. Roadmap

- **Next big update - regions** (plan in the Claude Doc above, waiting for his answers on 6 decisions):
  camp hub + valley (water, hunting, palms; danger 2) + forest (hardwood, hunter cabin; 2-3) + quarry
  (iron, coal, smelter; 3). One region loaded at a time; world-map screen; travel costs game hours +
  hunger/thirst (no energy system); per-region saved state (save v4, current world becomes "camp");
  lock-and-key progression; phases: framework -> valley -> forest -> quarry -> balance, each tested on his phone.
- Later: live animals/hunting AI, mounts, dog/companion, 3D co-op on the existing server, pixelfx effects, base damage.
- Known weak spots: buildings.glz 2.2 MB and vehicles.glz 2.5 MB are heavy; mobile performance not yet
  measured on a real phone (~200 draw calls, ~300k tris in tests); clay oven is still an old box model;
  fists need ~5 hits per walker (he may want faster).
