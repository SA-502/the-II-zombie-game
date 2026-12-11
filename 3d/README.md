# FR Survival - 3D (prototype)

Top-down 3D version of the game, built as a small playable prototype.

- `index.html` + `game.bundle.js`: the game (open `3d/index.html` from any static server; no build needed).
- `src/main.js`: the game source (Three.js). Rebuild with `npm install && npm run build` inside `3d/`.
- `models/*.glb`: characters and props, **made in Blender** with the scripts in `../tools/blender3d/`
  (`zombie.py`, `player.py`, `props.py`; run them in Blender after `lib.py`, then export GLB).
  `models/models.json` is a base64 copy used only where `.glb` cannot be served; it is not committed.
- Animations are baked in Blender: zombie `Walk / Idle / Attack`, player `Run / Walk / Idle`.
- Performance: the Blender parts are merged per body segment with vertex colours (about 15 draw calls per zombie)
  and the whole static world is merged into 2 meshes. The game lowers resolution and then shadows if FPS drops.

Controls: touch twin-stick (left move, right aim and fire, optional auto-aim) or WASD + mouse.
Test URL options: `?autostart`, `?debug` (fps overlay), `?lang=en`, `?pr=1` (pixel ratio), `?noshadow`.

Not wired yet: the real game's weapons, maps, co-op server, PvP characters. See the 2D code in `../js/`.
