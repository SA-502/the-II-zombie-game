// Roof smooth cutaway, room-by-room darkness shroud, and 2D line-of-sight vision texture
import * as THREE from 'three';
import { clamp, pointInBox } from '../core/utils.js';
import { S } from '../core/state.js';
import { VISION } from '../assets/loader.js';
import { scene, SKY } from './pipeline.js';

const VIS_SIZE = 128;
const VIS_WORLD = 96;
const visData = new Uint8Array(VIS_SIZE * VIS_SIZE * 4);
const visTex = new THREE.DataTexture(visData, VIS_SIZE, VIS_SIZE, THREE.RGBAFormat);
visTex.magFilter = THREE.LinearFilter;
visTex.minFilter = THREE.LinearFilter;
visTex.needsUpdate = true;

VISION.uVisionMap.value = visTex;
VISION.uVisionSize.value = VIS_WORLD;

export const enterableBuildings = [];
export const wallSegments = []; // [{ x1, z1, x2, z2, doorRef? }]

export function clearVisionWorld() {
  enterableBuildings.length = 0;
  wallSegments.length = 0;
  S.insideBuilding = false;
  S.activeBuilding = null;
}

export function registerEnterableBuilding(b) {
  enterableBuildings.push(b);
  for (const w of b.wallSegs || []) wallSegments.push(w);
}

// Fast 2D segment intersection check for line-of-sight
function segBlocks(ax, az, bx, bz, sx1, sz1, sx2, sz2) {
  const rx = bx - ax, rz = bz - az;
  const sx = sx2 - sx1, sz = sz2 - sz1;
  const denom = rx * sz - rz * sx;
  if (Math.abs(denom) < 1e-6) return false;
  const qpx = sx1 - ax, qpz = sz1 - az;
  const t = (qpx * sz - qpz * sx) / denom;
  const u = (qpx * rz - qpz * rx) / denom;
  return t > 0.02 && t < 0.98 && u >= 0 && u <= 1;
}

function lineBlocked(ax, az, bx, bz) {
  for (let i = 0; i < wallSegments.length; i++) {
    const s = wallSegments[i];
    if (s.open || s.broken) continue;
    if (s.doorRef && s.doorRef.open) continue;
    if (s.windowRef && !s.windowRef.barricaded) continue; // can see through unbarricaded windows
    if (segBlocks(ax, az, bx, bz, s.x1, s.z1, s.x2, s.z2)) return true;
  }
  return false;
}

function isWorldPointInsideBuilding(b, wx, wz) {
  const dx = wx - b.x, dz = wz - b.z;
  const c = Math.cos(-b.yaw), s = Math.sin(-b.yaw);
  const lx = dx * c - dz * s;
  const lz = dx * s + dz * c;
  return pointInBox(lx, lz, 0, 0, b.hw + 0.15, b.hd + 0.15);
}

export function worldToBuildingLocal(b, wx, wz) {
  const dx = wx - b.x, dz = wz - b.z;
  const c = Math.cos(-b.yaw), s = Math.sin(-b.yaw);
  return [dx * c - dz * s, dx * s + dz * c];
}

export function revealRoom(room) {
  if (room.revealed) return;
  room.revealed = true;
  if (room.shroud) room.shroud.visible = false;
  for (const c of room.containers || []) {
    if (c.obj) c.obj.visible = true;
    if (c.ring) c.ring.visible = !c.looted && !c.locked;
  }
  for (const d of room.decos || []) d.visible = true;
  if (room.building && room.building.onRoomRevealed) room.building.onRoomRevealed(room);
}

