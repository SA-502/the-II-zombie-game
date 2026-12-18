// Runtime instantiation of modular enterable buildings, doors, windows, cracked walls, and room shrouds
import * as THREE from 'three';
import { A, MAT_LIT, MAT_GLOW } from '../assets/loader.js';
import { scene } from '../render/pipeline.js';
import { registerEnterableBuilding, wallSegments, revealRoom } from '../render/vision.js';
import { BUILDING_PREFABS } from './prefabs.js';
import { setPhysicsDoorOpen, disablePhysicsCrackedWall } from '../physics/physicsWorld.js';

const _shroudMat = new THREE.MeshBasicMaterial({
  color: 0x05070c,
  transparent: true,
  opacity: 0.96,
  depthWrite: true,
});

function toWorld(bx, bz, yaw, lx, lz) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  return [bx + lx * c + lz * s, bz - lx * s + lz * c];
}

function addPieceMesh(parent, propName, lx, lz, lyaw, colList, wx, wz, byaw, addColFn) {
  const t = A.props[propName];
  if (!t) return null;
  const grp = new THREE.Group();
  grp.position.set(lx, 0, lz);
  grp.rotation.y = lyaw;
  if (t.lit) {
    const m = new THREE.Mesh(t.lit, MAT_LIT);
    m.castShadow = true;
    m.receiveShadow = true;
    grp.add(m);
  }
  if (t.glow) grp.add(new THREE.Mesh(t.glow, MAT_GLOW));
  parent.add(grp);

  const worldYaw = byaw + lyaw;
  const c = Math.cos(worldYaw), s = Math.sin(worldYaw);
  const [px, pz] = toWorld(wx, wz, byaw, lx, lz);
  for (const [clx, clz, clr] of t.colliders || []) {
    const col = {
      x: px + clx * c + clz * s,
      z: pz - clx * s + clz * c,
      r: clr,
      kind: 'wall',
      dead: false,
    };
    addColFn(col);
    colList.push(col);
  }
  return grp;
}

