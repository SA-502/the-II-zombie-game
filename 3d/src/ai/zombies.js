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
import { lineBlocked } from '../render/vision.js';
import { spawnExplosionVfx } from '../render/vfx.js';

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

function markTex(draw) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  draw(cv.getContext('2d'));
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const questionTex = markTex((g) => {
  g.font = 'bold 50px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 7; g.strokeStyle = '#fff'; g.strokeText('?', 32, 34); g.fillStyle = '#f2b81d'; g.fillText('?', 32, 34);
});
const takedownTex = markTex((g) => { // red ring with a white blade: "you can take this one down"
  g.lineWidth = 5; g.strokeStyle = '#ff3b30'; g.beginPath(); g.arc(32, 32, 26, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(255,59,48,.35)'; g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(32, 10); g.lineTo(38, 38); g.lineTo(26, 38); g.closePath(); g.fill();
  g.fillRect(22, 38, 20, 4); g.fillRect(29, 42, 6, 11);
});
const tdMark = new THREE.Sprite(new THREE.SpriteMaterial({ map: takedownTex, depthTest: false, transparent: true, fog: false }));
tdMark.visible = false; tdMark.renderOrder = 11; scene.add(tdMark);
export function setTakedownMark(z) {
  tdMark.visible = !!z;
  if (!z) return;
  tdMark.position.set(z.x, groundY(z.x, z.z) + 2.5 * z.def.scale + Math.sin(S.t * 6) * 0.06, z.z);
  tdMark.scale.setScalar(0.9 + Math.sin(S.t * 8) * 0.07);
}

const alerts = Array.from({ length: 10 }, () => {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: alertTex, depthTest: false, transparent: true, fog: false }));
  sp.visible = false;
  sp.renderOrder = 10;
  scene.add(sp);
  return { sp, t: 0, z: null };
});

// ---- packs: zombies that spawn or stand together share one group id, wander together and wake together
let nextGid = 1;
export function newGroupId() { return nextGid++; }
export function groupMates(z, radius = 16) {
  if (!z.gid) return [];
  return zombies.filter((o) => o !== z && o.gid === z.gid && o.state !== 'dead' && o.state !== 'rising' && Math.hypot(o.x - z.x, o.z - z.z) < radius);
}
function groupLeader(z) {
  if (!z.gid) return null;
  return zombies.find((o) => o.gid === z.gid && o.state !== 'dead' && o.state !== 'rising') || null;
}
let groupT = 0;
function groupLoners() { // zombies placed by hand in a region become packs if they stand close
  for (const z of zombies) {
    if (z.gid || z.raider || z.def.boss || z.state === 'dead') continue;
    const near = zombies.find((o) => o !== z && !o.raider && !o.def.boss && o.state !== 'dead' && Math.hypot(o.x - z.x, o.z - z.z) < 9);
    if (near) { if (!near.gid) near.gid = newGroupId(); z.gid = near.gid; }
    else z.gid = -1; // a true loner: checked once
  }
}
// how long each type winds up a swing, and the gap after it: the swing only lands if you are still in reach
const ATK = { walker: [0.55, 0.8], runner: [0.38, 0.65], screamer: [0.6, 0.9], bloater: [0.7, 1.0], worker: [0.6, 0.85], soldier: [0.5, 0.75], stalker: [0.36, 0.6], brute: [0.75, 1.0], garage_boss: [0.7, 0.9], bunker_boss: [0.6, 0.85] };
const GRABBERS = { walker: 0.2, worker: 0.22, soldier: 0.16, bloater: 0.12 };

export function showAlert(z, question = false) {
  const a = alerts.find((q) => q.t <= 0);
  if (!a) return;
  a.sp.material.map = question ? questionTex : alertTex;
  a.t = question ? 1.4 : 1.0;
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
  a.timeScale = once ? 1.0 : z.def.anim;
  a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity);
  a.clampWhenFinished = once;
  a.setEffectiveWeight(1);
  a.play();
  if (z.cur) z.cur.crossFadeTo(a, fade, false);
  z.cur = a;
}

