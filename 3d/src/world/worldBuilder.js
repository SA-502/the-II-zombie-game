// Runtime 3D world instantiator & per-region delta serializer for all 7 regions + underground floors
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { mulberry32, clampWorldPos, rand, irand } from '../core/utils.js';
import { S } from '../core/state.js';
import { tr, getLang } from '../core/i18n.js';
import { A, MAT_LIT, MAT_FOLIAGE, MAT_LOOTED, MAT_GLOW, ensureProp, firstProp, propMesh } from '../assets/loader.js';
import { scene, lampPos, createGlowSprite } from '../render/pipeline.js';
import { buildTerrain, clearTerrain } from '../render/terrain.js';
import { clearVisionWorld, enterableBuildings } from '../render/vision.js';
import { spawnModularBuilding } from '../buildings/interiors.js';
import { rebuildBaseVisuals, clearBaseVisuals, BASE_RUNTIME } from '../base/gridBuilder.js';
import { spawnProjectSites, clearProjectsVisuals } from '../base/projects.js';
import { CKIND, TIER_COL, rollLoot } from '../inventory/items.js';
import { NDEF, getRegionSpec } from './regions.js';
import { createZombie, clearAllZombies } from '../ai/zombies.js';
import { spawnAnimal, clearWildlife } from '../ai/wildlife.js';
import { spawnCompanionForRegion, clearCompanionMesh } from '../ai/companion.js';
import { clearProjectiles, clearGasClouds, clearDecals } from '../combat/combat.js';

// Spatial hash grid for fast collision checks
export const colliders = [];
const grid = new Map();
const CELL = 6;
const cellKey = (cx, cz) => cx * 1000 + cz;

export function addCollider(c) {
  colliders.push(c);
  const x0 = Math.floor((c.x - c.r) / CELL), x1 = Math.floor((c.x + c.r) / CELL);
  const z0 = Math.floor((c.z - c.r) / CELL), z1 = Math.floor((c.z + c.r) / CELL);
  for (let cx = x0; cx <= x1; cx++) {
    for (let cz = z0; cz <= z1; cz++) {
      const k = cellKey(cx, cz);
      let a = grid.get(k);
      if (!a) grid.set(k, (a = []));
      a.push(c);
    }
  }
}

export function nearColliders(x, z, r, fn) {
  const x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL);
  const z0 = Math.floor((z - r) / CELL), z1 = Math.floor((z + r) / CELL);
  for (let cx = x0; cx <= x1; cx++) {
    for (let cz = z0; cz <= z1; cz++) {
      const a = grid.get(cellKey(cx, cz));
      if (a) for (const c of a) fn(c);
    }
  }
}

export function pushOut(p, r) {
  nearColliders(p.x, p.z, r + 1.4, (c) => {
    if (c.dead) return;
    const dx = p.x - c.x, dz = p.z - c.z, min = r + c.r, d2 = dx * dx + dz * dz;
    if (d2 < min * min && d2 > 1e-8) {
      const d = Math.sqrt(d2), k = (min - d) / d;
      p.x += dx * k;
      p.z += dz * k;
    }
  });
  const [cx, cz] = clampWorldPos(p.x, p.z, activeSpec ? activeSpec.bounds : null, 0.5);
  p.x = cx;
  p.z = cz;
}

export const RES = [];
export const containers = [];
export const barrels = [];
export const TRACKS = [];
export const SNARES = [];
export const WORLD_SITES = [];
export const WORLD_NOTES = [];
export let activeSpec = null;

const resMeshes = new Map();
const chunks = new Map();
const PARTS = [];
const spots = [];
const dynObjects = [];
const CHUNK = 24;

const tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3();
const _rm = new THREE.Matrix4(), _rq = new THREE.Quaternion(), _rp = new THREE.Vector3(), _rs = new THREE.Vector3();
const _rz = new THREE.Matrix4().makeScale(0, 0, 0);
const _cm = new THREE.Matrix4();

const ringGeo = new THREE.RingGeometry(0.76, 1.0, 28).rotateX(-Math.PI / 2);
export const ringMats = {};
for (const k of Object.keys(TIER_COL)) {
  ringMats[k] = new THREE.MeshBasicMaterial({ color: TIER_COL[k], transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false, fog: false });
}

