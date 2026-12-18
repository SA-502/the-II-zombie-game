// Recast/Detour WASM Navigation Mesh module for smart zombie/companion pathfinding around walls, buildings, and vehicles
import { groundY } from '../render/terrain.js';

let RC = null;
let genSolo = null;
let initPromise = null;
let navMesh = null;
let navQuery = null;
let ready = false;
let pathBudgetFrame = 4;

const agentPathCache = new Map();

export function isNavMeshReady() {
  return ready && !!navQuery;
}

export async function initNavMesh() {
  if (ready) return true;
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      const [rcMod, genMod] = await Promise.all([
        import('recast-navigation'),
        import('@recast-navigation/generators'),
      ]);
      RC = rcMod;
      genSolo = genMod.generateSoloNavMesh;
      await RC.init();
      ready = true;
      return true;
    } catch (err) {
      console.warn('Recast NavMesh init fallback:', err && err.message ? err.message : err);
      ready = false;
      return false;
    }
  })();
  return initPromise;
}

export function disposeNavMesh() {
  agentPathCache.clear();
  if (navQuery) {
    try { navQuery.destroy(); } catch (e) { /* already destroyed */ }
    navQuery = null;
  }
  if (navMesh) {
    try { navMesh.destroy(); } catch (e) { /* already destroyed */ }
    navMesh = null;
  }
}

export function resetNavBudget() {
  pathBudgetFrame = 4;
}

// Helper to append a solid box into positions/indices so Recast marks it unwalkable
function pushObstacleBox(posArr, idxArr, cx, cz, hw, hd, yaw, height = 2.6) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const corners = [
    [-hw, -hd],
    [hw, -hd],
    [hw, hd],
    [-hw, hd],
  ].map(([lx, lz]) => [cx + lx * c + lz * s, cz - lx * s + lz * c]);

  const base = posArr.length / 3;
  // Bottom 4, Top 4
  for (const [x, z] of corners) posArr.push(x, 0, z);
  for (const [x, z] of corners) posArr.push(x, height, z);

  // Side walls (outward winding) + top cap (keeps Recast from marking top walkable if > walkableHeight or unwalkable radius)
  const faces = [
    [0, 1, 5, 4],
    [1, 2, 6, 5],
    [2, 3, 7, 6],
    [3, 0, 4, 7],
    [4, 5, 6, 7],
  ];
  for (const [a, b, d, e] of faces) {
    idxArr.push(base + a, base + b, base + d);
    idxArr.push(base + a, base + d, base + e);
  }
}

// Builds a clean flat solo NavMesh carved around buildings' solid walls, vehicles, base walls, and big rocks/trees
export function rebuildNavMeshForRegion(spec, colliders = [], enterableBuildings = [], baseWalls = []) {
  if (!ready || !RC || !genSolo || !spec) return false;
  disposeNavMesh();

  const hw = (spec.bounds && spec.bounds.hw) || 70;
  const hd = (spec.bounds && spec.bounds.hd) || 70;
  const posArr = [
    -hw, 0, -hd,
    -hw, 0, hd,
    hw, 0, hd,
    hw, 0, -hd,
  ];
  const idxArr = [0, 1, 2, 0, 2, 3];

  // Carve solid walls (leave doorways open so zombies walk cleanly through open doors or bash closed ones!)
  for (const b of enterableBuildings || []) {
    for (const seg of b.wallSegs || []) {
      if (seg.doorRef || seg.windowRef || seg.broken) continue;
      const dx = seg.x2 - seg.x1;
      const dz = seg.z2 - seg.z1;
      const len = Math.hypot(dx, dz);
      if (len < 0.2) continue;
      const mx = (seg.x1 + seg.x2) * 0.5;
      const mz = (seg.z1 + seg.z2) * 0.5;
      const wYaw = Math.atan2(-dz, dx);
      pushObstacleBox(posArr, idxArr, mx, mz, len * 0.5, 0.24, wYaw, 3.0);
    }
  }

  // Carve player-built base walls (leave doors open for pathing)
  for (const wObj of baseWalls || []) {
    if (!wObj.w || wObj.w.hp <= 0 || wObj.w.kind === 'door' || wObj.w.kind === 'window') continue;
    pushObstacleBox(posArr, idxArr, wObj.wx, wObj.wz, 1.0, 0.22, wObj.yaw || 0, 2.8);
  }

  // Carve large static obstacles (cars, trucks, boulders, large trees)
  for (const col of colliders || []) {
    if (col.dead || col.r < 0.72) continue;
    if (col.kind === 'base' || col.kind === 'base_door' || col.kind === 'wall' || col.kind === 'door') continue;
    pushObstacleBox(posArr, idxArr, col.x, col.z, col.r * 0.85, col.r * 0.85, 0, 2.8);
  }

  try {
    const res = genSolo(new Float32Array(posArr), new Uint32Array(idxArr), {
      cs: 0.85,
      ch: 0.4,
      walkableSlopeAngle: 45,
      walkableHeight: 5,
      walkableClimb: 1,
      walkableRadius: 1,
      maxEdgeLen: 12,
      maxSimplificationError: 1.3,
      minRegionArea: 4,
      mergeRegionArea: 12,
      maxVertsPerPoly: 6,
      detailSampleDist: 6,
      detailSampleMaxError: 1,
    });
    if (res && res.success && res.navMesh) {
      navMesh = res.navMesh;
      navQuery = new RC.NavMeshQuery(navMesh);
      return true;
    }
  } catch (err) {
    console.warn('NavMesh bake error:', err && err.message ? err.message : err);
  }
  return false;
}

// Per-agent cached steering step returning the next reachable waypoint toward (tx, tz)
export function getNavStep(ax, az, tx, tz, _radius = 0.45, agentKey = null) {
  if (!navQuery) return null;
  const distGoal = Math.hypot(tx - ax, tz - az);
  if (distGoal < 2.2) return null; // direct line close-up combat

  const key = agentKey || `${Math.round(ax * 0.5)}_${Math.round(az * 0.5)}`;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  let cache = agentPathCache.get(key);

  const stale = !cache || now - cache.t > 550 || Math.hypot(cache.gx - tx, cache.gz - tz) > 2.4;
  if (stale && pathBudgetFrame > 0) {
    pathBudgetFrame--;
    try {
      const pRes = navQuery.computePath(
        { x: ax, y: 0, z: az },
        { x: tx, y: 0, z: tz },
        { maxPathPolys: 48 }
      );
      if (pRes && pRes.success && pRes.path && pRes.path.length > 1) {
        cache = { path: pRes.path, idx: 1, gx: tx, gz: tz, t: now };
        agentPathCache.set(key, cache);
      } else {
        agentPathCache.set(key, { path: null, idx: 0, gx: tx, gz: tz, t: now });
        return null;
      }
    } catch (e) {
      return null;
    }
  }

  if (!cache || !cache.path || cache.idx >= cache.path.length) return null;
  let wp = cache.path[cache.idx];
  while (cache.idx < cache.path.length - 1 && Math.hypot(wp.x - ax, wp.z - az) < 1.15) {
    cache.idx++;
    wp = cache.path[cache.idx];
  }
  return { x: wp.x, z: wp.z, y: groundY(wp.x, wp.z) };
}

export function navMeshStats() {
  return {
    ready,
    hasMesh: !!navMesh,
    cachedPaths: agentPathCache.size,
  };
}
