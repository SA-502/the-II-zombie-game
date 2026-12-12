// Spatial CC0 audio engine with indoor acoustic occlusion, surface footsteps, and physiological heartbeat/breathing.
// STRICTLY ZERO MUSIC — sound effects and natural ambience only.
import { clamp, lerp, pick, rand } from '../core/utils.js';
import { SET } from '../core/config.js';
import { S } from '../core/state.js';
import { surfaceAt } from '../render/terrain.js';
import { enterableBuildings } from '../render/vision.js';

let ac = null;
let master = null;
let outdoorBus = null;
let outdoorFilter = null;
let AUD = null;
let audFail = false;
let APACK = null;

const BUF = {};
const LAST = {};
const CDN = {};
const LOOPS = {};
const AQ = [];
let aqRun = 0;
let heartT = 0;
let breathT = 0;
let currentFilterFreq = 20000;

export function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ac && AC) {
    try {
      ac = new AC();
      master = ac.createGain();
      master.gain.value = SET.vol;
      master.connect(ac.destination);

      // Physical indoor acoustic occlusion filter (drops from 20kHz outdoors to ~620Hz indoors)
      outdoorFilter = ac.createBiquadFilter();
      outdoorFilter.type = 'lowpass';
      outdoorFilter.frequency.value = 20000;
      outdoorFilter.Q.value = 0.7;
      outdoorBus = ac.createGain();
      outdoorBus.gain.value = 1;
      outdoorBus.connect(outdoorFilter);
      outdoorFilter.connect(master);

      loadAudio();
    } catch (e) {
      ac = null;
      master = null;
    }
  }
  if (ac && ac.state === 'suspended') ac.resume();
}

export function setMasterVolume(v) {
  if (master && ac) master.gain.setTargetAtTime(v, ac.currentTime, 0.05);
}

async function loadAudio() {
  try {
    const r = await fetch('audio/manifest.json');
    if (!r.ok) throw new Error(r.status);
    AUD = await r.json();
  } catch (e) {
    try {
      const r = await fetch('audio/pack.json');
      if (!r.ok) throw new Error(r.status);
      APACK = await r.json();
      AUD = APACK.manifest;
    } catch (e2) {
      audFail = true;
      return;
    }
  }

  const urgentIds = [
    'step_grass', 'step_sand', 'step_dirt', 'step_concrete', 'step_wood', 'step_water',
    'swing_whoosh', 'punch', 'hit_flesh', 'pick_branch', 'pick_stone', 'rustle_plants',
    'loot_pickup', 'ui_click', 'zombie_groan', 'zombie_alert', 'zombie_attack',
    'amb_wind_day', 'amb_wind_strong', 'amb_birds_day', 'amb_night', 'rain_loop', 'fire_crackle_loop',
    'door_open', 'door_close', 'breath_heavy', 'cough', 'thunder',
  ];
  for (const id of urgentIds) loadSnd(id, true);
  setTimeout(() => {
    if (!AUD) return;
    for (const id of Object.keys(AUD)) loadSnd(id, false);
  }, 1800);
}

function loadSnd(id, urgent = false) {
  const m = AUD && AUD[id];
  if (!m || BUF[id]) return;
  BUF[id] = [];
  m.files.forEach((f, i) => (urgent && i < 2 ? AQ.unshift([id, i, f]) : AQ.push([id, i, f])));
  pumpAQ();
}

function pumpAQ() {
  while (aqRun < 3 && AQ.length) {
    const [id, i, f] = AQ.shift();
    aqRun++;
    (APACK
      ? Promise.resolve(Uint8Array.from(atob(APACK.files[f] || ''), (c) => c.charCodeAt(0)).buffer)
      : fetch('audio/' + f).then((r) => r.arrayBuffer()))
      .then((b) => new Promise((res, rej) => ac.decodeAudioData(b, res, rej)))
      .then((d) => { BUF[id][i] = d; })
      .catch(() => {})
      .finally(() => {
        aqRun--;
        setTimeout(pumpAQ, 15);
      });
  }
}

export function snd(id, o = {}, playerPos = null) {
  if (!ac || ac.state !== 'running' || !AUD) return false;
  const m = AUD[id];
  if (!m) return false;
  if (!BUF[id]) loadSnd(id, true);
  const now = ac.currentTime;
  if (o.cd && CDN[id] && now - CDN[id] < o.cd) return true;
  const list = BUF[id].filter(Boolean);
  if (!list.length) return true;

  let k = Math.floor(Math.random() * list.length);
  if (list.length > 1 && k === LAST[id]) k = (k + 1) % list.length;
  LAST[id] = k;
  CDN[id] = now;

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

  const s = ac.createBufferSource();
  s.buffer = list[k];
  s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * (m.pitch || 0));

  let node = s;
  if (o.lowpass) {
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = o.lowpass;
    node.connect(lp);
    node = lp;
  }

  const g = ac.createGain();
  g.gain.value = vol;
  node.connect(g);

  const dest = o.outdoor && outdoorBus ? outdoorBus : master;
  if (pan && ac.createStereoPanner) {
    const p = ac.createStereoPanner();
    p.pan.value = pan;
    g.connect(p);
    p.connect(dest);
  } else {
    g.connect(dest);
  }
  s.start(now + (o.delay || 0));
  return true;
}

