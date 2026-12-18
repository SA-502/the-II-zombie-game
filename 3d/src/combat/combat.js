// Tactical combat: melee arcs, silent stealth backstabs, dodge rolls, hit-stop, arrows/bullets, acid clouds, barrels
import * as THREE from 'three';
import { clamp, angDiff, segHit, rand } from '../core/utils.js';
import { CFG } from '../core/config.js';
import { S } from '../core/state.js';
import { tr } from '../core/i18n.js';
import { WDEF } from '../inventory/items.js';
import { bagCount, bagTake, activeWeaponObj, wearEquipmentItem } from '../inventory/containers.js';
import { scene, radialTexture } from '../render/pipeline.js';
import { groundY } from '../render/terrain.js';
import { spawnExplosionVfx, spawnMuzzleVfx } from '../render/vfx.js';
import { lineBlocked } from '../render/vision.js';
import { applyIncomingPlayerDamage } from './injuries.js';

let combatEpoch = 0;
let pendingBarrelTimers = [];
export function cancelCombatTimers() {
  combatEpoch++;
  for (const id of pendingBarrelTimers) clearTimeout(id);
  pendingBarrelTimers = [];
}

// External physics raycast hook (Rapier3D plugs in here during Phase 2 for 3D continuous hit detection)
let externalRayHitFn = null;
export function setExternalProjectileRayFn(fn) {
  externalRayHitFn = fn;
}

// ---- Debris particles (instanced)
const MAXP = 240;
const partMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ toneMapped: false }), MAXP);
partMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
partMesh.frustumCulled = false;
const parts = Array.from({ length: MAXP }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 1 }));
partMesh.setColorAt(0, new THREE.Color(1, 1, 1));
scene.add(partMesh);
let partCursor = 0;
const _m = new THREE.Matrix4();
const _c = new THREE.Color();
const _z = new THREE.Matrix4().makeScale(0, 0, 0);
for (let i = 0; i < MAXP; i++) partMesh.setMatrixAt(i, _z);

export function burst(x, y, z, n, color, spd = 4, up = 3) {
  const gy = groundY(x, z);
  for (let i = 0; i < n; i++) {
    const p = parts[partCursor];
    const idx = partCursor;
    partCursor = (partCursor + 1) % MAXP;
    p.life = 0.45 + Math.random() * 0.45;
    p.p.set(x, gy + y, z);
    const a = Math.random() * Math.PI * 2;
    const s = Math.random() * spd;
    p.v.set(Math.cos(a) * s, up * (0.4 + Math.random()), Math.sin(a) * s);
    p.s = 0.55 + Math.random() * 0.9;
    _c.set(color).offsetHSL(0, 0, (Math.random() - 0.5) * 0.14);
    partMesh.setColorAt(idx, _c);
  }
  if (partMesh.instanceColor) partMesh.instanceColor.needsUpdate = true;
}

export function updateParts(dt) {
  let dirty = false;
  for (let i = 0; i < MAXP; i++) {
    const p = parts[i];
    if (p.life <= 0) continue;
    dirty = true;
    p.life -= dt;
    p.v.y -= 14 * dt;
    p.p.addScaledVector(p.v, dt);
    const floorY = groundY(p.p.x, p.p.z) + 0.05;
    if (p.p.y < floorY) {
      p.p.y = floorY;
      p.v.multiplyScalar(0.4);
      p.v.y = 0;
    }
    const s = p.life > 0 ? p.s * Math.min(1, p.life * 3) : 0;
    _m.makeScale(s, s, s);
    _m.setPosition(p.p);
    partMesh.setMatrixAt(i, p.life <= 0 ? _z : _m);
  }
  if (dirty) partMesh.instanceMatrix.needsUpdate = true;
}

