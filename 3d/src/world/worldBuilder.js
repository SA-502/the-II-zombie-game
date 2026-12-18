// Runtime 3D world instantiator & per-region delta serializer for all 7 regions + underground floors
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { mulberry32, clampWorldPos, rand, irand } from '../core/utils.js';
import { S } from '../core/state.js';
import { tr, getLang } from '../core/i18n.js';
import { A, MAT_LIT, MAT_FOLIAGE, MAT_GRASS, MAT_LOOTED, MAT_GLOW, ensureProp, firstProp, propMesh } from '../assets/loader.js';
import { scene, lampPos, createGlowSprite } from '../render/pipeline.js';
import { buildTerrain, clearTerrain, groundY } from '../render/terrain.js';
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
import { disposePhysicsWorld, rebuildPhysicsRegion } from '../physics/physicsWorld.js';
import { disposeNavMesh, rebuildNavMeshForRegion } from '../ai/navMesh.js';
import { clearEcsWorld, ecsWorld } from '../core/ecs.js';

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
const clutterMeshes = [];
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
  const L = [], F = [], GR = [], G = [];
  for (const p of ch.parts) {
    if (!p.on) continue;
    const t = A.props[p.type];
    if (!t) continue;
    const py = p.y != null ? p.y : groundY(p.x, p.z);
    _cm.compose(tmpV.set(p.x, py, p.z), tmpQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.yaw), tmpS.set(p.scale, p.scale, p.scale));
    if (t.lit) (t.shortGrass ? GR : t.wind ? F : L).push(t.lit.clone().applyMatrix4(_cm));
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
  if (GR.length) {
    const m = new THREE.Mesh(mergeGeometries(GR, false), MAT_GRASS);
    m.receiveShadow = true; m.geometry.computeBoundingSphere();
    grp.add(m);
  }
  if (G.length) {
    const m = new THREE.Mesh(mergeGeometries(G, false), MAT_GLOW);
    m.geometry.computeBoundingSphere();
    grp.add(m);
  }
  for (const g of [...L, ...F, ...GR, ...G]) g.dispose();
  scene.add(grp);
  ch.group = grp;
  ch.dirty = false;
}

export function flushChunks() {
  for (const ch of chunks.values()) if (ch.dirty) rebuildChunk(ch);
}

function placeStatic(type, x, z, yaw = 0, scale = 1, { collide = true, spacing = 0, y = null } = {}) {
  const t = A.props[type];
  if (!t) return null;
  const ch = chunkFor(x, z);
  const p = { type, x, z, y, yaw, scale, on: true, cols: [], ch, noCol: !collide };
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
      groundY(x, z) + t.lamp.y * scale,
      z + (-t.lamp.x * Math.sin(yaw) + t.lamp.z * Math.cos(yaw)) * scale
    );
    lampPos.push({ pos: lpos, color: 0xffc678, intensity: 48, dist: 16 });
  }
  return p;
}

