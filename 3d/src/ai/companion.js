// Loyal Companion Dog: rescue in Palm Wadi, hidden-room bark warnings, Runner pin-down, 4-slot saddlebag
import * as THREE from 'three';
import { angDiff } from '../core/utils.js';
import { S } from '../core/state.js';
import { tr } from '../core/i18n.js';
import { createAnimalRig, animateAnimalRig } from '../assets/procModels.js';
import { scene, blobGeo, blobMat } from '../render/pipeline.js';
import { groundY } from '../render/terrain.js';
import { bagCount, bagTake } from '../inventory/containers.js';
import { enterableBuildings } from '../render/vision.js';

export const dogRuntime = {
  rig: null,
  blob: null,
  x: -18,
  z: 12,
  yaw: 0,
  phase: 0,
  atkCd: 0,
  alertCd: 0,
  active: false,
};

export function clearCompanionMesh() {
  if (dogRuntime.rig) {
    dogRuntime.rig.root.traverse((o) => {
      if (o.isMesh && o.geometry) o.geometry.dispose();
    });
    scene.remove(dogRuntime.rig.root);
    dogRuntime.rig = null;
  }
  if (dogRuntime.blob) {
    scene.remove(dogRuntime.blob);
    dogRuntime.blob = null;
  }
  dogRuntime.active = false;
}

export function spawnCompanionForRegion(regionId, floorId, player) {
  clearCompanionMesh();
  const c = S.companion;

  // Injured dog waits to be rescued in Palm Wadi!
  if (!c.rescued && regionId === 'palm_wadi' && floorId === 'surface') {
    dogRuntime.x = -18;
    dogRuntime.z = 12;
  } else if (c.rescued && floorId === 'surface') {
    if (c.mode === 'guard' && regionId !== 'camp') return;
    if (c.resting && S.totalH < c.restUntilH) return;
    if (c.resting && S.totalH >= c.restUntilH) {
      c.resting = false;
      c.hp = c.maxHp;
    }
    if (c.mode === 'guard' && regionId === 'camp') {
      dogRuntime.x = 0;
      dogRuntime.z = 2;
    } else {
      dogRuntime.x = player ? player.x - 1.8 : -2;
      dogRuntime.z = player ? player.z + 1.8 : 2;
    }
  } else {
    return;
  }

  const gy = groundY(dogRuntime.x, dogRuntime.z);
  const rig = createAnimalRig('dog');
  rig.root.position.set(dogRuntime.x, gy, dogRuntime.z);
  scene.add(rig.root);

  const blob = new THREE.Mesh(blobGeo, blobMat);
  blob.scale.set(1.25, 1, 1.25);
  blob.position.set(dogRuntime.x, gy + 0.025, dogRuntime.z);
  scene.add(blob);

  dogRuntime.rig = rig;
  dogRuntime.blob = blob;
  dogRuntime.active = true;
}

export function rescueCompanionDog(toastFn, sfx, addXpFn, player) {
  if (S.companion.rescued) return false;
  if (bagCount('bandage') < 1 || (bagCount('meat_raw') < 1 && bagCount('meat_cooked') < 1 && bagCount('can') < 1)) {
    if (toastFn) toastFn(tr('تحتاج 1 ضمادة + 1 لحم أو معلبات لإنقاذه', 'Needs 1 bandage + 1 meat or canned food'), 'bad');
    return false;
  }
  bagTake('bandage', 1);
  if (bagCount('meat_raw') > 0) bagTake('meat_raw', 1);
  else if (bagCount('meat_cooked') > 0) bagTake('meat_cooked', 1);
  else bagTake('can', 1);

  S.companion.rescued = true;
  S.companion.hp = S.companion.maxHp;
  S.companion.mode = 'follow';
  if (sfx && sfx.dogBark) sfx.dogBark(dogRuntime.x, dogRuntime.z);
  if (addXpFn) addXpFn(120);
  if (toastFn) toastFn(tr('أنقذت رعد! أصبح كلبك المرافق الوفي (+4 خانات سرج)', 'Rescued Raad! Your loyal companion (+4 saddlebag slots)'), 'rare');
  return true;
}

