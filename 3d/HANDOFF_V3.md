# FR Survival 3.0 — Engineering Handoff for Claude

Branch: **`claude/3d-prototype`** (built & committed with `3d/dist/` ready to deploy)
Do **NOT** assume `server/docker-compose.yml` runs `npm run build`: it clones the branch and runs `exec node /srv/app/server/server.js`. **`3d/dist/` MUST always be rebuilt and committed on every release.**

---

## 1. What Changed in FR Survival 3.0

FR Survival 3.0 upgrades the 3D survival game from a custom-loop prototype into a modular, Unity-caliber browser architecture targeting **iPhone 14 Pro Max (A16 Bionic, 6 GB RAM, 60 FPS high quality)** and desktop browsers.

### Major Open-Source Libraries Integrated (`3d/package.json`)
| Library | Purpose | Module |
| --- | --- | --- |
| `@dimforge/rapier3d-compat` (`^0.21.0`) | WASM static BVH physics & accurate raycasts across world-space building `wallSegs`, base walls/doors, props | `3d/src/physics/physicsWorld.js` |
| `recast-navigation` + `@recast-navigation/three` (`^0.44.0`) | Recast/Detour solo NavMesh carved from `b.wallSegs`, base walls, obstacles >= 0.72 m; 4 queries/frame budget per-agent path cache | `3d/src/ai/navMesh.js` |
| `three-mesh-bvh` (`^0.10.1`) | BVH acceleration dependency installed & bundled | `3d/vite.config.js` |
| `postprocessing` (`^6.39.6`) | `EffectComposer` + `BloomEffect` (mipmapBlur, dark-scaled) + `VignetteEffect` + `ToneMappingEffect` (`ACES_FILMIC`) + `SMAAEffect` (high/desktop) | `3d/src/render/post.js` |
| `three.quarks` (`^0.18.0`) | GPU-instanced `BatchedParticleRenderer` (campfire flames/embers/smoke, barrel & bloater explosions, muzzle flash) | `3d/src/render/vfx.js` |
| `howler` (`^2.2.4`) | Web Audio sprite engine (4 sheets instead of 275 MP3 requests), iOS Safari `'interrupted'` recovery, indoor lowpass `BiquadFilterNode`, stereo panning | `3d/src/audio/soundscape.js` |
| `miniplex` (`^2.0.0`) | ECS entity registry (`liveZombies`, `liveWildlife`, `liveContainers`) | `3d/src/core/ecs.js` |
| `zustand` (`^5.1.0`) | Vanilla HUD store decoupling 60 Hz sim from DOM mutations (dirty-only updates) | `3d/src/ui/store.js` |
| `nipplejs` (`^1.0.4`) | Dual dynamic touch joysticks replacing hand-rolled `bindStick` | `3d/src/main.js` |
| `vite` (`^8.4.4`) + `vite-plugin-pwa` (`^2.0.0`) | Fast ES2020 chunked production build (`3d/dist/`) + offline Workbox service worker + RTL web app manifest | `3d/vite.config.js` |
| `vitest` (`^5.1.2`) | Fast headless unit tests for core math, save migrations, spoilage, capacity, regions | `3d/vitest.config.js`, `3d/tests/core.test.js` |

### New Export Map
- `3d/src/physics/physicsWorld.js`: `isPhysicsReady`, `initPhysics`, `disposePhysicsWorld`, `rebuildPhysicsRegion`, `setPhysicsDoorOpen`, `disablePhysicsCrackedWall`, `raycastPhysics`, `physicsStats`
- `3d/src/ai/navMesh.js`: `isNavMeshReady`, `initNavMesh`, `disposeNavMesh`, `resetNavBudget`, `rebuildNavMeshForRegion`, `getNavStep`, `navMeshStats`
- `3d/src/core/ecs.js`: `ecsWorld`, `liveZombies`, `liveWildlife`, `liveContainers`, `clearEcsWorld`, `ecsStats`
- `3d/src/render/post.js`: `initPostProcessing`, `setPostQuality`, `resizePost`, `renderFrame`, `postStats`
- `3d/src/render/vfx.js`: `initVfx`, `setCampfireVfx`, `spawnExplosionVfx`, `spawnMuzzleVfx`, `updateVfx`, `clearTempVfx`
- `3d/src/ui/store.js`: `hudStore`, `pushHudSnapshot`, `bindHudStoreToDom`