export function setZState(z, st, sfx) {
  if (z.state === st) return;
  if (st === 'investigate' && (z.state === 'idle' || z.state === 'wander')) showAlert(z, true); // heard something
  if (st === 'chase' || st === 'attack') setTakedownMark(null);
  z.state = st;
  z.stateT = 0;
  if (st === 'attack') {
    zPlay(z, 'Attack', true, 0.12);
    if (sfx && sfx.zattack) sfx.zattack(z.x, z.z);
    z.atkT = 0;
    z.swung = false;
  } else if (st === 'idle' || st === 'rising' || st === 'stunned' || st === 'scream_windup' || st === 'charge_windup' || st === 'lunge_windup' || st === 'grab') {
    zPlay(z, 'Idle');
  } else if ((st === 'chase' || st === 'charge' || st === 'lunge') && z.acts.Run && (z.def.run || z.horde || st === 'charge' || st === 'lunge')) {
    zPlay(z, 'Run');
  } else {
    zPlay(z, 'Walk');
  }
}

export function createZombie(type, x, z, state = 'idle', sfx = null) {
  const def = ZTYPES[type] || ZTYPES.walker;
  const varName = pick(def.variants);
  const v = A.zVariants[varName] || A.ZV[0];
  let obj, mats = [], allMats = [], sc = def.scale;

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
        allMats.push(c);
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
    allMats.push(m);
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
    eid: `z_${nextGid}_${Math.random().toString(36).slice(2, 7)}`,
    obj,
    mixer,
    acts,
    blob,
    teleMesh,
    mats,
    allMats,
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
    staggerT: 0,
    kbx: 0,
    kbz: 0,
    gid: 0,
    flank: Math.random() < 0.5 ? -1 : 1,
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
  for (const m of z.allMats || z.mats) m.dispose();
  const seenSkel = new Set();
  z.obj.traverse((o) => {
    if (o.isSkinnedMesh && o.skeleton && !seenSkel.has(o.skeleton)) {
      seenSkel.add(o.skeleton);
      o.skeleton.dispose();
    }
  });
  if (z.mixer) z.mixer.uncacheRoot(z.obj);
  const i = zombies.indexOf(z);
  if (i >= 0) zombies.splice(i, 1);
}

export function clearAllZombies() {
  for (const z of [...zombies]) removeZombie(z);
  corpses.length = 0;
  S.grab = null;
  for (const a of alerts) {
    a.t = 0;
    a.z = null;
    a.sp.visible = false;
  }
  tdMark.visible = false;
}

export function resetZombieState() {
  clearAllZombies();
  nextGid = 1;
  groupT = 0;
}

function zFlash(z, r, g, b) {
  for (const m of z.mats) m.emissive.setRGB(r, g, b);
}

export function awareZombie(z, sfx) {
  if (z.state === 'chase' || z.state === 'attack' || z.state === 'dead' || z.state === 'rising' || z.state === 'charge' || z.state === 'charge_windup' || z.state === 'grab' || z.state === 'lunge' || z.state === 'lunge_windup') return;
  setZState(z, 'chase', sfx);
  showAlert(z);
  if (sfx && Math.random() < 0.65) sfx.growl(z.x, z.z);
  // the whole pack hears it
  for (const o of groupMates(z, 18)) {
    if (o.state === 'chase' || o.state === 'attack' || o.state === 'charge' || o.state === 'charge_windup' || o.state === 'grab' || o.state === 'lunge' || o.state === 'lunge_windup') continue;
    o.wakeT = 0.25 + Math.random() * 0.6; // a beat later, so it reads as a reaction
  }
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
  const heavyBody = z.def.boss ? 0.25 : z.def.charger ? 0.45 : 1;
  const push = (knock * 7 + 2.4) * heavyBody * (crit ? 1.4 : 1);
  z.kbx = (dx / l) * push;
  z.kbz = (dz / l) * push;
  if (z.state !== 'charge') {
    const st = (crit ? 0.75 : finalDmg >= 4.5 ? 0.5 : 0.3) * heavyBody;
    z.staggerT = Math.max(z.staggerT || 0, st);
    if (z.state === 'attack') z.atkT = 0; // a hit breaks the swing
    if (z.state === 'lunge_windup') setZState(z, 'chase', sfx);
    if (z.state === 'grab') releaseGrab(z, sfx, true);
  }
  z.flashT = 0.12;
  addDecal(z.x - (dx / l) * 0.3, z.z - (dz / l) * 0.3, 0.35 + Math.random() * 0.35);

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

  if (z.state !== 'chase' && z.state !== 'attack' && z.state !== 'charge' && z.state !== 'charge_windup' && !(silent && z.hp <= 0)) {
    awareZombie(z, sfx); // a silent kill wakes nobody
  }

  if (z.hp <= 0) {
    killZombie(z, deps);
  }
}

