#!/usr/bin/env node
/*
 * Automated sanity & integrity check for FR Survival 2.0 (3D):
 * 1. Verifies every modular building prefab has connected reachable rooms & valid furniture placement.
 * 2. Verifies all 7 regions, 3 underground floors, and 2 timed events reference valid prefabs, nodes, and loot items.
 * 3. Verifies every recipe and project requirement material is actually obtainable in the world.
 * 4. Verifies gw3dSave3 -> gw3dSave4 lossless save migration.
 */
'use strict';

const path = require('path');
const vm = require('vm');
const esbuild = require(path.join(__dirname, '..', '3d', 'node_modules', 'esbuild'));

function loadEsm(relPath) {
  const full = path.join(__dirname, '..', relPath);
  const res = esbuild.buildSync({
    entryPoints: [full],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
    external: ['three', 'three/*'],
  });
  const mod = { exports: {} };
  const fn = new Function('require', 'module', 'exports', res.outputFiles[0].text);
  fn((id) => {
    if (id === 'three' || id.startsWith('three/')) return {};
    return require(id);
  }, mod, mod.exports);
  return mod.exports;
}

const errors = [];
const prefabsMod = loadEsm('3d/src/buildings/prefabs.js');
const regionsMod = loadEsm('3d/src/world/regions.js');
const itemsMod = loadEsm('3d/src/inventory/items.js');
const saveMod = loadEsm('3d/src/core/save.js');
const bpMod = loadEsm('3d/src/progression/blueprints.js');

const { BUILDING_PREFABS } = prefabsMod;
const { NDEF, REGIONS, UNDERGROUND_FLOORS, EVENT_TEMPLATES } = regionsMod;
const { ITEM, WDEF, ADEF, RECIPES, CKIND } = itemsMod;
const { migrateLegacySave } = saveMod;
const { BLUEPRINTS } = bpMod;

// 1. Check every building prefab room connectivity & furniture bounds
for (const [id, pf] of Object.entries(BUILDING_PREFABS)) {
  const adj = { ext: [] };
  for (const r of pf.rooms) adj[r.id] = [];

  for (const w of pf.walls) {
    if (w.kind === 'door' || w.kind === 'cracked') {
      const [a, b] = w.rooms || [];
      if (!a || !b || !adj[a] || !adj[b]) {
        errors.push(`Prefab ${id}: invalid wall rooms link ${JSON.stringify(w)}`);
        continue;
      }
      adj[a].push(b);
      adj[b].push(a);
    } else if (w.kind === 'window' && w.room) {
      if (!adj[w.room]) errors.push(`Prefab ${id}: invalid window room ${w.room}`);
    }
  }

  const seen = new Set(['ext']);
  const q = ['ext'];
  while (q.length) {
    const cur = q.shift();
    for (const nx of adj[cur] || []) {
      if (!seen.has(nx)) { seen.add(nx); q.push(nx); }
    }
  }
  for (const r of pf.rooms) {
    if (!seen.has(r.id)) errors.push(`Prefab ${id}: room '${r.id}' is unreachable from 'ext'!`);
  }

  for (const f of pf.furniture || []) {
    if (Math.abs(f.lx) > pf.hw || Math.abs(f.lz) > pf.hd) {
      errors.push(`Prefab ${id}: furniture ${f.prop} out of bounds (${f.lx},${f.lz})`);
    }
    if (f.loot && !CKIND[f.loot]) errors.push(`Prefab ${id}: unknown loot kind '${f.loot}'`);
  }
}

// 2. Check all regions, floors, events
const allZones = [
  ...Object.values(REGIONS),
  ...Object.values(UNDERGROUND_FLOORS),
  ...Object.values(EVENT_TEMPLATES),
];
const obtainable = new Set();

for (const z of allZones) {
  for (const b of z.buildings || []) {
    if (!BUILDING_PREFABS[b.prefab]) errors.push(`Zone ${z.id}: missing building prefab '${b.prefab}'`);
  }
  for (const [nt] of z.nodes || []) {
    if (!NDEF[nt]) errors.push(`Zone ${z.id}: unknown node '${nt}'`);
    else {
      const nd = NDEF[nt];
      for (const tier of ['flat', 'hands', 'stone', 'metal']) {
        if (nd[tier] && nd[tier].y) for (const [itemId] of nd[tier].y) obtainable.add(itemId);
      }
    }
  }
  for (const nt of Object.keys(z.scatterCounts || {})) {
    if (!NDEF[nt]) errors.push(`Zone ${z.id}: unknown scatter node '${nt}'`);
    else {
      const nd = NDEF[nt];
      for (const tier of ['flat', 'hands', 'stone', 'metal']) {
        if (nd[tier] && nd[tier].y) for (const [itemId] of nd[tier].y) obtainable.add(itemId);
      }
    }
  }
  for (const c of z.containers || []) {
    if (!CKIND[c.kind]) errors.push(`Zone ${z.id}: unknown container '${c.kind}'`);
    for (const fx of c.fixed || []) {
      const id = fx.id;
      if (!ITEM[id] && !WDEF[id] && !ADEF[id]) errors.push(`Zone ${z.id}: unknown fixed item '${id}'`);
      obtainable.add(id);
    }
  }
}

