// Spatial CC0 audio engine powered by Howler.js Audio Sprites (4 sheets instead of 275 files!)
// Includes iOS Safari 'interrupted' AudioContext recovery, indoor acoustic occlusion, and heartbeat/breathing.
// STRICTLY ZERO MUSIC — sound effects and natural ambience only.
import { Howl, Howler } from 'howler';
import { clamp, lerp, pick, rand } from '../core/utils.js';
import { SET } from '../core/config.js';
import { S } from '../core/state.js';
import { surfaceAt } from '../render/terrain.js';
import { enterableBuildings } from '../render/vision.js';

let manifest = null;
const banks = {}; // bankName -> Howl
const bankReady = {};
const LAST = {};
const CDN = {};
const LOOPS = {}; // sndId -> { howl, playId, gain, target }
let loaded = false;
let loading = false;
let outdoorFilter = null;
let heartT = 0;
let breathT = 0;
let currentFilterFreq = 20000;
let recoveryBound = false;

function ensureAudioContextRecovered() {
  try {
    const ctx = Howler.ctx;
    if (!ctx) return;
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      ctx.resume().catch(() => {});
    }
    if (!recoveryBound) {
      recoveryBound = true;
      ctx.addEventListener('statechange', () => {
        if (ctx.state === 'interrupted' || ctx.state === 'suspended') {
          if (typeof document !== 'undefined' && !document.hidden) {
            ctx.resume().catch(() => {});
          }
        }
      });
      if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden && Howler.ctx && Howler.ctx.state !== 'running') {
            Howler.ctx.resume().catch(() => {});
          }
        });
      }
      if (typeof window !== 'undefined') {
        window.addEventListener('pointerdown', () => {
          if (Howler.ctx && Howler.ctx.state !== 'running') {
            Howler.ctx.resume().catch(() => {});
          }
        }, { passive: true });
      }
    }
  } catch (e) { /* audio context unavailable in restricted mode */ }
}

function attachIndoorFilter() {
  try {
    const ctx = Howler.ctx;
    const mg = Howler.masterGain;
    if (!ctx || !mg || outdoorFilter) return;
    // Insert lowpass filter node between Howler masterGain and destination when indoors/underground
    outdoorFilter = ctx.createBiquadFilter();
    outdoorFilter.type = 'lowpass';
    outdoorFilter.frequency.value = 20000;
    outdoorFilter.Q.value = 0.7;
    mg.disconnect();
    mg.connect(outdoorFilter);
    outdoorFilter.connect(ctx.destination);
  } catch (e) {
    outdoorFilter = null;
  }
}

export function unlockAudio() {
  Howler.volume(SET.vol);
  Howler.autoUnlock = true;
  ensureAudioContextRecovered();
  if (!loaded && !loading) {
    loading = true;
    loadAudioSprites();
  }
}

export function setMasterVolume(v) {
  Howler.volume(clamp(v, 0, 1));
}

async function loadAudioSprites() {
  try {
    const r = await fetch('audio/sprites/manifest.json');
    if (!r.ok) throw new Error('sprites manifest ' + r.status);
    manifest = await r.json();
    ensureAudioContextRecovered();
    attachIndoorFilter();

    for (const [bankName, info] of Object.entries(manifest.banks || {})) {
      const spriteMap = {};
      for (const [k, tuple] of Object.entries(info.sprite || {})) {
        spriteMap[k] = tuple[2] ? [tuple[0], tuple[1], true] : [tuple[0], tuple[1]];
      }
      const h = new Howl({
        src: [info.src],
        sprite: spriteMap,
        html5: false,
        preload: true,
        onload: () => { bankReady[bankName] = true; },
        onloaderror: () => { bankReady[bankName] = false; },
      });
      banks[bankName] = h;
    }
    loaded = true;
  } catch (err) {
    console.warn('Audio sprite load failed:', err && err.message ? err.message : err);
  } finally {
    loading = false;
  }
}