export function updateCompanion(dt, player, zombies, pushOutFn, deps = {}) {
  if (!dogRuntime.active || !dogRuntime.rig || !player) return;
  const c = S.companion;
  dogRuntime.phase += dt;

  if (!c.rescued) {
    animateAnimalRig(dogRuntime.rig, 'rest', dogRuntime.phase, dt);
    return;
  }
  if (c.resting) {
    if (S.totalH >= c.restUntilH) {
      c.resting = false;
      c.hp = c.maxHp;
    } else {
      animateAnimalRig(dogRuntime.rig, 'rest', dogRuntime.phase, dt);
      return;
    }
  }

  if (dogRuntime.atkCd > 0) dogRuntime.atkCd -= dt;
  if (dogRuntime.alertCd > 0) dogRuntime.alertCd -= dt;

  const { sfx, toast, damageZombieFn } = deps;

  // Sense hidden zombies behind closed doors within 9m and warn player!
  if (dogRuntime.alertCd <= 0) {
    for (const z of zombies) {
      if (z.state !== 'dead' && z.hiddenInRoom && Math.hypot(z.x - player.x, z.z - player.z) < 9.5) {
        dogRuntime.alertCd = 7.0;
        if (sfx && sfx.dogAlert) sfx.dogAlert();
        if (toast) toast(tr('رعد ينبح: يوجد خطر خلف الباب المغلق!', 'Raad growls: danger behind that closed door!'), 'bad');
        break;
      }
    }
  }

  const guardCamp = c.mode === 'guard' && S.regionId === 'camp';
  const refX = guardCamp ? 0 : player.x;
  const refZ = guardCamp ? 2 : player.z;

  // Engage threatening chasing zombies / runners nearby
  let targetZ = null;
  let bestD = guardCamp ? 13.0 : 9.0;
  for (const z of zombies) {
    if (z.state === 'dead' || z.state === 'rising' || z.hiddenInRoom) continue;
    if (z.state !== 'chase' && z.state !== 'attack') continue;
    const d = Math.hypot(z.x - refX, z.z - refZ);
    if (d < bestD) {
      bestD = d;
      targetZ = z;
    }
  }

  let mode = 'idle';
  if (targetZ) {
    const dx = targetZ.x - dogRuntime.x, dz = targetZ.z - dogRuntime.z;
    const d = Math.hypot(dx, dz) || 1;
    dogRuntime.yaw += angDiff(dogRuntime.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
    if (d < 1.25) {
      if (dogRuntime.atkCd <= 0) {
        dogRuntime.atkCd = 1.6;
        if (sfx && sfx.dogBark) sfx.dogBark(dogRuntime.x, dogRuntime.z);
        if (damageZombieFn) damageZombieFn(targetZ, 3.2, dx, dz, { knock: 0.4 });
        // Pin runners briefly so the player can strike or breathe!
        targetZ.trapSlowT = 2.0;
        // Dog takes minor combat fatigue/scratches and retreats to rest at 0 HP
        c.hp = Math.max(0, c.hp - (targetZ.def.boss ? 12 : targetZ.def.charger ? 7 : 3));
        if (c.hp <= 0) {
          c.resting = true;
          c.restUntilH = S.totalH + 6;
          if (toast) toast(tr('أُصيب رعد وذهب ليستريح (6 ساعات)', 'Raad is hurt and needs to rest (6h)'), 'bad');
        }
      }
    } else {
      dogRuntime.x += (dx / d) * 6.0 * dt;
      dogRuntime.z += (dz / d) * 6.0 * dt;
      mode = 'run';
    }
  } else {
    c.hp = Math.min(c.maxHp, c.hp + dt * 0.6);
    // Follow behind player's flank or patrol guard center
    const anchorX = guardCamp ? 0 : player.x - Math.sin(player.yaw) * 1.4 - Math.cos(player.yaw) * 1.3;
    const anchorZ = guardCamp ? 2 : player.z - Math.cos(player.yaw) * 1.4 + Math.sin(player.yaw) * 1.3;
    const dx = anchorX - dogRuntime.x, dz = anchorZ - dogRuntime.z;
    const d = Math.hypot(dx, dz);
    if (d > 1.2) {
      const sp = d > 4 ? 6.2 : 3.8;
      dogRuntime.x += (dx / d) * sp * dt;
      dogRuntime.z += (dz / d) * sp * dt;
      dogRuntime.yaw += angDiff(dogRuntime.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 8);
      mode = sp > 4.5 ? 'run' : 'walk';
    }
  }

  pushOutFn(dogRuntime, 0.35);
  const gy = groundY(dogRuntime.x, dogRuntime.z);
  dogRuntime.rig.root.position.set(dogRuntime.x, gy, dogRuntime.z);
  dogRuntime.rig.root.rotation.y = dogRuntime.yaw;
  dogRuntime.blob.position.set(dogRuntime.x, gy + 0.025, dogRuntime.z);
  animateAnimalRig(dogRuntime.rig, mode, dogRuntime.phase, dt);
}