export function spawnModularBuilding(prefabId, wx, wz, yaw, deps) {
  const { addCollider, addContainer, spawnZombie, delta = {}, onRoofCreate } = deps;
  const pf = BUILDING_PREFABS[prefabId];
  if (!pf) return null;

  const capTheme = pf.theme[0].toUpperCase() + pf.theme.slice(1);
  const root = new THREE.Group();
  root.position.set(wx, 0, wz);
  root.rotation.y = yaw;
  scene.add(root);

  const roofGroup = new THREE.Group();
  roofGroup.position.y = 3.06;
  root.add(roofGroup);

  // Build merged interior floor & roof geometries (dramatically fewer draw calls!)
  const floorProp = A.props[`Mod_${capTheme}_Floor`];
  const roofProp = A.props[`Mod_${capTheme}_Roof`];
  const roofMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.08,
    transparent: true,
    opacity: 1,
  });
  for (let lx = -pf.hw + 1; lx <= pf.hw - 1; lx += 2) {
    for (let lz = -pf.hd + 1; lz <= pf.hd - 1; lz += 2) {
      if (floorProp && floorProp.lit) {
        const fm = new THREE.Mesh(floorProp.lit, MAT_LIT);
        fm.position.set(lx, 0, lz);
        fm.receiveShadow = true;
        root.add(fm);
      }
      if (roofProp && roofProp.lit) {
        const rm = new THREE.Mesh(roofProp.lit, roofMat);
        rm.position.set(lx, 0, lz);
        rm.castShadow = true;
        roofGroup.add(rm);
      }
    }
  }

  const building = {
    id: `${prefabId}_${Math.round(wx)}_${Math.round(wz)}`,
    prefabId,
    theme: pf.theme,
    x: wx,
    z: wz,
    yaw,
    hw: pf.hw,
    hd: pf.hd,
    root,
    roofGroup,
    roofMat,
    roofAlpha: 1,
    rooms: [],
    doors: [],
    windows: [],
    crackedWalls: [],
    wallSegs: [],
    cols: [],
    zombiesSpawned: false,
  };

  // Rooms + per-room darkness shroud (tagged for disposal)
  for (const r of pf.rooms) {
    const room = {
      ...r,
      revealed: !!(delta.revealedRooms && delta.revealedRooms.includes(r.id)),
      containers: [],
      decos: [],
      building,
    };
    const sGeo = new THREE.BoxGeometry(r.hw * 2 - 0.12, 2.7, r.hd * 2 - 0.12);
    const shroud = new THREE.Mesh(sGeo, _shroudMat);
    shroud.userData.disposeGeo = true;
    shroud.position.set(r.cx, 1.45, r.cz);
    shroud.visible = !room.revealed;
    root.add(shroud);
    room.shroud = shroud;
    building.rooms.push(room);
  }

  // Walls, doors, windows, cracked walls
  pf.walls.forEach((w, idx) => {
    const lyaw = w.dir === 'v' ? Math.PI / 2 : 0;
    const half = w.len * 0.5;
    const [sx1, sz1] = toWorld(wx, wz, yaw, w.x - (w.dir === 'h' ? half : 0), w.z - (w.dir === 'v' ? half : 0));
    const [sx2, sz2] = toWorld(wx, wz, yaw, w.x + (w.dir === 'h' ? half : 0), w.z + (w.dir === 'v' ? half : 0));

    if (w.kind === 'wall') {
      const pName = w.len >= 4 ? `Mod_${capTheme}_Wall4` : `Mod_${capTheme}_Wall2`;
      const grp = addPieceMesh(root, pName, w.x, w.z, lyaw, building.cols, wx, wz, yaw, addCollider);
      if (grp && w.len < 1.5) grp.scale.x = w.len / 2;
      building.wallSegs.push({ x1: sx1, z1: sz1, x2: sx2, z2: sz2 });
    } else if (w.kind === 'door') {
      addPieceMesh(root, `Mod_${capTheme}_DoorFrame`, w.x, w.z, lyaw, building.cols, wx, wz, yaw, addCollider);
      const doorState = (delta.doors && delta.doors[idx]) || {};
      const hinge = new THREE.Group();
      const hxLocal = w.x + (w.dir === 'h' ? -0.46 : 0);
      const hzLocal = w.z + (w.dir === 'v' ? 0.46 : 0);
      hinge.position.set(hxLocal, 0, hzLocal);
      hinge.rotation.y = lyaw + (doorState.open ? 1.65 : 0);
      const leafT = A.props[`Mod_${capTheme}_DoorLeaf`];
      if (leafT && leafT.lit) {
        const lm = new THREE.Mesh(leafT.lit, MAT_LIT);
        lm.castShadow = true;
        hinge.add(lm);
      }
      root.add(hinge);

      const [dwx, dwz] = toWorld(wx, wz, yaw, w.x, w.z);
      const doorCol = { x: dwx, z: dwz, r: 0.48, kind: 'door', dead: !!doorState.open };
      addCollider(doorCol);
      building.cols.push(doorCol);

      const doorObj = {
        idx,
        building,
        wx: dwx,
        wz: dwz,
        lx: w.x,
        lz: w.z,
        lyaw,
        hinge,
        col: doorCol,
        open: !!doorState.open,
        broken: !!doorState.broken,
        lock: doorState.unlocked ? null : (w.lock || null),
        rooms: w.rooms || [],
        hp: doorState.hp != null ? doorState.hp : 4,
      };
      if (doorObj.broken) {
        hinge.visible = false;
        doorCol.dead = true;
        doorObj.open = true;
      }
      building.doors.push(doorObj);
      building.wallSegs.push({ x1: sx1, z1: sz1, x2: sx2, z2: sz2, doorRef: doorObj });
    } else if (w.kind === 'window') {
      addPieceMesh(root, `Mod_${capTheme}_WindowWall`, w.x, w.z, lyaw, building.cols, wx, wz, yaw, addCollider);
      const winState = (delta.windows && delta.windows[idx]) || {};
      const planks = addPieceMesh(root, 'Mod_WindowPlanks', w.x, w.z, lyaw, [], wx, wz, yaw, () => {});
      if (planks) planks.visible = !!winState.barricaded;
      const [wwx, wwz] = toWorld(wx, wz, yaw, w.x, w.z);
      const winObj = {
        idx,
        building,
        wx: wwx,
        wz: wwz,
        lx: w.x,
        lz: w.z,
        lyaw,
        dir: w.dir,
        roomId: w.room,
        barricaded: !!winState.barricaded,
        planks,
      };
      building.windows.push(winObj);
      building.wallSegs.push({ x1: sx1, z1: sz1, x2: sx2, z2: sz2, windowRef: winObj });
    } else if (w.kind === 'cracked') {
      const broken = !!(delta.cracked && delta.cracked[idx]);
      const cwCols = [];
      const cwGrp = addPieceMesh(root, `Mod_${capTheme}_CrackedWall`, w.x, w.z, lyaw, cwCols, wx, wz, yaw, addCollider);
      if (broken && cwGrp) cwGrp.visible = false;
      for (const c of cwCols) {
        if (broken) c.dead = true;
        building.cols.push(c);
      }
      const [cwx, cwz] = toWorld(wx, wz, yaw, w.x, w.z);
      const seg = { x1: sx1, z1: sz1, x2: sx2, z2: sz2, broken };
      building.wallSegs.push(seg);
      building.crackedWalls.push({
        idx,
        building,
        wx: cwx,
        wz: cwz,
        grp: cwGrp,
        cols: cwCols,
        seg,
        broken,
        rooms: w.rooms || [],
      });
    }
  });

  // Interior furniture & loot containers
  for (const f of pf.furniture || []) {
    const [fx, fz] = toWorld(wx, wz, yaw, f.lx, f.lz);
    const room = building.rooms.find(
      (r) => f.lx >= r.cx - r.hw && f.lx <= r.cx + r.hw && f.lz >= r.cz - r.hd && f.lz <= r.cz + r.hd
    );
    if (f.loot) {
      const cont = addContainer(f.loot, fx, fz, yaw + (f.yaw || 0), { propOverride: f.prop });
      if (room && cont) {
        room.containers.push(cont);
        if (!room.revealed) {
          if (cont.obj) cont.obj.visible = false;
          if (cont.ring) cont.ring.visible = false;
        }
      }
    } else {
      const dGrp = addPieceMesh(root, f.prop, f.lx, f.lz, f.yaw || 0, building.cols, wx, wz, yaw, addCollider);
      if (room && dGrp) {
        room.decos.push(dGrp);
        if (!room.revealed) dGrp.visible = false;
      }
    }
  }

  // Zombies waiting inside rooms
  for (const zSpec of pf.zombies || []) {
    if (delta.cleared) continue;
    const [zx, zz] = toWorld(wx, wz, yaw, zSpec.lx, zSpec.lz);
    if (spawnZombie) spawnZombie(zSpec.type, zx, zz, 'idle');
  }

  registerEnterableBuilding(building);
  if (onRoofCreate) onRoofCreate(building);
  return building;
}