export function releaseGrab(z, sfx, shoved = false) {
  if (S.grab && S.grab.z === z) S.grab = null;
  if (z.state === 'dead') return;
  z.staggerT = Math.max(z.staggerT || 0, shoved ? 1.0 : 0.6);
  setZState(z, 'chase', sfx);
}

export function killZombie(z, deps = {}) {
  if (S.grab && S.grab.z === z) S.grab = null;
  const { sfx, addXpFn, onBossKill, addDropFn } = deps;
  if (z.state === 'dead') return;

  if (z.def.bloater && !z.swelled) {
    z.swelled = true;
    z.swellT = 0.65;
    z.state = 'dead';
    z.deadT = 0;
  } else {
    z.state = 'dead';
    z.deadT = 0;
  }

  if (z.teleMesh) z.teleMesh.visible = false;
  zFlash(z, 0, 0, 0);
  z.kbx = (z.kbx || 0) * 1.6; z.kbz = (z.kbz || 0) * 1.6;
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

let externalNavStepFn = null;
export function setExternalNavStepFn(fn) {
  externalNavStepFn = fn;
}

function moveZ(z, tx, tz, speed, dt, face = true) {
  const sp = speed * (z.trapSlowT > 0 ? 0.45 : 1.0);
  let wx = tx, wz = tz;
  if (externalNavStepFn && z.state !== 'wander') {
    const steer = externalNavStepFn(z.x, z.z, tx, tz, z.r, z.eid);
    if (steer) { wx = steer.x; wz = steer.z; }
  }
  const dx = wx - z.x, dz = wz - z.z, d = Math.hypot(dx, dz) || 1;
  const distGoal = Math.hypot(tx - z.x, tz - z.z) || 1;
  const side = z.state === 'chase' && !externalNavStepFn ? Math.sin(z.wob) * 0.22 : 0;
  const sx = dx / d, sz = dz / d;
  z.x += (sx - sz * side) * sp * dt;
  z.z += (sz + sx * side) * sp * dt;
  if (face) z.yaw += angDiff(z.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 7);
  if (z.cur) z.cur.timeScale = z.def.anim * clamp(sp / z.def.speed, 0.4, 1.35);
  return distGoal;
}

export function updateZombies(dt, player, bounds, pushOutFn, enterableBuildings, deps) {
  const { hurtPlayerFn, makeNoiseFn, sfx, toast, spawnZombieFn } = deps;
  const sightMul = getWeatherSightMultiplier() * (S.crouching ? CFG.crouchSightMult : 1.0);
  let chasers = 0;
  for (const o of zombies) if ((o.state === 'chase' || o.state === 'attack') && Math.abs(o.x - player.x) + Math.abs(o.z - player.z) < 12) chasers++;
  groupT -= dt;
  if (groupT <= 0) { groupT = 1.5; groupLoners(); }

  for (const z of zombies) {
    z.killMe = () => killZombie(z, deps);
    const dx = player.x - z.x, dz = player.z - z.z, d = Math.hypot(dx, dz) || 1;

    if (z.trapSlowT > 0) z.trapSlowT = Math.max(0, z.trapSlowT - dt);
    if (z.cdSpecial > 0) z.cdSpecial -= dt;
    if (z.lungeCd > 0) z.lungeCd -= dt;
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
      if (z.swellT > 0) {
        z.swellT -= dt;
        if (z.swellT <= 0 && S.running) {
          spawnGasCloud(z.x, z.z, 3.2, 8.0);
          spawnExplosionVfx(z.x, groundY(z.x, z.z), z.z, true);
          burst(z.x, 0.9, z.z, 26, 0x7dff4f, 6, 4);
          if (sfx && sfx.boom) sfx.boom(z.x, z.z);
        }
      }
      if (z.kbx || z.kbz) { // the killing blow throws the body
        z.x += z.kbx * dt; z.z += z.kbz * dt;
        const f = Math.max(0, 1 - dt * 6); z.kbx *= f; z.kbz *= f;
        if (Math.abs(z.kbx) + Math.abs(z.kbz) < 0.05) { z.kbx = 0; z.kbz = 0; }
        z.obj.position.x = z.x; z.obj.position.z = z.z;
      }
      if (!(z.skinned && z.acts.Death)) z.obj.rotation.x = -Math.min(1.5, z.deadT * 5.5);
      continue;
    }

    const night = SKY.dark > 0.6;
    // knocked back / staggered: slide with the blow and do nothing else
    if (z.kbx || z.kbz) {
      z.x += z.kbx * dt; z.z += z.kbz * dt;
      const f = Math.max(0, 1 - dt * 7);
      z.kbx *= f; z.kbz *= f;
      if (Math.abs(z.kbx) + Math.abs(z.kbz) < 0.05) { z.kbx = 0; z.kbz = 0; }
    }
    if (z.staggerT > 0) {
      z.staggerT -= dt;
      if (z.cur) z.cur.timeScale = 0.35;
      if (z.staggerT <= 0 && (z.state === 'idle' || z.state === 'wander' || z.state === 'investigate')) awareZombie(z, sfx);
      continue;
    }
    if (z.wakeT > 0) { z.wakeT -= dt; if (z.wakeT <= 0) awareZombie(z, sfx); }

    // Senses (stealth crouch & weather reduce detection dramatically, closed rooms & solid walls block sight!)
    if (z.state !== 'chase' && z.state !== 'attack' && z.state !== 'scream_windup' && z.state !== 'charge_windup' && z.state !== 'charge' && z.state !== 'stunned' && z.state !== 'grab' && z.state !== 'lunge' && z.state !== 'lunge_windup' && S.running && !S.over && !z.hiddenInRoom) {
      const sr = z.def.sight * (night ? 0.78 : 1.0) * sightMul + (S.torch && SKY.dark > 0.4 ? 3.5 : 0);
      const facing = (Math.sin(z.yaw) * dx + Math.cos(z.yaw) * dz) / d;
      const crouch = S.crouching;
      let seen = false;
      if (!crouch && d < 2.6 && player.speed > 0.05) awareZombie(z, sfx); // heard your footsteps
      else if (!crouch && d < 1.1) awareZombie(z, sfx);
      else if (d < sr && facing > -0.2 && !lineBlocked(z.x, z.z, player.x, player.z)) {
        seen = true;
        const close = 1 - d / sr;
        z.sus = (z.sus || 0) + dt * (crouch ? 0.9 : 2.4) * (0.6 + close * 2.4) * (facing > 0.6 ? 1.3 : 0.8);
        if (!crouch && d < 2.2 && facing > 0.5) z.sus = 1;
        if (z.sus >= 1) { z.sus = 0; awareZombie(z, sfx); }
        else if (z.sus > 0.35 && (z.state === 'idle' || z.state === 'wander')) { z.tx = player.x; z.tz = player.z; setZState(z, 'investigate', sfx); }
      }
      if (!seen && z.sus > 0) z.sus = Math.max(0, z.sus - dt * 0.35);
    }

    // Night Stalker recoil from strong light (Flashlight cone / Torch / Lit Campfire)
    let lightSlow = false;
    if (z.def.stalker) {
      const wId = activeWeaponObj().id;
      const nearFire = S.regionId === 'camp' && Math.hypot(z.x, z.z) < 6.5 && S.base.fire > 0;
      const nearTorch = (wId === 'torch' || wId === 'lantern') && d < 6.0;
      const px = Math.sin(player.yaw), pz = Math.cos(player.yaw);
      const inFlashBeam = S.torch && SKY.dark > 0.3 && d < 12.5 && ((-dx / d) * px + (-dz / d) * pz) > 0.78 && !lineBlocked(player.x, player.z, z.x, z.z);
      if (nearFire || nearTorch || inFlashBeam) {
        lightSlow = true;
        zFlash(z, 0.25, 0.25, 0.35);
        z.fl = true;
      }
    }

    const reach = z.r + player.r + 0.38;

    switch (z.state) {
      case 'idle':
        z.lookT = (z.lookT ?? 1 + Math.random() * 2) - dt;
        if (z.lookT <= 0) { z.lookT = 2 + Math.random() * 3; z.lookYaw = z.yaw + (Math.random() - 0.5) * 3.2; }
        if (z.lookYaw !== undefined) z.yaw += angDiff(z.yaw, z.lookYaw) * Math.min(1, dt * 2.5);
        if (z.stateT > 2.4 + (z.wob % 2)) {
          const lead = groupLeader(z);
          const a = Math.random() * 6.28, r = lead && lead !== z ? 1.5 + Math.random() * 2.5 : 3 + Math.random() * 6;
          const cx = lead && lead !== z ? lead.x : z.x, cz = lead && lead !== z ? lead.z : z.z;
          [z.tx, z.tz] = clampWorldPos(cx + Math.cos(a) * r, cz + Math.sin(a) * r, bounds, 1.2);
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
          z.teleMesh.position.set(z.x, groundY(z.x, z.z) + 0.08, z.z);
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
          z.teleMesh.position.set(z.x, groundY(z.x, z.z) + 0.06, z.z);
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
        // Resolve obstacles immediately so wall-slam stun actually triggers!
        pushOutFn(z, z.r);
        const moved = Math.hypot(z.x - prevX, z.z - prevZ);
        const hitWall = moved < 2.2 * dt;
        if (hitWall) z.chargeT = 0;
        if (Math.hypot(player.x - z.x, player.z - z.z) < z.r + player.r + 0.2) {
          if (hurtPlayerFn) hurtPlayerFn(z.def.dmg, z.type);
          z.chargeT = 0;
        }
        if (z.chargeT <= 0) {
          z.cdSpecial = 6.5;
          if (hitWall) {
            z.stunT = 2.5;
            S.shake = Math.max(S.shake, 0.35);
            if (sfx && sfx.thud) sfx.thud(z.x, z.z);
            setZState(z, 'stunned', sfx);
            if (toast) toast(tr('ارتطم الكاسر بالجدار وداخ! اضربه الآن', 'Brute crashed and is stunned!'), 'rare');
          } else {
            setZState(z, 'chase', sfx);
          }
        }
        break;
      }
      case 'chase': {
        // Trigger special abilities (respect solid walls for spit/charge!)
        if (z.def.screamer && z.cdSpecial <= 0 && d < 16 && !z.hiddenInRoom) {
          z.windupT = 0;
          setZState(z, 'scream_windup', sfx);
          break;
        }
        if (z.def.bloater && z.cdSpecial <= 0 && d > 4 && d < 11.5 && !z.hiddenInRoom && !lineBlocked(z.x, z.z, player.x, player.z)) {
          z.cdSpecial = 5.5;
          fireAcidSpit(z.x, z.z, player.x, player.z);
        }
        if (z.def.charger && z.cdSpecial <= 0 && d > 3.5 && d < 9.5 && !z.hiddenInRoom && !lineBlocked(z.x, z.z, player.x, player.z)) {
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

        if (z.def.run && !(z.lungeCd > 0) && d > 2.6 && d < 6 && !z.hiddenInRoom && !lightSlow) {
          z.windupT = 0;
          setZState(z, 'lunge_windup', sfx);
          break;
        }
        if (d < reach) {
          setZState(z, 'attack', sfx);
          break;
        }
        const chaseSpd = (lightSlow ? 1.8 : z.def.speed) * (z.horde ? 1.06 : 1.0) * (night ? 1.08 : 1.0);
        // packs spread out and come at you from the sides instead of queuing in a line
        let tx = player.x, tz = player.z;
        if (chasers > 1 && d < 8 && d > reach + 0.4) {
          const off = Math.min(2.4, (d - 1) * 0.55) * z.flank;
          tx += (-dz / d) * off; tz += (dx / d) * off;
        }
        moveZ(z, tx, tz, chaseSpd, dt);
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
      case 'attack': {
        const [wind, rec] = ATK[z.type] || ATK.walker;
        z.atkT += dt;
        if (z.atkT < wind * 0.7) z.yaw += angDiff(z.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 9); // locks on late in the swing: step aside to dodge it
        if (z.atkT > 0 && z.atkT < wind) { const k = z.atkT / wind; zFlash(z, 0.55 * k, 0.12 * k, 0.02); z.fl = true; }
        if (z.atkT <= 0 && d > reach + 0.65) { setZState(z, 'chase', sfx); break; }
        if (z.atkT >= wind && !z.swung) {
          z.swung = true;
          const fx = Math.sin(z.yaw), fz = Math.cos(z.yaw);
          const facing = (fx * dx + fz * dz) / d;
          if (d < reach + 0.3 && facing > 0.35 && S.running) {
            const grabP = (GRABBERS[z.type] || 0) * (night ? 1.4 : 1);
            if (!S.grab && !S.dodging && Math.random() < grabP) {
              S.grab = { z, prog: 0, t: 0 };
              setZState(z, 'grab', sfx);
              if (sfx && sfx.growl) sfx.growl(z.x, z.z);
              break;
            }
            if (hurtPlayerFn) hurtPlayerFn(z.def.dmg, z.type);
          } else if (sfx && sfx.swing) sfx.swing(); // whiff
        }
        if (z.atkT >= wind + rec) {
          z.atkT = 0; z.swung = false;
          if (z.acts.Attack) { z.acts.Attack.reset().play(); }
          if (sfx && sfx.zattack && Math.random() < 0.5) sfx.zattack(z.x, z.z);
          if (d > reach + 0.3) setZState(z, 'chase', sfx);
        }
        break;
      }
      case 'grab': {
        // holds you in front of it and bites until you break free
        if (!S.grab || S.grab.z !== z) { releaseGrab(z, sfx); break; }
        z.yaw += angDiff(z.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 12);
        const hold = z.r + player.r + 0.05;
        z.x = player.x - (dx / d) * hold; z.z = player.z - (dz / d) * hold;
        S.grab.t += dt;
        S.grab.prog = Math.max(0, S.grab.prog - dt * 0.3);
        z.atkT += dt;
        if (z.atkT > 0.9) { z.atkT = 0; if (hurtPlayerFn) hurtPlayerFn(Math.max(3, z.def.dmg * 0.35), 'grab'); }
        if (S.grab.prog >= 1) { releaseGrab(z, sfx, true); z.kbx = (-dx / d) * 5; z.kbz = (-dz / d) * 5; }
        else if (S.grab.t > 3.6) { if (hurtPlayerFn) hurtPlayerFn(z.def.dmg * 0.8, 'grab'); releaseGrab(z, sfx); }
        break;
      }
      case 'lunge_windup':
        z.windupT += dt;
        z.yaw += angDiff(z.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 10);
        { const k = z.windupT / 0.42; zFlash(z, 0.7 * k, 0.25 * k, 0.05); z.fl = true; }
        if (z.cur) z.cur.timeScale = 0.3;
        if (z.windupT >= 0.42) {
          z.chargeDx = Math.sin(z.yaw); z.chargeDz = Math.cos(z.yaw);
          z.chargeT = 0.36; z.lungeHit = false;
          setZState(z, 'lunge', sfx);
          if (sfx && sfx.growl) sfx.growl(z.x, z.z);
        }
        break;
      case 'lunge':
        z.chargeT -= dt;
        z.x += z.chargeDx * 11 * dt; z.z += z.chargeDz * 11 * dt;
        if (z.cur) z.cur.timeScale = 1.8;
        if (!z.lungeHit && d < z.r + player.r + 0.3) {
          z.lungeHit = true;
          if (hurtPlayerFn) hurtPlayerFn(z.def.dmg * 1.2, z.type);
          z.chargeT = 0;
        }
        if (z.chargeT <= 0) {
          z.lungeCd = 4 + Math.random() * 2;
          if (!z.lungeHit) { z.stunT = 0.9; setZState(z, 'stunned', sfx); } // missed: stumbles, your chance
          else setZState(z, 'chase', sfx);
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
    if (z.state === 'dead' && z.deadT > 3) {
      z.obj.position.y = gy - Math.min(0.55, (z.deadT - 3) * 0.2);
    } else if (z.state !== 'rising') {
      z.obj.position.y = gy;
    }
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