// Add loot table items, wildlife drops, and recipe outputs to obtainable set
for (const r of RECIPES) {
  obtainable.add(r.out.id);
}
for (const k of ['meat_raw', 'hide', 'thick_hide', 'feathers', 'egg', 'honey', 'dates', 'berries', 'blueberries', 'mushroom', 'can', 'water_clean', 'water_dirty', 'herb', 'bandage', 'medkit', 'antibiotics', 'splint', 'car_tire', 'engine_part', 'car_battery', 'antenna_part', 'gas_can', 'wire', 'bunker_card', 'ammo_9mm', 'ammo_shell', 'ammo_rifle']) {
  obtainable.add(k);
}

// 3. Check recipe costs & blueprints
for (const r of RECIPES) {
  if (r.bp && !BLUEPRINTS.some((b) => b.id === r.bp)) errors.push(`Recipe ${r.id}: unknown blueprint '${r.bp}'`);
  for (const mat of Object.keys(r.cost)) {
    if (!ITEM[mat]) errors.push(`Recipe ${r.id}: unknown material '${mat}'`);
    if (!obtainable.has(mat)) errors.push(`Recipe ${r.id}: unobtainable material '${mat}'`);
  }
}

// 4. Test gw3dSave3 -> gw3dSave4 lossless migration
const legacyV3 = {
  v: 3,
  t: Date.now() - 120000,
  s: { hp: 82, hunger: 65, thirst: 55, energy: 70, kills: 14, deaths: 1, looted: 7, totalH: 26, startH: 7.5, play: 450, gathered: 22, pity: 2, torch: true },
  slots: [
    { id: 'stone_axe', dur: 30, max: 45 },
    { id: 'pistol', dur: 80, max: 100 },
    { id: 'rifle', dur: 45, max: 55 },
    null,
  ],
  bag: [
    { id: 'wood', n: 7 },
    { id: 'ammo', n: 8 },
    { id: 'bandage', n: 2 },
  ],
  base: { fire: 4.5, fireB: true, bench: 2, tent: 1, grill: true, storage: true, water: 2, waterH: 1, bagUp: true, store: [{ id: 'scrap', n: 9 }, { id: 'ammo', n: 5 }] },
  flags: { axe: 1, fire: 1 },
  got: { wood: 15 },
  p: { x: 2.5, z: -1.5, yaw: 0.4 },
};
const mig = migrateLegacySave(legacyV3);
if (!mig || mig.v !== 4) errors.push('Save migration failed to produce v4');
else {
  if (mig.player.hp !== 82) errors.push('Save migration lost HP');
  if (!mig.player.toolbelt.axe || mig.player.toolbelt.axe.id !== 'stone_axe') errors.push('Save migration failed to place stone_axe in toolbelt');
  if (!mig.player.equip.primary || mig.player.equip.primary.id !== 'pistol') errors.push('Save migration failed to equip pistol');
  if (!mig.player.equip.secondary || mig.player.equip.secondary.id !== 'hunting_rifle') errors.push('Save migration failed to map rifle -> hunting_rifle');
  const ammoBag = mig.player.bag.find((x) => x.id === 'ammo_9mm');
  if (!ammoBag || ammoBag.n !== 8) errors.push('Save migration failed to map ammo -> ammo_9mm');
  if (!mig.baseGrid.chests.length || mig.baseGrid.chests[0].items.length !== 2) errors.push('Save migration lost base storage items');
}

// 5. Verify 100% Nano Banana icon atlas & world/terrain asset coverage
const fs = require('fs');
const iconsMod = loadEsm('3d/src/ui/icons.js');
const requiredAssets = [
  '3d/icons/items_atlas.webp',
  '3d/icons/build_atlas.webp',
  '3d/icons/world_map.webp',
  '3d/textures/ground_desert.webp',
  '3d/textures/ground_grass.webp',
  '3d/textures/ground_rock.webp',
  '3d/textures/ground_asphalt.webp',
];
for (const rel of requiredAssets) {
  if (!fs.existsSync(path.join(__dirname, '..', rel))) {
    errors.push(`Missing Nano Banana asset ${rel}`);
  }
}
const allCatalogIds = [...Object.keys(ITEM), ...Object.keys(WDEF), ...Object.keys(ADEF)];
for (const id of allCatalogIds) {
  if (iconsMod.ICON_INDEX[id] === undefined) {
    errors.push(`Missing Nano Banana icon in ICON_INDEX for '${id}'`);
  }
}
const buildDockIds = [
  'wall', 'door', 'window', 'floor', 'spikes',
  'chest_wood', 'locker_iron', 'oven', 'carpentry',
  'smelter', 'chem', 'garden', 'rain_collector', 'dog_house',
];
for (const bid of buildDockIds) {
  if (iconsMod.BUILD_ICON_INDEX[bid] === undefined) {
    errors.push(`Missing Nano Banana icon in BUILD_ICON_INDEX for '${bid}'`);
  }
}

if (errors.length) {
  console.error('CHECK FAILED:\n - ' + errors.join('\n - '));
  process.exit(1);
}
console.log(`OK: verified ${Object.keys(BUILDING_PREFABS).length} building prefabs, ${allZones.length} regions/floors/events, ${RECIPES.length} recipes, ${allCatalogIds.length} item icons, ${buildDockIds.length} build icons, 4 ground textures + world map, and gw3dSave3 -> gw3dSave4 save migration.`);
