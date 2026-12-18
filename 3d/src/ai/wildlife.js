// Live wildlife AI: wild hares, Arabian gazelles, and nocturnal feral wolves
import * as THREE from 'three';
import { clamp, angDiff, rand, clampWorldPos } from '../core/utils.js';
import { S } from '../core/state.js';
import { tr } from '../core/i18n.js';
import { createAnimalRig, animateAnimalRig } from '../assets/procModels.js';
import { scene, blobGeo, blobMat } from '../render/pipeline.js';
import { groundY } from '../render/terrain.js';
import { burst, addDecal } from '../combat/combat.js';
import { bagAdd } from '../inventory/containers.js';
import { itemName } from '../inventory/items.js';

export const wildlife = [];

export const WDEF_ANIMAL = {
  hare: { hp: 3, speed: 6.2, walk: 1.5, r: 0.25, sight: 9, flee: true, xp: 15, drops: [['meat_raw', 1], ['hide', 1]] },
  gazelle: { hp: 10, speed: 7.4, walk: 2.0, r: 0.42, sight: 14, flee: true, xp: 35, drops: [['meat_raw', 3], ['hide', 2], ['thick_hide', 1]] },
  wolf: { hp: 14, speed: 5.5, walk: 2.2, r: 0.45, sight: 15, dmg: 12, predator: true, xp: 30, drops: [['meat_raw', 2], ['thick_hide', 2]] },
};

function disposeRigGeos(root) {
  if (!root) return;
  root.traverse((o) => {
    if (o.isMesh && o.geometry) o.geometry.dispose();
  });
}

export function clearWildlife() {
  for (const w of wildlife) {
    scene.remove(w.rig.root);
    disposeRigGeos(w.rig.root);
    scene.remove(w.blob);
  }
  wildlife.length = 0;
}

export function spawnAnimal(type, x, z) {
  const def = WDEF_ANIMAL[type] || WDEF_ANIMAL.hare;
  const gy = groundY(x, z);
  const rig = createAnimalRig(type);
  rig.root.position.set(x, gy, z);
  scene.add(rig.root);

  const blob = new THREE.Mesh(blobGeo, blobMat);
  const bs = type === 'hare' ? 0.65 : 1.35;
  blob.scale.set(bs, 1, bs);
  blob.position.set(x, gy + 0.025, z);
  scene.add(blob);

  const a = {
    type,
    def,
    rig,
    blob,
    x,
    z,
    tx: x,
    tz: z,
    yaw: Math.random() * 6.28,
    hp: def.hp,
    state: 'graze',
    stateT: 0,
    phase: Math.random() * 10,
    atkT: 0,
    r: def.r,
    dead: false,
    deadT: 0,
  };
  wildlife.push(a);
  return a;
}

export function damageAnimal(w, dmg, dx, dz, deps = {}) {
  const { sfx, toast, addXpFn } = deps;
  if (w.dead) return;
  w.hp -= dmg;
  burst(w.x, groundY(w.x, w.z) + 0.6, w.z, 5, 0x9c1820, 2.5, 2.2);
  if (sfx && sfx.hit) sfx.hit(w.x, w.z);

  if (w.hp <= 0) {
    w.dead = true;
    w.rig.root.rotation.z = Math.PI / 2;
    w.rig.root.position.y = groundY(w.x, w.z) + 0.15;
    addDecal(w.x, w.z, 0.9);
    if (addXpFn) addXpFn(w.def.xp);
    let lost = false;
    for (const [id, n] of w.def.drops) {
      const a = bagAdd(id, n);
      if (a > 0 && toast) toast(`+${a} ${itemName(id)}`, 'rare');
      if (a < n) lost = true;
    }
    if (lost && toast) toast(tr('حقيبتك ممتلئة! ضاعت بعض الغنائم', 'Bag full! Some loot could not fit'), 'bad');
    return;
  }

  if (w.def.flee) {
    w.state = 'flee';
    w.stateT = 0;
  } else {
    w.state = 'chase';
  }
}

