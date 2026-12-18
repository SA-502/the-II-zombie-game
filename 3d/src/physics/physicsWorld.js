// Rapier3D WASM physics & BVH raycast layer for exact wall/door/obstacle blocking and line-of-sight
import { groundY } from '../render/terrain.js';

let RAPIER = null;
let initPromise = null;
let world = null;
let staticBody = null;
const doorColliders = new Map();
const wallColliders = new Map();
const dynHandleMeta = new Map();
let ready = false;
let queryDirty = false;

export function isPhysicsReady() {
  return ready && !!world;
}

export async function initPhysics() {
  if (ready) return true;
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      const mod = await import('@dimforge/rapier3d-compat');
      RAPIER = mod.default || mod;
      await RAPIER.init();
      ready = true;
      return true;
    } catch (err) {
      console.warn('Rapier3D init fallback:', err && err.message ? err.message : err);
      ready = false;
      return false;
    }
  })();
  return initPromise;
}

export function disposePhysicsWorld() {
  doorColliders.clear();
  wallColliders.clear();
  dynHandleMeta.clear();
  if (world) {
    try { world.free(); } catch (e) { /* already freed */ }
    world = null;
    staticBody = null;
  }
  queryDirty = false;
}

function quatFromYaw(yaw) {
  const hy = yaw * 0.5;
  return { x: 0, y: Math.sin(hy), z: 0, w: Math.cos(hy) };
}

function registerWallCollider(cx, cz, hw, hh, hd, yaw, kind, meta = null) {
  if (!world || !RAPIER || !staticBody) return null;
  const cy = groundY(cx, cz) + hh;
  const desc = RAPIER.ColliderDesc.cuboid(Math.max(0.08, hw), Math.max(0.2, hh), Math.max(0.08, hd))
    .setTranslation(cx, cy, cz)
    .setRotation(quatFromYaw(yaw));
  const col = world.createCollider(desc, staticBody);
  dynHandleMeta.set(col.handle, { kind, meta });
  return col;
}

// Rebuilds the region's static Rapier3D BVH cleanly (always frees the previous world to prevent WASM leaks)
export function rebuildPhysicsRegion(spec, colliders = [], enterableBuildings = [], baseWalls = []) {
  if (!ready || !RAPIER) return false;
  disposePhysicsWorld();

  world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  staticBody = world.createRigidBody(RAPIER.RigidBodyDesc.fixed());

  // 1. Solid building walls, cracked walls & closed doors (exact world-space segments from interiors.js)
  for (const b of enterableBuildings || []) {
    for (const seg of b.wallSegs || []) {
      if (seg.windowRef || seg.broken) continue;
      const dx = seg.x2 - seg.x1;
      const dz = seg.z2 - seg.z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.15) continue;
      const mx = (seg.x1 + seg.x2) * 0.5;
      const mz = (seg.z1 + seg.z2) * 0.5;
      const wYaw = Math.atan2(-dz, dx);

      if (seg.doorRef) {
        const d = seg.doorRef;
        const col = registerWallCollider(mx, mz, len * 0.5, 1.35, 0.16, wYaw, 'door', d);
        if (col) {
          if (d.open || d.broken) col.setEnabled(false);
          doorColliders.set(d, col);
        }
      } else {
        const col = registerWallCollider(mx, mz, len * 0.5, 1.6, 0.18, wYaw, 'building_wall', seg);
        if (col) {
          // Track cracked wall segments by matching seg object ref
          const cw = (b.crackedWalls || []).find((c) => c.seg === seg);
          if (cw) wallColliders.set(`cw_${b.id}_${cw.idx}`, col);
        }
      }
    }
  }

  // 2. Player-built Camp defensive walls & doors
  for (const wObj of baseWalls || []) {
    if (!wObj.w || wObj.w.hp <= 0) continue;
    const isDoor = wObj.w.kind === 'door';
    const isWindow = wObj.w.kind === 'window';
    if (isWindow) continue; // bullets/arrows pass through window frames!
    const col = registerWallCollider(wObj.wx, wObj.wz, 1.0, 1.35, 0.18, wObj.yaw || 0, isDoor ? 'base_door' : 'base_wall', wObj);
    if (col && isDoor) {
      if (wObj.w.open) col.setEnabled(false);
      doorColliders.set(wObj.w, col);
    }
  }

  // 3. Static circular props (trees, rocks, vehicles, barrels, crates) as exact cylinders
  for (const col of colliders || []) {
    if (col.dead || col.kind === 'base' || col.kind === 'base_door' || col.kind === 'wall' || col.kind === 'door' || col.kind === 'container') continue;
    if (col.r < 0.24) continue;
    const gy = groundY(col.x, col.z);
    const isVeh = col.kind && /Car|Truck|Bus|Ambulance|Jeep|Tractor/.test(col.kind);
    const hh = isVeh ? 1.1 : 1.45;
    const desc = RAPIER.ColliderDesc.cylinder(hh, col.r * 0.92).setTranslation(col.x, gy + hh, col.z);
    const rc = world.createCollider(desc, staticBody);
    dynHandleMeta.set(rc.handle, { kind: col.kind || 'prop', meta: col });
  }

  // Sync BVH immediately
  world.step();
  queryDirty = false;
  return true;
}

export function setPhysicsDoorOpen(doorObj, isOpenOrBroken) {
  const col = doorColliders.get(doorObj);
  if (col) {
    col.setEnabled(!isOpenOrBroken);
    queryDirty = true;
  }
}

export function disablePhysicsCrackedWall(buildingId, idx) {
  const col = wallColliders.get(`cw_${buildingId}_${idx}`);
  if (col) {
    col.setEnabled(false);
    queryDirty = true;
  }
}

function flushQueryBVH() {
  if (queryDirty && world) {
    world.step();
    queryDirty = false;
  }
}

// Fast exact Rapier3D segment raycast between (x1,z1) and (x2,z2)
export function raycastPhysics(x1, z1, x2, z2, y = 1.1) {
  if (!ready || !world || !RAPIER) return null;
  const dx = x2 - x1;
  const dz = z2 - z1;
  const dist = Math.hypot(dx, dz);
  if (dist < 0.05) return null;
  flushQueryBVH();

  const gy1 = groundY(x1, z1);
  const gy2 = groundY(x2, z2);
  const dy = (gy2 - gy1) / dist;
  const len3 = Math.hypot(dx, gy2 - gy1, dz);
  const ray = new RAPIER.Ray(
    { x: x1, y: gy1 + y, z: z1 },
    { x: dx / len3, y: (dy * dist) / len3, z: dz / len3 }
  );
  const hit = world.castRay(ray, len3, true);
  if (!hit) return null;
  const toi = hit.timeOfImpact;
  const meta = dynHandleMeta.get(hit.collider.handle) || { kind: 'solid' };
  return {
    t: Math.min(1, toi / len3),
    dist: toi,
    x: x1 + (dx / len3) * toi,
    z: z1 + (dz / len3) * toi,
    kind: meta.kind,
    meta: meta.meta,
  };
}

export function physicsStats() {
  return {
    ready,
    hasWorld: !!world,
    colliders: dynHandleMeta.size,
  };
}