export function toggleDoor(door, openState = null) {
  if (!door || door.broken) return;
  door.open = openState == null ? !door.open : !!openState;
  door.hinge.rotation.y = door.lyaw + (door.open ? 1.65 : 0);
  door.col.dead = door.open;
  setPhysicsDoorOpen(door, door.open);
  if (door.open) {
    for (const rid of door.rooms || []) {
      if (rid === 'ext') continue;
      const rm = door.building.rooms.find((r) => r.id === rid);
      if (rm) revealRoom(rm);
    }
  }
}

export function breakDoor(door) {
  if (!door || door.broken) return;
  door.broken = true;
  door.open = true;
  door.lock = null;
  door.hinge.visible = false;
  door.col.dead = true;
  setPhysicsDoorOpen(door, true);
  for (const rid of door.rooms || []) {
    if (rid === 'ext') continue;
    const rm = door.building.rooms.find((r) => r.id === rid);
    if (rm) revealRoom(rm);
  }
}

export function breachCrackedWall(cw) {
  if (!cw || cw.broken) return;
  cw.broken = true;
  if (cw.grp) cw.grp.visible = false;
  for (const c of cw.cols) c.dead = true;
  if (cw.seg) cw.seg.broken = true;
  disablePhysicsCrackedWall(cw.building.id, cw.idx);
  for (const rid of cw.rooms || []) {
    const rm = cw.building.rooms.find((r) => r.id === rid);
    if (rm) revealRoom(rm);
  }
}

export function barricadeWindow(win) {
  if (!win || win.barricaded) return false;
  win.barricaded = true;
  if (win.planks) win.planks.visible = true;
  return true;
}

export function vaultWindow(win, player) {
  if (!win || !player || win.barricaded) return false;
  // Jump to opposite side of the window wall
  const b = win.building;
  const dx = player.x - win.wx;
  const dz = player.z - win.wz;
  const nx = Math.abs(dx) > Math.abs(dz) ? (dx > 0 ? -1.15 : 1.15) : 0;
  const nz = Math.abs(dz) >= Math.abs(dx) ? (dz > 0 ? -1.15 : 1.15) : 0;
  player.x = win.wx + nx;
  player.z = win.wz + nz;
  const rm = b.rooms.find((r) => r.id === win.roomId);
  if (rm) revealRoom(rm);
  return true;
}