function setGrey(g, on) {
  g.traverse((o) => {
    if (!o.isMesh) return;
    if (on && o.material === MAT_LIT) o.material = MAT_LOOTED;
    else if (!on && o.material === MAT_LOOTED) o.material = MAT_LIT;
  });
}

function chunkFor(x, z) {
  const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK), k = cx * 1000 + cz;
  let c = chunks.get(k);
  if (!c) chunks.set(k, (c = { parts: [], group: null, dirty: true }));
  return c;
}

function rebuildChunk(ch) {
  if (ch.group) {
    scene.remove(ch.group);
    ch.group.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); });
    ch.group = null;
  }
  const L = [], F = [], G = [];
  for (const p of ch.parts) {
    if (!p.on) continue;
    const t = A.props[p.type];
    if (!t) continue;
    _cm.compose(tmpV.set(p.x, 0, p.z), tmpQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.yaw), tmpS.set(p.scale, p.scale, p.scale));
    if (t.lit) (t.wind ? F : L).push(t.lit.clone().applyMatrix4(_cm));
    if (t.glow) G.push(t.glow.clone().applyMatrix4(_cm));
  }
  const grp = new THREE.Group();
  if (L.length) {
    const m = new THREE.Mesh(mergeGeometries(L, false), MAT_LIT);
    m.castShadow = true; m.receiveShadow = true; m.geometry.computeBoundingSphere();
    grp.add(m);
  }
  if (F.length) {
    const m = new THREE.Mesh(mergeGeometries(F, false), MAT_FOLIAGE);
    m.castShadow = true; m.receiveShadow = true; m.geometry.computeBoundingSphere();
    grp.add(m);
  }
  if (G.length) {
    const m = new THREE.Mesh(mergeGeometries(G, false), MAT_GLOW);
    m.geometry.computeBoundingSphere();
    grp.add(m);
  }
  for (const g of [...L, ...F, ...G]) g.dispose();
  scene.add(grp);
  ch.group = grp;
  ch.dirty = false;
}

export function flushChunks() {
  for (const ch of chunks.values()) if (ch.dirty) rebuildChunk(ch);
}

function placeStatic(type, x, z, yaw = 0, scale = 1, { collide = true, spacing = 0 } = {}) {
  const t = A.props[type];
  if (!t) return null;
  const ch = chunkFor(x, z);
  const p = { type, x, z, yaw, scale, on: true, cols: [], ch, noCol: !collide };
  ch.parts.push(p);
  ch.dirty = true;
  PARTS.push(p);
  if (collide) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const [lx, lz, lr] of t.colliders || []) {
      const col = { x: x + (lx * c + lz * s) * scale, z: z + (-lx * s + lz * c) * scale, r: lr * scale, kind: type, dead: false };
      addCollider(col);
      p.cols.push(col);
    }
  }
  if (spacing) spots.push({ x, z, r: spacing });
  if (t.lamp) {
    const lpos = new THREE.Vector3(
      x + (t.lamp.x * Math.cos(yaw) + t.lamp.z * Math.sin(yaw)) * scale,
      t.lamp.y * scale,
      z + (-t.lamp.x * Math.sin(yaw) + t.lamp.z * Math.cos(yaw)) * scale
    );
    lampPos.push({ pos: lpos, color: 0xffc678, intensity: 48, dist: 16 });
  }
  return p;
}

export function addContainer(kind, x, z, yaw = 0, opts = {}) {
  const K = CKIND[kind];
  if (!K) return null;
  let obj = null, col = null;
  const pn = opts.propOverride || (K.prop ? firstProp(K.prop) : null);
  if (pn && ensureProp(pn)) {
    obj = propMesh(pn);
    obj.position.set(x, 0, z);
    obj.rotation.y = yaw;
    scene.add(obj);
    dynObjects.push(obj);
    col = { x, z, r: K.cr, kind: 'container', dead: false };
    addCollider(col);
  }
  const ring = new THREE.Mesh(ringGeo, ringMats[K.tier]);
  ring.position.set(x, 0.06, z);
  ring.scale.setScalar(K.ring);
  scene.add(ring);
  dynObjects.push(ring);

  const c = {
    kind, K, x, z, obj, col, ring,
    looted: false, revealed: false, items: null, prog: 0, respH: 0, noised: false,
    respawn: opts.respawn !== false && K.resp != null,
    locked: false, fixed: opts.fixed || null, dyn: !!opts.dyn, sr: K.cr + 1.5,
  };
  containers.push(c);
  if (!opts.dyn) spots.push({ x, z, r: K.cr + 0.8 });
  return c;
}

