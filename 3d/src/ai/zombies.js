// 8 Tactical Zombie Classes + 2 Bosses using all 10 skinned Blender variants
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { clamp, angDiff, pick, rand, clampWorldPos } from '../core/utils.js';
import { CFG } from '../core/config.js';
import { S } from '../core/state.js';
import { tr } from '../core/i18n.js';
import { A, isGlow } from '../assets/loader.js';
import { scene, blobGeo, blobMat, SKY } from '../render/pipeline.js';
import { getWeatherSightMultiplier } from '../render/weather.js';
import { fireAcidSpit, spawnGasCloud, burst, addDecal } from '../combat/combat.js';
import { activeWeaponObj } from '../inventory/containers.js';
import { breakDoor } from '../buildings/interiors.js';
import { groundY } from '../render/terrain.js';

export const ZTYPES = {
  walker: { hp: 10, speed: 2.8, wander: 0.65, sight: 13, r: 0.48, dmg: 10, armor: 0, scale: 1.0, anim: 1.15, xp: 12, variants: ['Z_Walker_A', 'Z_Walker_B', 'Z_Walker_C', 'Z_Farmer'] },
  runner: { hp: 8, speed: 5.3, wander: 0.9, sight: 16, r: 0.44, dmg: 9, armor: 0, scale: 0.96, anim: 1.6, run: true, xp: 18, variants: ['Z_Runner'] },
  screamer: { hp: 7, speed: 2.4, wander: 0.55, sight: 14, r: 0.44, dmg: 6, armor: 0, scale: 0.95, anim: 1.0, screamer: true, xp: 24, variants: ['Z_Patient'] },
  bloater: { hp: 18, speed: 1.9, wander: 0.5, sight: 12, r: 0.60, dmg: 14, armor: 0.1, scale: 1.08, anim: 0.9, bloater: true, xp: 28, variants: ['Z_Bloated'] },
  worker: { hp: 16, speed: 2.7, wander: 0.6, sight: 13, r: 0.52, dmg: 12, armor: 0.4, scale: 1.04, anim: 1.05, xp: 22, variants: ['Z_Worker'] },
  soldier: { hp: 26, speed: 3.3, wander: 0.7, sight: 16, r: 0.52, dmg: 16, armor: 0.6, scale: 1.05, anim: 1.2, xp: 35, variants: ['Z_Soldier'] },
  stalker: { hp: 20, speed: 5.8, wander: 0.85, sight: 18, r: 0.48, dmg: 18, armor: 0.15, scale: 1.02, anim: 1.7, run: true, stalker: true, xp: 40, variants: ['Z_Runner'] },
  brute: { hp: 55, speed: 2.2, wander: 0.5, sight: 13, r: 0.82, dmg: 26, armor: 0.35, scale: 1.45, anim: 0.95, charger: true, xp: 65, variants: ['Z_Brute'] },
  garage_boss: { hp: 95, speed: 2.5, wander: 0.5, sight: 16, r: 0.92, dmg: 28, armor: 0.4, scale: 1.65, anim: 1.0, charger: true, boss: true, ar: 'زعيم الورشة الضخم', en: 'Garage Juggernaut', xp: 250, variants: ['Z_Brute'] },
  bunker_boss: { hp: 165, speed: 3.1, wander: 0.6, sight: 18, r: 0.95, dmg: 32, armor: 0.55, scale: 1.72, anim: 1.1, charger: true, boss: true, ar: 'قائد القطاع صفر المدرع', en: 'Sector Zero Commander', xp: 500, variants: ['Z_Soldier', 'Z_Brute'] },
};

export const zombies = [];
export const corpses = [];

const alertTex = (() => {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  g.font = 'bold 54px sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 7;
  g.strokeStyle = '#fff';
  g.strokeText('!', 32, 34);
  g.fillStyle = '#e8261f';
  g.fillText('!', 32, 34);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
})();

const alerts = Array.from({ length: 10 }, () => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: alertTex, depthTest: false, transparent: true, fog: false }));
  sp.visible = false;
  sp.renderOrder = 10;
  scene.add(sp);
  return { sp, t: 0, z: null };
});