export function snd(id, o = {}, playerPos = null) {
  if (!manifest || !manifest.sounds) return false;
  const ctx = Howler.ctx;
  if (ctx && ctx.state !== 'running') return false;
  // Map missing 'thud' cleanly
  const realId = id === 'thud' && !manifest.sounds.thud ? 'punch' : id;
  const m = manifest.sounds[realId];
  if (!m) return false;
  const howl = banks[m.bank];
  if (!howl || !bankReady[m.bank]) return false;

  const now = performance.now() / 1000;
  if (o.cd && CDN[realId] && now - CDN[realId] < o.cd) return true;

  const keys = m.keys;
  if (!keys || !keys.length) return false;
  let k = Math.floor(Math.random() * keys.length);
  if (keys.length > 1 && k === LAST[realId]) k = (k + 1) % keys.length;
  LAST[realId] = k;
  CDN[realId] = now;

  let vol = (m.gain || 0.5) * (o.vol == null ? 1 : o.vol);
  let pan = 0;
  if (o.x != null && playerPos) {
    const dx = o.x - playerPos.x;
    const dz = o.z - playerPos.z;
    const d = Math.hypot(dx, dz);
    const far = o.far || 30;
    if (d > far) return true;
    vol *= Math.pow(1 - d / far, 1.55);
    pan = clamp(dx / 14, -0.85, 0.85);
  }
  if (o.outdoor && (S.insideBuilding || S.floorId !== 'surface')) vol *= 0.65;
  vol = clamp(vol, 0, 1);

  const playIt = () => {
    const pid = howl.play(keys[k]);
    if (pid == null) return;
    howl.volume(vol, pid);
    const rate = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * (m.pitch || 0));
    howl.rate(clamp(rate, 0.35, 2.5), pid);
    if (pan && howl.stereo) howl.stereo(pan, pid);
  };

  if (o.delay && o.delay > 0) setTimeout(playIt, Math.round(o.delay * 1000));
  else playIt();
  return true;
}

function loopTo(id, target) {
  if (!manifest || !manifest.sounds) return;
  const ctx = Howler.ctx;
  if (ctx && ctx.state !== 'running') return;
  const m = manifest.sounds[id];
  if (!m) return;
  const howl = banks[m.bank];
  if (!howl || !bankReady[m.bank]) return;

  let L = LOOPS[id];
  const wantVol = clamp(target * (m.gain || 0.3), 0, 1);
  if (!L) {
    if (wantVol < 0.002) return;
    const pid = howl.play(m.keys[0]);
    if (pid == null) return;
    howl.volume(0, pid);
    L = LOOPS[id] = { howl, pid, cur: 0 };
  }
  L.cur += (wantVol - L.cur) * 0.08;
  L.howl.volume(L.cur, L.pid);
}

let getPlayerRef = () => null;
let getWeaponIdRef = () => 'fists';
export function bindAudioRefs(playerFn, weaponIdFn) {
  getPlayerRef = playerFn;
  getWeaponIdRef = weaponIdFn;
}