function loopTo(id, target, useOutdoor = true) {
  if (!ac || ac.state !== 'running' || !AUD || !AUD[id]) return;
  let L = LOOPS[id];
  if (!L) {
    if (!BUF[id]) loadSnd(id);
    const b = BUF[id] && BUF[id][0];
    if (!b || target < 0.002) return;
    const s = ac.createBufferSource();
    s.buffer = b;
    s.loop = true;
    const g = ac.createGain();
    g.gain.value = 0;
    s.connect(g);
    g.connect(useOutdoor && outdoorBus ? outdoorBus : master);
    s.start();
    L = LOOPS[id] = { s, g };
  }
  L.g.gain.setTargetAtTime(target * (AUD[id].gain || 0.3), ac.currentTime, 0.55);
}

// Emergency silent synth fallback only if audio files totally failed to load
function noiseBurst(dur, f0, f1, vol, type = 'lowpass') {
  if (!ac || ac.state !== 'running' || !audFail) return;
  const n = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, n, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource();
  s.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(f0, ac.currentTime);
  f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), ac.currentTime + dur);
  const g = ac.createGain();
  g.gain.value = vol;
  s.connect(f);
  f.connect(g);
  g.connect(master);
  s.start();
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
  hitArmor: (x, z) => {
    snd('hit_metal', { x, z, rate: 1.15 }, getPlayerRef());
  },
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
  bashDoor: () => { snd('hit_wood', { vol: 1.2 }); snd('thud'); },
  chest: () => snd('chest_open'),
  thunder: () => snd('thunder', { vol: 1.15, outdoor: true }),
  dodge: () => snd('cloth_rustle', { vol: 0.85, rate: 1.25 }),
  dogBark: (x, z) => snd('zombie_growl', { x, z, rate: 1.72, lowpass: 2600, vol: 0.7 }, getPlayerRef()),
  dogAlert: () => snd('zombie_alert', { rate: 1.65, lowpass: 2200, vol: 0.45, cd: 1.8 }),
  engineStart: () => { snd('clank_scrap', { rate: 0.65 }); snd('explosion', { rate: 0.55, lowpass: 420, vol: 0.65, delay: 0.25 }); },
};

export function updateAudio(dt, player, zombies) {
  if (!ac || !AUD || !player) return;

  // Smooth indoor acoustic occlusion
  const wantFreq = S.insideBuilding || S.floorId !== 'surface' ? 620 : 20000;
  currentFilterFreq += (wantFreq - currentFilterFreq) * Math.min(1, dt * 8);
  if (outdoorFilter) outdoorFilter.frequency.setTargetAtTime(currentFilterFreq, ac.currentTime, 0.08);

  const h = S.clockH;
  const day = h > 6 && h < 18.5;
  const night = h > 19.5 || h < 4.5;
  const run = S.running && !S.over && !S.paused;
  const k = run ? 1 : 0.3;
  const sl = S.sleep ? 0.25 : 1;
  const under = S.floorId !== 'surface';
  const storm = S.weather.kind === 'thunderstorm';
  const sand = S.weather.kind === 'sandstorm';

  loopTo('amb_wind_day', under ? 0.12 * k : k * sl * (sand || storm ? 0.25 : night ? 0.45 : 0.85), true);
  loopTo('amb_wind_strong', under ? 0 : k * sl * (sand ? 1.15 : storm ? 0.85 : 0), true);
  loopTo('rain_loop', under ? 0 : k * sl * (storm ? 1.05 : 0), true);
  loopTo('amb_birds_day', under || storm || sand ? 0 : k * sl * (day ? 0.65 : 0), true);
  loopTo('amb_night', under ? 0.45 * k : k * sl * (night ? 0.95 : h > 18.5 || h < 5.5 ? 0.35 : 0), true);

  const fireObj = S.baseGrid.stations.find((q) => q.kind === 'campfire');
  const fd = Math.hypot(player.x, player.z);
  const fireLoopGain = run && S.regionId === 'camp' && !under && fireObj && fireObj.built && fireObj.fuel > 0
    ? Math.pow(Math.max(0, 1 - fd / 17), 1.5) * 1.35
    : 0;
  loopTo('fire_crackle_loop', fireLoopGain, false);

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
          outdoor: z.hiddenInRoom, // muffled if behind a closed room wall!
        }, player);
      }
    }
  }

  // Physiological heartbeat when HP < 30 or Night Stalker close
  if (run && !S.sleep && (S.hp < 32 || stalkerNear)) {
    heartT -= dt;
    if (heartT <= 0) {
      const stress = clamp(Math.max(1 - S.hp / 35, stalkerNear ? 0.7 : 0), 0.2, 1);
      heartT = lerp(0.92, 0.46, stress);
      snd('punch', { vol: 0.42 * stress, rate: 0.42, lowpass: 180 });
      snd('punch', { vol: 0.28 * stress, rate: 0.38, lowpass: 150, delay: 0.16 });
    }
  }

  // Heavy breathing when exhausted or coughing in sandstorm/gas without mask
  // coughing only for things that hurt your lungs (toxic gas, sandstorm without a mask); a fever from an infected wound is heavy breathing now and then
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
    st: ac && ac.state,
    ids: Object.keys(BUF).length,
    dec: Object.values(BUF).reduce((a, l) => a + l.filter(Boolean).length, 0),
    loops: Object.keys(LOOPS),
    filterHz: Math.round(currentFilterFreq),
  };
}