export function showAlert(z) {
  const a = alerts.find((q) => q.t <= 0);
  if (!a) return;
  a.t = 1.0;
  a.z = z;
  a.sp.visible = !z.hiddenInRoom;
}

export function updateAlerts(dt) {
  for (const a of alerts) {
    if (a.t <= 0) continue;
    a.t -= dt;
    if (a.t <= 0 || !a.z || a.z.state === 'dead') {
      a.t = 0;
      a.sp.visible = false;
      continue;
    }
    a.sp.visible = !a.z.hiddenInRoom;
    const k = Math.min(1, (1.0 - a.t) * 8);
    a.sp.position.set(a.z.x, groundY(a.z.x, a.z.z) + 2.4 * a.z.def.scale + Math.sin(S.t * 14) * 0.05, a.z.z);
    a.sp.scale.setScalar(0.35 + 0.65 * k);
  }
}

const telegraphRingGeo = new THREE.RingGeometry(0.75, 1.0, 28).rotateX(-Math.PI / 2);
const chargeLaneGeo = new THREE.PlaneGeometry(1.4, 8.5).rotateX(-Math.PI / 2).translate(0, 0.05, 4.25);

function zTint(m, isStalker = false) {
  if (!m || !m.color) return;
  if (isStalker) {
    if (isGlow(m)) {
      m.color.setHex(0xff1e1e);
      return;
    }
    m.color.multiplyScalar(0.32);
    return;
  }
  const n = m.name;
  if (n === 'skin') m.color.offsetHSL(rand(-0.03, 0.03), rand(-0.12, 0.04), rand(-0.07, 0.05));
  else if (n === 'shirt' || n === 'jacket' || n === 'cloth') m.color.offsetHSL(rand(-0.4, 0.4), rand(-0.1, 0.05), rand(-0.06, 0.04));
  else if (n === 'pants') m.color.offsetHSL(rand(-0.05, 0.05), rand(-0.1, 0.05), rand(-0.05, 0.03));
}

function zPlay(z, name, once = false, fade = 0.16) {
  const a = z.acts[name] || z.acts.Walk;
  if (!a || z.cur === a) return;
  a.reset();
  a.enabled = true;
  a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
  a.clampWhenFinished = once;
  a.setEffectiveWeight(1);
  a.play();
  if (z.cur) z.cur.crossFadeTo(a, fade, false);
  z.cur = a;
}

export function setZState(z, st, sfx) {
  if (z.state === st) return;
  z.state = st;
  z.stateT = 0;
  if (st === 'attack') {
    zPlay(z, 'Attack', true, 0.12);
    if (sfx && sfx.zattack) sfx.zattack(z.x, z.z);
    z.atkT = 0;
  } else if (st === 'idle' || st === 'rising' || st === 'stunned' || st === 'scream_windup' || st === 'charge_windup') {
    zPlay(z, 'Idle');
  } else if ((st === 'chase' || st === 'charge') && z.acts.Run && (z.def.run || z.horde || st === 'charge')) {
    zPlay(z, 'Run');
  } else {
    zPlay(z, 'Walk');
  }
}