---

## 2. Asset & Audio Optimization Summary

### GLZ Model Pruning (~4.0 MB disk / ~12 MB raw saved)
- `3d/models/buildings.glz`: **2,172.2 KB -> 66.4 KB** (pruned 59 unused nodes; retained `Prop_Well_Stone` & `Prop_Well_Wood`)
- `3d/models/vehicles.glz`: **2,434.1 KB -> 1,155.4 KB** (pruned 8 unused nodes)
- Deleted dead legacy bundles: `3d/models/player.{glb,glz}`, `3d/models/zombie.{glb,glz}`, `3d/models/props.{glb,glz}` (**-634 KB**)

### Audio Sprites (`tools/pack_audio_sprites.py`)
Packed all 275 CC0 MP3 clips into **4 Howler-ready sprites (`2,430.3 KB` total)** under `3d/audio/sprites/`:
- `core.mp3` (69 sprites) — footsteps, UI, inventory, survival
- `combat.mp3` (110 sprites) — melee, guns, zombies, player, damage
- `world.mp3` (111 sprites) — gathering, crafting, doors, wildlife, tools
- `ambient.mp3` (6 stereo loop sprites) — day/strong wind, birds, night, rain, fire crackle
- `manifest.json` — millisecond `[start, duration, loop]` maps + gain/pitch metadata

> Original `3d/audio/*.mp3` files are intentionally kept in the repo as reproducible source files for `python3 tools/pack_audio_sprites.py`. `soundscape.js` loads only `audio/sprites/*` at runtime. **Zero music** anywhere.

### PWA & Icons
- `3d/icons/pwa_192.png`, `3d/icons/pwa_512.png`, `3d/icons/apple-touch-icon.png`
- `3d/dist/manifest.webmanifest` (`name: "FR Survival 3.0"`, `lang: "ar"`, `dir: "rtl"`, `display: "fullscreen"`)
- Root `sw.js` bumped to `gravewave-v11` and explicitly excludes `/3d` so Vite's `3d/dist/sw.js` owns `/3d/` cleanly.

---

## 3. Critical Bugs Fixed (Phase 1 + QA Visual/Memory Audit)