// ---- Blood & Acid decals
const MAXD = 48;
export const decals = [];
let decalCursor = 0;
const decalMesh = new THREE.InstancedMesh(
  new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ map: radialTexture('rgba(120,12,18,.88)', 'rgba(120,12,18,0)'), transparent: true, depthWrite: false }),
  MAXD
);
decalMesh.frustumCulled = false;
scene.add(decalMesh);
for (let i = 0; i < MAXD; i++) {
  decals.push({ x: 0, y: 0, z: 0, s: 0, age: 99 });
  decalMesh.setMatrixAt(i, _z);
}

export function addDecal(x, z, s) {
  const d = decals[decalCursor];
  decalCursor = (decalCursor + 1) % MAXD;
  d.x = x;
  d.y = groundY(x, z) + 0.025;
  d.z = z;
  d.s = s;
  d.age = 0;
}

export function clearDecals() {
  for (let i = 0; i < MAXD; i++) {
    decals[i].age = 99;
    decalMesh.setMatrixAt(i, _z);
  }
  decalCursor = 0;
  decalMesh.instanceMatrix.needsUpdate = true;
}

export function updateDecals(dt) {
  let dirty = false;
  for (let i = 0; i < MAXD; i++) {
    const d = decals[i];
    if (d.age > 60) continue;
    dirty = true;
    d.age += dt;
    const k = d.age < 45 ? Math.min(1, d.age * 6) : Math.max(0, 1 - (d.age - 45) / 15);
    _m.makeScale(d.s * k, 1, d.s * k);
    _m.setPosition(d.x, d.y + i * 0.0004, d.z);
    decalMesh.setMatrixAt(i, d.age > 60 ? _z : _m);
  }
  if (dirty) decalMesh.instanceMatrix.needsUpdate = true;
}

// ---- Toxic gas clouds (Bloater burst / Acid spit)
export const gasClouds = []; // { x, z, r, life, mesh }
const gasMatBase = new THREE.MeshBasicMaterial({
  map: radialTexture('rgba(110,220,75,.55)', 'rgba(80,170,40,0)'),
  transparent: true,
  depthWrite: false,
});

export function spawnGasCloud(x, z, r = 3.2, life = 8.0) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), gasMatBase.clone());
  m.position.set(x, groundY(x, z) + 0.09, z);
  scene.add(m);
  gasClouds.push({ x, z, r, life, maxLife: life, mesh: m });
}

export function clearGasClouds() {
  for (const g of gasClouds) {
    scene.remove(g.mesh);
    if (g.mesh.geometry) g.mesh.geometry.dispose();
    if (g.mesh.material) g.mesh.material.dispose();
  }
  gasClouds.length = 0;
}

export function updateGasClouds(dt, player) {
  let playerInGas = false;
  for (let i = gasClouds.length - 1; i >= 0; i--) {
    const g = gasClouds[i];
    g.life -= dt;
    g.mesh.material.opacity = Math.min(0.65, g.life / 1.5);
    g.mesh.rotation.y += dt * 0.4;
    if (player && Math.hypot(player.x - g.x, player.z - g.z) < g.r) {
      playerInGas = true;
    }
    if (g.life <= 0) {
      scene.remove(g.mesh);
      g.mesh.geometry.dispose();
      g.mesh.material.dispose();
      gasClouds.splice(i, 1);
    }
  }
  return playerInGas;
}

// ---- Slash visual arc
const slashGeos = {};
const slashMesh = new THREE.Mesh(
  new THREE.BufferGeometry(),
  new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, fog: false })
);
slashMesh.visible = false;
slashMesh.position.y = 0.72;
scene.add(slashMesh);
let slashT = 0;

function showSlash(id, d, yaw, colHex = 0xffffff) {
  const g = slashGeos[id] || (slashGeos[id] = new THREE.RingGeometry(d.reach * 0.48, d.reach, 24, 1, Math.PI / 2 - (d.arc * Math.PI) / 360, (d.arc * Math.PI) / 180).rotateX(Math.PI / 2));
  slashMesh.geometry = g;
  slashMesh.material.color.setHex(colHex);
  const px = S._playerPos ? S._playerPos.x : 0;
  const pz = S._playerPos ? S._playerPos.z : 0;
  slashMesh.position.set(px, groundY(px, pz) + 0.75, pz);
  slashMesh.rotation.y = yaw;
  slashMesh.visible = true;
  slashT = 0.16;
}