export function setLooted(c, on) {
  c.looted = on;
  c.ring.visible = !on && !c.locked;
  c.prog = 0;
  c.noised = false;
  if (c.obj) setGrey(c.obj, on);
  if (on) c.respH = (S.play / (600 / 24)) + (c.K.resp || 0) * (0.9 + Math.random() * 0.25);
  else { c.revealed = false; c.items = null; }
}

export function removeContainer(c) {
  scene.remove(c.ring);
  if (c.obj) scene.remove(c.obj);
  if (c.col) c.col.dead = true;
  const i = containers.indexOf(c);
  if (i >= 0) containers.splice(i, 1);
}

function addBarrel(x, z) {
  const g = propMesh(firstProp(['Prop_Barrel_Toxic', 'Prop_Barrel_Rust']));
  g.position.set(x, 0, z);
  scene.add(g);
  dynObjects.push(g);
  const c = { x, z, r: 0.4, kind: 'barrel', hp: 3, obj: g, dead: false };
  addCollider(c);
  barrels.push(c);
  spots.push({ x, z, r: 1.2 });
}

function addRes(type, x, z, rng, o = {}) {
  const nd = NDEF[type];
  if (!nd) return null;
  const pk = (l) => l[Math.floor(rng() * l.length)];
  const names = { full: pk(o.models || nd.models) };
  if (nd.felled) names.down = pk(nd.felled);
  if (nd.regrow) names.sap = nd.regrow;
  if (nd.stage2) names.s2 = pk(nd.stage2);
  const yaw = rng() * Math.PI * 2;
  const sc = o.sc || (nd.big ? 0.9 + rng() * 0.25 : 0.9 + rng() * 0.2);
  const n = {
    type, nd, x, z, yaw, sc, y0: o.y || 0, names, st: 'full',
    respH: 0, sapH: 0, uses: nd.uses || 0, nextH: 0, rr: nd.rr,
    parent: o.parent || null, kids: [], slot: {}, cols: {}, id: RES.length,
  };
  if (o.parent) o.parent.kids.push(n);
  else spots.push({ x, z, r: nd.sp || 1 });
  RES.push(n);
  return n;
}

export function setRes(n, st) {
  n.st = st;
  for (const [k, s] of Object.entries(n.slot)) {
    s.m.im.setMatrixAt(
      s.i,
      k === st ? _rm.compose(_rp.set(n.x, n.y0, n.z), _rq.setFromAxisAngle(new THREE.Vector3(0, 1, 0), n.yaw), _rs.setScalar(n.sc)) : _rz
    );
    s.m.dirty = true;
  }
  for (const [k, cs] of Object.entries(n.cols)) for (const c of cs) c.dead = k !== st;
}

export function flushRes() {
  for (const m of resMeshes.values()) if (m.dirty) { m.im.instanceMatrix.needsUpdate = true; m.dirty = false; }
}