1. **Physics / Building Geometry (`interiors.js`, `physicsWorld.js`, `navMesh.js`)**: Uses world-space `building.wallSegs` (`{ x1, z1, x2, z2, doorRef?, windowRef?, broken? }`) with `atan2(-dz, dx)`. Calls `world.step()` inside `flushQueryBVH()` after disabling door/cracked-wall colliders so raycasts update immediately.
2. **GPU Memory Leak Across Region Travels (`zombies.js`, `main.js`)**: `SkeletonUtils.clone()` creates a unique `THREE.Skeleton` (`boneTexture` `DataTexture`) per cloned `SkinnedMesh` that `material.dispose()` never frees. Added `o.skeleton.dispose()` (deduplicated via `Set`) inside `removeZombie()` and `rebuildPlayer()`. Initial camp GPU textures dropped from **101 -> 66**, and `najdi_quarter` dropped from **253 -> 94**!
3. **Daytime Overexposure / Whiteout (`pipeline.js`, `post.js`)**: Replaced the unnormalized Preetham `Sky` dome inside `PMREMGenerator` (which output raw HDR radiance ~10–30× too bright on matte desert sand) with a calibrated atmospheric sky-ground gradient `ShaderMaterial` (`uGain: 0.48` day / `0.36` dusk / `0.14` night, `environmentIntensity: 0.24 / 0.18 / 0.08`). Raised `BloomEffect` `luminanceThreshold` to `1.22` and scaled intensity with `SKY.dark` (`0.12–0.18` day -> `0.56–0.62` night/bunker).
4. **Stray Campfire VFX in Other Regions (`vfx.js`)**: `BatchedParticleRenderer` draws active systems regardless of parent `Group.visible`. Changed `setCampfireVfx()` to attach/detach `fireSystems` via `batch.addSystem()` / `batch.deleteSystem()` (clearing stale particles) only when state changes.
5. **Server Whitelist (`server/server.js`)**: Updated `allowed3d` regex to serve `3d/dist/` first and allow `audio/(?:sprites/)?[\w.-]+\.(mp3|m4a|ogg|json)`, `sw.js`, `registerSW.js`, `workbox-*.js`, `manifest.webmanifest`, and `assets/*`. HTTP `206` byte-range streaming verified for `.mp3`.
6. **Apple TBDR Early-Z (`loader.js`)**: Removed `Bayer 4×4 discard` from opaque `MAT_LIT`/`MAT_FOLIAGE`/`MAT_GRASS`. Upgraded `unz()` to async `DecompressionStream('gzip')` (fallback `gunzipSync`).
7. **Core Gameplay & Softlock Fixes**:
   - `vision.js`, `interiors.js`, `raids.js`, `injuries.js`, `combat.js`, `containers.js`: rotation math, cooler 4× spoilage slowdown, `perk_camel`, durability safety, room shrouds.
   - `worldMapModal.js`: added `refuelPickup` button (`gas_can` -> +50% fuel), expired event pruning, re-validated access in `PA.travelTo`, `vector-effect="non-scaling-stroke"`.
   - `regions.js`: guaranteed `gas_can` loot in `quarry_mine` and `sector_zero`; pruned invalid prop names.
   - `save.js`: `normalizeSaveData()` deep merge, persists `maxHp`, `activeHand`, `stewBuffT`, `raidActive`, `raidWaveLeft`, `raidKills`, `weather`; syncs `S.play` in `applyAwayCredit`.
   - `zombies.js`: LOS checks on sight/stalker/acid, sim timer `swellT` replacing `setTimeout`, charger wall-slam stun fix, corpse sink Y fix, `resetZombieState()`.
   - `weather.js`: sim timer `pendingThunderT` replacing `setTimeout`, `groundY`-grounded rain/sand.
   - `terrain.js`: fixed stream `-yaw` rotation, upgraded pond/stream water to animated **Fresnel + ripple + shoreline foam `ShaderMaterial`**.
   - `gridBuilder.js`: `demolishWallAt()` (50% refund), synced `setPhysicsDoorOpen`.
   - `hud.js` & `index.html`: fixed `altAmmo` count, added `cooler`/`gunrack`/`water_barrel` build icons, 16 px drag threshold + `pointercancel` in `onTap()`, centered `#bossBar`, `body.lefty` thumb mirror, `-webkit-backdrop-filter`, `env(safe-area-inset-*)`, landscape `.wmap` fit (`max-height: 175px`), portrait pill truncation (`max-width: 90px`), `#travelLoad` `.show` CSS.
   - `main.js`: `S.healAmt` incremental healing, `S.totalH` consistency, `visibilitychange`/`pagehide` force save, `blur` key reset, `webglcontextlost`/`restored`, `hair`/`beard` swatches in `#custom`, `window.__gw` gated behind `?debug` or `DEV`.

---

## 4. Verified QA Results (FR Survival 3.0)