export function updateSlash(dt, player) {
  if (player) S._playerPos = player;
  if (slashT > 0) {
    slashT -= dt;
    slashMesh.material.opacity = Math.max(0, slashT / 0.16) * 0.55;
    if (slashT <= 0) slashMesh.visible = false;
  }
}

// ---- Pooled Projectiles (bullets, silent arrows, slingshot stones, acid spit)
const MAXB = 64;
export const projectiles = [];
const bulletGeo = new THREE.BoxGeometry(0.05, 0.05, 1.1).translate(0, 0, -0.55);
const bulletMat = new THREE.MeshBasicMaterial({ color: 0xffe59a, toneMapped: false });
const arrowGeo = new THREE.BoxGeometry(0.04, 0.04, 0.72).translate(0, 0, -0.36);
const arrowMat = new THREE.MeshBasicMaterial({ color: 0xdfd3b4 });
const acidGeo = new THREE.SphereGeometry(0.22, 8, 6);
const acidMat = new THREE.MeshBasicMaterial({ color: 0x8dff5a, toneMapped: false });

for (let i = 0; i < MAXB; i++) {
  const m = new THREE.Mesh(bulletGeo, bulletMat);
  m.visible = false;
  scene.add(m);
  projectiles.push({ m, on: false, kind: 'bullet', x: 0, z: 0, y: 1.1, dx: 0, dz: 0, life: 0, speed: 40, dmg: 1, pierce: 0, silent: false, last: null });
}

export function clearProjectiles() {
  for (const b of projectiles) {
    b.on = false;
    b.m.visible = false;
  }
}

const tmpV = new THREE.Vector3();

function fireProjectile(w, player, input, dmgMult = 1, arrowType = null) {
  player.muzzle.getWorldPosition(tmpV);
  const mx = tmpV.x, my = Math.max(0.85, tmpV.y), mz = tmpV.z;
  const isSilent = w.kind === 'bow';

  for (let i = 0; i < (w.pellets || 1); i++) {
    const b = projectiles.find((q) => !q.on);
    if (!b) break;
    const sp = (Math.random() * 2 - 1) * w.spread;
    const c = Math.cos(sp), s = Math.sin(sp);
    const dx = input.ax * c - input.az * s;
    const dz = input.ax * s + input.az * c;
    b.on = true;
    b.kind = isSilent ? 'arrow' : 'bullet';
    b.silent = isSilent;
    b.life = w.life;
    b.speed = w.speed;
    b.dmg = w.dmg * dmgMult * (arrowType === 'iron_arrow' ? 1.35 : 1.0);
    b.pierce = w.pierce || 0;
    b.last = null;
    b.x = mx;
    b.z = mz;
    b.y = my;
    b.dx = dx;
    b.dz = dz;
    b.m.geometry = isSilent ? arrowGeo : bulletGeo;
    b.m.material = isSilent ? arrowMat : bulletMat;
    b.m.visible = true;
    b.m.rotation.y = Math.atan2(dx, dz) + Math.PI;
    b.m.position.set(b.x, b.y, b.z);
  }
  player.recoil = 1;
  if (!isSilent) {
    player.flashT = 0.05;
    player.flash.intensity = w.pellets ? 24 : 15;
    S.shake = Math.min(0.55, S.shake + (w.pellets ? 0.16 : 0.06));
    spawnMuzzleVfx(mx, my, mz);
  }
}