export function addContainer(kind, x, z, yaw = 0, opts = {}) {
  const K = CKIND[kind];
  if (!K) return null;
  const gy = groundY(x, z);
  let obj = null, col = null;
  const pn = opts.noMesh ? null : (opts.propOverride || (K.prop ? firstProp(K.prop) : null));
  if (pn && ensureProp(pn)) {
    obj = propMesh(pn);
    obj.position.set(x, gy, z);
    obj.rotation.y = yaw;
    scene.add(obj);
    dynObjects.push(obj);
    col = { x, z, r: K.cr, kind: 'container', dead: false };
    addCollider(col);
  }
  const ring = new THREE.Mesh(ringGeo, ringMats[K.tier]);
  ring.position.set(x, gy + 0.06, z);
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
  if (on) c.respH = S.totalH + (c.K.resp || 0) * (0.9 + Math.random() * 0.25);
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
  g.position.set(x, groundY(x, z), z);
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
    type, nd, x, z, yaw, sc, y0: groundY(x, z) + (o.y || 0), names, st: 'full',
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
  disposePhysicsWorld();
  disposeNavMesh();
  clearEcsWorld();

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

  for (const m of clutterMeshes) {
    scene.remove(m);
    m.dispose();
  }
  clutterMeshes.length = 0;

  for (const o of dynObjects) {
    scene.remove(o);
    if (o.userData && o.userData.disposeGeo && o.geometry) o.geometry.dispose();
    if (o.userData && o.userData.disposeMat && o.material) o.material.dispose();
  }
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
  const prevDelta = S.regionDeltas[key] || {};
  const delta = {
    cont: fixedConts.map((c) => (c.looted ? [1, c.respH] : c.revealed ? [2, c.items] : 0)),
    res: RES.map((n) => (n.st === 'full' && !n.parentGone ? 0 : [n.st, n.respH, n.sapH, n.uses, n.nextH])),
    corpses: containers.filter((c) => c.dyn && c.kind === 'corpse').map((c) => ({ x: c.x, z: c.z, items: c.items || c.fixed, exp: c.expH })),
    cleared: !!prevDelta.cleared,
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

function populateAmbientGroundClutter(spec, rng) {
  const biome = spec.terrainBiome || 'camp';
  if (biome === 'bunker') return;

  const hw = spec.bounds.hw || 70;
  const hd = spec.bounds.hd || 70;
  const buckets = new Map();
  const qTmp = new THREE.Quaternion();
  const pTmp = new THREE.Vector3();
  const sTmp = new THREE.Vector3();
  const upAxis = new THREE.Vector3(0, 1, 0);

  const pushInst = (propName, x, z, sc = 1, yaw = rng() * Math.PI * 2, ySink = -0.025) => {
    const t = A.props[propName];
    if (!t || !t.lit) return;
    let arr = buckets.get(propName);
    if (!arr) buckets.set(propName, (arr = []));
    const m = new THREE.Matrix4().compose(
      pTmp.set(x, groundY(x, z) + ySink, z),
      qTmp.setFromAxisAngle(upAxis, yaw),
      sTmp.set(sc, sc, sc)
    );
    arr.push(m);
  };

  const blocked = (x, z, { minCampR = 11.5, roadPad = 0.45, keepClearCampGrid = false } = {}) => {
    if (spec.id === 'camp') {
      if (Math.hypot(x, z) < minCampR) return true;
      if (keepClearCampGrid && Math.max(Math.abs(x), Math.abs(z)) < 21.5) return true;
    }
    for (const b of spec.buildings || []) {
      if (Math.abs(x - b.x) < 7.2 && Math.abs(z - b.z) < 7.2) return true;
    }
    for (const ex of spec.exits || []) {
      if (Math.hypot(x - ex.x, z - ex.z) < 4.5) return true;
    }
    for (const pt of spec.portals || []) {
      if (Math.hypot(x - pt.x, z - pt.z) < 4.8) return true;
    }
    for (const wb of spec.waterBodies || []) {
      if (wb.shape === 'stream') {
        const dx = x - wb.x, dz = z - wb.z;
        const c = Math.cos(wb.yaw || 0), s = Math.sin(wb.yaw || 0);
        if (Math.abs(dx * c - dz * s) < wb.w * 0.56 && Math.abs(dx * s + dz * c) < wb.d * 0.52) return true;
      } else if (Math.hypot(x - wb.x, z - wb.z) < wb.r * 1.05) {
        return true;
      }
    }
    for (const rd of spec.roads || []) {
      const vx = rd.x2 - rd.x1, vz = rd.z2 - rd.z1;
      const l2 = vx * vx + vz * vz;
      const t = l2 > 0 ? Math.max(0, Math.min(1, ((x - rd.x1) * vx + (z - rd.z1) * vz) / l2)) : 0;
      const d = Math.hypot(x - (rd.x1 + vx * t), z - (rd.z1 + vz * t));
      if (d < (rd.w || 6) * roadPad) return true;
    }
    return false;
  };

  if (biome === 'mine_b1') {
    for (let i = 0; i < 36; i++) {
      const x = (rng() * 2 - 1) * (hw - 4), z = (rng() * 2 - 1) * (hd - 4);
      if (!blocked(x, z, { minCampR: 0, roadPad: 0.42 })) {
        pushInst(i % 3 === 0 ? 'Prop_Rock_Rubble' : 'Proc_Pebble_Cluster', x, z, 0.75 + rng() * 0.65);
      }
    }
  } else {
    // Organic clumped grass tufts across the playable world
    const dryCount = biome === 'camp' ? 250 : biome === 'najdi' || biome === 'highway' ? 200 : biome === 'wadi' ? 110 : 90;
    const lushCount = biome === 'wadi' ? 220 : biome === 'forest' ? 240 : biome === 'camp' ? 95 : 24;

    const scatterClumps = (propName, total, { minR = 11.5, biasGreen = false, scLo = 0.85, scHi = 1.45 } = {}) => {
      let placed = 0;
      let guard = 0;
      while (placed < total && guard < total * 4) {
        guard++;
        let ax, az;
        if (biasGreen && spec.patches && spec.patches.length && rng() < 0.55) {
          const pt = spec.patches[Math.floor(rng() * spec.patches.length)];
          const a = rng() * Math.PI * 2;
          const d = rng() * (pt.r || 16) * 0.92;
          ax = pt.x + Math.cos(a) * d;
          az = pt.z + Math.sin(a) * d;
        } else {
          ax = (rng() * 2 - 1) * (hw - 2);
          az = (rng() * 2 - 1) * (hd - 2);
        }
        const clumpN = 2 + Math.floor(rng() * 4);
        for (let k = 0; k < clumpN && placed < total; k++) {
          const x = ax + (rng() * 2 - 1) * 2.3;
          const z = az + (rng() * 2 - 1) * 2.3;
          if (!blocked(x, z, { minCampR: minR, roadPad: 0.48 })) {
            pushInst(propName, x, z, scLo + rng() * (scHi - scLo));
            placed++;
          }
        }
      }
    };

    scatterClumps('Proc_Grass_Dry', dryCount, { minR: 11.2, scLo: 0.9, scHi: 1.5 });
    if (lushCount > 0) scatterClumps('Proc_Grass_Lush', lushCount, { minR: 13.5, biasGreen: true, scLo: 0.85, scHi: 1.4 });
    scatterClumps('Prop_Grass_Patch', biome === 'forest' ? 30 : biome === 'wadi' ? 24 : 12, { minR: 15, biasGreen: true, scLo: 0.7, scHi: 1.1 });

    // Reeds ringing Palm Wadi pond & stream waterlines
    for (const wb of spec.waterBodies || []) {
      const nReeds = wb.shape === 'stream' ? 20 : 14;
      for (let i = 0; i < nReeds; i++) {
        let rx, rz;
        if (wb.shape === 'stream') {
          const along = (rng() * 2 - 1) * wb.d * 0.48;
          const side = (rng() < 0.5 ? -1 : 1) * (wb.w * 0.52 + rng() * 1.4);
          const c = Math.cos(wb.yaw || 0), s = Math.sin(wb.yaw || 0);
          rx = wb.x + side * c + along * s;
          rz = wb.z - side * s + along * c;
        } else {
          const a = (i / nReeds) * Math.PI * 2 + rng() * 0.25;
          const rr = wb.r * (0.95 + rng() * 0.22);
          rx = wb.x + Math.cos(a) * rr;
          rz = wb.z + Math.sin(a) * rr;
        }
        pushInst('Prop_Reeds', rx, rz, 0.72 + rng() * 0.45);
      }
    }

    // Desert scrub bushes, oasis shrubs & wildflowers
    const shrubNames = biome === 'forest' || biome === 'wadi'
      ? ['Proc_Shrub_Desert', 'Proc_Shrub_Desert', 'Prop_Bush_A', 'Prop_Flowers_A', 'Prop_Flowers_B']
      : ['Proc_Shrub_Desert', 'Proc_Shrub_Desert', 'Proc_Shrub_Desert', 'Prop_Bush_Dry', 'Prop_Flowers_B'];
    for (let i = 0; i < 56; i++) {
      const x = (rng() * 2 - 1) * (hw + 2);
      const z = (rng() * 2 - 1) * (hd + 2);
      if (!blocked(x, z, { minCampR: 18, roadPad: 0.56, keepClearCampGrid: true })) {
        const pn = shrubNames[Math.floor(rng() * shrubNames.length)];
        const sc = pn.includes('Flowers') ? 0.8 + rng() * 0.45 : 0.75 + rng() * 0.5;
        pushInst(pn, x, z, sc);
      }
    }

    // Small ground pebbles & fallen leaves (lightweight procedural pebbles + accent leaves)
    for (let i = 0; i < 70; i++) {
      const x = (rng() * 2 - 1) * (hw - 2);
      const z = (rng() * 2 - 1) * (hd - 2);
      if (!blocked(x, z, { minCampR: 9.5, roadPad: 0.42 })) {
        const pn = biome === 'forest'
          ? (rng() < 0.65 ? 'Prop_Fallen_Leaves' : 'Proc_Pebble_Cluster')
          : (rng() < 0.75 ? 'Proc_Pebble_Cluster' : 'Prop_Fallen_Leaves');
        pushInst(pn, x, z, 0.7 + rng() * 0.65);
      }
    }

    // Sculpted perimeter sand dunes, mounds & sandstone outcrops framing the horizon
    const ridgeChoices = biome === 'quarry' || biome === 'sector_zero'
      ? ['Prop_Rock_Sandstone', 'Prop_Dune_Mound']
      : biome === 'forest'
        ? ['Prop_Dirt_Mound', 'Prop_Rock_L_B']
        : ['Prop_Dune_Mound', 'Prop_Dune_Mound', 'Prop_Rock_Sandstone'];
    for (let i = 0; i < 18; i++) {
      const side = i % 4;
      const t = (rng() * 2 - 1) * (hw + 8);
      const distOut = (side < 2 ? hd : hw) - 2 + rng() * 14;
      const x = side < 2 ? t : (side === 2 ? distOut : -distOut);
      const z = side < 2 ? (side === 0 ? distOut : -distOut) : t;
      if (!blocked(x, z, { minCampR: 25, roadPad: 0.7 })) {
        const pn = ridgeChoices[Math.floor(rng() * ridgeChoices.length)];
        pushInst(pn, x, z, 0.95 + rng() * 0.55, rng() * Math.PI * 2, -0.15);
      }
    }
  }

  for (const [propName, matrices] of buckets) {
    if (!matrices.length) continue;
    const t = A.props[propName];
    const mat = (t.shortGrass || t.wind) ? MAT_GRASS : MAT_LIT;
    const im = new THREE.InstancedMesh(t.lit, mat, matrices.length);
    for (let i = 0; i < matrices.length; i++) im.setMatrixAt(i, matrices[i]);
    im.instanceMatrix.needsUpdate = true;
    im.castShadow = false;
    im.receiveShadow = propName.includes('Dune') || propName.includes('Mound') || propName.includes('Rock');
    im.computeBoundingSphere();
    im.frustumCulled = true;
    scene.add(im);
    clutterMeshes.push(im);
  }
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
    const campLampProp = firstProp(['Prop_Lamp', 'Prop_Lantern_Hanging', 'Prop_StreetLamp', 'Prop_Lantern', 'Prop_Torch_Stand']);
    for (const [x, z] of [[-12, 0], [14, -3], [0, 18], [-10, -18]]) {
      if (campLampProp) placeStatic(campLampProp, x, z, 0, 1, { spacing: 1.5 });
      lampPos.push({ pos: new THREE.Vector3(x, groundY(x, z) + 2.4, z), color: 0xffc678, intensity: 48, dist: 16 });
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
    const gy = groundY(ex.x, ex.z);
    const sign = propMesh('Prop_TravelSign');
    sign.position.set(ex.x, gy, ex.z);
    scene.add(sign);
    dynObjects.push(sign);
    const halo = createGlowSprite(0x5fe08a, 4.2, 0.55);
    halo.position.set(ex.x, gy + 2.3, ex.z);
    halo.userData.disposeMat = true;
    scene.add(halo);
    dynObjects.push(halo);
    spots.push({ x: ex.x, z: ex.z, r: 3.5 });
    WORLD_SITES.push({ kind: 'exit', x: ex.x, z: ex.z, r: 3.6, exit: ex });
  }

  for (const pt of spec.portals || []) {
    const gy = groundY(pt.x, pt.z);
    const propName = pt.kind === 'mine_lift' ? 'Prop_MineLift' : 'Prop_BunkerHatch';
    const pm = propMesh(propName);
    pm.position.set(pt.x, gy, pt.z);
    scene.add(pm);
    dynObjects.push(pm);
    const halo = createGlowSprite(0xffb347, 4.5, 0.55);
    halo.position.set(pt.x, gy + 2.0, pt.z);
    halo.userData.disposeMat = true;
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

  // Vehicles (place trunk loot marker beside the vehicle without spawning a floating cabinet inside!)
  for (const vSpec of spec.vehicles || []) {
    if (ensureProp(vSpec.prop)) {
      placeStatic(vSpec.prop, vSpec.x, vSpec.z, vSpec.yaw || 0, 1, { spacing: 3.2 });
      const lx = vSpec.x + Math.sin(vSpec.yaw || 0) * -2.2;
      const lz = vSpec.z + Math.cos(vSpec.yaw || 0) * -2.2;
      addContainer(vSpec.loot || 'car', lx, lz, vSpec.yaw || 0, { noMesh: (vSpec.loot || 'car') === 'car' });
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
    nMesh.position.set(spec.note.x, groundY(spec.note.x, spec.note.z) + 0.08, spec.note.z);
    nMesh.userData.disposeGeo = true;
    nMesh.userData.disposeMat = true;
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

  populateAmbientGroundClutter(spec, rng);

  flushChunks();
  finalizeRes();

  // Restore saved container/resource/corpse deltas for this region!
  const nowH = S.totalH;
  const fixedConts = containers.filter((c) => !c.dyn);
  (delta.cont || []).forEach((st, i) => {
    const c = fixedConts[i];
    if (!c || !st) return;
    if (st[0] === 1) {
      if (c.respawn && st[1] > 0 && nowH >= st[1]) {
        setLooted(c, false);
      } else {
        setLooted(c, true);
        c.respH = st[1];
      }
    } else if (st[0] === 2) {
      c.revealed = true;
      c.items = st[1];
    }
  });
  (delta.res || []).forEach((r, i) => {
    const n = RES[i];
    if (!n || !r) return;
    n.respH = r[1]; n.sapH = r[2]; n.uses = r[3]; n.nextH = r[4];
    setRes(n, r[0]);
  });
  flushRes();
  for (const cp of delta.corpses || []) {
    if (cp.exp > 0 && nowH >= cp.exp) continue;
    const c = addContainer('corpse', cp.x, cp.z, 0.5, { dyn: true, respawn: false, fixed: cp.items });
    c.expH = cp.exp;
  }

  // Spawn region zombies & wildlife & companion dog (skip defeated bosses!)
  for (const zSpec of spec.zombies || []) {
    if (zSpec.type.includes('boss') && S.bossKillIds.includes(zSpec.type)) continue;
    const zb = createZombie(zSpec.type, zSpec.x, zSpec.z, zSpec.type.includes('boss') ? 'idle' : 'wander', sfx);
    if (zb) ecsWorld.add({ kind: 'zombie', zombie: zb });
  }
  for (const [aType, ax, az] of spec.wildlife || []) {
    const an = spawnAnimal(aType, ax, az);
    if (an) ecsWorld.add({ kind: 'animal', animal: an });
  }
  for (const c of containers) {
    ecsWorld.add({ kind: 'container', container: c });
  }

  // Build Rapier3D static BVH & Recast/Detour NavMesh after all buildings, props & base walls are placed!
  rebuildPhysicsRegion(spec, colliders, enterableBuildings, BASE_RUNTIME.walls);
  rebuildNavMeshForRegion(spec, colliders, enterableBuildings, BASE_RUNTIME.walls);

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