| Check | Result |
| --- | --- |
| `npm run build` (Vite 8 + PWA) | **PASS** (1.39 s, 13 precache entries, `3d/dist/`) |
| `npm run check` (`tools/check_3d_world.js`) | **PASS** (13 prefabs, 12 regions/floors/events, 49 recipes, 95 item icons, 14 build icons, 4 ground textures, save migration) |
| `npm test` (Vitest) | **PASS** (`11/11` tests) |
| `server/server.js` manifest & audio sprite | **PASS** (`manifest.webmanifest` 200, `audio/sprites/manifest.json` 200, `core.mp3` Range **206**) |
| Prod debug gate (`window.__gw` without `?debug`) | **PASS** (`undefined` in production URL) |
| Rapier3D solid wall raycast (`Najdi_Elder_House`) | **PASS** (exact hit on segment `(-13,42)->(-13,40)` at `(-12.82, 41)`) |
| Recast/Detour NavMesh | **PASS** (`hasMesh: true` across all 7 regions) |
| 14-travel GPU memory leak flatline | **PASS** (Cycle 2→3 `camp`: `rGeo 210→212→200`, `rTex 72→67→69`; `najdi`: `172→170`, `rTex 99→100`; `palm_wadi`: `173→167`, `rTex 75→77`; `physCols` exact `61/135/70`) |

---

## 5. Build, Check, Test & Deploy Instructions

```bash
# 1. Build production bundle + PWA into 3d/dist/
cd 3d && npm ci && npm run build

# 2. Data integrity & save migration checker
npm run check

# 3. Unit tests (Vitest)
npm test

# 4. Real server test (verifies server/server.js whitelist & HTTP 206 Range)
cd .. && PORT=8125 node server/server.js
# Open http://127.0.0.1:8125/3d/ (add ?debug&touch&lang=ar for window.__gw)
```

### Deploying to Hostinger VPS (for Claude)
Fares requested that Antigravity **push ONLY to `claude/3d-prototype`** and leave deployment to Claude:
1. Pull/verify `claude/3d-prototype` (make sure `3d/dist/` is present in the commit!).
2. Run a quick smoke check if desired, then push that commit SHA to the deploy branch:
   ```bash
   git push origin <sha>:refs/heads/claude/friendly-goodall-njen4s
   ```
3. Restart docker project `gravewave` on Hostinger VPS `2082532` (never touch other projects!) and verify logs show `"Cloning"` + `"serving"`.
4. Confirm `https://game.srv2082532.hstgr.cloud/3d/` serves `manifest.webmanifest`, `audio/sprites/manifest.json`, and `audio/sprites/core.mp3` (`206` on Range).

### Rebuild Audio Sprites (if adding CC0 SFX later)
```bash
python3 tools/pack_audio_sprites.py   # requires ffmpeg + ffprobe
```

---

## 6. Known Notes & Next Backlog (v3.1+)
- **v3.1 Hotfix (included)**: Fixed `nipplejs@1.0.4` breaking single-argument `evt.data` callback that froze touch movement/aim (now `dataOnly: true` driving sleek translucent `#stickL`/`#stickR` rings with no force squaring), and streamlined the mobile HUD (`HUD v3.1`: tiny top-center clock pill, auto-hiding noise/raid tags, compact vitals + 1-line clickable objective, single-row top-left icons + collapsible `#moreMenu` drawer for Map/Torch/Settings/Menu, muted empty slots).
- **Draw-call counter in FPS badge**: When `pmndrs/postprocessing` `EffectComposer` is active, `renderer.info.render.calls` resets inside the final `EffectPass` quad (shows `1 dc` in `?debug` badge). Fix cleanly by setting `renderer.info.autoReset = false` and calling `renderer.info.reset()` once at start of each frame before `renderFrame()`.
- **Old `3d/game.bundle.js`**: Kept only via `npm run build:legacy` for fallback reference; `server/server.js` prioritizes `3d/dist/`. Do not deploy changes expecting `game.bundle.js` to be used unless `3d/dist/` is deleted.
- **Optional next visual upgrades**:
  1. Replace low-poly Blender prop/character packs selectively with higher-detail CC0 glTF packs (KayKit / Quaternius) + KTX2/Basis texture compression if desired.
  2. Real iPhone 14 Pro Max hardware profiling (touch latency, thermal stability over 20 min, Safari PWA install, WebGL RAM).
  3. 3D multiplayer co-op wired into the existing `server/server.js` WebSocket room layer.
  4. Dynamic weather lighting accents & rain/storm puddle ripples.