export function fireAcidSpit(fromX, fromZ, tx, tz) {
  const b = projectiles.find((q) => !q.on);
  if (!b) return;
  const dx = tx - fromX, dz = tz - fromZ;
  const l = Math.hypot(dx, dz) || 1;
  b.on = true;
  b.kind = 'acid';
  b.silent = true;
  b.life = 1.25;
  b.speed = 11.5;
  b.dmg = 12;
  b.pierce = 0;
  b.last = null;
  b.x = fromX;
  b.z = fromZ;
  b.y = 1.1;
  b.dx = dx / l;
  b.dz = dz / l;
  b.m.geometry = acidGeo;
  b.m.material = acidMat;
  b.m.visible = true;
  b.m.position.set(b.x, b.y, b.z);
}

export function explodeBarrel(q, zombies, barrels, player, deps) {
  const { damageZombieFn, hurtPlayerFn, makeNoiseFn, sfx } = deps;
  if (q.dead) return;
  q.dead = true;
  scene.remove(q.obj);
  if (sfx && sfx.boom) sfx.boom(q.x, q.z);
  spawnExplosionVfx(q.x, groundY(q.x, q.z), q.z, false);
  burst(q.x, 0.8, q.z, 40, 0x7dff4f, 9, 7);
  burst(q.x, 0.8, q.z, 18, 0xffb347, 7, 6);
  S.shake = 0.9;
  S.heat += 18;
  if (makeNoiseFn) makeNoiseFn(q.x, q.z, 38, true);
  for (let i = zombies.length - 1; i >= 0; i--) {
    const z = zombies[i];
    if (z && z.state !== 'dead' && z.state !== 'rising' && Math.hypot(z.x - q.x, z.z - q.z) < 6.5) {
      damageZombieFn(z, 14, z.x - q.x, z.z - q.z, { silent: true, blunt: true });
    }
  }
  const ep = combatEpoch;
  for (const o of barrels) {
    if (!o.dead && o !== q && Math.hypot(o.x - q.x, o.z - q.z) < 5) {
      o.hp = 0;
      const tid = setTimeout(() => {
        if (ep === combatEpoch && S.running && !S.paused && !S.over && !o.dead) {
          explodeBarrel(o, zombies, barrels, player, deps);
        }
      }, 140);
      pendingBarrelTimers.push(tid);
    }
  }
  if (player && Math.hypot(player.x - q.x, player.z - q.z) < 3.4 && hurtPlayerFn) {
    hurtPlayerFn(18, 'explosion');
  }
}