let visTimer = 0;
export function updateVision(dt, player, zombies) {
  if (!player) return;

  let curB = null;
  for (const b of enterableBuildings) {
    if (isWorldPointInsideBuilding(b, player.x, player.z)) {
      curB = b;
      break;
    }
    // Also fade roof smoothly when standing right outside an open exterior door
    for (const d of b.doors || []) {
      if (d.open && Math.hypot(d.wx - player.x, d.wz - player.z) < 2.2) {
        curB = b;
        break;
      }
    }
    if (curB) break;
  }

  S.insideBuilding = !!curB;
  S.activeBuilding = curB;

  for (const b of enterableBuildings) {
    const inside = b === curB;
    const tgt = inside ? 0 : 1;
    b.roofAlpha += (tgt - b.roofAlpha) * Math.min(1, dt * 14);
    if (b.roofGroup) {
      b.roofGroup.visible = b.roofAlpha > 0.08;
      if (b.roofMat) b.roofMat.opacity = clamp(b.roofAlpha, 0, 1);
    }

    const [lx, lz] = worldToBuildingLocal(b, player.x, player.z);
    for (const rm of b.rooms || []) {
      if (!rm.revealed) {
        if (inside && pointInBox(lx, lz, rm.cx, rm.cz, rm.hw, rm.hd)) {
          revealRoom(rm);
        } else {
          // Reveal if adjacent connected door was opened or player is peeking at an unbarricaded window
          for (const d of b.doors || []) {
            if (d.open && d.rooms && d.rooms.includes(rm.id)) {
              const otherOpen = d.rooms.some((rid) => rid !== rm.id && (rid === 'ext' || b.rooms.find((r2) => r2.id === rid && r2.revealed)));
              if (otherOpen || Math.hypot(d.wx - player.x, d.wz - player.z) < 4.5) revealRoom(rm);
            }
          }
          for (const w of b.windows || []) {
            if (!w.barricaded && w.roomId === rm.id && Math.hypot(w.wx - player.x, w.wz - player.z) < 2.4) {
              revealRoom(rm);
            }
          }
        }
      }
      if (rm.shroud) rm.shroud.visible = !rm.revealed;
    }
  }

  // Hide zombies inside unrevealed rooms from both 3D view & minimap!
  for (const z of zombies) {
    let hidden = false;
    for (const b of enterableBuildings) {
      if (!isWorldPointInsideBuilding(b, z.x, z.z)) continue;
      const [zlx, zlz] = worldToBuildingLocal(b, z.x, z.z);
      for (const rm of b.rooms || []) {
        if (!rm.revealed && pointInBox(zlx, zlz, rm.cx, rm.cz, rm.hw, rm.hd)) {
          hidden = true;
          break;
        }
      }
      if (hidden) break;
    }
    z.hiddenInRoom = hidden;
    if (z.obj) z.obj.visible = !hidden;
    if (z.blob) z.blob.visible = !hidden && z.state !== 'rising';
  }

  // Update 2D Vision Mask texture (15 Hz) when there are enterable walls or night vision limits
  VISION.uVisionOn.value = enterableBuildings.length > 0 ? 1 : 0;
  if (enterableBuildings.length === 0) return;

  visTimer -= dt;
  if (visTimer > 0) return;
  visTimer = 0.066;

  VISION.uVisionOrigin.value.set(player.x, player.z);
  const half = VIS_WORLD * 0.5;
  const maxView = SKY.underground ? 19 : SKY.dark > 0.65 ? (S.torch ? 24 : 11) : 44;

  for (let py = 0; py < VIS_SIZE; py++) {
    const wz = player.z + ((py + 0.5) / VIS_SIZE - 0.5) * VIS_WORLD;
    for (let px = 0; px < VIS_SIZE; px++) {
      const wx = player.x + ((px + 0.5) / VIS_SIZE - 0.5) * VIS_WORLD;
      const idx = (py * VIS_SIZE + px) * 4;
      const dist = Math.hypot(wx - player.x, wz - player.z);

      let v = 255;
      if (dist > 1.8) {
        // Check if inside an unrevealed closed room
        let inHiddenRoom = false;
        for (let bi = 0; bi < enterableBuildings.length; bi++) {
          const b = enterableBuildings[bi];
          if (Math.abs(wx - b.x) > b.hw + 4 || Math.abs(wz - b.z) > b.hd + 4) continue;
          const [blx, blz] = worldToBuildingLocal(b, wx, wz);
          for (let ri = 0; ri < b.rooms.length; ri++) {
            const rm = b.rooms[ri];
            if (!rm.revealed && pointInBox(blx, blz, rm.cx, rm.cz, rm.hw, rm.hd)) {
              inHiddenRoom = true;
              break;
            }
          }
          if (inHiddenRoom) break;
        }
        if (inHiddenRoom) {
          v = 4;
        } else if (dist < maxView) {
          v = lineBlocked(player.x, player.z, wx, wz) ? 85 : 255;
        } else {
          v = 110;
        }
      }
      visData[idx] = v;
      visData[idx + 1] = v;
      visData[idx + 2] = v;
      visData[idx + 3] = 255;
    }
  }
  visTex.needsUpdate = true;
}