export const sfx = {
  pistol: (x, z) => snd('gunshot_pistol', { x, z }, getPlayerRef()),
  rifle: (x, z) => snd('gunshot_rifle', { x, z }, getPlayerRef()),
  shotgun: (x, z) => snd('gunshot_shotgun', { x, z }, getPlayerRef()),
  bow: () => snd('swing_knife', { rate: 1.45, vol: 0.75 }) || snd('branch_crack', { rate: 1.4, vol: 0.35 }),
  slingshot: () => snd('swing_whoosh', { rate: 1.6, vol: 0.55 }),
  hit: (x, z) => {
    snd('hit_flesh', { x, z }, getPlayerRef());
    if (Math.random() < 0.35) snd('zombie_hurt', { x, z, delay: 0.05, cd: 0.35 }, getPlayerRef());
  },
  hitArmor: (x, z) => snd('hit_metal', { x, z, rate: 1.15 }, getPlayerRef()),
  thud: (x, z) => snd(getWeaponIdRef() === 'fists' ? 'punch' : 'hit_flesh', { x, z }, getPlayerRef()),
  swing: () => {
    const id = getWeaponIdRef();
    if (id === 'knife') snd('swing_knife', { vol: 0.85 });
    else if (id === 'bat' || id === 'sledgehammer') snd('swing_bat', { rate: id === 'sledgehammer' ? 0.75 : 1 });
    else if (id === 'axe' || id === 'stone_axe' || id === 'machete') snd('swing_axe');
    else if (id === 'spear' || id === 'stone_spear') snd('swing_spear');
    else snd('swing_whoosh', { rate: id === 'fists' ? 1.25 : 1, vol: id === 'fists' ? 0.65 : 0.9 });
  },
  die: (x, z) => snd('zombie_death', { x, z }, getPlayerRef()),
  pdie: () => snd('player_death'),
  boom: (x, z) => snd('explosion', { x, z, far: 65 }, getPlayerRef()),
  hurt: () => snd('player_hurt', { cd: 0.25 }),
  pick: () => snd('loot_pickup', { cd: 0.08 }),
  open: () => snd('crate_open'),
  click: () => snd('ui_click', { vol: 0.7 }),
  uiOpen: () => snd('ui_open', { vol: 0.7 }),
  uiConfirm: () => snd('ui_confirm', { vol: 0.75 }),
  uiError: () => snd('ui_error', { vol: 0.75 }),
  snap: () => snd('weapon_break'),
  heal: () => snd('bandage_rip'),
  horn: () => {
    snd('distant_howl', { vol: 1.35 });
    snd('zombie_alert', { delay: 0.55, vol: 0.85 });
    snd('zombie_growl', { delay: 1.2, vol: 0.75 });
  },
  scream: (x, z) => {
    snd('zombie_alert', { x, z, rate: 1.48, vol: 1.3 }, getPlayerRef());
    snd('zombie_hurt', { x, z, rate: 1.65, delay: 0.12, vol: 0.9 }, getPlayerRef());
  },
  growl: (x, z) => snd('zombie_alert', { x, z, cd: 0.5 }, getPlayerRef()),
  tick: () => snd('drawer_rummage', { cd: 1.0, vol: 0.8 }),
  dawn: () => snd('amb_birds_day', { vol: 0.55, cd: 4 }) || snd('ui_confirm', { vol: 0.45 }),
  dusk: () => snd('distant_howl', { vol: 0.95 }),
  craft: () => { snd('craft_generic'); snd('hammer_nail', { delay: 0.16, vol: 0.6 }); },
  eat: () => snd('eat_crunch'),
  drink: () => snd('drink_gulp'),
  build: () => { snd('build_place'); snd('hammer_nail', { delay: 0.22 }); },
  crash: (x, z) => { snd('branch_crack', { x, z }, getPlayerRef()); snd('tree_fall', { x, z, delay: 0.22 }, getPlayerRef()); },
  rustle: (x, z) => snd('rustle_plants', { x, z }, getPlayerRef()),
  dig: (x, z) => snd('dig', { x, z }, getPlayerRef()),
  mine: (x, z) => snd('mine_stone', { x, z }, getPlayerRef()),
  chop: (x, z) => snd('chop_wood', { x, z }, getPlayerRef()),
  splash: (x, z) => snd('splash', { x, z }, getPlayerRef()),
  clank: (x, z) => snd('clank_scrap', { x, z }, getPlayerRef()),
  pickwood: () => snd('pick_branch'),
  pickstone: () => snd('pick_stone'),
  pour: () => snd('water_pour'),
  step: (x, z, run, crouch) => {
    const surf = surfaceAt(x, z, S.insideBuilding, enterableBuildings);
    const vol = crouch ? 0.25 : run ? 0.92 : 0.58;
    snd(surf, { vol, rate: run ? 1.12 : crouch ? 0.85 : 1.0 });
  },
  ignite: () => { snd('match_strike'); snd('fire_ignite', { delay: 0.32 }); },
  alert: (x, z) => snd('zombie_alert', { x, z, cd: 0.55 }, getPlayerRef()),
  zattack: (x, z) => snd('zombie_attack', { x, z, cd: 0.3 }, getPlayerRef()),
  rise: (x, z) => snd('zombie_crawl_rise', { x, z }, getPlayerRef()),
  reload: () => snd('gun_reload'),
  empty: () => snd('gun_click'),
  door: () => snd('door_open'),
  doorClose: () => snd('door_close'),
  pry: () => { snd('hit_metal', { rate: 0.72, vol: 0.85 }); snd('branch_crack', { delay: 0.2, rate: 0.9 }); },
  bashDoor: () => { snd('hit_wood', { vol: 1.2 }); snd('punch', { rate: 0.72, vol: 0.95 }); },
  chest: () => snd('chest_open'),
  thunder: () => snd('thunder', { vol: 1.15, outdoor: true }),
  dodge: () => snd('cloth_rustle', { vol: 0.85, rate: 1.25 }),
  dogBark: (x, z) => snd('zombie_growl', { x, z, rate: 1.72, vol: 0.7 }, getPlayerRef()),
  dogAlert: () => snd('zombie_alert', { rate: 1.65, vol: 0.45, cd: 1.8 }),
  engineStart: () => { snd('clank_scrap', { rate: 0.65 }); snd('explosion', { rate: 0.55, vol: 0.65, delay: 0.25 }); },
};