export function createZombie(type, x, z, state = 'idle', sfx = null) {
  const def = ZTYPES[type] || ZTYPES.walker;
  const varName = pick(def.variants);
  const v = A.zVariants[varName] || A.ZV[0];
  let obj, mats = [], sc = def.scale;

  if (v) {
    obj = SkeletonUtils.clone(v.root);
    sc = (def.scale / (v.sc || 1)) * 0.92 * (0.96 + Math.random() * 0.08);
    if (v.sc > 1.05 && def.scale > 1.2) sc = def.scale * 0.88;
    obj.traverse((o) => {
      if (!(o.isMesh || o.isSkinnedMesh)) return;
      const arr = Array.isArray(o.material) ? o.material : [o.material];
      const nm = arr.map((m) => {
        const c = m.clone();
        zTint(c, !!def.stalker);
        if (c.emissive && !isGlow(c)) mats.push(c);
        return c;
      });
      o.material = Array.isArray(o.material) ? nm : nm[0];
    });
  } else {
    obj = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color: def.stalker ? 0x201518 : 0x5c7a52 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.7, 0.4), m);
    box.position.y = 0.85;
    obj.add(box);
    mats.push(m);
  }

  obj.scale.setScalar(sc);
  obj.rotation.order = 'YXZ';
  const mixer = new THREE.AnimationMixer(obj);
  const acts = {};
  for (const c of A.zombieClips || []) acts[c.name] = mixer.clipAction(c);

  const blob = new THREE.Mesh(blobGeo, blobMat);
  blob.scale.set(sc * 1.5, 1, sc * 1.5);
  blob.position.set(x, 0.03, z);

  // Optional telegraph mesh for Screamer / Charger
  let teleMesh = null;
  if (def.screamer) {
    teleMesh = new THREE.Mesh(telegraphRingGeo, new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.75, depthWrite: false }));
    teleMesh.visible = false;
    teleMesh.position.y = 0.08;
    scene.add(teleMesh);
  } else if (def.charger) {
    teleMesh = new THREE.Mesh(chargeLaneGeo, new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    teleMesh.visible = false;
    scene.add(teleMesh);
  }

  scene.add(obj, blob);
  obj.position.set(x, 0, z);

  const zb = {
    obj,
    mixer,
    acts,
    blob,
    teleMesh,
    mats,
    skinned: !!v,
    cur: null,
    type,
    def,
    hp: def.hp,
    maxHp: def.hp,
    x,
    z,
    yaw: Math.random() * 6.28,
    state: '',
    stateT: 0,
    atkT: 0,
    deadT: 0,
    wob: Math.random() * 6,
    r: def.r,
    tx: x,
    tz: z,
    lostT: 0,
    horde: false,
    raider: false,
    grave: false,
    flashT: 0,
    riseT: 0,
    cdSpecial: 2.0,
    windupT: 0,
    chargeT: 0,
    chargeDx: 0,
    chargeDz: 0,
    stunT: 0,
    swellT: 0,
    trapSlowT: 0,
    hiddenInRoom: false,
    killMe: null,
  };
  zombies.push(zb);
  setZState(zb, state, sfx);
  if (zb.cur) zb.cur.time = Math.random() * zb.cur.getClip().duration;
  if (state === 'rising') {
    zb.blob.visible = false;
    zb.obj.position.y = -2.2;
    burst(x, 0.2, z, 14, 0x5a4630, 3, 3);
  }
  if (state === 'idle') zb.stateT = -Math.random() * 2.5;
  return zb;
}

export function removeZombie(z) {
  scene.remove(z.obj);
  scene.remove(z.blob);
  if (z.teleMesh) {
    scene.remove(z.teleMesh);
    z.teleMesh.material.dispose();
  }
  for (const m of z.mats) m.dispose();
  const i = zombies.indexOf(z);
  if (i >= 0) zombies.splice(i, 1);
}

export function clearAllZombies() {
  for (const z of [...zombies]) removeZombie(z);
  corpses.length = 0;
}

function zFlash(z, r, g, b) {
  for (const m of z.mats) m.emissive.setRGB(r, g, b);
}

export function awareZombie(z, sfx) {
  if (z.state === 'chase' || z.state === 'attack' || z.state === 'dead' || z.state === 'rising' || z.state === 'charge' || z.state === 'charge_windup') return;
  setZState(z, 'chase', sfx);
  showAlert(z);
  if (sfx && Math.random() < 0.65) sfx.growl(z.x, z.z);
}

export function makeNoise(x, z, radius, ring = true, spawnRingFn = null, sfx = null) {
  S.noiseLvl = Math.max(S.noiseLvl, radius);
  for (const zb of zombies) {
    if (zb.state === 'dead' || zb.state === 'rising') continue;
    const d = Math.hypot(zb.x - x, zb.z - z);
    if (d > radius) continue;
    if (d < radius * 0.55) {
      awareZombie(zb, sfx);
    } else if (zb.state !== 'chase' && zb.state !== 'attack') {
      zb.tx = x + (Math.random() - 0.5) * 3.5;
      zb.tz = z + (Math.random() - 0.5) * 3.5;
      if (zb.state !== 'investigate') {
        setZState(zb, 'investigate', sfx);
        if (Math.random() < 0.45) showAlert(zb);
      }
    }
  }
  if (ring && radius >= 14 && spawnRingFn) spawnRingFn(x, z, radius);
}