export function updateWildlife(dt, player, bounds, pushOutFn, deps = {}) {
  const { hurtPlayerFn, sfx } = deps;
  const sightMul = S.crouching ? 0.45 : 1.0;

  for (let i = wildlife.length - 1; i >= 0; i--) {
    const w = wildlife[i];
    if (w.dead) {
      w.deadT += dt;
      if (w.deadT > 5) {
        scene.remove(w.rig.root);
        disposeRigGeos(w.rig.root);
        scene.remove(w.blob);
        wildlife.splice(i, 1);
      }
      continue;
    }

    w.stateT += dt;
    w.phase += dt;
    const dx = player.x - w.x, dz = player.z - w.z;
    const d = Math.hypot(dx, dz) || 1;
    let animMode = 'graze';

    if (w.def.flee) {
      if (d < w.def.sight * sightMul || (S.noiseLvl > 12 && d < 20)) {
        w.state = 'flee';
        w.stateT = 0;
      }
      if (w.state === 'flee') {
        const fx = -dx / d, fz = -dz / d;
        w.x += fx * w.def.speed * dt;
        w.z += fz * w.def.speed * dt;
        w.yaw += angDiff(w.yaw, Math.atan2(fx, fz)) * Math.min(1, dt * 10);
        animMode = 'run';
        if (d > 26 || w.stateT > 5) w.state = 'graze';
      } else if (w.state === 'graze') {
        animMode = 'graze';
        if (w.stateT > 3.5 + (w.phase % 2)) {
          w.state = 'walk';
          w.stateT = 0;
          const a = Math.random() * 6.28;
          [w.tx, w.tz] = clampWorldPos(w.x + Math.cos(a) * 8, w.z + Math.sin(a) * 8, bounds, 3);
        }
      } else {
        const mdx = w.tx - w.x, mdz = w.tz - w.z, md = Math.hypot(mdx, mdz) || 1;
        w.x += (mdx / md) * w.def.walk * dt;
        w.z += (mdz / md) * w.def.walk * dt;
        w.yaw += angDiff(w.yaw, Math.atan2(mdx, mdz)) * Math.min(1, dt * 6);
        animMode = 'walk';
        if (md < 1 || w.stateT > 6) {
          w.state = 'graze';
          w.stateT = 0;
        }
      }
    } else if (w.def.predator) {
      if (d < w.def.sight * sightMul) w.state = 'chase';
      if (w.state === 'chase') {
        if (d < w.r + player.r + 0.45) {
          w.atkT += dt;
          if (w.atkT > 0.6) {
            w.atkT = -0.5;
            if (hurtPlayerFn) hurtPlayerFn(w.def.dmg, 'wolf');
            if (sfx && sfx.dogBark) sfx.dogBark(w.x, w.z);
          }
          animMode = 'idle';
        } else {
          w.x += (dx / d) * w.def.speed * dt;
          w.z += (dz / d) * w.def.speed * dt;
          w.yaw += angDiff(w.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 9);
          animMode = 'run';
        }
        if (d > 28) w.state = 'walk';
      } else {
        const mdx = w.tx - w.x, mdz = w.tz - w.z, md = Math.hypot(mdx, mdz) || 1;
        w.x += (mdx / md) * w.def.walk * dt;
        w.z += (mdz / md) * w.def.walk * dt;
        w.yaw += angDiff(w.yaw, Math.atan2(mdx, mdz)) * Math.min(1, dt * 6);
        animMode = 'walk';
        if (md < 1 || w.stateT > 7) {
          w.stateT = 0;
          const a = Math.random() * 6.28;
          [w.tx, w.tz] = clampWorldPos(w.x + Math.cos(a) * 10, w.z + Math.sin(a) * 10, bounds, 3);
        }
      }
    }

    pushOutFn(w, w.r);
    const gy = groundY(w.x, w.z); // follow the hills and dunes
    w.rig.root.position.set(w.x, gy, w.z);
    w.rig.root.rotation.y = w.yaw;
    w.blob.position.set(w.x, gy + 0.025, w.z);
    animateAnimalRig(w.rig, animMode, w.phase, dt);
  }
}