export function updateAudio(dt, player, zombies) {
  if (!manifest || !player) return;

  // Smooth indoor/underground acoustic occlusion filter
  const wantFreq = S.insideBuilding || S.floorId !== 'surface' ? 1150 : 20000;
  currentFilterFreq += (wantFreq - currentFilterFreq) * Math.min(1, dt * 8);
  if (outdoorFilter && Howler.ctx) {
    outdoorFilter.frequency.setTargetAtTime(currentFilterFreq, Howler.ctx.currentTime, 0.08);
  }

  const h = S.clockH;
  const day = h > 6 && h < 18.5;
  const night = h > 19.5 || h < 4.5;
  const run = S.running && !S.over && !S.paused;
  const k = run ? 1 : 0.3;
  const sl = S.sleep ? 0.25 : 1;
  const under = S.floorId !== 'surface';
  const storm = S.weather.kind === 'thunderstorm';
  const sand = S.weather.kind === 'sandstorm';

  loopTo('amb_wind_day', under ? 0.12 * k : k * sl * (sand || storm ? 0.25 : night ? 0.45 : 0.85));
  loopTo('amb_wind_strong', under ? 0 : k * sl * (sand ? 1.15 : storm ? 0.85 : 0));
  loopTo('rain_loop', under ? 0 : k * sl * (storm ? 1.05 : 0));
  loopTo('amb_birds_day', under || storm || sand ? 0 : k * sl * (day ? 0.65 : 0));
  loopTo('amb_night', under ? 0.45 * k : k * sl * (night ? 0.95 : h > 18.5 || h < 5.5 ? 0.35 : 0));

  const fireObj = S.baseGrid.stations.find((q) => q.kind === 'campfire');
  const fd = Math.hypot(player.x, player.z);
  const fireLoopGain = run && S.regionId === 'camp' && !under && fireObj && fireObj.built && fireObj.fuel > 0
    ? Math.pow(Math.max(0, 1 - fd / 17), 1.5) * 1.35
    : 0;
  loopTo('fire_crackle_loop', fireLoopGain);

  // Zombie proximity vocalizations
  S.voiceT = (S.voiceT || 2) - dt;
  let stalkerNear = false;
  if (run) {
    for (const z of zombies) {
      if (z.state === 'dead' || z.state === 'rising') continue;
      if (z.type === 'stalker' && Math.hypot(z.x - player.x, z.z - player.z) < 14) stalkerNear = true;
    }
    if (S.voiceT <= 0) {
      S.voiceT = rand(1.6, 4.0);
      const near = zombies.filter((z) => z.state !== 'dead' && z.state !== 'rising' && Math.hypot(z.x - player.x, z.z - player.z) < 22);
      if (near.length) {
        const z = pick(near);
        snd(z.state === 'chase' ? 'zombie_growl' : 'zombie_groan', {
          x: z.x,
          z: z.z,
          rate: z.type === 'brute' ? 0.78 : z.type === 'runner' || z.type === 'stalker' ? 1.15 : 1.0,
          outdoor: z.hiddenInRoom,
        }, player);
      }
    }
  }

  // Physiological heartbeat when HP < 32 or Night Stalker close
  if (run && !S.sleep && (S.hp < 32 || stalkerNear)) {
    heartT -= dt;
    if (heartT <= 0) {
      const stress = clamp(Math.max(1 - S.hp / 35, stalkerNear ? 0.7 : 0), 0.2, 1);
      heartT = lerp(0.92, 0.46, stress);
      snd('punch', { vol: 0.42 * stress, rate: 0.42 });
      snd('punch', { vol: 0.28 * stress, rate: 0.38, delay: 0.16 });
    }
  }

  // Heavy breathing & coughing in gas/sandstorm
  const lungs = S.injuries.poison > 0 || (sand && (!S.equip.head || S.equip.head.id !== 'gas_mask'));
  if (run && !S.sleep && (S.stamina < 16 || S.injuries.infect > 0 || lungs)) {
    breathT -= dt;
    if (breathT <= 0) {
      breathT = lungs ? rand(4.0, 8.0) : S.stamina < 16 ? rand(3.5, 6) : rand(12, 20);
      if (lungs) snd('cough', { vol: 0.65 });
      else snd('breath_heavy', { vol: S.stamina < 16 ? 0.6 : 0.4 });
    }
  }
}

export function audioStats() {
  return {
    engine: 'howler-sprites',
    st: Howler.ctx ? Howler.ctx.state : 'idle',
    banksReady: Object.keys(bankReady).filter((k) => bankReady[k]),
    totalBanks: Object.keys(banks).length,
    loops: Object.keys(LOOPS),
    filterHz: Math.round(currentFilterFreq),
  };
}