export function damageZombie(z, dmg, dx, dz, opts = {}, deps = {}) {
  const { blunt = false, fire = false, knock = 0.2, crit = false, silent = false } = opts;
  const { sfx, toast, onKill } = deps;
  if (z.state === 'dead' || z.state === 'rising') return;

  // Armor mitigation: blunt weapons & guns bypass/crack Worker/Soldier armor much better!
  let armor = z.def.armor || 0;
  if (blunt) armor *= 0.25;
  if (z.stunT > 0) dmg *= 2.0; // Stunned Brute/Boss takes double damage!

  const finalDmg = Math.max(0.6, dmg * (1 - armor));
  z.hp -= finalDmg;

  const l = Math.hypot(dx, dz) || 1;
  z.x += (dx / l) * knock;
  z.z += (dz / l) * knock;
  z.flashT = 0.12;

  if (armor > 0.3 && !blunt && !crit) {
    burst(z.x, 1.35, z.z, 5, 0xffd27a, 3, 2.5);
    if (sfx && sfx.hitArmor) sfx.hitArmor(z.x, z.z);
  } else {
    burst(z.x, 1.1, z.z, crit ? 9 : 4, fire ? 0xff9a3c : 0x6e1014, 2.8, 2.5);
    if (!silent && sfx && sfx.hit) sfx.hit(z.x, z.z);
  }

  // Play Hit stagger clip for heavy blows and interrupt Screamer wind-up!
  if (z.state === 'scream_windup') {
    z.windupT = 0;
    if (z.teleMesh) z.teleMesh.visible = false;
    setZState(z, 'chase', sfx);
    if (toast) toast(tr('أسكتّ الصارخ قبل صيحته!', 'Interrupted the Screamer!'));
  } else if (z.acts.Hit && (crit || finalDmg >= 4.5) && z.state !== 'charge') {
    const hAct = z.acts.Hit;
    hAct.reset().setLoop(THREE.LoopOnce, 1).play();
  }

  if (z.state !== 'chase' && z.state !== 'attack' && z.state !== 'charge' && z.state !== 'charge_windup') {
    awareZombie(z, sfx);
  }

  if (z.hp <= 0) {
    killZombie(z, deps);
  }
}

export function killZombie(z, deps = {}) {
  const { sfx, addXpFn, onBossKill, addDropFn, toast } = deps;
  if (z.state === 'dead') return;

  if (z.def.bloater && !z.swelled) {
    z.swelled = true;
    z.swellT = 0.75;
    z.state = 'dead';
    z.deadT = 0;
    setTimeout(() => {
      if (S.running) {
        spawnGasCloud(z.x, z.z, 3.2, 8.0);
        burst(z.x, 0.9, z.z, 26, 0x7dff4f, 6, 4);
        if (sfx && sfx.boom) sfx.boom(z.x, z.z);
      }
    }, 650);
  } else {
    z.state = 'dead';
    z.deadT = 0;
  }

  if (z.teleMesh) z.teleMesh.visible = false;
  zFlash(z, 0, 0, 0);
  if (z.skinned && z.acts.Death) zPlay(z, 'Death', true, 0.08);
  S.kills++;
  if (z.raider) S.raidKills++;
  if (sfx && sfx.die) sfx.die(z.x, z.z);
  burst(z.x, 1, z.z, 14, 0x5f7a42, 4, 4);
  addDecal(z.x, z.z, 1.5 + Math.random() * 1.1);
  if (addXpFn) addXpFn(z.def.xp || 12);

  if (z.def.boss && onBossKill) onBossKill(z);
  if ((z.type === 'worker' || z.type === 'soldier') && Math.random() < 0.35 && addDropFn) {
    addDropFn(z.type === 'soldier' ? 'ammo_9mm' : 'scrap', z.type === 'soldier' ? 4 : 2);
  }

  corpses.push(z);
  if (corpses.length > 16) {
    const old = corpses.shift();
    removeZombie(old);
  }
}