export function updateProjectiles(dt, player, zombies, wildlife, barrels, nearCollidersFn, bounds, deps) {
  const { damageZombieFn, damageAnimalFn, hurtPlayerFn } = deps;
  const maxX = bounds && bounds.shape === 'rect' ? bounds.hw + 22 : (bounds && bounds.radius ? bounds.radius + 22 : 140);
  const maxZ = bounds && bounds.shape === 'rect' ? bounds.hd + 22 : (bounds && bounds.radius ? bounds.radius + 22 : 140);

  for (const b of projectiles) {
    if (!b.on) continue;
    const sp = b.speed * dt;
    const nx = b.x + b.dx * sp;
    const nz = b.z + b.dz * sp;

    // Continuous wall/door blocking (uses Rapier raycast hook when active + building segment check!)
    const hitWall = lineBlocked(b.x, b.z, nx, nz, false) || (externalRayHitFn ? externalRayHitFn(b.x, b.y, b.z, nx, b.y, nz) : false);

    if (b.kind === 'acid') {
      if (hitWall) {
        burst(b.x, b.y, b.z, 5, 0x8dff5a, 2.5, 2);
        b.on = false;
        b.m.visible = false;
        continue;
      }
      if (player && segHit(b.x, b.z, nx, nz, player.x, player.z, player.r + 0.25) >= 0) {
        const hit = hurtPlayerFn ? hurtPlayerFn(b.dmg, 'bloater') : true;
        if (hit !== false) {
          spawnGasCloud(nx, nz, 2.4, 5.0);
          b.on = false;
          b.m.visible = false;
          continue;
        }
      }
      b.life -= dt;
      if (b.life <= 0) {
        spawnGasCloud(nx, nz, 2.5, 5.0);
        b.on = false;
        b.m.visible = false;
        continue;
      }
      b.x = nx;
      b.z = nz;
      b.y = groundY(b.x, b.z) + 1.05;
      b.m.position.set(b.x, b.y, b.z);
      continue;
    }

    let best = -1, bz = null, ba = null, bb = null;
    for (const z of zombies) {
      if (z.state === 'dead' || z.state === 'rising' || z.hiddenInRoom || z === b.last) continue;
      const t = segHit(b.x, b.z, nx, nz, z.x, z.z, z.r + 0.14);
      if (t >= 0 && (best < 0 || t < best)) { best = t; bz = z; }
    }
    for (const w of wildlife || []) {
      if (w.dead) continue;
      const t = segHit(b.x, b.z, nx, nz, w.x, w.z, w.r + 0.15);
      if (t >= 0 && (best < 0 || t < best)) { best = t; bz = null; ba = w; }
    }
    for (const q of barrels || []) {
      if (q.dead) continue;
      const t = segHit(b.x, b.z, nx, nz, q.x, q.z, q.r + 0.1);
      if (t >= 0 && (best < 0 || t < best)) { best = t; bz = null; ba = null; bb = q; }
    }

    // Continuous segment check against static colliders (fixes 3.3m/frame bullet tunneling!)
    let hitStatic = hitWall;
    let staticT = hitWall ? 0.5 : 2;
    if (!hitStatic && nearCollidersFn) {
      nearCollidersFn((b.x + nx) * 0.5, (b.z + nz) * 0.5, sp * 0.5 + 1.8, (c) => {
        if (!c.dead && c.kind !== 'barrel') {
          const t = segHit(b.x, b.z, nx, nz, c.x, c.z, c.r);
          if (t >= 0 && t < staticT) { hitStatic = true; staticT = t; }
        }
      });
    }

    // If a wall stopped the bullet before reaching a zombie/animal/barrel, stop at the wall!
    if (hitStatic && (best < 0 || staticT <= best)) {
      const hx = b.x + (nx - b.x) * staticT;
      const hz = b.z + (nz - b.z) * staticT;
      burst(hx, 0.9, hz, 4, 0xd8dce2, 2.6, 2);
      b.on = false;
    } else if (bz) {
      const unaware = bz.state !== 'chase' && bz.state !== 'attack';
      const stealthMult = b.silent && unaware ? 1.8 : 1.0;
      damageZombieFn(bz, b.dmg * stealthMult, b.dx, b.dz, { blunt: false, silent: b.silent, crit: stealthMult > 1 });
      if (b.pierce > 0) {
        b.pierce--;
        b.dmg *= 0.65;
        b.last = bz;
        b.x = nx;
        b.z = nz;
        b.m.position.set(b.x, b.y, b.z);
      } else {
        b.on = false;
      }
    } else if (ba && damageAnimalFn) {
      damageAnimalFn(ba, b.dmg, b.dx, b.dz);
      b.on = false;
    } else if (bb) {
      bb.hp--;
      burst(bb.x, 1, bb.z, 5, 0x7dff4f, 2, 2);
      if (deps.sfx && deps.sfx.clank) deps.sfx.clank(bb.x, bb.z);
      if (bb.hp <= 0) explodeBarrel(bb, zombies, barrels, player, deps);
      b.on = false;
    } else if ((b.life -= dt) <= 0 || Math.abs(nx) > maxX || Math.abs(nz) > maxZ) {
      b.on = false;
    } else {
      b.x = nx;
      b.z = nz;
      b.m.position.set(b.x, b.y, b.z);
    }
    if (!b.on) b.m.visible = false;
  }
}