function finalizeRes() {
  const cap = new Map();
  for (const n of RES) {
    for (const [k, name] of Object.entries(n.names)) {
      if (ensureProp(name) && A.props[name].lit) {
        const e = cap.get(name) || { c: 0, big: false, wind: !!A.props[name].wind };
        e.c++;
        e.big = e.big || !!n.nd.big;
        cap.set(name, e);
      } else {
        delete n.names[k];
      }
    }
  }
  for (const [name, e] of cap) {
    const im = new THREE.InstancedMesh(A.props[name].lit, e.wind ? MAT_FOLIAGE : MAT_LIT, e.c);
    im.castShadow = e.big;
    im.receiveShadow = true;
    im.frustumCulled = false;
    im.count = e.c;
    scene.add(im);
    resMeshes.set(name, { im, i: 0, dirty: true });
  }
  for (const n of RES) {
    for (const [k, name] of Object.entries(n.names)) {
      const m = resMeshes.get(name);
      n.slot[k] = { m, i: m.i++ };
      const t = A.props[name];
      const cs = [];
      if (t && !n.nd.nocol) {
        const c = Math.cos(n.yaw), s = Math.sin(n.yaw);
        for (const [lx, lz, lr] of t.colliders || []) {
          const col = { x: n.x + (lx * c + lz * s) * n.sc, z: n.z + (-lx * s + lz * c) * n.sc, r: lr * n.sc, kind: name, dead: true };
          addCollider(col);
          cs.push(col);
        }
      }
      n.cols[k] = cs;
    }
  }
  for (const n of RES) setRes(n, 'full');
  flushRes();
}

export function disposeWorld() {
  clearTerrain();
  clearVisionWorld();
  clearBaseVisuals();
  clearProjectsVisuals();
  clearAllZombies();
  clearWildlife();
  clearCompanionMesh();
  clearProjectiles();
  clearGasClouds();
  clearDecals();

  for (const ch of chunks.values()) {
    if (ch.group) {
      scene.remove(ch.group);
      ch.group.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); });
    }
  }
  chunks.clear();
  PARTS.length = 0;

  for (const m of resMeshes.values()) {
    scene.remove(m.im);
    m.im.dispose();
  }
  resMeshes.clear();
  RES.length = 0;

  for (const o of dynObjects) scene.remove(o);
  dynObjects.length = 0;

  containers.length = 0;
  barrels.length = 0;
  TRACKS.length = 0;
  SNARES.length = 0;
  WORLD_SITES.length = 0;
  WORLD_NOTES.length = 0;
  spots.length = 0;
  colliders.length = 0;
  grid.clear();
  lampPos.length = 0;
}

export function captureRegionDelta() {
  if (!activeSpec) return;
  const key = `${S.regionId}|${S.floorId}`;
  const fixedConts = containers.filter((c) => !c.dyn);
  const delta = {
    cont: fixedConts.map((c) => (c.looted ? [1, c.respH] : c.revealed ? [2, c.items] : 0)),
    res: RES.map((n) => (n.st === 'full' && !n.parentGone ? 0 : [n.st, n.respH, n.sapH, n.uses, n.nextH])),
    corpses: containers.filter((c) => c.dyn && c.kind === 'corpse').map((c) => ({ x: c.x, z: c.z, items: c.items || c.fixed, exp: c.expH })),
    buildings: {},
    notesRead: [...S.quests.notesRead],
  };

  for (const b of enterableBuildings) {
    const bDelta = {
      revealedRooms: b.rooms.filter((r) => r.revealed).map((r) => r.id),
      doors: {},
      windows: {},
      cracked: {},
    };
    for (const d of b.doors) {
      if (d.open || d.broken || !d.lock) bDelta.doors[d.idx] = { open: d.open, broken: d.broken, unlocked: !d.lock };
    }
    for (const w of b.windows) {
      if (w.barricaded) bDelta.windows[w.idx] = { barricaded: true };
    }
    for (const cw of b.crackedWalls) {
      if (cw.broken) bDelta.cracked[cw.idx] = true;
    }
    delta.buildings[b.id] = bDelta;
  }

  S.regionDeltas[key] = delta;
}