function moveZ(z, tx, tz, speed, dt, face = true) {
  const dx = tx - z.x, dz = tz - z.z, d = Math.hypot(dx, dz) || 1;
  const side = z.state === 'chase' ? Math.sin(z.wob) * 0.22 : 0;
  const sx = dx / d, sz = dz / d;
  const sp = speed * (z.trapSlowT > 0 ? 0.45 : 1.0);
  z.x += (sx - sz * side) * sp * dt;
  z.z += (sz + sx * side) * sp * dt;
  if (face) z.yaw += angDiff(z.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 7);
  if (z.cur) z.cur.timeScale = z.def.anim * clamp(sp / z.def.speed, 0.4, 1.35);
  return d;
}

export function updateZombies(dt, player, bounds, pushOutFn, enterableBuildings, deps) {
  const { hurtPlayerFn, makeNoiseFn, sfx, toast, spawnZombieFn } = deps;
  const sightMul = getWeatherSightMultiplier() * (S.crouching ? CFG.crouchSightMult : 1.0);

  for (const z of zombies) {
    z.killMe = () => killZombie(z, deps);
    const dx = player.x - z.x, dz = player.z - z.z, d = Math.hypot(dx, dz) || 1;

    if (z.trapSlowT > 0) z.trapSlowT = Math.max(0, z.trapSlowT - dt);
    if (z.cdSpecial > 0) z.cdSpecial -= dt;
    if (z.flashT > 0) {
      z.flashT -= dt;
      const f = Math.max(0, z.flashT / 0.12);
      zFlash(z, 0.75 * f, 0.08 * f, 0.05 * f);
      z.fl = true;
    } else if (z.fl) {
      zFlash(z, 0, 0, 0);
      z.fl = false;
    }

    z.wob += dt * 1.8;
    z.stateT += dt;

    if (z.state === 'rising') {
      z.riseT += dt;
      const k = clamp(z.riseT / 1.4, 0, 1);
      z.obj.position.y = -2.2 * (1 - k) * (1 - k);
      z.obj.rotation.x = (1 - k) * -0.5;
      if (!z.burst2 && z.riseT > 0.65) {
        z.burst2 = true;
        burst(z.x, 0.3, z.z, 10, 0x5a4630, 3, 3);
        if (sfx && sfx.rise) sfx.rise(z.x, z.z);
      }
      if (k >= 1) {
        z.obj.position.y = 0;
        z.obj.rotation.x = 0;
        z.blob.visible = !z.hiddenInRoom;
        if (d < 26 && Math.random() < 0.6) awareZombie(z, sfx);
        else setZState(z, 'wander', sfx);
      }
      continue;
    }

    if (z.state === 'dead') {
      z.deadT += dt;
      if (!(z.skinned && z.acts.Death)) z.obj.rotation.x = -Math.min(1.5, z.deadT * 5.5);
      if (z.deadT > 3) z.obj.position.y = -Math.min(0.5, (z.deadT - 3) * 0.2);
      continue;
    }

    // Senses (stealth crouch & weather reduce detection dramatically, closed rooms block sight!)
    if (z.state !== 'chase' && z.state !== 'attack' && z.state !== 'scream_windup' && z.state !== 'charge_windup' && z.state !== 'charge' && z.state !== 'stunned' && S.running && !S.over && !z.hiddenInRoom) {
      const night = SKY.dark > 0.6;
      const sr = z.def.sight * (night ? 0.78 : 1.0) * sightMul + (S.torch && SKY.dark > 0.4 ? 3.5 : 0);
      if (d < sr) {
        if (d < (S.crouching ? 1.5 : 2.8)) {
          awareZombie(z, sfx);
        } else {
          const fx = Math.sin(z.yaw), fz = Math.cos(z.yaw);
          if ((fx * dx + fz * dz) / d > -0.25) awareZombie(z, sfx);
        }
      }
    }

    // Night Stalker recoil from strong light (Flashlight cone / Torch / Lit Campfire)
    let lightSlow = false;
    if (z.def.stalker) {
      const wId = activeWeaponObj().id;
      const nearFire = S.regionId === 'camp' && Math.hypot(z.x, z.z) < 6.5 && S.base.fire > 0;
      const nearTorch = (wId === 'torch' || wId === 'lantern') && d < 6.0;
      const px = Math.sin(player.yaw), pz = Math.cos(player.yaw);
      const inFlashBeam = S.torch && SKY.dark > 0.3 && d < 12.5 && ((-dx / d) * px + (-dz / d) * pz) > 0.78;
      if (nearFire || nearTorch || inFlashBeam) {
        lightSlow = true;
        zFlash(z, 0.25, 0.25, 0.35);
        z.fl = true;
      }
    }

    const reach = z.r + player.r + 0.38;

    switch (z.state) {
      case 'idle':
        if (z.stateT > 2.4 + (z.wob % 2)) {
          const a = Math.random() * 6.28, r = 3 + Math.random() * 6;
          [z.tx, z.tz] = clampWorldPos(z.x + Math.cos(a) * r, z.z + Math.sin(a) * r, bounds, 1.2);
          setZState(z, 'wander', sfx);
        }
        break;
      case 'wander':
        if (moveZ(z, z.tx, z.tz, z.def.wander, dt) < 0.8 || z.stateT > 8.5) setZState(z, 'idle', sfx);
        break;
      case 'investigate':
        if (moveZ(z, z.tx, z.tz, z.def.speed * 0.75, dt) < 1.2 || z.stateT > 11) setZState(z, 'idle', sfx);
        break;
      case 'stunned':
        z.stunT -= dt;
        if (z.stunT <= 0) setZState(z, 'chase', sfx);
        break;
      case 'scream_windup':
        z.windupT += dt;
        z.yaw += angDiff(z.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 8);
        if (z.teleMesh) {
          z.teleMesh.visible = true;
          z.teleMesh.position.set(z.x, 0.08, z.z);
          z.teleMesh.scale.setScalar(0.8 + (z.windupT / 1.4) * 2.2);
        }
        if (z.windupT >= 1.4) {
          if (z.teleMesh) z.teleMesh.visible = false;
          if (sfx && sfx.scream) sfx.scream(z.x, z.z);
          if (makeNoiseFn) makeNoiseFn(z.x, z.z, 42, true);
          if (toast) toast(tr('صرخ الزومبي الصارخ وجلب القطيع!', 'The Screamer alerted the horde!'), 'bad');
          if (spawnZombieFn && zombies.length < 28) {
            for (let k = 0; k < 2; k++) {
              const a = Math.random() * 6.28;
              spawnZombieFn('walker', z.x + Math.cos(a) * 6, z.z + Math.sin(a) * 6, 'chase');
            }
          }
          z.cdSpecial = 14;
          setZState(z, 'chase', sfx);
        }
        break;
      case 'charge_windup':
        z.windupT += dt;
        if (z.windupT < 0.55) z.yaw += angDiff(z.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 7);
        if (z.teleMesh) {
          z.teleMesh.visible = true;
          z.teleMesh.position.set(z.x, 0.06, z.z);
          z.teleMesh.rotation.y = z.yaw;
        }
        if (z.windupT >= 1.1) {
          if (z.teleMesh) z.teleMesh.visible = false;
          z.chargeDx = Math.sin(z.yaw);
          z.chargeDz = Math.cos(z.yaw);
          z.chargeT = 0.85;
          setZState(z, 'charge', sfx);
        }
        break;
      case 'charge': {
        z.chargeT -= dt;
        const prevX = z.x, prevZ = z.z;
        z.x += z.chargeDx * 7.8 * dt;
        z.z += z.chargeDz * 7.8 * dt;
        if (d < z.r + player.r + 0.2) {
          if (hurtPlayerFn) hurtPlayerFn(z.def.dmg, z.type);
          z.chargeT = 0;
        }
        if (z.chargeT <= 0) {
          z.cdSpecial = 6.5;
          // Did he slam into a wall/rock?
          if (Math.hypot(z.x - prevX, z.z - prevZ) < 2.2 * dt) {
            z.stunT = 2.5;
            setZState(z, 'stunned', sfx);
            if (toast) toast(tr('ارتطم الكاسر بالجدار وداخ! اضربه الآن', 'Brute crashed and is stunned!'), 'rare');
          } else {
            setZState(z, 'chase', sfx);
          }
        }
        break;
      }
      case 'chase': {
        // Trigger special abilities
        if (z.def.screamer && z.cdSpecial <= 0 && d < 16 && !z.hiddenInRoom) {
          z.windupT = 0;
          setZState(z, 'scream_windup', sfx);
          break;
        }
        if (z.def.bloater && z.cdSpecial <= 0 && d > 4 && d < 11.5 && !z.hiddenInRoom) {
          z.cdSpecial = 5.5;
          fireAcidSpit(z.x, z.z, player.x, player.z);
        }
        if (z.def.charger && z.cdSpecial <= 0 && d > 3.5 && d < 9.5 && !z.hiddenInRoom) {
          z.windupT = 0;
          setZState(z, 'charge_windup', sfx);
          break;
        }

        // Closed building doors slow/block zombies until bashed down!
        let blockedDoor = null;
        for (const b of enterableBuildings || []) {
          for (const dr of b.doors || []) {
            if (!dr.open && !dr.broken && Math.hypot(dr.wx - z.x, dr.wz - z.z) < 1.35) {
              blockedDoor = dr;
              break;
            }
          }
          if (blockedDoor) break;
        }
        if (blockedDoor) {
          z.doorBashT = (z.doorBashT || 0) - dt;
          if (z.doorBashT <= 0) {
            z.doorBashT = 0.85;
            blockedDoor.hp -= z.def.charger ? 3 : 1;
            if (sfx && sfx.bashDoor) sfx.bashDoor();
            burst(blockedDoor.wx, 1.0, blockedDoor.wz, 4, 0x8f673f, 2, 2);
            if (blockedDoor.hp <= 0) breakDoor(blockedDoor);
          }
          break;
        }

        if (d < reach) {
          setZState(z, 'attack', sfx);
          break;
        }
        const chaseSpd = (lightSlow ? 1.8 : z.def.speed) * (z.horde ? 1.06 : 1.0);
        moveZ(z, player.x, player.z, chaseSpd, dt);
        if (d > 34 && !z.horde && !z.raider) {
          z.lostT += dt;
          if (z.lostT > 5) {
            z.lostT = 0;
            z.tx = player.x;
            z.tz = player.z;
            setZState(z, 'investigate', sfx);
          }
        } else {
          z.lostT = 0;
        }
        break;
      }
      case 'attack':
        z.yaw += angDiff(z.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
        if (d > reach + 0.65) {
          setZState(z, 'chase', sfx);
          break;
        }
        z.atkT += dt;
        if (z.atkT > 0.38) {
          z.atkT = -0.52;
          if (S.running && hurtPlayerFn) hurtPlayerFn(z.def.dmg, z.type);
        }
        break;
    }
  }

  // Pairwise zombie separation & obstacle pushOut
  for (let i = 0; i < zombies.length; i++) {
    const a = zombies[i];
    if (a.state === 'dead' || a.state === 'rising') continue;
    for (let j = i + 1; j < zombies.length; j++) {
      const b = zombies[j];
      if (b.state === 'dead' || b.state === 'rising') continue;
      const dx = b.x - a.x, dz = b.z - a.z, min = (a.r + b.r) * 0.9, d2 = dx * dx + dz * dz;
      if (d2 < min * min && d2 > 1e-6) {
        const d = Math.sqrt(d2), k = ((min - d) / d) * 0.5;
        a.x -= dx * k; a.z -= dz * k;
        b.x += dx * k; b.z += dz * k;
      }
    }
    const dxp = a.x - player.x, dzp = a.z - player.z, minp = a.r + player.r - 0.05, dp2 = dxp * dxp + dzp * dzp;
    if (dp2 < minp * minp && dp2 > 1e-6) {
      const d = Math.sqrt(dp2), k = (minp - d) / d;
      a.x += dxp * k; a.z += dzp * k;
    }
    pushOutFn(a, a.r);
  }

  for (const z of zombies) {
    const gy = groundY(z.x, z.z);
    z.obj.position.x = z.x;
    z.obj.position.z = z.z;
    if (z.state !== 'rising') z.obj.position.y = gy;
    z.blob.position.set(z.x, gy + 0.03, z.z);
    z.obj.rotation.y = z.yaw;
    if ((z.state !== 'dead' || z.deadT < 2.2) && Math.abs(z.x - player.x) < 48 && Math.abs(z.z - player.z) < 48) {
      z.mixer.update(dt);
    }
  }

  for (let i = corpses.length - 1; i >= 0; i--) {
    if (corpses[i].deadT > 9) {
      removeZombie(corpses[i]);
      corpses.splice(i, 1);
    }
  }
}