export function triggerDodge(player, input, sfx, toastFn) {
  if (!player || S.dodging || S.dodgeCd > 0 || S.sleep || S.emerge) return false;
  if (S.stamina < CFG.dodgeCost) {
    if (toastFn) toastFn(tr('اللياقة منخفضة!', 'Low stamina!'), 'bad');
    return false;
  }
  S.stamina = Math.max(0, S.stamina - CFG.dodgeCost);
  S.dodging = true;
  S.dodgeT = CFG.dodgeDur;
  S.dodgeCd = 0.65;
  S.crouching = false;
  const ml = Math.hypot(input.mx, input.mz);
  if (ml > 0.1) {
    S.dodgeDirX = input.mx / ml;
    S.dodgeDirZ = input.mz / ml;
  } else {
    S.dodgeDirX = input.ax;
    S.dodgeDirZ = input.az;
  }
  if (sfx && sfx.dodge) sfx.dodge();
  burst(player.x, 0.15, player.z, 6, 0xb9a173, 2.5, 1.5);
  return true;
}

export function useActiveWeapon(player, input, zombies, wildlife, barrels, deps) {
  const { damageZombieFn, damageAnimalFn, makeNoiseFn, pActionFn, sfx, toastFn, onGearChanged } = deps;
  const w = activeWeaponObj();
  const d = w.def;

  if (d.kind === 'gun' || d.kind === 'bow') {
    let ammoId = d.ammoType || 'ammo_9mm';
    if (d.altAmmo && bagCount(ammoId) <= 0 && bagCount(d.altAmmo) > 0) ammoId = d.altAmmo;
    const need = d.ammo || 1;
    if (bagCount(ammoId) < need) {
      player.cd = 0.35;
      if (sfx && sfx.empty) sfx.empty();
      if (S.t - (S.noAmmoT || 0) > 1.8) {
        S.noAmmoT = S.t;
        if (toastFn) toastFn(tr('نفدت الذخيرة المناسبة', 'Out of matching ammo'), 'bad');
      }
      return;
    }
    if (d.kind === 'gun' && w.item && w.item.dur / (w.item.max || d.dur) < 0.18 && Math.random() < 0.14) {
      S.jamT = 0.9;
      player.cd = 0.9;
      if (toastFn) toastFn(tr('تعطّل السلاح!', 'Weapon jammed!'), 'bad');
      if (sfx && sfx.empty) sfx.empty();
      return;
    }

    bagTake(ammoId, need);
    player.cd = d.rate;
    if (pActionFn) pActionFn(player, d.kind === 'gun' ? 'Shoot' : 'Swing', false, 1.4);
    fireProjectile(d, player, input, 1.0, ammoId);
    if (sfx && sfx[d.sfx]) sfx[d.sfx](player.x, player.z);
    S.heat += d.heat;
    if (makeNoiseFn) makeNoiseFn(player.x, player.z, d.noise, d.kind === 'gun');
    if (w.item) wearEquipmentItem(w.item, d.durCost || 1, toastFn, onGearChanged);
    return;
  }

  // Melee attack (with stamina cost, real facing backstab check, and wall blocking!)
  const swingCost = CFG.swingStamina * (d.blunt ? 1.3 : 1) * (d.rate > 0.7 ? 1.4 : 1);
  const tired = S.stamina < swingCost;
  S.stamina = Math.max(0, S.stamina - swingCost);
  S.stamDelay = CFG.staminaRegenDelay;
  player.cd = d.rate * (tired ? 1.6 : 1);
  player.swingT = 0;
  if (sfx && sfx.swing) sfx.swing();
  if (pActionFn) pActionFn(player, 'Swing', false, Math.max(0.85, 0.6 / d.rate));

  // soft aim assist: swing at the closest visible zombie you are roughly facing
  let tgt = null, td = 1e9;
  for (const z of zombies) {
    if (z.state === 'dead' || z.state === 'rising' || z.hiddenInRoom) continue;
    const zx = z.x - player.x, zz = z.z - player.z, zd = Math.hypot(zx, zz);
    if (zd > d.reach + z.r + 1.0) continue;
    if (lineBlocked(player.x, player.z, z.x, z.z, true)) continue;
    if (Math.abs(angDiff(Math.atan2(input.ax, input.az), Math.atan2(zx, zz))) > 1.2) continue;
    if (zd < td) { td = zd; tgt = z; }
  }
  if (tgt) {
    const zx = tgt.x - player.x, zz = tgt.z - player.z, zd = Math.hypot(zx, zz) || 1;
    input.ax = zx / zd; input.az = zz / zd;
    const step = Math.min(0.4, Math.max(0, zd - (d.reach * 0.75 + tgt.r)));
    player.x += input.ax * step; player.z += input.az * step;
    player.yaw = Math.atan2(input.ax, input.az);
  }
  const chain = S.t - (S.lastHitT || -9) < 1.15;
  const finisher = chain && (S.combo || 0) >= 2;
  const ax = input.ax, az = input.az;
  const half = (d.arc * Math.PI) / 360;
  const aim = Math.atan2(ax, az);
  let hits = 0;
  let barrelsHit = 0;
  let critAny = false;

  for (let i = zombies.length - 1; i >= 0; i--) {
    const z = zombies[i];
    if (!z || z.state === 'dead' || z.state === 'rising' || z.hiddenInRoom) continue;
    const dx = z.x - player.x, dz = z.z - player.z;
    const dist = Math.hypot(dx, dz) || 1;
    if (dist > d.reach + z.r) continue;
    if (lineBlocked(player.x, player.z, z.x, z.z, true)) continue;
    if (Math.abs(angDiff(aim, Math.atan2(dx, dz))) < half || dist < z.r + 0.55) {
      let dmg = d.dmg;
      let isCrit = false;
      // TRUE backstab: must be crouched, zombie unaware, AND attacking from behind/flank!
      const unaware = z.state === 'idle' || z.state === 'wander' || z.state === 'investigate';
      const playerFromZFront = (Math.sin(z.yaw) * (-dx) + Math.cos(z.yaw) * (-dz)) / dist;
      if (S.crouching && unaware && playerFromZFront < 0.35) {
        dmg *= w.id === 'knife' ? CFG.knifeBackstabMult : CFG.backstabMult;
        isCrit = true;
        critAny = true;
      }
      if (!isCrit && (z.state === 'stunned' || z.staggerT > 0.15) && Math.random() < 0.5) { dmg *= 1.5; isCrit = true; critAny = true; }
      if (finisher && !tired) { dmg *= 1.6; isCrit = true; critAny = true; }
      if (tired) dmg *= 0.5;
      damageZombieFn(z, dmg, dx, dz, { blunt: !!d.blunt, fire: !!d.fireLight, knock: tired ? (d.knock || 0.2) * 0.4 : (d.knock || 0.2) * (finisher ? 2.2 : 1), crit: isCrit, silent: S.crouching });
      hits++;
    }
  }

  for (const wa of wildlife || []) {
    if (wa.dead) continue;
    const dx = wa.x - player.x, dz = wa.z - player.z;
    const dist = Math.hypot(dx, dz);
    if (dist > d.reach + wa.r) continue;
    if (lineBlocked(player.x, player.z, wa.x, wa.z, true)) continue;
    if (Math.abs(angDiff(aim, Math.atan2(dx, dz))) < half || dist < wa.r + 0.45) {
      if (damageAnimalFn) damageAnimalFn(wa, d.dmg * (S.crouching ? 2.2 : 1.0), dx, dz);
      hits++;
    }
  }

  for (const q of barrels || []) {
    if (q.dead) continue;
    const dx = q.x - player.x, dz = q.z - player.z;
    if (Math.hypot(dx, dz) < d.reach + 0.5 && Math.abs(angDiff(aim, Math.atan2(dx, dz))) < half && !lineBlocked(player.x, player.z, q.x, q.z, true)) {
      q.hp--;
      barrelsHit++;
      if (sfx && sfx.clank) sfx.clank(q.x, q.z);
      if (q.hp <= 0) explodeBarrel(q, zombies, barrels, player, deps);
    }
  }

  if (hits) {
    if (sfx && sfx.thud) sfx.thud(player.x, player.z);
    S.shake = Math.min(0.6, S.shake + (critAny ? 0.22 : 0.1 + 0.05 * hits));
    S.hitStop = critAny ? 0.09 : (d.blunt || d.rate > 0.7) ? 0.065 : 0.045;
    S.combo = finisher ? 0 : (chain ? (S.combo || 0) : 0) + 1;
    S.lastHitT = S.t;
    if (finisher) { S.hitStop = 0.11; S.shake = Math.min(0.7, S.shake + 0.15); burst(player.x + ax * 1.2, 1.1, player.z + az * 1.2, 10, 0xffffff, 4, 2); }
  } else if (tired && toastFn && S.t - (S.tiredMsgT || 0) > 3) {
    S.tiredMsgT = S.t; toastFn(tr('تعبان! ضرباتك ضعيفة، خذ نفس', 'Exhausted! Your swings are weak'), 'bad');
  }

  showSlash(w.id, d, aim, critAny ? 0xffc24d : d.fireLight ? 0xff8a3c : 0xffffff);
  if (makeNoiseFn) makeNoiseFn(player.x, player.z, S.crouching ? d.noise * 0.5 : d.noise, false);
  S.heat += d.heat;
  // Only wear durability when you actually connect with something (no durability loss on air whiffs!)
  if (w.item && (hits > 0 || barrelsHit > 0)) wearEquipmentItem(w.item, 1, toastFn, onGearChanged);
}