export function buildRegionWorld(regionId, floorId = 'surface', eventObj = null, player = null, sfx = null) {
  disposeWorld();
  const spec = getRegionSpec(regionId, floorId, eventObj);
  activeSpec = spec;
  S.regionId = regionId;
  S.floorId = floorId;

  const rng = mulberry32(spec.seed || 1001);
  const key = `${regionId}|${floorId}`;
  const delta = S.regionDeltas[key] || {};

  buildTerrain(spec);

  // Reserve spawn & central Camp area
  if (regionId === 'camp' && floorId === 'surface') {
    spots.push({ x: 0, z: 0, r: 23 }); // keep buildable homestead clean!
    rebuildBaseVisuals(addCollider);
    spawnProjectSites(addCollider, WORLD_SITES);
    for (const [x, z] of [[-12, 0], [14, -3], [0, 18], [-10, -18]]) {
      placeStatic('Prop_Lamp', x, z, 0, 1, { spacing: 1.5 });
    }
  } else {
    spots.push({ x: spec.spawn.x, z: spec.spawn.z, r: 5 });
  }

  // Reserve roads
  for (const rd of spec.roads || []) {
    const steps = Math.max(2, Math.ceil(Math.hypot(rd.x2 - rd.x1, rd.z2 - rd.z1) / 4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      spots.push({ x: rd.x1 + (rd.x2 - rd.x1) * t, z: rd.z1 + (rd.z2 - rd.z1) * t, r: (rd.w || 5) * 0.52 });
    }
  }

  // Exit Signs & Portals
  for (const ex of spec.exits || []) {
    const sign = propMesh('Prop_TravelSign');
    sign.position.set(ex.x, 0, ex.z);
    scene.add(sign);
    dynObjects.push(sign);
    const halo = createGlowSprite(0x5fe08a, 4.2, 0.55);
    halo.position.set(ex.x, 2.3, ex.z);
    scene.add(halo);
    dynObjects.push(halo);
    spots.push({ x: ex.x, z: ex.z, r: 3.5 });
    WORLD_SITES.push({ kind: 'exit', x: ex.x, z: ex.z, r: 3.6, exit: ex });
  }

  for (const pt of spec.portals || []) {
    const propName = pt.kind === 'mine_lift' ? 'Prop_MineLift' : 'Prop_BunkerHatch';
    const pm = propMesh(propName);
    pm.position.set(pt.x, 0, pt.z);
    scene.add(pm);
    dynObjects.push(pm);
    const halo = createGlowSprite(0xffb347, 4.5, 0.55);
    halo.position.set(pt.x, 2.0, pt.z);
    scene.add(halo);
    dynObjects.push(halo);
    spots.push({ x: pt.x, z: pt.z, r: 4.0 });
    WORLD_SITES.push({ kind: 'portal', x: pt.x, z: pt.z, r: 3.6, portal: pt });
  }

  // Underground emergency flickering lights
  if (floorId !== 'surface') {
    for (let i = -30; i <= 30; i += 20) {
      lampPos.push({ pos: new THREE.Vector3(0, 3.2, i), color: floorId.startsWith('bunker') ? 0x6fb4ff : 0xff9a3c, intensity: 36, dist: 18, blink: i === 0 });
    }
  }

  // Modular Enterable Buildings
  for (const bSpec of spec.buildings || []) {
    const bid = `${bSpec.prefab}_${Math.round(bSpec.x)}_${Math.round(bSpec.z)}`;
    const bDelta = (delta.buildings && delta.buildings[bid]) || {};
    spawnModularBuilding(bSpec.prefab, bSpec.x, bSpec.z, bSpec.yaw || 0, {
      addCollider,
      addContainer,
      spawnZombie: (t, zx, zz, st) => createZombie(t, zx, zz, st, sfx),
      delta: bDelta,
    });
    spots.push({ x: bSpec.x, z: bSpec.z, r: 7.5 });
  }

  // Vehicles
  for (const vSpec of spec.vehicles || []) {
    if (ensureProp(vSpec.prop)) {
      placeStatic(vSpec.prop, vSpec.x, vSpec.z, vSpec.yaw || 0, 1, { spacing: 3.2 });
      addContainer(vSpec.loot || 'car', vSpec.x, vSpec.z, vSpec.yaw || 0);
    }
  }

  // Fixed Containers & Explosives
  for (const cSpec of spec.containers || []) {
    addContainer(cSpec.kind, cSpec.x, cSpec.z, cSpec.yaw || 0, { respawn: cSpec.respawn, fixed: cSpec.fixed });
  }

  if (regionId !== 'camp' && floorId === 'surface') {
    for (let i = 0; i < 4; i++) {
      const x = (rng() - 0.5) * 90, z = (rng() - 0.5) * 90;
      if (spots.every((s) => Math.hypot(s.x - x, s.z - z) >= s.r + 1.8)) addBarrel(x, z);
    }
  }

  // Survivor Lore Notes
  if (spec.note && !S.quests.notesRead.includes(spec.note.id)) {
    const nMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.35), new THREE.MeshStandardMaterial({ color: 0xf4e3b8 }));
    nMesh.position.set(spec.note.x, 0.08, spec.note.z);
    scene.add(nMesh);
    dynObjects.push(nMesh);
    WORLD_SITES.push({ kind: 'note', x: spec.note.x, z: spec.note.z, r: 2.0, note: spec.note, mesh: nMesh });
  }

  // Hand-placed resource nodes
  for (const [type, nx, nz] of spec.nodes || []) {
    const n = addRes(type, nx, nz, rng);
    if (n && type === 'palm') {
      const k = addRes('date_cluster', nx + 1.1, nz + 0.6, rng, { parent: n, y: 3.8 });
      if (k) k.rr = 1.8;
    }
  }

  // Procedural scatter fill respecting spots
  const hw = spec.bounds.hw - 5, hd = spec.bounds.hd - 5;
  for (const [type, count] of Object.entries(spec.scatterCounts || {})) {
    const sp = (NDEF[type] && NDEF[type].sp) || 1.2;
    for (let i = 0; i < count; i++) {
      for (let t = 0; t < 40; t++) {
        const x = (rng() * 2 - 1) * hw;
        const z = (rng() * 2 - 1) * hd;
        if (spots.every((s) => Math.hypot(s.x - x, s.z - z) >= s.r + sp)) {
          const n = addRes(type, x, z, rng);
          if (n && (type === 'acacia' || type === 'pine_hardwood') && rng() < 0.16) {
            addRes(rng() < 0.65 ? 'bird_nest' : 'wild_hive', x + 1.0, z + 0.5, rng, { parent: n, y: 2.3 });
          }
          break;
        }
      }
    }
  }

  // Border treeline outside bounds
  if (floorId === 'surface') {
    const edgeTree = firstProp(['Prop_Pine_C', 'Prop_Acacia_A', 'Prop_DeadTree_A']);
    if (edgeTree) {
      for (let i = 0; i < 65; i++) {
        const side = i % 4;
        const t = (rng() * 2 - 1) * (hw + 12);
        const out = hw + 6 + rng() * 10;
        const x = side < 2 ? t : (side === 2 ? out : -out);
        const z = side < 2 ? (side === 0 ? out : -out) : t;
        placeStatic(edgeTree, x, z, rng() * 6.28, 1.0 + rng() * 0.6, { collide: false });
      }
    }
  }

  flushChunks();
  finalizeRes();

  // Restore saved container/resource/corpse deltas for this region!
  const fixedConts = containers.filter((c) => !c.dyn);
  (delta.cont || []).forEach((st, i) => {
    const c = fixedConts[i];
    if (!c || !st) return;
    if (st[0] === 1) { setLooted(c, true); c.respH = st[1]; }
    else if (st[0] === 2) { c.revealed = true; c.items = st[1]; }
  });
  (delta.res || []).forEach((r, i) => {
    const n = RES[i];
    if (!n || !r) return;
    n.respH = r[1]; n.sapH = r[2]; n.uses = r[3]; n.nextH = r[4];
    setRes(n, r[0]);
  });
  flushRes();
  for (const cp of delta.corpses || []) {
    const c = addContainer('corpse', cp.x, cp.z, 0.5, { dyn: true, respawn: false, fixed: cp.items });
    c.expH = cp.exp;
  }

  // Spawn region zombies & wildlife & companion dog
  for (const zSpec of spec.zombies || []) {
    createZombie(zSpec.type, zSpec.x, zSpec.z, zSpec.type.includes('boss') ? 'idle' : 'wander', sfx);
  }
  for (const [aType, ax, az] of spec.wildlife || []) {
    spawnAnimal(aType, ax, az);
  }
  if (player) {
    player.x = spec.spawn.x;
    player.z = spec.spawn.z;
    pushOut(player, player.r);
  }
  spawnCompanionForRegion(regionId, floorId, player);

  // Track quest region flags
  S.quests.flags[`visited_${regionId}`] = 1;
  if (floorId !== 'surface') S.quests.flags[`visited_${floorId}`] = 1;

  return spec;
}