// Shove: knocks everyone in front of you back and off balance, breaks a grab. No damage, costs stamina.
export function shove(player, input, zombies, sfx, toastFn) {
  if (!player || S.sleep || S.emerge || (S.shoveCd || 0) > 0) return false;
  if (S.stamina < CFG.shoveCost) {
    if (toastFn) toastFn(tr('اللياقة ما تكفي للدفع', 'Not enough stamina to shove'), 'bad');
    return false;
  }
  S.stamina -= CFG.shoveCost;
  S.stamDelay = CFG.staminaRegenDelay;
  S.shoveCd = CFG.shoveCd;
  const aim = Math.atan2(input.ax, input.az);
  let n = 0;
  for (let i = zombies.length - 1; i >= 0; i--) {
    const z = zombies[i];
    if (!z || z.state === 'dead' || z.state === 'rising' || z.hiddenInRoom) continue;
    const dx = z.x - player.x, dz = z.z - player.z, dist = Math.hypot(dx, dz) || 1;
    const grabbed = S.grab && S.grab.z === z;
    if (!grabbed && (dist > 2.3 + z.r || Math.abs(angDiff(aim, Math.atan2(dx, dz))) > 1.15 || lineBlocked(player.x, player.z, z.x, z.z, true))) continue;
    const heavy = z.def.boss ? 0.2 : z.def.charger ? 0.4 : 1;
    z.kbx = (dx / dist) * 10 * heavy; z.kbz = (dz / dist) * 10 * heavy;
    z.staggerT = Math.max(z.staggerT || 0, 1.0 * heavy + 0.2);
    if (z.state === 'attack') z.atkT = 0;
    if (z.state === 'lunge_windup' || z.state === 'grab') { z.state = 'chase'; }
    n++;
  }
  if (S.grab) S.grab = null;
  if (sfx && sfx.swing) sfx.swing();
  if (n && sfx && sfx.thud) sfx.thud(player.x, player.z);
  S.shake = Math.min(0.6, S.shake + 0.18);
  if (n) S.hitStop = 0.05;
  burst(player.x + Math.sin(aim) * 1.1, 0.9, player.z + Math.cos(aim) * 1.1, 8, 0xd8c39a, 4, 1.5);
  showSlash('shove', { reach: 2.1, arc: 130 }, aim, 0xd8c39a);
  return true;
}
