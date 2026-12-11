// FR Survival (formerly Gravewave 3D) - top-down survival (no rounds).
// Models (zombie / player / props) are authored in Blender (see ../../tools/blender3d)
// and exported as GLB. Everything else is Three.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';

const $ = (id) => document.getElementById(id);
const Q = new URLSearchParams(location.search);
const IS_TOUCH = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
if (IS_TOUCH || Q.has('touch')) document.body.classList.add('touch');

// ------------------------------------------------------------------ settings (saved per browser)
const DEFSET = { zoom: 1, pitch: 49, vol: 0.8, aim: false, lefty: false, quality: 'auto', fps: false, hints: true, lang: 'ar' };
const SET = { ...DEFSET };
try {
  Object.assign(SET, JSON.parse(localStorage.getItem('gw3dSet') || '{}'));
  const ol = localStorage.getItem('gw3dLang'); if (ol && !localStorage.getItem('gw3dSet')) SET.lang = ol;
} catch (e) { /* storage blocked */ }
if (Q.get('lang')) SET.lang = Q.get('lang');
const saveSet = () => { try { localStorage.setItem('gw3dSet', JSON.stringify(SET)); } catch (e) { /* private mode */ } };
let lang = SET.lang === 'en' ? 'en' : 'ar';
const tr = (ar, en) => (lang === 'ar' ? ar : en);

// ------------------------------------------------------------------ i18n (short UI strings; longer texts use tr())
const TXT = {
  ar: {
    sub: 'سرفايفل مفتوح بلا راوندات: تبدأ بقبضتيك فقط قرب خيمة مهجورة. اجمع من الأشجار والحجارة والنباتات، اصنع أدواتك، ابنِ النار، وكل ليلة أصعب من اللي قبلها.',
    howTouch: 'اسحب يسارًا للحركة ويمينًا للتصويب والهجوم. زر الإجراء للتفتيش والنار والورشة، والشنطة والصناعة من الأزرار فوق.',
    howDesk: 'الحركة (WASD) · الماوس للتصويب والهجوم · (E) إجراء · (B) الشنطة · (C) الصناعة · (1-4) الأسلحة · (H) علاج · (F) الكشاف · (Esc) الإعدادات',
    start: 'لعبة جديدة', startFirst: 'ابدأ البقاء', cont: 'متابعة', loading: 'جاري التحميل...', hp: 'الصحة', day: 'اليوم', noise: 'الضجيج',
    hunger: 'جوع', thirst: 'عطش', energy: 'طاقة', obj: 'المهمة',
    menu: 'القائمة', over: 'مِتّ', again: 'ارجع للقاعدة', torch: 'الكشاف', custom: 'تخصيص الشخصية', settings: 'الإعدادات',
    phase: { dawn: 'الفجر', day: 'النهار', dusk: 'الغروب', night: 'الليل' },
    phaseMsg: { dawn: 'طلع الفجر... أخف الخطر', day: 'النهار. وقت الجمع والتفتيش', dusk: 'الغروب قرب. ارجع للقاعدة', night: 'الليل نزل. الزومبي يطلعون من القبور' },
    stats: { days: 'يوم', hours: 'ساعة', kills: 'زومبي', loot: 'تفتيش', best: 'أفضل بقاء', deaths: 'مرات الموت' },
    broke: (n) => `انكسر: ${n}!`, jam: 'تعطّل السلاح!', noAmmo: 'ما عندك ذخيرة', horde: 'قطيع قادم! اتجه للأمان',
    w: { fists: 'قبضتين', stick: 'عصا', spear: 'رمح', bat: 'مضرب مسامير', machete: 'ساطور', pistol: 'مسدس', axe: 'فأس', katana: 'كاتانا', shotgun: 'شوتقن', rifle: 'رشاش', stone_axe: 'فأس حجري', stone_pick: 'معول حجري', knife: 'سكين صوّان', pickaxe: 'معول حديد' },
  },
  en: {
    sub: 'Open-ended survival with no rounds: you start with bare fists beside a ruined tent. Gather from trees, rocks and plants, craft your tools, build the fire. Every night is harder than the last.',
    howTouch: 'Drag left to move, right to aim and attack. The action button searches, tends the fire and uses stations. Bag and crafting are the buttons on top.',
    howDesk: 'WASD move · mouse aim and attack · E action · B bag · C craft · 1-4 weapons · H heal · F flashlight · Esc settings',
    start: 'New game', startFirst: 'Start surviving', cont: 'Continue', loading: 'Loading...', hp: 'Health', day: 'Day', noise: 'Noise',
    hunger: 'Food', thirst: 'Water', energy: 'Rest', obj: 'Goal',
    menu: 'Menu', over: 'You died', again: 'Back to camp', torch: 'Light', custom: 'Customize', settings: 'Settings',
    phase: { dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' },
    phaseMsg: { dawn: 'Dawn breaks... the danger fades', day: 'Daytime. Time to scavenge', dusk: 'Dusk is near. Head back to camp', night: 'Night falls. The dead rise from their graves' },
    stats: { days: 'days', hours: 'hours', kills: 'zombies', loot: 'searches', best: 'Best survival', deaths: 'deaths' },
    broke: (n) => `${n} broke!`, jam: 'Weapon jammed!', noAmmo: 'Out of ammo', horde: 'A horde is coming! Find cover',
    w: { fists: 'Fists', stick: 'Stick', spear: 'Spear', bat: 'Nail bat', machete: 'Machete', pistol: 'Pistol', axe: 'Axe', katana: 'Katana', shotgun: 'Shotgun', rifle: 'Rifle', stone_axe: 'Stone axe', stone_pick: 'Stone pick', knife: 'Flint knife', pickaxe: 'Pickaxe' },
  },
};
const T = () => TXT[lang];

// ------------------------------------------------------------------ utils
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function angDiff(a, b) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
const UP = new THREE.Vector3(0, 1, 0);
const WORLD = 34; // playable radius: a circle of 34 m
const cwx = (x, z, m = 0) => { const l = Math.hypot(x, z), L = WORLD - m; return l > L ? [x * L / l, z * L / l] : [x, z]; };
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (a, b) => a + Math.random() * (b - a);
const irand = (a, b) => Math.floor(rand(a, b + 1));

// ------------------------------------------------------------------ audio: real recordings (audio/manifest.json, CC0, see audio/CREDITS.md). No music.
let ac = null, master = null, AUD = null, audFail = false, APACK = null; const BUF = {}, LAST = {}, CDN = {};
function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ac && AC) { try { ac = new AC(); master = ac.createGain(); master.gain.value = SET.vol; master.connect(ac.destination); loadAudio(); } catch (e) { ac = null; master = null; } }
  if (ac && ac.state === 'suspended') ac.resume();
}
async function loadAudio() {
  try { const r = await fetch('audio/manifest.json'); if (!r.ok) throw new Error(r.status); AUD = await r.json(); }
  catch (e) { try { const r = await fetch('audio/pack.json'); if (!r.ok) throw new Error(r.status); APACK = await r.json(); AUD = APACK.manifest; } catch (e2) { audFail = true; return; } } // hosts without plain files use one packed copy
  // the sounds you hear in the first minute load first, the rest after
  for (const id of ['step_grass', 'step_dirt', 'swing_whoosh', 'punch', 'hit_flesh', 'pick_branch', 'pick_stone', 'rustle_plants', 'loot_pickup', 'ui_click', 'zombie_groan', 'zombie_alert', 'amb_wind_day', 'amb_birds_day', 'amb_night', 'fire_crackle_loop']) loadSnd(id);
  setTimeout(() => { for (const id of Object.keys(AUD)) loadSnd(id); }, 2500);
}
const AQ = []; let aqRun = 0; // a small download/decode queue so loading never stalls the game
function loadSnd(id, urgent) {
  const m = AUD && AUD[id]; if (!m || BUF[id]) return; BUF[id] = [];
  m.files.forEach((f, i) => (urgent && i < 2 ? AQ.unshift([id, i, f]) : AQ.push([id, i, f]))); pumpAQ();
}
function pumpAQ() {
  while (aqRun < 3 && AQ.length) {
    const [id, i, f] = AQ.shift(); aqRun++;
    (APACK ? Promise.resolve(Uint8Array.from(atob(APACK.files[f] || ''), (c) => c.charCodeAt(0)).buffer) : fetch('audio/' + f).then((r) => r.arrayBuffer())).then((b) => new Promise((res, rej) => ac.decodeAudioData(b, res, rej))).then((d) => { BUF[id][i] = d; }).catch(() => {}).finally(() => { aqRun--; setTimeout(pumpAQ, 15); });
  }
}
// play a sample: o.x/o.z = world position (distance fades it out, left/right pans it), o.vol, o.rate, o.cd = min seconds between two plays of this id
function snd(id, o = {}) {
  if (!ac || ac.state !== 'running' || !AUD) return false;
  const m = AUD[id]; if (!m) return false; if (!BUF[id]) loadSnd(id, true);
  const now = ac.currentTime; if (o.cd && CDN[id] && now - CDN[id] < o.cd) return true;
  const list = BUF[id].filter(Boolean); if (!list.length) return true; // still loading: stay quiet rather than beep
  let k = Math.floor(Math.random() * list.length); if (list.length > 1 && k === LAST[id]) k = (k + 1) % list.length; LAST[id] = k; CDN[id] = now;
  let vol = (m.gain || 0.5) * (o.vol == null ? 1 : o.vol), pan = 0;
  if (o.x != null && player) {
    const dx = o.x - player.x, dz = o.z - player.z, d = Math.hypot(dx, dz), far = o.far || 26;
    if (d > far) return true; vol *= Math.pow(1 - d / far, 1.6); pan = clamp(dx / 12, -0.8, 0.8);
  }
  const s = ac.createBufferSource(); s.buffer = list[k];
  s.playbackRate.value = (o.rate || 1) * (1 + (Math.random() * 2 - 1) * (m.pitch || 0));
  const g = ac.createGain(); g.gain.value = vol; s.connect(g);
  if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(master); } else g.connect(master);
  s.start(now + (o.delay || 0)); return true;
}
// looping beds (wind, birds, night insects, the campfire); gains glide towards targets every frame
const LOOPS = {};
function loopTo(id, target) {
  if (!ac || ac.state !== 'running' || !AUD || !AUD[id]) return;
  let L = LOOPS[id];
  if (!L) { if (!BUF[id]) loadSnd(id); const b = BUF[id] && BUF[id][0]; if (!b || target < 0.002) return; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; const g = ac.createGain(); g.gain.value = 0; s.connect(g); g.connect(master); s.start(); L = LOOPS[id] = { s, g }; }
  L.g.gain.setTargetAtTime(target * (AUD[id].gain || 0.3), ac.currentTime, 0.6);
}
function updateAudio(dt) {
  if (!ac || !AUD || !player) return;
  const h = S.clockH, day = h > 6 && h < 18.5, night = h > 19.5 || h < 4.5, run = S.running && !S.over && !S.paused;
  const k = run ? 1 : 0.35, sl = S.sleep ? 0.3 : 1;
  loopTo('amb_wind_day', k * sl * (night ? 0.55 : 0.9));
  loopTo('amb_birds_day', k * sl * (day ? 0.7 : 0));
  loopTo('amb_night', k * sl * (night ? 1 : h > 18.5 || h < 5.5 ? 0.4 : 0));
  const fd = Math.hypot(player.x, player.z); loopTo('fire_crackle_loop', run && S.base.fireB && S.base.fire > 0 ? Math.pow(Math.max(0, 1 - fd / 16), 1.5) * 1.3 : 0);
  // a nearby zombie groans now and then
  S.voiceT = (S.voiceT || 2) - dt;
  if (run && S.voiceT <= 0) {
    S.voiceT = rand(1.6, 4.2); const near = zombies.filter((z) => z.state !== 'dead' && z.state !== 'rising' && Math.hypot(z.x - player.x, z.z - player.z) < 20);
    if (near.length) { const z = pick(near); snd(z.state === 'chase' ? 'zombie_growl' : 'zombie_groan', { x: z.x, z: z.z, rate: z.type === 'brute' ? 0.82 : z.type === 'runner' ? 1.12 : 1 }); }
  }
}
function stepSurface(x, z) {
  if (Math.hypot(x - 13, z + 7) < 3.4) return 'step_water';
  if (Math.hypot(x, z) < 7.5 || Math.hypot(x - 13, z + 7) < 5.6) return 'step_dirt';
  return 'step_grass';
}
function noiseBurst(dur, f0, f1, vol, type = 'lowpass') { // fallback only when the recordings cannot be loaded at all
  if (!ac || ac.state !== 'running' || !audFail) return;
  const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource(); s.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, ac.currentTime); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), ac.currentTime + dur);
  const g = ac.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start();
}
function tone(dur, f0, f1, vol, wave = 'sawtooth') {
  if (!ac || ac.state !== 'running' || !audFail) return;
  const o = ac.createOscillator(); o.type = wave; o.frequency.setValueAtTime(f0, ac.currentTime); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), ac.currentTime + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  o.connect(g); g.connect(master); o.start(); o.stop(ac.currentTime + dur);
}
const SYNTH = {
  pistol: () => noiseBurst(0.07, 2400, 500, 0.16),
  rifle: () => { noiseBurst(0.1, 1900, 300, 0.22); tone(0.08, 130, 60, 0.07, 'square'); },
  shotgun: () => { noiseBurst(0.24, 1500, 110, 0.34); tone(0.12, 90, 45, 0.1, 'square'); },
  hit: () => noiseBurst(0.05, 900, 400, 0.10, 'bandpass'),
  thud: () => { noiseBurst(0.09, 520, 140, 0.2); },
  swing: () => noiseBurst(0.12, 3200, 700, 0.07, 'bandpass'),
  die: () => tone(0.35, 150, 45, 0.10),
  boom: () => noiseBurst(0.7, 900, 60, 0.45),
  hurt: () => tone(0.16, 240, 110, 0.10, 'square'),
  pick: () => { tone(0.1, 520, 900, 0.06, 'triangle'); },
  open: () => noiseBurst(0.2, 650, 180, 0.12, 'bandpass'),
  click: () => noiseBurst(0.03, 3200, 2200, 0.08, 'highpass'),
  snap: () => { noiseBurst(0.25, 2600, 500, 0.2, 'bandpass'); tone(0.3, 210, 60, 0.1, 'square'); },
  heal: () => tone(0.45, 330, 660, 0.07, 'sine'),
  horn: () => { tone(1.4, 110, 88, 0.12, 'sawtooth'); tone(1.4, 165, 130, 0.06, 'sawtooth'); },
  growl: () => tone(0.3, 95, 62, 0.05, 'sawtooth'),
  tick: () => noiseBurst(0.04, 1800, 900, 0.05, 'bandpass'),
  dawn: () => { tone(0.9, 392, 523, 0.05, 'sine'); },
  dusk: () => { tone(0.9, 330, 247, 0.05, 'sine'); },
  craft: () => { noiseBurst(0.06, 1800, 700, 0.14, 'bandpass'); setTimeout(() => noiseBurst(0.05, 2200, 900, 0.12, 'bandpass'), 90); },
  eat: () => { noiseBurst(0.08, 900, 500, 0.08, 'bandpass'); },
  drink: () => { tone(0.18, 420, 300, 0.05, 'sine'); },
  build: () => { noiseBurst(0.12, 700, 200, 0.2); setTimeout(() => noiseBurst(0.1, 600, 180, 0.18), 120); },
  crash: () => { noiseBurst(0.7, 700, 60, 0.4); tone(0.5, 90, 40, 0.08, 'square'); },
  rustle: () => noiseBurst(0.16, 3800, 1500, 0.06, 'bandpass'),
  dig: () => noiseBurst(0.14, 700, 220, 0.12),
  mine: () => { noiseBurst(0.06, 2400, 900, 0.14, 'bandpass'); tone(0.08, 780, 520, 0.05, 'triangle'); },
  chop: () => { noiseBurst(0.1, 600, 150, 0.2); tone(0.06, 160, 90, 0.08, 'square'); },
  splash: () => noiseBurst(0.3, 1800, 500, 0.1, 'bandpass'),
  clank: () => { tone(0.09, 640, 380, 0.07, 'square'); noiseBurst(0.05, 3000, 1200, 0.08, 'bandpass'); },
  step: () => noiseBurst(0.05, 500, 200, 0.03),
  ignite: () => { noiseBurst(0.3, 3000, 700, 0.1, 'bandpass'); tone(0.4, 220, 330, 0.05, 'sine'); },
};
const sfx = { ...SYNTH };
// game event -> recording(s). Each entry: [id, options] or a function. x, z = where it happened (optional)
const SFXMAP = {
  pistol: ['gunshot_pistol'], rifle: ['gunshot_rifle'], shotgun: ['gunshot_shotgun'],
  hit: (x, z) => { snd('hit_flesh', { x, z }); if (Math.random() < 0.35) snd('zombie_hurt', { x, z, delay: 0.05, cd: 0.4 }); },
  thud: (x, z) => snd(curW().id === 'fists' ? 'punch' : 'hit_flesh', { x, z }),
  swing: () => { const id = curW().id; snd(id === 'knife' ? 'swing_knife' : 'swing_whoosh', { rate: id === 'fists' ? 1.25 : WDEF[id] && WDEF[id].rate > 0.55 ? 0.85 : 1, vol: id === 'fists' ? 0.6 : 1 }); },
  die: (x, z) => snd('zombie_death', { x, z }), pdie: () => snd('player_death'),
  boom: (x, z) => snd('explosion', { x, z, far: 60 }), hurt: () => snd('player_hurt', { cd: 0.25 }),
  pick: () => snd('loot_pickup', { cd: 0.08 }), open: () => snd('crate_open'), click: () => snd('ui_click', { vol: 0.7 }),
  snap: () => snd('weapon_break'), heal: () => snd('bandage_rip'),
  horn: () => { snd('distant_howl', { vol: 1.4 }); snd('zombie_alert', { delay: 0.6, vol: 0.8 }); snd('zombie_growl', { delay: 1.3, vol: 0.7 }); },
  growl: (x, z) => snd('zombie_alert', { x, z, cd: 0.5 }), tick: () => snd('drawer_rummage', { cd: 1.1, vol: 0.8 }),
  dawn: () => snd('ui_confirm', { vol: 0.6 }), dusk: () => snd('distant_howl', { vol: 0.9 }),
  craft: () => { snd('craft_generic'); snd('hammer_nail', { delay: 0.18, vol: 0.6 }); }, eat: () => snd('eat_crunch'), drink: () => snd('drink_gulp'),
  build: () => { snd('build_place'); snd('hammer_nail', { delay: 0.25 }); snd('hammer_nail', { delay: 0.55, vol: 0.8 }); },
  crash: (x, z) => { snd('branch_crack', { x, z }); snd('tree_fall', { x, z, delay: 0.25 }); },
  rustle: (x, z) => snd('rustle_plants', { x, z }), dig: (x, z) => snd('dig', { x, z }), mine: (x, z) => snd('mine_stone', { x, z }),
  chop: (x, z) => snd('chop_wood', { x, z }), splash: (x, z) => snd('splash', { x, z }), clank: (x, z) => snd('clank_scrap', { x, z }),
  pickwood: () => snd('pick_branch'), pickstone: () => snd('pick_stone'), pour: () => snd('water_pour'),
  step: (x, z, run) => snd(stepSurface(x, z), { vol: run ? 0.9 : 0.6, rate: run ? 1.08 : 1 }),
  ignite: () => { snd('match_strike'); snd('fire_ignite', { delay: 0.35 }); },
  alert: (x, z) => snd('zombie_alert', { x, z, cd: 0.6 }), zattack: (x, z) => snd('zombie_attack', { x, z, cd: 0.3 }), rise: (x, z) => snd('zombie_crawl_rise', { x, z }),
  reload: () => snd('gun_reload'), empty: () => snd('gun_click'), door: () => snd('door_open'), chest: () => snd('chest_open'),
};
for (const [k, v] of Object.entries(SFXMAP)) { const syn = SYNTH[k]; sfx[k] = (...a) => { if (!ac || ac.state !== 'running') return; if (audFail) { if (syn) syn(...a); return; } if (typeof v === 'function') v(...a); else snd(v[0], { x: a[0], z: a[1] }); }; }

// ------------------------------------------------------------------ renderer / scene / sky
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !IS_TOUCH, powerPreference: 'high-performance' });
let pixelRatio = Math.min(window.devicePixelRatio || 1, IS_TOUCH ? 2 : 1.5);
if (Q.has('pr')) pixelRatio = parseFloat(Q.get('pr'));
renderer.setPixelRatio(pixelRatio);
renderer.shadowMap.enabled = !Q.has('noshadow');
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b121c);
scene.fog = new THREE.FogExp2(0x0b121c, 0.016);

const camera = new THREE.PerspectiveCamera(48, 1, 0.5, 240);

const hemi = new THREE.HemisphereLight(0x7f93c4, 0x2b2b33, 1.0);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xa9bcff, 1.5); // sun by day, moon by night
sun.castShadow = renderer.shadowMap.enabled;
sun.shadow.mapSize.set(IS_TOUCH ? 1024 : 2048, IS_TOUCH ? 1024 : 2048);
const SC = sun.shadow.camera; SC.left = -30; SC.right = 30; SC.top = 30; SC.bottom = -30; SC.near = 1; SC.far = 110;
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
const sunOff = new THREE.Vector3(-14, 34, 12);

// sky keyframes: [hour, background/fog, fog density, hemi sky, hemi ground, hemi intensity, sun colour, sun intensity, exposure, darkness]
const NIGHT = [0x0b121c, 0.016, 0x7f93c4, 0x2b2b33, 1.0, 0xa9bcff, 1.5, 1.25, 1];
const SKYK = [
  [0, ...NIGHT], [5, ...NIGHT],
  [6, 0x4a4a68, 0.015, 0xa9aed0, 0x4a3f3c, 1.45, 0xffc096, 1.9, 1.25, 0.6],
  [7.5, 0x8aa6b8, 0.011, 0xcfe0f0, 0x55503f, 1.85, 0xfff0d0, 2.5, 1.2, 0.1],
  [12, 0x93b0c4, 0.009, 0xcfe0f0, 0x55503f, 1.7, 0xfff6e4, 2.4, 1.15, 0],
  [16.5, 0x93b0c4, 0.009, 0xcfe0f0, 0x55503f, 1.65, 0xfff6e4, 2.3, 1.15, 0],
  [18, 0xc9825a, 0.012, 0xe0b49a, 0x4a3a36, 1.6, 0xffa560, 2.3, 1.25, 0.3],
  [19.5, 0x2a2440, 0.015, 0x7a6fae, 0x32283a, 1.2, 0x9a9ad8, 1.5, 1.25, 0.75],
  [20.5, ...NIGHT], [24, ...NIGHT],
].map((k) => ({ h: k[0], bg: new THREE.Color(k[1]), fog: k[2], hs: new THREE.Color(k[3]), hg: new THREE.Color(k[4]), hi: k[5], sc: new THREE.Color(k[6]), si: k[7], ex: k[8], dark: k[9] }));
const SKY = { dark: 1, bg: new THREE.Color(), hs: new THREE.Color(), hg: new THREE.Color(), sc: new THREE.Color() };
function applySky(h) {
  let i = 0; while (i < SKYK.length - 2 && h >= SKYK[i + 1].h) i++;
  const a = SKYK[i], b = SKYK[i + 1], t = clamp((h - a.h) / (b.h - a.h), 0, 1), s = t * t * (3 - 2 * t);
  SKY.bg.copy(a.bg).lerp(b.bg, s); scene.background.copy(SKY.bg); scene.fog.color.copy(SKY.bg);
  scene.fog.density = lerp(a.fog, b.fog, s);
  hemi.color.copy(a.hs).lerp(b.hs, s); hemi.groundColor.copy(a.hg).lerp(b.hg, s); hemi.intensity = lerp(a.hi, b.hi, s);
  sun.color.copy(a.sc).lerp(b.sc, s); sun.intensity = lerp(a.si, b.si, s);
  renderer.toneMappingExposure = lerp(a.ex, b.ex, s); SKY.dark = lerp(a.dark, b.dark, s);
  // sun (06-18) and moon (18-06) travel across the sky -> shadows swing around
  const ang = (h >= 6 && h < 18) ? (h - 6) / 12 * Math.PI : ((h + 6) % 24) / 12 * Math.PI;
  sunOff.set(-Math.cos(ang) * 26, 14 + Math.sin(ang) * 22, 12);
}
const phaseOf = (h) => (h >= 20 || h < 5) ? 'night' : h < 7 ? 'dawn' : h < 18 ? 'day' : 'dusk';

// pool of 3 warm lamp lights that hop to the nearest street lamps + the campfire light
const lampLights = [];
for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffc678, 0, 15, 1.6); scene.add(l); lampLights.push(l); }
const fireLight = new THREE.PointLight(0xff8a3c, 0, 17, 1.7); fireLight.position.set(0, 1.2, 0); scene.add(fireLight);

// ground
function makeGroundTexture() {
  const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const g = cv.getContext('2d'); g.fillStyle = '#3b4a35'; g.fillRect(0, 0, s, s);
  const r = mulberry32(7);
  for (let i = 0; i < 3200; i++) {
    const x = r() * s, y = r() * s, v = r();
    g.fillStyle = v < 0.45 ? `rgba(22,32,20,${0.22 + r() * 0.3})` : v < 0.8 ? `rgba(84,104,66,${0.16 + r() * 0.25})` : `rgba(98,80,56,${0.14 + r() * 0.2})`;
    g.fillRect(x, y, 1 + r() * 3, 1 + r() * 4);
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(56, 56);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(230, 230), new THREE.MeshStandardMaterial({ map: makeGroundTexture(), roughness: 1, metalness: 0 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

function radialTexture(inner, outer) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const dirt = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshBasicMaterial({ map: radialTexture('rgba(78,62,44,.9)', 'rgba(78,62,44,0)'), transparent: true, depthWrite: false }));
dirt.rotation.x = -Math.PI / 2; dirt.position.y = 0.015; scene.add(dirt);
const blobTex = radialTexture('rgba(0,0,0,.55)', 'rgba(0,0,0,0)');
const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: false });
const blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
// ------------------------------------------------------------------ geometry baking helpers
// Blender gives many tiny meshes with one material each. For mobile we bake the material colours into
// vertex colours and merge, so a whole zombie is ~15 draw calls and the whole static world is 2.
const MAT_LIT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.05 });
const MAT_GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: true });
const SEE = { uP: { value: new THREE.Vector3() }, uC: { value: new THREE.Vector3() }, uOn: { value: 0 } };
MAT_LIT.onBeforeCompile = (sh) => {
  Object.assign(sh.uniforms, SEE);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGwW;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 gwW = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\ngwW = instanceMatrix * gwW;\n#endif\nvGwW = (modelMatrix * gwW).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGwW; uniform vec3 uP; uniform vec3 uC; uniform float uOn;')
    .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  if (uOn > 0.5 && vGwW.y > 0.75) {
    vec3 ab = uP - uC; float t = clamp(dot(vGwW - uC, ab) / dot(ab, ab), 0.0, 1.0);
    if (t < 0.97) {
      float d = length(vGwW - (uC + ab * t)); float a = 1.0 - smoothstep(1.5, 2.3, d); // clear core, thin dithered rim
      vec2 q = mod(floor(gl_FragCoord.xy), 4.0); int ix = int(q.x) + int(q.y) * 4;
      float bay[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
      if (a > (bay[ix] + 0.5) / 16.0) discard;
    }
  }`);
};
MAT_LIT.customProgramCacheKey = () => 'gw-see';
const isGlow = (m) => m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.01;
function paint(geom, c) {
  const n = geom.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  geom.setAttribute('color', new THREE.BufferAttribute(a, 3));
}
function collect(meshes, relFn, tint) {
  const lit = [], glow = [];
  for (const m of meshes) {
    const g = m.geometry.clone();
    // baked vertex colours (AO / gradients from the Blender kit) are kept; everything else is dropped
    let col = null; const ca = g.attributes.color;
    if (ca) { col = new Float32Array(ca.count * 3); for (let i = 0; i < ca.count; i++) { col[i * 3] = ca.getX(i); col[i * 3 + 1] = ca.getY(i); col[i * 3 + 2] = ca.getZ(i); } }
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(relFn(m));
    const mat = m.material;
    if (isGlow(mat)) { paint(g, mat.emissive.clone().multiplyScalar(mat.emissiveIntensity ?? 1)); glow.push(g); }
    else if (col) {
      if (tint) { const c = new THREE.Color(); for (let i = 0; i < col.length; i += 3) { c.setRGB(col[i], col[i + 1], col[i + 2]); tint(mat.name, c); col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b; } }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3)); lit.push(g);
    } else { const c = mat.color.clone(); if (tint) tint(mat.name, c); paint(g, c); lit.push(g); }
  }
  return { lit: lit.length ? mergeGeometries(lit, false) : null, glow: glow.length ? mergeGeometries(glow, false) : null };
}
function bakeRig(root, { tint = null, cast = false } = {}) {
  const byParent = new Map();
  root.updateMatrixWorld(true);
  root.traverse((o) => { if (o.isMesh) { if (!byParent.has(o.parent)) byParent.set(o.parent, []); byParent.get(o.parent).push(o); } });
  for (const [p, ms] of byParent) {
    const { lit, glow } = collect(ms, (m) => { m.updateMatrix(); return m.matrix; }, tint);
    for (const m of ms) p.remove(m);
    if (lit) { const mesh = new THREE.Mesh(lit, MAT_LIT); mesh.castShadow = cast; p.add(mesh); }
    if (glow) { const mesh = new THREE.Mesh(glow, MAT_GLOW); p.add(mesh); }
  }
  return root;
}

// ------------------------------------------------------------------ assets
let assetsReady = false; // aiming is manual by default (survival feel)
const A = { zombie: null, player: null, props: {}, lamps: [] };
const PROP_COLLIDERS = { // local (x, z, r) in metres
  Prop_Tombstone: [[0, 0, 0.5]], Prop_Obelisk: [[0, 0, 0.5]], Prop_Urn: [[0, 0, 0.45]], Prop_Ledger: [[0, 0.7, 0.5], [0, -0.3, 0.5]], Prop_TombstoneBroken: [[0, 0, 0.5]],
  Prop_DeadTree: [[0, 0, 0.34]], Prop_Crate: [[0, 0, 0.62]], Prop_Barrel: [[0, 0, 0.38]], Prop_BarrelToxic: [[0, 0, 0.38]],
  Prop_Car: [[0, -1.35, 1.05], [0, 0, 1.05], [0, 1.35, 1.05]], Prop_Lamp: [[0, 0, 0.2]],
  Prop_Rock1: [[0, 0, 0.8]], Prop_Rock2: [[0, 0, 0.5]], Prop_Fence: [[-0.9, 0, 0.35], [0, 0, 0.35], [0.9, 0, 0.35]],
  Prop_Crypt: [[-1.15, -0.8, 1.0], [0, -0.8, 1.0], [1.15, -0.8, 1.0], [-1.15, 0.8, 1.0], [0, 0.8, 1.0], [1.15, 0.8, 1.0]],
  Prop_Workbench: [[-0.5, 0, 0.55], [0.5, 0, 0.55]], Prop_Campfire: [[0, 0, 0.55]], Prop_Tent: [[-0.7, 0, 0.8], [0.7, 0, 0.8], [0, 0, 0.8]],
  Prop_Sandbags: [[-0.75, 0, 0.35], [0, 0, 0.35], [0.75, 0, 0.35]], Prop_SupplyBox: [[0, 0, 0.6]], Prop_Duffel: [[0, 0, 0.45]], Prop_Chest: [[0, 0, 0.55]], Prop_Flame: [],
};
const ZTINT = [ // hue/sat/light shifts for zombie variants (skin / shirt)
  null,
  (n, c) => { if (n === 'z_shirt' || n === 'z_shirt2') c.offsetHSL(0.45, 0.05, -0.02); if (n === 'z_skin' || n === 'z_skin2') c.offsetHSL(0.02, -0.12, 0.05); },
  (n, c) => { if (n === 'z_shirt' || n === 'z_shirt2') c.offsetHSL(0.18, 0.05, 0.03); if (n === 'z_skin' || n === 'z_skin2') c.offsetHSL(-0.03, -0.18, 0.08); },
  (n, c) => { if (n === 'z_skin' || n === 'z_skin2') c.offsetHSL(-0.10, 0.10, -0.06); if (n === 'z_shirt') c.offsetHSL(-0.04, -0.1, -0.08); },
];
const ZPROTO = [];
const PROP_CATS = ['nature', 'buildings', 'objects', 'vehicles']; // Blender prop packs (see tools/blender3d/v2); later packs override legacy props.glb names
function bakeProps(scene3, meta, tag) {
  scene3.updateMatrixWorld(true); let n = 0;
  for (const node of scene3.children) {
    if (!/^(Prop_|W_)/.test(node.name)) continue;
    const inv = new THREE.Matrix4().copy(node.matrixWorld).invert();
    const meshes = []; node.traverse((o) => { if (o.isMesh) meshes.push(o); });
    const { lit, glow } = collect(meshes, (m) => new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    const mm = meta && meta.models && meta.models[node.name];
    const cols = mm ? (mm.collider || []).map(([x, y, r]) => [x, -y, r]) : (PROP_COLLIDERS[node.name] || []); // Blender (x, y) -> world (x, -y)
    const t = { name: node.name, lit, glow, colliders: cols, meta: mm || {}, tags: (mm && mm.tags) || [], pack: tag };
    const lamp = node.getObjectByName('Lamp_Light');
    if (lamp) t.lamp = lamp.position.clone();
    A.props[node.name] = t; n++;
  }
  return n;
}
async function loadAssets() {
  const loader = new GLTFLoader();
  // Models are plain .glb files. Hosts that cannot serve .glb (e.g. the artifact viewer) use models/models.json (base64 copies + metadata).
  let b64 = null;
  const isGlb = (buf) => buf && buf.byteLength > 12 && new Uint8Array(buf, 0, 4).join() === '103,108,84,70';
  const unz = (buf) => { if (!buf || buf.byteLength < 4) return buf; const h = new Uint8Array(buf, 0, 2); if (h[0] !== 0x1f || h[1] !== 0x8b) return buf; const u = gunzipSync(new Uint8Array(buf)); return u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength); };
  const packed = async () => { if (!b64) { try { b64 = await (await fetch('models/models.json')).json(); } catch (e) { b64 = {}; } } return b64; };
  let done = 0; const TOTAL = 10; const prog = () => { done++; const b = $('btnStart'); if (b && !assetsReady) b.textContent = `${T().loading} ${Math.min(99, Math.round(done / TOTAL * 100))}%`; };
  const loadGLB = async (name, optional = false) => {
    let buf = null; setTimeout(prog, 0);
    try { const r = await fetch(`models/${name}.glz`); if (r.ok) buf = unz(await r.arrayBuffer()); } catch (e) { /* fall through */ } // gzip-compressed pack
    if (!isGlb(buf)) try { const r = await fetch(`models/${name}.glb`); if (r.ok) buf = await r.arrayBuffer(); } catch (e) { /* fall through */ }
    if (!isGlb(buf)) {
      const pk = await packed(); if (!pk[name]) { if (optional) return null; throw new Error('missing model ' + name); }
      const bin = atob(pk[name]); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); buf = unz(u8.buffer);
    }
    return new Promise((res, rej) => loader.parse(buf, '', res, rej));
  };
  const loadMeta = async (name) => {
    try { const r = await fetch(`models/${name}.json`); if (r.ok) return await r.json(); } catch (e) { /* fall through */ }
    const pk = await packed(); return (pk._meta && pk._meta[name]) || null;
  };
  const legacy = await Promise.all(['zombie', 'player', 'props'].map((n) => loadGLB(n, true)));
  const [zg, pg, rg] = legacy;
  if (rg) bakeProps(rg.scene, null, 'legacy');
  for (const cat of PROP_CATS) { const g = await loadGLB(cat, true); if (g) bakeProps(g.scene, await loadMeta(cat), cat); }
  const wg = await loadGLB('weapons', true); if (wg) { A.weaponMeta = await loadMeta('weapons'); bakeProps(wg.scene, A.weaponMeta, 'weapons'); }
  // characters: new skinned packs (zombies.glb / hero.glb) when present, else the legacy rigid ones
  const zn = await loadGLB('zombies', true), hr = await loadGLB('hero', true);
  A.zmeta = zn ? await loadMeta('zombies') : null; A.hmeta = hr ? await loadMeta('hero') : null;
  if (zn) initZombieSkinned(zn); else if (zg) { A.zombieClips = zg.animations; for (let i = 0; i < ZTINT.length; i++) ZPROTO.push(bakeRig(zg.scene.clone(true), { tint: ZTINT[i] })); }
  if (hr) initHeroSkinned(hr); else if (pg) { A.playerClips = pg.animations; A.playerSrc = pg.scene; A.playerProto = buildPlayerProto(); }
  assetsReady = true;
}

// ------------------------------------------------------------------ world: colliders
const colliders = []; // {x,z,r,kind}
const grid = new Map(); const CELL = 6;
const cellKey = (cx, cz) => cx * 1000 + cz;
function addCollider(c) {
  colliders.push(c);
  const x0 = Math.floor((c.x - c.r) / CELL), x1 = Math.floor((c.x + c.r) / CELL), z0 = Math.floor((c.z - c.r) / CELL), z1 = Math.floor((c.z + c.r) / CELL);
  for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) { const k = cellKey(cx, cz); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(c); }
}
function nearColliders(x, z, r, fn) {
  const x0 = Math.floor((x - r) / CELL), x1 = Math.floor((x + r) / CELL), z0 = Math.floor((z - r) / CELL), z1 = Math.floor((z + r) / CELL);
  for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) { const a = grid.get(cellKey(cx, cz)); if (a) for (const c of a) fn(c); }
}
function pushOut(p, r) {
  nearColliders(p.x, p.z, r + 1.2, (c) => {
    if (c.dead) return;
    const dx = p.x - c.x, dz = p.z - c.z, min = r + c.r, d2 = dx * dx + dz * dz;
    if (d2 < min * min && d2 > 1e-8) { const d = Math.sqrt(d2), k = (min - d) / d; p.x += dx * k; p.z += dz * k; }
  });
  const rl = Math.hypot(p.x, p.z), L = WORLD - 0.4; if (rl > L) { p.x *= L / rl; p.z *= L / rl; }
}

const lampPos = []; const barrels = [];
const rng = mulberry32(1337); const rr = (a, b) => a + rng() * (b - a);
const spots = []; // spacing book-keeping {x,z,r}
const spotFree = (x, z, r) => { for (const s of spots) if (Math.hypot(s.x - x, s.z - z) < s.r + r) return false; return true; };
const tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3();
// Static world props are merged per 22 m chunk (frustum culling works, and a chunk can be rebuilt when a tree is chopped / a rock is mined).
const CHUNK = 22; const chunks = new Map(); const PARTS = []; // PARTS = every placed prop {type,x,z,yaw,scale,on,cols,ch}
function chunkFor(x, z) { const cx = Math.floor(x / CHUNK), cz = Math.floor(z / CHUNK), k = cx * 1000 + cz; let c = chunks.get(k); if (!c) chunks.set(k, c = { parts: [], group: null, dirty: true }); return c; }
const _cm = new THREE.Matrix4();
function rebuildChunk(ch) {
  if (ch.group) { scene.remove(ch.group); ch.group.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); }); ch.group = null; }
  const L = [], G = [];
  for (const p of ch.parts) {
    if (!p.on) continue; const t = A.props[p.type]; if (!t) continue;
    _cm.compose(tmpV.set(p.x, 0, p.z), tmpQ.setFromAxisAngle(UP, p.yaw), tmpS.set(p.scale, p.scale, p.scale));
    if (t.lit) L.push(t.lit.clone().applyMatrix4(_cm)); if (t.glow) G.push(t.glow.clone().applyMatrix4(_cm));
  }
  const grp = new THREE.Group();
  if (L.length) { const m = new THREE.Mesh(mergeGeometries(L, false), MAT_LIT); m.castShadow = true; m.receiveShadow = true; m.geometry.computeBoundingSphere(); grp.add(m); }
  if (G.length) { const m = new THREE.Mesh(mergeGeometries(G, false), MAT_GLOW); m.geometry.computeBoundingSphere(); grp.add(m); }
  for (const g of [...L, ...G]) g.dispose();
  scene.add(grp); ch.group = grp; ch.dirty = false;
}
function flushChunks() { for (const ch of chunks.values()) if (ch.dirty) rebuildChunk(ch); }
function addPartColliders(p) {
  const t = A.props[p.type]; p.cols = []; if (!t || p.noCol) return;
  const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
  for (const [lx, lz, lr] of t.colliders) { const col = { x: p.x + (lx * c + lz * s) * p.scale, z: p.z + (-lx * s + lz * c) * p.scale, r: lr * p.scale, kind: p.type }; addCollider(col); p.cols.push(col); }
}
function setPartType(p, type) { // swap the look of a placed prop (tree -> stump) and its colliders
  for (const c of p.cols || []) c.dead = true;
  p.type = type; p.on = !!A.props[type]; addPartColliders(p); p.ch.dirty = true;
}
function setPartOn(p, on) { p.on = on; for (const c of p.cols || []) c.dead = !on; p.ch.dirty = true; }
function placeStatic(type, x, z, yaw = 0, scale = 1, { collide = true, spacing = 0 } = {}) {
  const t = A.props[type]; if (!t) return null;
  const ch = chunkFor(x, z), p = { type, x, z, yaw, scale, on: true, cols: [], ch, noCol: !collide };
  ch.parts.push(p); ch.dirty = true; PARTS.push(p);
  if (collide) addPartColliders(p);
  if (spacing) spots.push({ x, z, r: spacing });
  if (t.lamp) lampPos.push(new THREE.Vector3(x + (t.lamp.x * Math.cos(yaw) + t.lamp.z * Math.sin(yaw)) * scale, t.lamp.y * scale, z + (-t.lamp.x * Math.sin(yaw) + t.lamp.z * Math.cos(yaw)) * scale));
  return p;
}
function propMesh(type) { // dynamic (non-merged) copy of a prop, shares the baked geometry
  const t = A.props[type]; const g = new THREE.Group(); if (!t) return g; // a missing model never stops the game
  if (t.lit) { const m = new THREE.Mesh(t.lit, MAT_LIT); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  if (t.glow) g.add(new THREE.Mesh(t.glow, MAT_GLOW));
  return g;
}
function addBarrel(x, z) {
  const g = propMesh(firstProp(['Prop_Barrel_Toxic', 'Prop_BarrelToxic'])); g.position.set(x, 0, z); scene.add(g);
  const c = { x, z, r: 0.4, kind: 'barrel', hp: 3, obj: g, dead: false };
  addCollider(c); barrels.push(c); spots.push({ x, z, r: 1.1 });
}


// ------------------------------------------------------------------ balance table (one place to tune the economy)
const DAY_LEN = parseFloat(Q.get('daylen')) || 600; // real seconds for 24 in-game hours
const START_H = Q.has('hour') ? parseFloat(Q.get('hour')) : 7.5;
const CFG = {
  hungerH: 1.7, thirstH: 3.3, energyH: 1.3,          // need drain per in-game hour (0-100 scale)
  sleepGain: 12, sleepHp: 3.5, sleepSpeed: 1.3, sleepDrain: 0.6,       // while sleeping: energy/hour, hp/hour, game-hours per real second
  starve: 0.25, dehydrate: 0.35, exhaust: 0.1,         // hp per second when a need is at zero
  fuelPerWood: 3, fuelMax: 12, fireHeal: 0.7,           // campfire: hours per wood, tank, hp/s when resting by it
  respawnH: 30, nodeRespawnH: 48, corpseH: 24, repairLoss: 0.06, repairFloor: 0.45,                       // containers and forage nodes refill after this many in-game hours
  bagBase: 8, bagUp: 4, waterRefillH: 8, waterMax: 3,
  autosave: 8,
};
const SD = 24 / DAY_LEN; // game hours per real second

// ------------------------------------------------------------------ items (bag stacks)
const ITEM = {
  wood: { ar: 'حطب', en: 'Wood', st: 10, col: '#b9824a' },
  stone: { ar: 'حجر', en: 'Stone', st: 10, col: '#9a9a96' },
  flint: { ar: 'صوّان', en: 'Flint', st: 6, col: '#6e7782' },
  fiber: { ar: 'ألياف نباتية', en: 'Plant fibre', st: 12, col: '#a9b86a' },
  rope: { ar: 'حبل', en: 'Rope', st: 4, col: '#c8a86a' },
  clay: { ar: 'طين', en: 'Clay', st: 6, col: '#b9704a' },
  hide: { ar: 'جلد', en: 'Hide', st: 4, col: '#8a5a3a' },
  scrap: { ar: 'خردة', en: 'Scrap', st: 10, col: '#9aa6b3' },
  cloth: { ar: 'قماش', en: 'Cloth', st: 10, col: '#e2d6b8' },
  nails: { ar: 'مسامير', en: 'Nails', st: 20, col: '#8a929c' },
  ammo: { ar: 'ذخيرة', en: 'Ammo', st: 12, col: '#e5c15a' },
  can: { ar: 'معلّبات', en: 'Canned food', st: 4, col: '#d98b3a', use: { hunger: 38 } },
  dates: { ar: 'تمر', en: 'Dates', st: 6, col: '#8a5230', use: { hunger: 9, thirst: 2 } },
  berries: { ar: 'توت بري', en: 'Wild berries', st: 6, col: '#b0305a', use: { hunger: 5, thirst: 3 }, life: 24 },
  mushroom: { ar: 'فطر نيء', en: 'Raw mushroom', st: 6, col: '#c9a07a', use: { hunger: 3, hp: -10 }, life: 24 },
  mushroom_cooked: { ar: 'فطر مشوي', en: 'Grilled mushroom', st: 6, col: '#a8794a', use: { hunger: 9 }, life: 30 },
  egg: { ar: 'بيض', en: 'Egg', st: 4, col: '#efe3c6', use: { hunger: 8 }, life: 72 },
  honey: { ar: 'عسل بري', en: 'Wild honey', st: 3, col: '#e8a92a', use: { hunger: 14, hp: 10 } },
  meat_raw: { ar: 'لحم نيء', en: 'Raw meat', st: 3, col: '#d86a6a', use: { hunger: 12, hp: -8 }, life: 12 },
  meat_cooked: { ar: 'لحم مشوي', en: 'Grilled meat', st: 3, col: '#b5683a', use: { hunger: 35, hp: 6 }, life: 30 },
  rotten: { ar: 'طعام فاسد', en: 'Spoiled food', st: 6, col: '#6b7048', use: { hunger: 3, hp: -12 } },
  water_dirty: { ar: 'ماء غير نظيف', en: 'Dirty water', st: 3, col: '#8a8f55', use: { thirst: 25, hp: -6 } },
  water_clean: { ar: 'ماء نظيف', en: 'Clean water', st: 3, col: '#6fc3ff', use: { thirst: 45 } },
  herb: { ar: 'أعشاب طبية', en: 'Medicinal herb', st: 6, col: '#6fae5a' },
  bandage: { ar: 'ضمادة', en: 'Bandage', st: 5, col: '#f1efe6', use: { hp: 16, time: 0.9 } },
  medkit: { ar: 'علبة إسعاف', en: 'Medkit', st: 2, col: '#e5504a', use: { hp: 45, time: 1.5 } },
  snare: { ar: 'فخ', en: 'Snare', st: 3, col: '#b79a62' },
};
const itemName = (id) => ITEM[id][lang];
const useHint = (id) => { const u = ITEM[id].use; if (!u) return ''; const p = []; if (u.hunger) p.push(`${tr('جوع', 'food')} +${u.hunger}`); if (u.thirst) p.push(`${tr('عطش', 'water')} +${u.thirst}`); if (u.hp) p.push(`${tr('صحة', 'hp')} ${u.hp > 0 ? '+' : ''}${u.hp}`); return p.join(' · '); };

// generic stack lists (the bag and the storage chest share these). Perishables carry an expiry hour `ex` (game hours, sleep counts).
function stackAdd(list, cap, id, n, ex) {
  const st = ITEM[id].st, life = ITEM[id].life; let left = n; const e = ex != null ? ex : life ? S.totalH + life : null;
  for (const s of list) if (s.id === id && s.n < st && left > 0) { const k = Math.min(st - s.n, left); if (life && e != null) s.ex = ((s.ex != null ? s.ex : e) * s.n + e * k) / (s.n + k); s.n += k; left -= k; }
  while (left > 0 && list.length < cap) { const k = Math.min(st, left); const s = { id, n: k }; if (life) s.ex = e; list.push(s); left -= k; }
  return n - left;
}
function stackTake(list, id, n) {
  let left = n;
  for (let i = list.length - 1; i >= 0 && left > 0; i--) { const s = list[i]; if (s.id !== id) continue; const k = Math.min(s.n, left); s.n -= k; left -= k; if (s.n <= 0) list.splice(i, 1); }
  return n - left;
}
const stackCount = (list, id) => list.reduce((a, s) => a + (s.id === id ? s.n : 0), 0);
const hasAll = (cost) => Object.keys(cost).every((k) => bagCount(k) >= cost[k]);
const costHtml = (cost) => Object.keys(cost).map((k) => { const h = bagCount(k); return `<b class="${h >= cost[k] ? 'ok' : 'no'}">${itemName(k)} ${h}/${cost[k]}</b>`; }).join(' · ');
function spoilCheck() { // perishable stacks turn into spoiled food
  for (const list of [S.bag, S.base.store]) for (const s of list) if (s.ex != null && S.totalH >= s.ex) { const was = s.id; s.id = 'rotten'; delete s.ex; if (list === S.bag) toast(tr(`فسد: ${itemName(was)}`, `Spoiled: ${itemName(was)}`), 'bad'); }
}

// ------------------------------------------------------------------ recipes and upgrade costs
const RST = { hand: ['بدون ورشة', 'By hand'], fire: ['عند النار', 'At the campfire'], grill: ['الفرن الطيني', 'Clay oven'], bench1: ['الورشة مستوى 1', 'Workbench L1'], bench2: ['الورشة مستوى 2', 'Workbench L2'], bench3: ['الورشة مستوى 3', 'Workbench L3'] };
const RECIPES = [
  { id: 'rope', st: 'hand', ar: 'حبل', en: 'Rope', dar: 'من 3 ألياف نباتية', den: 'Twisted from 3 plant fibres', cost: { fiber: 3 }, out: { i: 'rope', n: 1 } },
  { id: 'stone_axe', st: 'hand', ar: 'فأس حجري', en: 'Stone axe', dar: 'يقطع الأشجار. يتلف مع الاستعمال', den: 'Fells trees. Wears out', cost: { wood: 2, stone: 2, fiber: 1 }, out: { w: 'stone_axe' } },
  { id: 'stone_pick', st: 'hand', ar: 'معول حجري', en: 'Stone pick', dar: 'يكسر الصخور ويحفر الطين', den: 'Breaks rock, digs clay', cost: { wood: 2, stone: 3, fiber: 1 }, out: { w: 'stone_pick' } },
  { id: 'knife', st: 'hand', ar: 'سكين صوّان', en: 'Flint knife', dar: 'يقطع الأعشاب ويسلخ الصيد', den: 'Cuts plants and skins game', cost: { wood: 1, flint: 1, fiber: 1 }, out: { w: 'knife' } },
  { id: 'stick', st: 'hand', ar: 'عصا', en: 'Stick', dar: 'سلاح بدائي. تتكسر بسرعة', den: 'A crude weapon. Breaks fast', cost: { wood: 2 }, out: { w: 'stick' } },
  { id: 'spear', st: 'hand', ar: 'رمح', en: 'Spear', dar: 'مدى طويل، ضربة مستقيمة', den: 'Long reach, narrow thrust', cost: { wood: 3, flint: 1, fiber: 1 }, out: { w: 'spear' } },
  { id: 'bandage', st: 'hand', ar: 'ضمادة', en: 'Bandage', dar: 'من قماش. تعالج قليل', den: 'Made from cloth. Heals a little', cost: { cloth: 1 }, out: { i: 'bandage', n: 1 } },
  { id: 'bandage_herb', st: 'hand', ar: 'ضمادة أعشاب', en: 'Herbal bandage', dar: 'أعشاب وليف بدل القماش', den: 'Herbs and fibre instead of cloth', cost: { herb: 2, fiber: 1 }, out: { i: 'bandage', n: 1 } },
  { id: 'snare', st: 'hand', ar: 'فخ أرانب', en: 'Rabbit snare', dar: 'ضعه قرب آثار الأرانب وارجع بكرة', den: 'Set it by rabbit tracks, check at dawn', cost: { rope: 1, wood: 2, stone: 1 }, out: { i: 'snare', n: 1 } },
  { id: 'boil', st: 'fire', ar: 'غلي الماء', en: 'Boil water', dar: 'عند النار المشتعلة (يحرق نص ساعة وقود)', den: 'Needs a lit campfire (burns 0.5 h of fuel)', cost: { water_dirty: 1 }, out: { i: 'water_clean', n: 1 } },
  { id: 'grill', st: 'grill', ar: 'شوي اللحم', en: 'Grill meat', dar: 'في الفرن الطيني والنار مشتعلة', den: 'In the clay oven, fire lit', cost: { meat_raw: 1 }, out: { i: 'meat_cooked', n: 1 } },
  { id: 'grill_mushroom', st: 'grill', ar: 'شوي الفطر', en: 'Grill mushroom', dar: 'الفطر النيء سام. اشويه', den: 'Raw mushrooms are poison. Cook them', cost: { mushroom: 1 }, out: { i: 'mushroom_cooked', n: 1 } },
  { id: 'nails_hand', st: 'hand', ar: 'مسامير (باليد)', en: 'Nails (by hand)', dar: 'تعدّل الخردة بحجر', den: 'Straighten scrap with a stone', cost: { scrap: 2, stone: 1 }, out: { i: 'nails', n: 2 } },
  { id: 'nails', st: 'bench1', ar: 'مسامير', en: 'Nails', dar: 'خردة تتحول مسامير (أكثر من اليد)', den: 'Scrap into nails (more than by hand)', cost: { scrap: 2 }, out: { i: 'nails', n: 4 } },
  { id: 'bat', st: 'bench1', ar: 'مضرب مسامير', en: 'Nail bat', dar: 'ضربة قوية وتدفع الزومبي', den: 'Heavy hits that shove them back', cost: { wood: 4, nails: 5 }, out: { w: 'bat' } },
  { id: 'bag', st: 'bench1', once: 'bagUp', ar: 'حقيبة جلد', en: 'Hide bag', dar: '+4 خانات في الشنطة', den: '+4 bag slots', cost: { hide: 2, rope: 2, cloth: 2 }, out: { bag: 1 } },
  { id: 'axe', st: 'bench2', ar: 'فأس حديد', en: 'Iron axe', dar: 'يقطع أسرع ويتحمل', den: 'Chops twice as fast, lasts longer', cost: { scrap: 6, wood: 3, rope: 1 }, out: { w: 'axe' } },
  { id: 'pickaxe', st: 'bench2', ar: 'معول حديد', en: 'Pickaxe', dar: 'يكسر الصخر بسرعة', den: 'Breaks rock fast', cost: { scrap: 6, wood: 3, rope: 1 }, out: { w: 'pickaxe' } },
  { id: 'medkit', st: 'bench2', ar: 'علبة إسعاف', en: 'Medkit', dar: 'من 4 ضمادات', den: 'Built from 4 bandages', cost: { bandage: 4, scrap: 3 }, out: { i: 'medkit', n: 1 } },
  { id: 'machete', st: 'bench3', ar: 'ساطور', en: 'Machete', dar: 'سريع وقوي ويتحمل', den: 'Fast, strong and durable', cost: { scrap: 10, wood: 2, rope: 1 }, out: { w: 'machete' } },
];
const UPG = {
  fire: { wood: 5, stone: 4 },
  bench: [{ wood: 12, stone: 6, rope: 2, scrap: 3 }, { wood: 20, stone: 10, scrap: 10, nails: 8, rope: 3, cloth: 4 }, { wood: 30, stone: 14, scrap: 24, nails: 16, rope: 4, cloth: 8, hide: 2 }],
  tent: [{ cloth: 5, wood: 4, rope: 2 }, { cloth: 6, wood: 4, nails: 2, hide: 1 }],
  grill: { clay: 6, stone: 4, wood: 2 }, storage: { wood: 10, nails: 4, rope: 1 }, sand: { cloth: 1, wood: 2 },
};
const REPAIR_RATE = [10, 16, 26]; // weapon durability restored per scrap, by workbench level
const playH = () => S.play / (DAY_LEN / 24); // game hours of real play (sleeping does not count: timers cannot be farmed by sleeping)

// ------------------------------------------------------------------ loot containers
const TIER = { common: 0xcfd6dd, uncommon: 0x7be08a, rare: 0x6fb4ff, epic: 0xffc24d };
const CKIND = { // search time (s), prop candidates, collider radius, ring tier, ring size, respawn (play hours)
  crate: { need: 1.2, prop: ['Prop_Crate_Wood_A', 'Prop_Crate_Wood_B', 'Prop_Crate_Wood_C'], cr: 0.62, tier: 'common', ring: 1.0, ar: 'صندوق', en: 'Crate', resp: 72 },
  bag: { need: 0.9, prop: ['Prop_Duffel_Bag', 'Prop_Suitcase_A', 'Prop_Suitcase_B', 'Prop_Backpack_Ground', 'Prop_Toolbox_Red'], cr: 0.45, tier: 'uncommon', ring: 0.8, ar: 'شنطة', en: 'Duffel bag', resp: 96 },
  cabinet: { need: 1.3, prop: ['Prop_Cabinet_Metal', 'Prop_Wardrobe_Wood', 'Prop_Dresser', 'Prop_Locker'], cr: 0.6, tier: 'common', ring: 1.0, ar: 'خزانة', en: 'Cabinet', resp: 96 },
  fridge: { need: 1.3, prop: ['Prop_Fridge_Old', 'Prop_Cooler_Box'], cr: 0.6, tier: 'common', ring: 1.0, ar: 'ثلاجة', en: 'Fridge', resp: 96 },
  medcab: { need: 1.4, prop: ['Prop_Medical_Cabinet', 'Prop_First_Aid_Box'], cr: 0.55, tier: 'uncommon', ring: 1.0, ar: 'خزانة طبية', en: 'Medical cabinet', resp: 144 },
  supply: { need: 1.6, prop: ['Prop_Crate_Supply'], cr: 0.6, tier: 'rare', ring: 1.0, ar: 'صندوق إمداد', en: 'Supply box', resp: 168 },
  chest: { need: 1.8, prop: ['Prop_Chest', 'Prop_Safe'], cr: 0.55, tier: 'epic', ring: 1.0, ar: 'صندوق المقبرة', en: 'Crypt chest', resp: 240 },
  police: { need: 2.2, prop: ['Prop_Crate_Military'], cr: 0.6, tier: 'epic', ring: 1.1, ar: 'صندوق الشرطة', en: 'Police crate', resp: 96, gated: true },
  car: { need: 1.5, prop: null, cr: 1.4, tier: 'common', ring: 1.9, ar: 'سيارة', en: 'Wreck', resp: 120 },
  remains: { need: 0.6, prop: ['Prop_Backpack_Ground', 'Prop_Duffel_Bag'], cr: 0.45, tier: 'uncommon', ring: 0.8, ar: 'جثة ناجٍ', en: 'Survivor remains', resp: null },
  start: { need: 0.4, prop: ['Prop_Crate_Wood_B'], cr: 0.62, tier: 'epic', ring: 1.0, ar: 'صندوق قديم', en: 'Old crate', resp: null },
  corpse: { need: 0.5, prop: ['Prop_Duffel_Bag', 'Prop_Duffel'], cr: 0.45, tier: 'epic', ring: 1.0, ar: 'أغراضك', en: 'Your gear', resp: null },
};
// [item, chance, min, max]. A full sweep of the whole map gives ~50 items and NO ammo. w = [chance, [[weapon, weight]...]], mn = minimum play minutes, fb = fallback
const LOOT = {
  crate: { e: [['scrap', 0.14, 1, 1], ['cloth', 0.20, 1, 1], ['nails', 0.14, 2, 3], ['rope', 0.08, 1, 1], ['flint', 0.08, 1, 1], ['dates', 0.08, 1, 2], ['water_dirty', 0.08, 1, 1], ['can', 0.03, 1, 1], ['bandage', 0.04, 1, 1]], fb: ['stone', 'wood', 'fiber'] },
  bag: { e: [['cloth', 0.45, 1, 2], ['dates', 0.15, 1, 2], ['bandage', 0.12, 1, 1], ['can', 0.08, 1, 1], ['water_dirty', 0.10, 1, 1], ['rope', 0.06, 1, 1], ['flint', 0.05, 1, 1], ['medkit', 0.015, 1, 1]], mn: { medkit: 60 }, fb: ['cloth'] },
  cabinet: { e: [['can', 0.22, 1, 2], ['dates', 0.25, 1, 3], ['water_dirty', 0.15, 1, 1], ['cloth', 0.25, 1, 1], ['bandage', 0.15, 1, 1], ['honey', 0.04, 1, 1], ['rope', 0.05, 1, 1], ['nails', 0.10, 2, 3]], fb: ['cloth'] },
  fridge: { e: [['can', 0.30, 1, 2], ['water_clean', 0.20, 1, 1], ['dates', 0.10, 1, 2], ['rotten', 0.35, 1, 2]], fb: ['rotten'] },
  medcab: { e: [['bandage', 0.55, 1, 2], ['medkit', 0.10, 1, 1], ['water_clean', 0.10, 1, 1], ['can', 0.05, 1, 1], ['herb', 0.15, 1, 2], ['honey', 0.05, 1, 1]], mn: { medkit: 30 }, fb: ['herb'] },
  car: { e: [['scrap', 0.55, 1, 3], ['nails', 0.30, 2, 4], ['rope', 0.06, 1, 1], ['can', 0.06, 1, 1], ['bandage', 0.08, 1, 1], ['water_dirty', 0.06, 1, 1]], w: [0.02, [['bat', 1]]], fb: ['scrap'] },
  supply: { e: [['can', 0.45, 1, 2], ['water_clean', 0.35, 1, 1], ['bandage', 0.35, 1, 2], ['scrap', 0.35, 2, 3], ['nails', 0.25, 3, 5], ['rope', 0.15, 1, 1], ['medkit', 0.08, 1, 1]], mn: { medkit: 45 }, w: [0.06, [['axe', 2], ['machete', 1]]], fb: ['scrap'] },
  chest: { e: [['scrap', 0.60, 2, 4], ['cloth', 0.50, 2, 3], ['nails', 0.40, 3, 6], ['bandage', 0.40, 1, 3], ['can', 0.35, 1, 2], ['medkit', 0.20, 1, 1], ['honey', 0.15, 1, 1]], w: [0.25, [['axe', 12], ['machete', 10], ['katana', 3]]], fb: ['scrap'] },
  remains: { e: [['cloth', 0.40, 1, 2], ['rope', 0.12, 1, 1], ['scrap', 0.25, 1, 2], ['can', 0.15, 1, 1], ['bandage', 0.20, 1, 1]], w: [0.05, [['bat', 1]]], fb: ['cloth'] },
  police: { e: [['scrap', 0.40, 2, 3], ['nails', 0.30, 3, 5], ['bandage', 0.40, 1, 2], ['can', 0.30, 1, 2], ['water_clean', 0.25, 1, 1], ['medkit', 0.10, 1, 1]], fb: ['scrap'] },
};
const gunsUnlocked = () => S.play / 60 >= 90 && S.day >= 6;
function rollLoot(c) {
  if (c.fixed) return c.fixed.map((x) => ({ ...x }));
  const L = LOOT[c.kind], out = [], pm = S.play / 60; if (!L) return out;
  for (const [id, p, a, b] of L.e) { if (L.mn && L.mn[id] && pm < L.mn[id]) continue; if (Math.random() < p) out.push({ t: 'item', id, n: irand(a, b) }); }
  const w = L.w;
  if (w && Math.random() < w[0]) { let t = Math.random() * w[1].reduce((s, q) => s + q[1], 0), id = w[1][0][0]; for (const q of w[1]) { t -= q[1]; if (t <= 0) { id = q[0]; break; } } out.push({ t: 'weapon', id, dur: Math.max(6, Math.round(WDEF[id].dur * rand(0.45, 0.9))) }); }
  if (c.kind === 'police') { // the only source of firearms: rare, and a pity roll guarantees one after 8 openings
    const g = S.pity || 0;
    if (Math.random() < 0.04 || g >= 7) { S.pity = 0; out.push({ t: 'weapon', id: 'pistol', dur: Math.round(WDEF.pistol.dur * rand(0.4, 0.65)) }); out.push({ t: 'item', id: 'ammo', n: 3 }); }
    else { S.pity = g + 1; if (Math.random() < 0.10) out.push({ t: 'item', id: 'ammo', n: irand(2, 4) }); }
  }
  if (!out.length) out.push({ t: 'item', id: pick(L.fb), n: 1 });
  return out;
}

const containers = [];
const ringGeo = new THREE.RingGeometry(0.78, 1.0, 28).rotateX(-Math.PI / 2);
const ringMats = {}; for (const k of Object.keys(TIER)) ringMats[k] = new THREE.MeshBasicMaterial({ color: TIER[k], transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false, fog: false });
const MAT_LOOTED = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x6a6a6a, roughness: 0.95 });
function setGrey(g, on) { g.traverse((o) => { if (!o.isMesh) return; if (on && o.material === MAT_LIT) o.material = MAT_LOOTED; else if (!on && o.material === MAT_LOOTED) o.material = MAT_LIT; }); }
function addContainer(kind, x, z, yaw = 0, opts = {}) {
  const K = CKIND[kind]; let obj = null, col = null; const cands = K.prop ? K.prop.filter(ensureProp) : []; const pn = cands.length ? cands[Math.floor(rng() * cands.length)] : null;
  if (pn) {
    obj = propMesh(pn); obj.position.set(x, 0, z); obj.rotation.y = yaw; scene.add(obj);
    col = { x, z, r: K.cr, kind: 'container' }; addCollider(col);
  }
  const ring = new THREE.Mesh(ringGeo, ringMats[K.tier]); ring.position.set(x, 0.06, z); ring.scale.setScalar(K.ring); scene.add(ring);
  const c = { kind, K, x, z, obj, col, ring, looted: false, revealed: false, items: null, prog: 0, respH: 0, noised: false, respawn: opts.respawn !== false && K.resp != null, locked: false, fixed: opts.fixed || null, dyn: !!opts.dyn, sr: K.cr + 1.5 };
  containers.push(c); if (!opts.dyn) spots.push({ x, z, r: K.cr + 0.8 });
  return c;
}
function setLooted(c, on) {
  c.looted = on; c.ring.visible = !on && !c.locked; c.prog = 0; c.noised = false;
  if (c.obj) setGrey(c.obj, on);
  if (on) c.respH = playH() + (c.K.resp || 0) * (0.9 + Math.random() * 0.3); else { c.revealed = false; c.items = null; }
}
function removeContainer(c) {
  scene.remove(c.ring); if (c.obj) scene.remove(c.obj); if (c.col) c.col.dead = true;
  const i = containers.indexOf(c); if (i >= 0) containers.splice(i, 1);
}
const cname = (c) => c.K[lang];


// ------------------------------------------------------------------ small JS-built props (no crosses anywhere)
const _mc = {};
const mcol = (hex, em = 0) => _mc[hex + '|' + em] || (_mc[hex + '|' + em] = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.8, metalness: 0.1, emissive: em ? hex : 0x000000, emissiveIntensity: em }));
function bx(w, h, d, x, y, z, hex, em = 0, ry = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mcol(hex, em)); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; return m; }
function mergedBoxes(list) { // [w,h,d,x,y,z,rotY,rotZ,colour] -> one vertex-coloured geometry
  const q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3();
  const gs = list.map(([w, h, d, x, y, z, ry, rz, col]) => {
    const g = new THREE.BoxGeometry(w, h, d); g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().compose(v.set(x, y, z), q.setFromEuler(e.set(0, ry || 0, rz || 0)), s)); paint(g, new THREE.Color(col)); return g;
  });
  return mergeGeometries(gs, false);
}
function makeGrill() {
  const g = new THREE.Group();
  for (const [x, z] of [[-0.4, -0.22], [0.4, -0.22], [-0.4, 0.22], [0.4, 0.22]]) g.add(bx(0.06, 0.6, 0.06, x, 0.3, z, 0x3a3d42));
  g.add(bx(0.95, 0.12, 0.5, 0, 0.5, 0, 0x1a1210)); g.add(bx(0.98, 0.05, 0.55, 0, 0.62, 0, 0x2a2c30));
  for (let i = -3; i <= 3; i++) g.add(bx(0.025, 0.025, 0.5, i * 0.14, 0.66, 0, 0x8a9099));
  const coal = bx(0.8, 0.03, 0.4, 0, 0.56, 0, 0xff5a1a, 1.2); coal.name = 'coal'; g.add(coal);
  return g;
}
function makeBenchExtra() { // grows with workbench level: [] , L2 toolbox + vise, L3 anvil block + lamp
  const g2 = new THREE.Group(), g3 = new THREE.Group();
  g2.add(bx(0.5, 0.22, 0.3, -0.3, 1.0, 0.05, 0xb53a2a), bx(0.5, 0.04, 0.32, -0.3, 1.13, 0.05, 0x8a2a20), bx(0.18, 0.2, 0.2, 0.55, 1.0, -0.05, 0x40454c));
  g3.add(bx(0.4, 0.3, 0.26, 1.35, 0.15, 0.1, 0x3a3d42), bx(0.5, 0.1, 0.3, 1.35, 0.33, 0.1, 0x5a5f66), bx(0.12, 0.2, 0.12, 0.2, 1.06, -0.25, 0x30343a), bx(0.22, 0.12, 0.22, 0.2, 1.24, -0.25, 0xffd27a, 1.4));
  return [g2, g3];
}

// ------------------------------------------------------------------ build the map
const risePts = []; // grave positions zombies climb out of at night
const BASE = { bench: { x: 4.5, z: -1.6, yaw: -0.25 }, tent: { x: -5, z: -3, yaw: 0.35 }, grill: { x: -2.2, z: -2.9, yaw: 0.2 }, store: { x: 3.4, z: -4.6, yaw: -0.4 }, barrel: { x: -3.1, z: 0.4 }, flame: null, sand: [], x: 0, z: 0 };
const SITES = []; // things you can walk up to and press the action button on
function placeDyn(type, x, z, yaw, scale = 1) { // a movable (non-merged) prop with its own colliders
  const g = propMesh(type); g.position.set(x, 0, z); g.rotation.y = yaw; g.scale.setScalar(scale); scene.add(g);
  const t = A.props[type] || { colliders: [] }, c = Math.cos(yaw), s = Math.sin(yaw), cols = [];
  for (const [lx, lz, lr] of t.colliders) { const col = { x: x + (lx * c + lz * s) * scale, z: z + (-lx * s + lz * c) * scale, r: lr * scale, kind: type }; addCollider(col); cols.push(col); }
  spots.push({ x, z, r: 1.5 });
  return { obj: g, cols };
}
const ghostMat = new THREE.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: 0.12, depthWrite: false, toneMapped: false, fog: false });
const ghostBox = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), ghostMat); m.position.set(x, y, z); return m; };
// ------------------------------------------------------------------ fallback props (plain boxes) used when a Blender model is missing
const Bx = (w, h, d, x, y, z, col, ry = 0, rz = 0) => [w, h, d, x, y, z, ry, rz, col];
function fbReg(name, b, c = []) { A.props[name] = { name, lit: mergedBoxes(b), glow: null, colliders: c, meta: {}, tags: [], pack: 'js' }; }
const fbTree = (h, w, cols, wide) => { const b = [Bx(w, h, w, 0, h / 2, 0, '#5a4330'), Bx(w * 0.7, h * 0.3, w * 0.7, 0.1, h * 0.85, 0.05, '#4f3a29', 0.5)]; wide.forEach(([cw, ch, x, y, z], i) => b.push(Bx(cw, ch, cw * 0.9, x, y, z, cols[i % cols.length], i * 0.7))); return b; };
const fbRock = (s, col) => [Bx(s, s * 0.7, s * 0.85, 0, s * 0.35, 0, col, 0.4), Bx(s * 0.7, s * 0.55, s * 0.6, s * 0.2, s * 0.8, -s * 0.1, col, -0.5), Bx(s * 0.45, s * 0.4, s * 0.5, -s * 0.3, s * 0.2, s * 0.35, '#7b7e80', 1.0)];
const fbGrass = (h, cols, n = 8) => { const b = []; for (let i = 0; i < n; i++) { const a = i * 2.4; b.push(Bx(0.05, h * (0.7 + (i % 3) * 0.15), 0.05, Math.cos(a) * 0.2, h * 0.4, Math.sin(a) * 0.2, cols[i % cols.length], a, (i % 2 ? 0.25 : -0.25))); } return b; };
const FBP = {
  Prop_Branch_Pile: () => [[Bx(0.9, 0.05, 0.05, 0, 0.05, 0, '#6b4a2b', 0.2), Bx(0.8, 0.05, 0.05, 0.05, 0.1, 0.08, '#7a5532', 0.38), Bx(0.7, 0.045, 0.045, -0.05, 0.14, -0.07, '#5e4026', 0.05), Bx(0.5, 0.04, 0.04, 0.1, 0.18, 0, '#7a5532', 0.5)], []],
  Prop_Stone_Pile: () => [[Bx(0.3, 0.18, 0.26, 0, 0.09, 0, '#8d8f90', 0.4), Bx(0.22, 0.14, 0.2, 0.25, 0.07, 0.1, '#7b7e80', -0.3), Bx(0.2, 0.12, 0.18, -0.2, 0.06, 0.15, '#9a9c9c', 0.8), Bx(0.16, 0.1, 0.16, 0.05, 0.2, -0.1, '#85888a', 1.1)], []],
  Prop_Fiber_Plant: () => [fbGrass(0.8, ['#7f9a45', '#93ad53', '#6f8a3c']), []],
  Prop_TallGrass_A: () => [fbGrass(1.0, ['#8aa04a', '#a3b45e']), []], Prop_TallGrass_B: () => [fbGrass(0.9, ['#7f9a45', '#98a850'], 10), []], Prop_TallGrass_C: () => [fbGrass(1.15, ['#93a34f', '#7a9040'], 7), []],
  Prop_Reeds: () => [fbGrass(1.5, ['#9aa55a', '#86954a', '#b3b070'], 10), []],
  Prop_Clay_Deposit: () => [[Bx(1.0, 0.22, 0.8, 0, 0.11, 0, '#b5683f', 0.3), Bx(0.7, 0.2, 0.55, 0.1, 0.3, 0, '#c47a4c', -0.2), Bx(0.4, 0.14, 0.35, -0.2, 0.44, 0.05, '#a85d37', 0.7)], []],
  Prop_Herb_Plant: () => [[...fbGrass(0.5, ['#5f9a4a', '#74ae58'], 6), Bx(0.07, 0.07, 0.07, 0.05, 0.55, 0, '#b88ad8'), Bx(0.07, 0.07, 0.07, -0.1, 0.45, 0.08, '#d8b0e8')], []],
  Prop_Aloe: () => [fbGrass(0.6, ['#5f9a6a', '#4f8a5a'], 7), []],
  Prop_Bush_Berry: () => [[Bx(0.9, 0.5, 0.8, 0, 0.3, 0, '#4a7a38', 0.2), Bx(0.6, 0.4, 0.6, 0.2, 0.55, 0.05, '#5a8a42', 0.9), Bx(0.07, 0.07, 0.07, 0.3, 0.5, 0.35, '#b0305a'), Bx(0.07, 0.07, 0.07, -0.25, 0.45, 0.35, '#c03a68'), Bx(0.07, 0.07, 0.07, 0.1, 0.7, 0.3, '#a02850'), Bx(0.07, 0.07, 0.07, -0.35, 0.3, -0.3, '#b0305a')], [[0, 0, 0.5]]],
  Prop_Mushrooms_Red: () => [[Bx(0.06, 0.18, 0.06, 0, 0.09, 0, '#e8dcc8'), Bx(0.22, 0.07, 0.22, 0, 0.2, 0, '#c4382e'), Bx(0.05, 0.12, 0.05, 0.2, 0.06, 0.1, '#e8dcc8'), Bx(0.16, 0.06, 0.16, 0.2, 0.14, 0.1, '#d4483a')], []],
  Prop_Mushrooms_Brown: () => [[Bx(0.07, 0.2, 0.07, 0, 0.1, 0, '#d8c8a8'), Bx(0.26, 0.07, 0.26, 0, 0.22, 0, '#8a6038'), Bx(0.05, 0.12, 0.05, -0.2, 0.06, 0.12, '#d8c8a8'), Bx(0.17, 0.06, 0.17, -0.2, 0.14, 0.12, '#9a7044')], []],
  Prop_Pond: () => [[Bx(5.4, 0.05, 5.4, 0, 0.03, 0, '#3b7fa6', 0), Bx(5.4, 0.05, 5.4, 0, 0.035, 0, '#3b7fa6', 0.52), Bx(5.4, 0.05, 5.4, 0, 0.04, 0, '#3b7fa6', 1.05), ...Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return Bx(0.55, 0.22, 0.5, Math.cos(a) * 3.05, 0.1, Math.sin(a) * 3.05, '#8a8478', a + 0.4); })], []],
  Prop_Puddle: () => [[Bx(1.9, 0.04, 1.9, 0, 0.025, 0, '#3f7a95', 0.3), Bx(1.6, 0.04, 1.6, 0, 0.03, 0, '#4a86a0', 0.9)], []],
  Prop_Well: () => [[...Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return Bx(0.45, 0.7, 0.3, Math.cos(a) * 0.8, 0.35, Math.sin(a) * 0.8, '#8d8a82', a); }), Bx(0.08, 1.8, 0.08, -0.8, 0.9, 0, '#5a4330'), Bx(0.08, 1.8, 0.08, 0.8, 0.9, 0, '#5a4330'), Bx(2.0, 0.08, 0.1, 0, 1.8, 0, '#6b4a2b')], [[0, 0, 1.0]]],
  Prop_Stump_A: () => [[Bx(0.8, 0.45, 0.8, 0, 0.22, 0, '#6a5038'), Bx(0.8, 0.45, 0.8, 0, 0.22, 0, '#5e4631', 0.78)], [[0, 0, 0.5]]],
  Prop_Stump_B: () => [[Bx(0.6, 0.35, 0.6, 0, 0.17, 0, '#6a5038'), Bx(0.6, 0.35, 0.6, 0, 0.17, 0, '#5e4631', 0.78), Bx(0.3, 0.1, 0.1, 0.4, 0.05, 0.1, '#5a4330', 0.4)], [[0, 0, 0.4]]],
  Prop_Tree_Sapling: () => [[Bx(0.06, 0.9, 0.06, 0, 0.45, 0, '#6a5038'), Bx(0.5, 0.35, 0.5, 0, 1.0, 0, '#5f8a3e', 0.4), Bx(0.35, 0.3, 0.35, 0.1, 1.25, 0, '#74a04a', 0.9)], []],
  Prop_Acacia_A: () => [fbTree(3.4, 0.28, ['#5d7a34', '#6b8a3c', '#587230'], [[3.6, 0.45, 0, 3.8, 0], [2.6, 0.4, 0.8, 4.2, 0.3], [2.2, 0.35, -0.9, 4.0, -0.3]]), [[0, 0, 0.38]]],
  Prop_Acacia_B: () => [fbTree(3.0, 0.24, ['#6b8a3c', '#5d7a34'], [[3.2, 0.4, 0.2, 3.5, 0.1], [2.4, 0.35, -0.6, 3.9, 0.4]]), [[0, 0, 0.34]]],
  Prop_DatePalm_A: () => [[Bx(0.34, 4.6, 0.34, 0, 2.3, 0, '#7a5f3e'), ...Array.from({ length: 7 }, (_, i) => { const a = i * 0.9; return Bx(2.2, 0.06, 0.42, Math.cos(a) * 1.0, 4.5, Math.sin(a) * 1.0, '#4f8a3a', -a, -0.35); })], [[0, 0, 0.4]]],
  Prop_DatePalm_B: () => [[Bx(0.3, 4.0, 0.3, 0.1, 2.0, 0, '#86693f', 0.2, 0.04), ...Array.from({ length: 6 }, (_, i) => { const a = i * 1.05 + 0.3; return Bx(2.0, 0.06, 0.4, 0.2 + Math.cos(a) * 0.9, 4.0, Math.sin(a) * 0.9, '#5a9442', -a, -0.3); })], [[0, 0, 0.38]]],
  Prop_DatePalm_C: () => [[Bx(0.36, 5.0, 0.36, 0, 2.5, 0, '#6e5436'), ...Array.from({ length: 8 }, (_, i) => { const a = i * 0.8; return Bx(2.4, 0.06, 0.44, Math.cos(a) * 1.1, 4.9, Math.sin(a) * 1.1, '#4a7f36', -a, -0.4); })], [[0, 0, 0.42]]],
  Prop_Rock_S_A: () => [fbRock(0.7, '#8a8c8c'), [[0, 0, 0.4]]], Prop_Rock_S_B: () => [fbRock(0.6, '#989a96'), [[0, 0, 0.35]]], Prop_Rock_S_C: () => [fbRock(0.8, '#84867f'), [[0, 0, 0.45]]],
  Prop_Rock_M_A: () => [fbRock(1.5, '#85888a'), [[0, 0, 0.8]]], Prop_Rock_M_B: () => [fbRock(1.7, '#8f8f8a'), [[0, 0, 0.85]]], Prop_Rock_M_C: () => [fbRock(1.4, '#7d8083'), [[0, 0, 0.75]]],
  Prop_Rock_L_A: () => [fbRock(2.4, '#838689'), [[0, 0, 1.2]]], Prop_Rock_L_B: () => [fbRock(2.8, '#8a8a85'), [[0, 0, 1.4]]],
  Prop_Dates_Cluster: () => [[Bx(0.1, 0.4, 0.1, 0, 0, 0, '#6a5038'), Bx(0.12, 0.12, 0.12, 0.08, -0.3, 0, '#8a5230'), Bx(0.12, 0.12, 0.12, -0.08, -0.35, 0.05, '#7a4628'), Bx(0.12, 0.12, 0.12, 0, -0.45, -0.06, '#8a5230')], []],
  Prop_Bird_Nest: () => [[Bx(0.45, 0.1, 0.45, 0, 0, 0, '#7a5a38', 0.3), Bx(0.4, 0.1, 0.4, 0, 0.04, 0, '#6a4a2a', 0.9), Bx(0.09, 0.09, 0.09, 0.05, 0.12, 0, '#efe3c6')], []],
  Prop_Hive: () => [[Bx(0.42, 0.55, 0.42, 0, 0, 0, '#9a6a2a'), Bx(0.34, 0.2, 0.34, 0, -0.35, 0, '#b07a30')], []],
  Prop_Snare: () => [[Bx(0.9, 0.04, 0.04, 0, 0.03, 0, '#b79a62', 0.2), Bx(0.04, 0.4, 0.04, 0.35, 0.2, 0, '#6b4a2b'), Bx(0.04, 0.4, 0.04, -0.35, 0.2, 0, '#6b4a2b'), Bx(0.5, 0.03, 0.03, 0, 0.38, 0, '#c8a86a'), Bx(0.28, 0.03, 0.03, 0.05, 0.1, 0.1, '#c8a86a', 0.6)], []],
  Prop_Hare_Tracks: () => [Array.from({ length: 6 }, (_, i) => Bx(0.09, 0.012, 0.13, (i % 2 ? 0.1 : -0.1), 0.01, i * 0.38 - 1.0, '#4a4034', i % 2 ? 0.2 : -0.2)), []],
  Prop_Scrap_Pile: () => [[Bx(0.55, 0.05, 0.4, 0, 0.03, 0, '#7b858f', 0.3), Bx(0.3, 0.2, 0.3, 0.1, 0.14, 0.05, '#5d636b', -0.4), Bx(0.35, 0.04, 0.18, -0.15, 0.1, -0.1, '#9aa0a8', 0.8, 0.2), Bx(0.5, 0.05, 0.08, 0.05, 0.22, 0.12, '#8a5a3a', 0.2, 0.15)], []],
  Prop_Rag_Pile: () => [[Bx(0.6, 0.03, 0.45, 0, 0.02, 0, '#d6c9a8', 0.2), Bx(0.4, 0.05, 0.3, 0.1, 0.06, 0.05, '#a8423a', -0.5, 0.1), Bx(0.3, 0.09, 0.3, -0.12, 0.07, -0.1, '#c9bda0', 0.9)], []],
};
const STAND_IN = { Prop_Workbench_L1: 'Prop_Workbench', Prop_Workbench_L2: 'Prop_Workbench', Prop_Workbench_L3: 'Prop_Workbench', Prop_Tent_Torn: 'Prop_Tent', Prop_Tent_Small: 'Prop_Tent', Prop_Tent_Large: 'Prop_Tent', Prop_Storage_Chest: 'Prop_Chest', Prop_Water_Barrel: 'Prop_Barrel', Prop_Barrel_Toxic: 'Prop_BarrelToxic' };
function ensureProp(name) {
  if (A.props[name]) return true;
  if (STAND_IN[name] && ensureProp(STAND_IN[name])) { A.props[name] = A.props[STAND_IN[name]]; return true; }
  if (/^Prop_DeadTree_[ABC]$/.test(name) && A.props.Prop_DeadTree) { A.props[name] = A.props.Prop_DeadTree; return true; }
  if (/^Prop_(Pine|Oak|Spruce)/.test(name) && A.props.Prop_DeadTree) { A.props[name] = A.props.Prop_DeadTree; return true; }
  const f = FBP[name]; if (!f) return false; const [b, c] = f(); fbReg(name, b, c); return true;
}
const firstProp = (list) => list.find((n) => ensureProp(n)) || null;

// ------------------------------------------------------------------ natural resources: trees, rocks, plants, water. Hold the action button to gather.
// s = seconds, y = [item, min, max, chance?]. hands / stone / metal = tool tier (tool class needed: axe / pick / knife)
const NDEF = {
  branch: { ar: 'غصون متساقطة', en: 'Fallen branches', vb: ['اجمع', 'Gather'], flat: { s: 1.0, y: [['wood', 1, 2]] }, resp: 24, noise: 0, heat: 0, models: ['Prop_Branch_Pile'], rr: 1.2, snd: 'rustle', sp: 0.9 },
  loose_stone: { ar: 'حجارة', en: 'Loose stones', vb: ['التقط', 'Pick up'], flat: { s: 0.8, y: [['stone', 1, 2]] }, resp: 36, noise: 0, heat: 0, models: ['Prop_Stone_Pile'], rr: 1.2, snd: 'dig', sp: 0.9 },
  fiber_plant: { ar: 'حشائش', en: 'Tall grass', vb: ['اقطع', 'Cut'], cls: 'knife', hands: { s: 1.8, y: [['fiber', 2, 2]] }, stone: { s: 1.2, y: [['fiber', 3, 3]] }, resp: 36, noise: 0, heat: 0, models: ['Prop_Fiber_Plant', 'Prop_TallGrass_A', 'Prop_TallGrass_B', 'Prop_TallGrass_C'], rr: 1.2, snd: 'rustle', sp: 0.8 },
  dead_tree: { ar: 'شجرة ميتة', en: 'Dead tree', vb: ['اقطع', 'Chop'], cls: 'axe', hands: { s: 3.6, y: [['wood', 2, 2]] }, stone: { s: 1.8, y: [['wood', 3, 3]] }, metal: { s: 1.2, y: [['wood', 4, 4]] }, resp: 168, noise: 4, heat: 0.25, models: ['Prop_DeadTree_A', 'Prop_DeadTree_B', 'Prop_DeadTree_C'], felled: ['Prop_Stump_A', 'Prop_Stump_B'], tree: true, big: true, rr: 1.9, snd: 'chop', sp: 1.5 },
  acacia: { ar: 'شجرة طلح', en: 'Acacia tree', vb: ['اقطع', 'Chop'], cls: 'axe', stone: { s: 4.8, y: [['wood', 3, 3]] }, metal: { s: 2.4, y: [['wood', 4, 4]] }, resp: 120, noise: 6, heat: 0.3, models: ['Prop_Acacia_A', 'Prop_Acacia_B'], felled: ['Prop_Stump_A', 'Prop_Stump_B'], regrow: 'Prop_Tree_Sapling', tree: true, big: true, rr: 2.0, snd: 'chop', sp: 2.4 },
  palm: { ar: 'نخلة', en: 'Date palm', vb: ['اقطع', 'Chop'], cls: 'axe', stone: { s: 7.2, y: [['wood', 3, 3], ['fiber', 2, 2]] }, metal: { s: 3.6, y: [['wood', 4, 4], ['fiber', 3, 3]] }, resp: 192, noise: 6, heat: 0.3, models: ['Prop_DatePalm_A', 'Prop_DatePalm_B', 'Prop_DatePalm_C'], felled: ['Prop_Stump_A'], regrow: 'Prop_Tree_Sapling', tree: true, big: true, rr: 2.0, snd: 'chop', sp: 2.6 },
  date_cluster: { ar: 'عذق تمر', en: 'Date cluster', vb: ['اقطف', 'Pick'], flat: { s: 3.0, y: [['dates', 1, 3]] }, resp: 120, noise: 2, heat: 0, models: ['Prop_Dates_Cluster'], rr: 2.2, snd: 'rustle', child: true },
  rock_outcrop: { ar: 'صخرة', en: 'Rock', vb: ['اكسر', 'Break'], cls: 'pick', stone: { s: 6.0, y: [['stone', 3, 3], ['flint', 1, 1, 0.3]] }, metal: { s: 3.0, y: [['stone', 4, 4], ['flint', 1, 1, 0.4]] }, stages: 2, resp: 144, noise: 10, heat: 0.35, models: ['Prop_Rock_M_A', 'Prop_Rock_M_B', 'Prop_Rock_M_C', 'Prop_Rock_L_A', 'Prop_Rock_L_B'], stage2: ['Prop_Rock_S_A', 'Prop_Rock_S_B', 'Prop_Rock_S_C'], big: true, rr: 2.1, snd: 'mine', sp: 2.2 },
  flint_vein: { ar: 'عرق صوّان', en: 'Flint seam', vb: ['اكسر', 'Break'], cls: 'pick', hands: { s: 3.6, y: [['flint', 1, 1], ['stone', 1, 1]] }, stone: { s: 1.8, y: [['flint', 2, 2], ['stone', 1, 1]] }, metal: { s: 1.2, y: [['flint', 3, 3], ['stone', 1, 1]] }, resp: 96, noise: 6, heat: 0.2, models: ['Prop_Rock_S_A', 'Prop_Rock_S_B', 'Prop_Rock_S_C'], pale: true, rr: 1.4, snd: 'mine', sp: 1.2 },
  clay_bank: { ar: 'ضفة طين', en: 'Clay bank', vb: ['احفر', 'Dig'], cls: 'pick', hands: { s: 3.0, y: [['clay', 2, 2]] }, stone: { s: 1.8, y: [['clay', 3, 3]] }, metal: { s: 1.2, y: [['clay', 4, 4]] }, resp: 72, noise: 2, heat: 0, models: ['Prop_Clay_Deposit'], rr: 1.6, snd: 'dig', sp: 1.6 },
  herb_bush: { ar: 'أعشاب طبية', en: 'Medicinal herb', vb: ['اقطف', 'Cut'], cls: 'knife', hands: { s: 1.8, y: [['herb', 1, 1]] }, stone: { s: 1.2, y: [['herb', 2, 2]] }, resp: 72, noise: 0, heat: 0, models: ['Prop_Herb_Plant', 'Prop_Aloe'], rr: 1.2, snd: 'rustle', sp: 1.0 },
  berry_bush: { ar: 'شجيرة توت', en: 'Berry bush', vb: ['اقطف', 'Pick'], flat: { s: 1.8, y: [['berries', 2, 3]] }, resp: 60, noise: 0, heat: 0, models: ['Prop_Bush_Berry'], rr: 1.6, snd: 'rustle', sp: 1.4 },
  mushroom_patch: { ar: 'فطر بري', en: 'Wild mushrooms', vb: ['اقطف', 'Pick'], flat: { s: 1.0, y: [['mushroom', 1, 3]] }, resp: 72, noise: 0, heat: 0, models: ['Prop_Mushrooms_Red', 'Prop_Mushrooms_Brown'], rr: 1.1, snd: 'rustle', sp: 1.0 },
  bird_nest: { ar: 'عش طيور', en: 'Bird nest', vb: ['خذ', 'Take'], flat: { s: 2.0, y: [['egg', 1, 2]] }, resp: 96, noise: 6, heat: 0.5, models: ['Prop_Bird_Nest'], rr: 2.2, snd: 'rustle', child: true },
  wild_hive: { ar: 'خلية نحل', en: 'Wild beehive', vb: ['خذ العسل', 'Take honey'], flat: { s: 4.0, y: [['honey', 1, 1]], sting: [0.5, 5] }, resp: 168, noise: 5, heat: 0.4, models: ['Prop_Beehive_Wild', 'Prop_Hive'], rr: 2.2, snd: 'rustle', child: true },
  pond: { ar: 'بركة ماء', en: 'Pond', vb: ['اسحب ماء', 'Draw water'], flat: { s: 2.2, y: [['water_dirty', 1, 1]] }, uses: 8, every: 3, resp: 0, noise: 1, heat: 0, models: ['Prop_Pond'], rr: 4.1, snd: 'splash', nocol: true, sp: 4.6 },
  seep: { ar: 'مستنقع صغير', en: 'Seep', vb: ['اسحب ماء', 'Draw water'], flat: { s: 2.2, y: [['water_dirty', 1, 1]] }, uses: 4, every: 4, resp: 0, noise: 1, heat: 0, models: ['Prop_Puddle'], rr: 1.8, snd: 'splash', nocol: true, sp: 2.4 },
  well: { ar: 'بئر قديمة', en: 'Old well', vb: ['اسحب ماء نظيف', 'Draw clean water'], flat: { s: 3.5, y: [['water_clean', 1, 1]] }, uses: 3, every: 8, resp: 0, noise: 6, heat: 0.4, models: ['Prop_Well_Stone', 'Prop_Well_Wood', 'Prop_Well'], needRope: true, rr: 2.0, snd: 'splash', sp: 2.6 },
  scrap_pile: { ar: 'كومة خردة', en: 'Scrap heap', vb: ['فتّش', 'Scavenge'], cls: 'pick', hands: { s: 3.6, y: [['scrap', 1, 2], ['nails', 1, 2, 0.25]], cut: [0.3, 3] }, stone: { s: 2.4, y: [['scrap', 2, 3], ['nails', 2, 2, 0.35]] }, metal: { s: 1.2, y: [['scrap', 2, 4], ['nails', 2, 2, 0.5]] }, resp: 96, noise: 8, heat: 0.3, models: ['Prop_Scrap_Metal_Pile', 'Prop_Scrap_Pile'], rr: 1.4, snd: 'clank', sp: 1.4 },
  rag_pile: { ar: 'كومة قماش', en: 'Rag pile', vb: ['اجمع', 'Gather'], flat: { s: 1.2, y: [['cloth', 1, 2]] }, resp: 72, noise: 0, heat: 0, models: ['Prop_Rag_Pile'], rr: 1.3, snd: 'rustle', sp: 1.0 },
};
const NCOUNT = { // per ring R0..R3 (spec survival_v3)
  branch: [6, 12, 14, 8], loose_stone: [4, 8, 8, 4], fiber_plant: [3, 8, 8, 6], dead_tree: [0, 6, 8, 10], acacia: [0, 3, 5, 3], palm: [0, 1, 2, 1], rock_outcrop: [0, 2, 6, 7], flint_vein: [0, 1, 2, 2],
  clay_bank: [0, 2, 1, 0], herb_bush: [0, 1, 3, 3], berry_bush: [0, 1, 2, 1], mushroom_patch: [0, 0, 2, 2], scrap_pile: [0, 2, 5, 6], rag_pile: [1, 3, 4, 3],
};
const TOOLS = { stone_axe: ['axe', 1], axe: ['axe', 2], stone_pick: ['pick', 1], pickaxe: ['pick', 2], knife: ['knife', 1] };
const CLS_NAME = { axe: ['فأس', 'an axe'], pick: ['معول', 'a pick'], knife: ['سكين', 'a knife'] };
const RES = []; const resMeshes = new Map();
const _rm = new THREE.Matrix4(), _rq = new THREE.Quaternion(), _rp = new THREE.Vector3(), _rs = new THREE.Vector3(), _rz = new THREE.Matrix4().makeScale(0, 0, 0);
const ringOf = (x, z) => { const r = Math.hypot(x, z); return r < 10 ? 0 : r < 18 ? 1 : r < 27 ? 2 : 3; };
const RINGR = [[2.4, 8.2], [10, 18], [18, 27], [27, 32.5]];
function scatter(ring, sp, tries = 90, a0 = 0, a1 = Math.PI * 2) {
  const [r0, r1] = RINGR[ring];
  for (let i = 0; i < tries; i++) { const r = Math.sqrt(rr(r0 * r0, r1 * r1)), a = rr(a0, a1), x = Math.cos(a) * r, z = Math.sin(a) * r; if (spotFree(x, z, sp)) return [x, z]; }
  return null;
}
function addRes(type, x, z, o = {}) {
  const nd = NDEF[type], pk = (l) => l[Math.floor(rng() * l.length)];
  const names = { full: pk(o.models || nd.models) }; if (nd.felled) names.down = pk(nd.felled); if (nd.regrow) names.sap = nd.regrow; if (nd.stage2) names.s2 = pk(nd.stage2);
  const yaw = rr(0, 6.283), sc = nd.big ? rr(0.9, 1.15) : rr(0.9, 1.1);
  const n = { type, nd, x, z, yaw, sc: o.sc || sc, y0: o.y || 0, names, st: 'full', respH: 0, sapH: 0, uses: nd.uses || 0, nextH: 0, rr: nd.rr, parent: o.parent || null, kids: [], slot: {}, cols: {}, id: RES.length };
  if (o.parent) o.parent.kids.push(n); else spots.push({ x, z, r: nd.sp || 1 });
  RES.push(n); return n;
}
function resCollide(n, st) {
  const t = A.props[n.names[st]]; if (!t || n.nd.nocol) return [];
  const c = Math.cos(n.yaw), s = Math.sin(n.yaw), out = [];
  for (const [lx, lz, lr] of t.colliders) { const col = { x: n.x + (lx * c + lz * s) * n.sc, z: n.z + (-lx * s + lz * c) * n.sc, r: lr * n.sc, kind: n.names[st], dead: true }; addCollider(col); out.push(col); }
  return out;
}
function setRes(n, st) { // st: full | down | sap | s2 | gone
  n.st = st;
  for (const [k, s] of Object.entries(n.slot)) { s.m.im.setMatrixAt(s.i, k === st ? _rm.compose(_rp.set(n.x, n.y0, n.z), _rq.setFromAxisAngle(UP, n.yaw), _rs.setScalar(n.sc)) : _rz); s.m.dirty = true; }
  for (const [k, cs] of Object.entries(n.cols)) for (const c of cs) c.dead = k !== st;
}
function finalizeRes() {
  const cap = new Map();
  for (const n of RES) for (const [k, name] of Object.entries(n.names)) if (ensureProp(name) && A.props[name].lit) { const e = cap.get(name) || { c: 0, big: false }; e.c++; e.big = e.big || !!n.nd.big; cap.set(name, e); } else delete n.names[k];
  for (const [name, e] of cap) { const im = new THREE.InstancedMesh(A.props[name].lit, MAT_LIT, e.c); im.castShadow = e.big; im.receiveShadow = true; im.frustumCulled = false; im.count = e.c; scene.add(im); resMeshes.set(name, { im, i: 0, dirty: true }); }
  for (const n of RES) { for (const [k, name] of Object.entries(n.names)) { const m = resMeshes.get(name); n.slot[k] = { m, i: m.i++ }; n.cols[k] = resCollide(n, k); } }
  for (const n of RES) setRes(n, 'full');
  flushRes();
}
function flushRes() { for (const m of resMeshes.values()) if (m.dirty) { m.im.instanceMatrix.needsUpdate = true; m.dirty = false; } }
const resTools = { Prop_Rock_S_A: 1 };
// ---- gather rules
function bestTool(cls) {
  let best = null, bt = 0;
  for (const s of S.slots) { if (!s) continue; const t = TOOLS[s.id]; if (t && t[0] === cls && t[1] > bt) { bt = t[1]; best = s; } }
  return best ? { item: best, tier: bt === 2 ? 'metal' : 'stone' } : { item: null, tier: 'hands' };
}
function gatherPlan(n) {
  const nd = n.nd;
  if (nd.uses && n.uses <= 0) return { ok: false, why: tr('نشفت. ارجع بعدين', 'Dry for now. Come back later') };
  if (nd.needRope && !bagCount('rope')) return { ok: false, why: tr('تحتاج حبل في الشنطة', 'Needs a rope in your bag') };
  if (nd.flat) return { ok: true, s: nd.flat.s, y: nd.flat.y, tool: null, tier: 'hands', sting: nd.flat.sting };
  const bt = bestTool(nd.cls); const sp = nd[bt.tier];
  if (!sp) return { ok: false, why: tr(`تحتاج ${CLS_NAME[nd.cls][0]}`, `Needs ${CLS_NAME[nd.cls][1]}`) };
  return { ok: true, s: sp.s, y: sp.y, tool: bt.item, tier: bt.tier, cut: sp.cut };
}
function finishGather(q) {
  const n = q.n, g = q.plan, nd = n.nd; let any = false, full = false;
  const rolls = []; for (const [id, lo, hi, ch] of g.y) { if (ch !== undefined && Math.random() >= ch) continue; rolls.push([id, irand(lo, hi)]); }
  for (const [id, k] of rolls) { const a = bagAdd(id, k); if (a > 0) { any = true; toast(`+${a} ${itemName(id)}`); } if (a < k) full = true; }
  if (rolls.length && !any) { toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad'); sfx.click(); return; }
  if (full) toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad');
  sfx.pick(); S.gathered = (S.gathered || 0) + 1;
  if (g.tool) wear(g.tool, Math.max(1, Math.round(g.s / 0.6)));
  if (g.cut && Math.random() < g.cut[0]) { hurtPlayer(g.cut[1]); toast(tr('جرحتك الخردة', 'The scrap cut you'), 'bad'); }
  if (g.sting && Math.random() < g.sting[0]) { hurtPlayer(g.sting[1]); toast(tr('لسعتك النحل!', 'Stung by bees!'), 'bad'); }
  const ph = playH();
  if (nd.uses) { S.flags.drew = 1; n.uses--; if (n.nextH <= ph || n.nextH === 0) n.nextH = ph + nd.every; if (n.uses <= 0) toast(tr('نشفت', 'Dry now')); return; }
  if (nd.tree) { fellTree(n); return; }
  if (nd.stages && n.st === 'full' && n.names.s2) { setRes(n, 's2'); flushRes(); burst(n.x, 0.8, n.z, 10, 0x9a9a96, 3, 3); return; }
  n.respH = ph + nd.resp * rand(0.9, 1.15); setRes(n, 'gone'); flushRes();
}
const fallers = [];
function fellTree(n) {
  const nd = n.nd, ph = playH(), t = A.props[n.names.full];
  if (t && t.lit) { const g = propMesh(n.names.full); g.position.set(n.x, 0, n.z); g.rotation.y = n.yaw; g.scale.setScalar(n.sc); scene.add(g); const dx = n.x - player.x, dz = n.z - player.z, l = Math.hypot(dx, dz) || 1; fallers.push({ g, t: 0, ax: dz / l, az: -dx / l, y: n.yaw }); }
  n.respH = ph + nd.resp * rand(0.9, 1.15); n.sapH = ph + (n.respH - ph) * 0.6;
  setRes(n, n.names.down ? 'down' : 'gone'); for (const k of n.kids) { k.parentGone = true; setRes(k, 'gone'); } flushRes();
  burst(n.x, 1.2, n.z, 16, 0x6b4a2b, 4, 3); sfx.crash && sfx.crash(); S.shake = Math.min(0.5, S.shake + 0.25); makeNoise(n.x, n.z, nd.noise + 4, false);
}
function updateFallers(dt) {
  for (let i = fallers.length - 1; i >= 0; i--) { const f = fallers[i]; f.t += dt; const k = Math.min(1, f.t / 1.1), e = k * k; f.g.quaternion.setFromAxisAngle(tmpV.set(f.ax, 0, f.az), e * 1.45).multiply(tmpQ.setFromAxisAngle(UP, f.y)); if (f.t > 3.2) { f.g.position.y = -(f.t - 3.2) * 0.8; } if (f.t > 4.4) { scene.remove(f.g); fallers.splice(i, 1); } }
}
function updateRes() { // regrowth and recharging (play-time hours)
  const ph = playH(); let ch = false;
  for (const n of RES) {
    const nd = n.nd;
    if (nd.uses) { if (n.uses < nd.uses && ph >= n.nextH) { n.uses++; n.nextH = ph + nd.every; } continue; }
    if (n.st === 'gone' || n.st === 'down' || n.st === 'sap') {
      if (n.parentGone) { if (n.parent.st === 'full') { n.parentGone = false; setRes(n, 'full'); ch = true; } continue; }
      if (n.st === 'down' && n.names.sap && ph >= n.sapH && ph < n.respH) { setRes(n, 'sap'); ch = true; }
      if (ph >= n.respH && Math.hypot(n.x - player.x, n.z - player.z) > 3) { setRes(n, 'full'); ch = true; for (const k of n.kids) if (k.parentGone) { k.parentGone = false; setRes(k, 'full'); } }
    }
  }
  if (ch) flushRes();
}

// ------------------------------------------------------------------ build the map: a compact circle (r = 34 m), four rings around the camp
const CARS = ['Prop_Car_Sedan_A', 'Prop_Car_Sedan_B', 'Prop_Car_Sedan_C', 'Prop_Car_Hatch', 'Prop_SUV_A', 'Prop_SUV_B', 'Prop_Van_A', 'Prop_Pickup_A', 'Prop_Pickup_B', 'Prop_Army_Jeep', 'Prop_Car_Wreck_Burnt', 'Prop_Car_Wreck_Flipped'];
const YARDS = []; // graveyards: {x, z, graves: [{x, z, used}], t, risen}
const TRACKS = []; // rabbit tracks: snares work next to them
const SNARES = []; // placed snares {x, z, st: 'set'|'caught', n, obj, site}
const polar = (deg, r) => { const a = deg * Math.PI / 180; return [Math.cos(a) * r, Math.sin(a) * r]; };
const faceCentre = (x, z) => Math.atan2(-x, -z); // yaw so a prop's front (+Z) looks at the camp
function buildWorld() {
  // --- the base camp: campfire (to be built), broken workbench, torn tent, a few sandbag slots, a starter crate
  BASE.fireO = placeDyn('Prop_Campfire', 0, 0, 0); BASE.fireG = ghostBox(1.1, 0.3, 1.1, 0, 0.15, 0); scene.add(BASE.fireG);
  SITES.push({ kind: 'fire', x: 0, z: 0, r: 2.7 });
  const bn = BASE.bench, tn = BASE.tent;
  BASE.spawn = { x: tn.x + 2.6, z: tn.z + 3.0 };
  BASE.benchV = ['Prop_Workbench_L1', 'Prop_Workbench_L2', 'Prop_Workbench_L3'].map((n) => placeDyn(n, bn.x, bn.z, bn.yaw));
  SITES.push({ kind: 'bench', x: bn.x, z: bn.z, r: 3.0 });
  BASE.tentV = ['Prop_Tent_Torn', 'Prop_Tent_Small', 'Prop_Tent_Large'].map((n) => placeDyn(n, tn.x, tn.z, tn.yaw));
  SITES.push({ kind: 'tent', x: tn.x, z: tn.z, r: 3.0 });
  const gr = BASE.grill; BASE.grillO = makeGrill(); BASE.grillO.position.set(gr.x, 0, gr.z); BASE.grillO.rotation.y = gr.yaw; scene.add(BASE.grillO);
  BASE.grillG = ghostBox(1.0, 0.7, 0.55, gr.x, 0.35, gr.z); BASE.grillG.rotation.y = gr.yaw; scene.add(BASE.grillG);
  BASE.grillCol = { x: gr.x, z: gr.z, r: 0.55, kind: 'grill' }; addCollider(BASE.grillCol);
  SITES.push({ kind: 'grill', x: gr.x, z: gr.z, r: 2.3 });
  const st = BASE.store; BASE.storeO = placeDyn('Prop_Storage_Chest', st.x, st.z, st.yaw, 1.0); BASE.storeG = ghostBox(1.1, 0.8, 0.8, st.x, 0.4, st.z); BASE.storeG.rotation.y = st.yaw; scene.add(BASE.storeG);
  SITES.push({ kind: 'storage', x: st.x, z: st.z, r: 2.3 });
  const br = BASE.barrel; BASE.barrelO = placeDyn('Prop_Water_Barrel', br.x, br.z, 0); BASE.water = bx(0.5, 0.03, 0.5, br.x, 0.95, br.z, 0x4aa3df, 0.5); scene.add(BASE.water);
  SITES.push({ kind: 'barrel', x: br.x, z: br.z, r: 2.1 });
  let si = 0;
  for (let i = 0; i < 18; i++) {
    if ([2, 3, 8, 9, 14, 15].includes(i)) continue;
    const a = (i * 20 + 5) * Math.PI / 180, x = Math.cos(a) * 9, z = Math.sin(a) * 9, yaw = Math.atan2(-Math.cos(a), -Math.sin(a));
    const d = placeDyn('Prop_Sandbags', x, z, yaw); const g = ghostBox(2.2, 0.35, 0.6, x, 0.18, z); g.rotation.y = yaw; scene.add(g);
    const slot = { i: si, x, z, d, g }; BASE.sand.push(slot); SITES.push({ kind: 'sand', x, z, r: 2.4, i: si, slot }); si++;
  }
  addContainer('start', 2.4, 3.3, 0.3, { respawn: false, fixed: [{ t: 'item', id: 'cloth', n: 2 }, { t: 'item', id: 'dates', n: 2 }, { t: 'item', id: 'water_dirty', n: 1 }] });
  for (const [x, z] of [[-3.4, 2.6], [6.4, 2.8]]) placeStatic('Prop_Lamp', x, z, rr(0, 6.28), 1, { spacing: 1.4 });
  BASE.flame = A.props.Prop_Campfire && A.props.Prop_Campfire.glow ? null : propMesh('Prop_Flame'); if (BASE.flame) scene.add(BASE.flame); // a separate dynamic mesh so it can flicker (and go out)

  // --- natural resources: hand-placed oases first, then the rings are filled up to the counts of the design table
  const cnt = {};
  const put = (type, x, z, o) => { const n = addRes(type, x, z, o); (cnt[type] || (cnt[type] = [0, 0, 0, 0]))[ringOf(x, z)]++; return n; };
  const around = (cx, cz, r, a) => [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
  const [PX, PZ] = [13, -7]; // the pond: water, reeds, clay, a flint creek, berries, shade
  put('pond', PX, PZ, { models: ['Prop_Pond'] });
  for (let i = 0; i < 5; i++) put('fiber_plant', ...around(PX, PZ, 3.9, i * 1.25 + 0.4), { models: ['Prop_Reeds'] });
  put('clay_bank', ...around(PX, PZ, 4.7, 1.0)); put('clay_bank', ...around(PX, PZ, 4.7, 3.5));
  put('berry_bush', ...around(PX, PZ, 5.4, 5.2)); put('flint_vein', ...around(PX, PZ, 4.9, 2.2));
  put('palm', ...around(PX, PZ, 6.2, 0.3)); for (const a of [2.6, 4.1, 5.6]) put('acacia', ...around(PX, PZ, 7.4, a));
  const [WX, WZ] = [-17, 15]; // the old well in a grove
  put('well', WX, WZ, { models: [firstProp(NDEF.well.models) || 'Prop_Well'] });
  put('acacia', WX + 3.4, WZ + 2.4); put('acacia', WX - 3.2, WZ - 2.7); put('palm', WX + 1.8, WZ - 3.9); put('herb_bush', WX + 3.3, WZ - 2.2); put('rag_pile', WX - 2.9, WZ + 3.1);
  put('seep', ...polar(200, 21));
  for (const [d, r] of [[235, 15.5], [120, 22], [345, 19]]) { const [x, z] = polar(d, r); TRACKS.push({ x, z }); placeStatic('Prop_Hare_Tracks', x, z, rr(0, 6.28), 1, { collide: false }); SITES.push({ kind: 'track', x, z, r: 2.6 }); spots.push({ x, z, r: 1.2 }); }
  // --- the two graveyards with a crypt each (the dead rise here at night)
  for (const [deg, r, crDeg] of [[40, 26, 40], [220, 29, 220]]) {
    const [cx, cz] = polar(deg, r), [kx, kz] = polar(crDeg, 33), yaw = faceCentre(kx, kz);
    placeStatic(firstProp([deg < 100 ? 'Prop_Crypt_A' : 'Prop_Mausoleum_B', 'Prop_Crypt_A', 'Prop_Crypt']), kx, kz, yaw, 1, { spacing: 4.6 });
    addContainer('chest', kx + Math.sin(yaw) * 3.4, kz + Math.cos(yaw) * 3.4, yaw);
    const yard = { x: cx, z: cz, graves: [], t: 8, risen: 0 };
    for (let gx = -6; gx <= 6; gx += 3.3) for (let gz = -6; gz <= 6; gz += 3.5) {
      const px = cx + gx + rr(-0.6, 0.6), pz = cz + gz + rr(-0.6, 0.6);
      if (Math.hypot(px - cx, pz - cz) > 6.6 || Math.hypot(px, pz) > WORLD - 2 || Math.hypot(px, pz) < 18 || !spotFree(px, pz, 1.2) || rng() < 0.22) continue;
      const k = rng(); const type = firstProp(k < 0.62 ? [['Prop_Gravestone_A', 'Prop_Gravestone_B', 'Prop_Gravestone_C', 'Prop_Gravestone_D'][Math.floor(rng() * 4)], 'Prop_Tombstone'] : k < 0.85 ? ['Prop_Grave_Mound', 'Prop_Ledger'] : ['Prop_Gravestone_Broken', 'Prop_TombstoneBroken']);
      placeStatic(type, px, pz, rr(-0.22, 0.22), rr(0.9, 1.15), { spacing: 1.0 }); yard.graves.push({ x: px, z: pz + 1.1, used: false });
    }
    YARDS.push(yard);
  }

  // --- abandoned buildings: each one shelters a container in front of its door (the loot of the house)
  const BLD = [ // [models, ring, container kind or null, extra margin]
    [['Prop_Najdi_House_A', 'Prop_Najdi_House_B'], 2, 'cabinet'], [['Prop_Ruin_House_A', 'Prop_Ruin_House_B'], 2, 'fridge'], [['Prop_Shack_A', 'Prop_Shack_C'], 1, 'crate'],
    [['Prop_Container_A', 'Prop_Container_B'], 2, null], [['Prop_Generator_Shed'], 2, null], [['Prop_Outhouse'], 1, null], [['Prop_Shack_B', 'Prop_Cabin_Wood_A'], 3, 'bag'],
    [['Prop_Ruin_Wall_A', 'Prop_Ruin_Wall_C'], 3, null], [['Prop_Ruin_Pillars'], 2, null], [['Prop_Ruin_Wall_B'], 3, null],
  ];
  for (const [list, ring, ck] of BLD) {
    const cand = list.filter(ensureProp); if (!cand.length) continue; const name = cand[Math.floor(rng() * cand.length)], t = A.props[name];
    const sz = (t.meta && t.meta.size) || [4, 4, 3], rad = Math.hypot(sz[0], sz[1]) / 2;
    const [r0, r1] = RINGR[ring]; if (r0 + rad > WORLD - 1.5) continue; const lim = Math.min(r1, WORLD - 1.5 - rad);
    let at = null; for (let i = 0; i < 160 && !at; i++) { const r = rr(Math.max(r0, 9 + rad), lim), a = rr(0, 6.283), x = Math.cos(a) * r, z = Math.sin(a) * r; if (spotFree(x, z, rad + 0.8)) at = [x, z]; }
    if (!at) continue; const [x, z] = at, yaw = faceCentre(x, z) + rr(-0.35, 0.35);
    placeStatic(name, x, z, yaw, 1, { spacing: rad + 0.6 });
    if (ck) { const d = sz[1] / 2 + 1.3; addContainer(ck, x + Math.sin(yaw) * d, z + Math.cos(yaw) * d, yaw + rr(-0.3, 0.3)); }
  }
  // --- containers by ring (counts from the design table: a full sweep gives about 50 items and no ammo)
  const CONT = [['cabinet', 0, 1], ['crate', 1, 1], ['bag', 1, 1], ['crate', 2, 2], ['bag', 2, 1], ['medcab', 2, 1], ['supply', 2, 1], ['crate', 3, 1], ['supply', 3, 1], ['remains', 3, 2]];
  for (const [kind, ring, n] of CONT) for (let i = 0; i < n; i++) { const p = scatter(ring, 2.2, 160); if (p) addContainer(kind, p[0], p[1], rr(0, 6.28)); }
  for (const ring of [1, 2, 3]) { const p = scatter(ring, 3.6, 160); if (p) { const yaw = rr(0, 6.28); placeStatic(firstProp([CARS[Math.floor(rng() * CARS.length)], 'Prop_Car']), p[0], p[1], yaw, 1, { spacing: 3.2 }); addContainer('car', p[0], p[1], yaw); } }
  for (const [d, r] of [[130, 31], [300, 32]]) { const [x, z] = polar(d, r); addContainer('police', x, z, faceCentre(x, z)); }
  for (let i = 0; i < 5; i++) { const p = scatter(i < 2 ? 2 : 3, 1.6, 100); if (p) addBarrel(p[0], p[1]); }

  const order = ['dead_tree', 'acacia', 'palm', 'rock_outcrop', 'scrap_pile', 'flint_vein', 'clay_bank', 'berry_bush', 'herb_bush', 'mushroom_patch'];
  const fill = (types) => { for (let ring = 0; ring < 4; ring++) for (const type of types) { const want = NCOUNT[type][ring] - ((cnt[type] && cnt[type][ring]) || 0); for (let i = 0; i < want; i++) { const p = scatter(ring, NDEF[type].sp || 1, 120); if (p) put(type, p[0], p[1]); } } };
  fill(order);

  // --- the rest of the flora (small stuff goes last so the big things keep their room)
  fill(['branch', 'loose_stone', 'fiber_plant', 'rag_pile']);
  // fruit, nests and hives live on trees
  const kidAt = (type, parent, y, rad) => { const a = rr(0, 6.28); return addRes(type, parent.x + Math.cos(a) * rad, parent.z + Math.sin(a) * rad, { parent, y }); };
  for (const n of RES.filter((q) => q.type === 'palm')) { const k = kidAt('date_cluster', n, 3.9, 1.3); k.rr = 1.7; }
  const treesOnly = RES.filter((q) => q.type === 'acacia' || q.type === 'dead_tree'); for (let i = treesOnly.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [treesOnly[i], treesOnly[j]] = [treesOnly[j], treesOnly[i]]; }
  treesOnly.slice(0, 4).forEach((t) => { const k = kidAt('bird_nest', t, 2.5, 1.0); k.rr = 1.5; });
  treesOnly.slice(4, 6).forEach((t) => { const k = kidAt('wild_hive', t, 2.3, 1.0); k.rr = 1.5; });
  // --- street lamps, a ring of hedge-fence and a thin treeline beyond it
  for (const [x, z] of [[-10, 0], [11, -3], [0, 14], [-8, -15], [12, -17], [-22, 4], [20, 3], [-4, 29], [14, 25], [-24, -17], [24, -15], [0, -26]]) placeStatic('Prop_Lamp', x, z, rr(0, 6.28), 1, { spacing: 1.6 });
  const FR = WORLD + 0.8, fn = Math.round(Math.PI * 2 * FR / 2.1);
  for (let i = 0; i < fn; i++) { const a = i / fn * Math.PI * 2; placeStatic('Prop_Fence', Math.cos(a) * FR, Math.sin(a) * FR, Math.atan2(-Math.cos(a), -Math.sin(a)), 1, { collide: false }); }
  const treeLine = firstProp(['Prop_Spruce_Small', 'Prop_Pine_C', 'Prop_DeadTree']);
  for (let i = 0; i < 90; i++) { const a = rr(0, 6.28), r = rr(WORLD + 2.5, WORLD + 14); placeStatic(treeLine, Math.cos(a) * r, Math.sin(a) * r, rr(0, 6.28), rr(1.0, 1.7), { collide: false }); }
  flushChunks(); finalizeRes();
}
function updateYards(dt) { // graves open one at a time while the player is near, at night only
  if (S.phase !== 'night') return;
  for (const y of YARDS) {
    if (Math.hypot(y.x - player.x, y.z - player.z) > 26 || Math.hypot(player.x, player.z) < 18) continue;
    y.t -= dt; if (y.t > 0) continue;
    y.t = rand(20, 35); if (y.risen >= Math.min(8, 2 + Math.floor(S.day / 3))) continue;
    const c = y.graves.filter((g) => !g.used && Math.hypot(g.x - player.x, g.z - player.z) > 4.5); if (!c.length) continue;
    const g = pick(c); g.used = true; y.risen++; const z = createZombie(rollType(), g.x, g.z, 'rising'); z.grave = true;
  }
}
function resetYards() { for (const y of YARDS) { y.risen = 0; y.t = rand(8, 18); for (const g of y.graves) g.used = false; } }

// make the camp match the saved / current state
function applyBase() {
  const b = S.base;
  const bl = Math.max(1, b.bench) - 1; BASE.benchV.forEach((v, i) => { v.obj.visible = i === bl; for (const c of v.cols) c.dead = i !== bl; });
  const bo = BASE.benchV[0].obj; if (bl === 0) { setGrey(bo, b.bench === 0); bo.rotation.z = b.bench === 0 ? 0.16 : 0; bo.position.y = b.bench === 0 ? -0.05 : 0; }
  const tl = b.tent === 0 ? 0 : b.tent >= 2 ? 2 : 1; BASE.tentV.forEach((v, i) => { v.obj.visible = i === tl; for (const c of v.cols) c.dead = i !== tl; });
  BASE.grillO.visible = b.grill; BASE.grillG.visible = !b.grill; BASE.grillO.traverse((o) => { if (o.name === 'coal') o.visible = b.fire > 0; });
  BASE.grillCol.dead = !b.grill;
  BASE.fireO.obj.visible = !!b.fireB; BASE.fireG.visible = !b.fireB; for (const c of BASE.fireO.cols) c.dead = !b.fireB;
  BASE.fireO.obj.traverse((o) => { if (o.isMesh && o.material === MAT_GLOW) o.visible = b.fire > 0; });
  BASE.storeO.obj.visible = b.storage; BASE.storeG.visible = !b.storage; for (const c of BASE.storeO.cols) c.dead = !b.storage;
  for (const s of BASE.sand) { const on = b.sand.includes(s.i); s.d.obj.visible = on; s.g.visible = !on; for (const c of s.d.cols) c.dead = !on; }
  BASE.water.visible = b.water > 0;
}

// ------------------------------------------------------------------ game state
const WDEF = {
  fists: { kind: 'melee', dmg: 1.2, rate: 0.5, arc: 100, reach: 1.6, knock: 0.5, noise: 3, heat: 0.2, dur: 0, rank: 0, tier: 'common' },
  stick: { kind: 'melee', dmg: 1.9, rate: 0.48, arc: 110, reach: 1.95, knock: 0.6, noise: 4, heat: 0.3, dur: 28, rank: 1, tier: 'common' },
  spear: { kind: 'melee', dmg: 2.9, rate: 0.62, arc: 46, reach: 3.0, knock: 0.7, noise: 4, heat: 0.4, dur: 40, rank: 2, tier: 'uncommon' },
  bat: { kind: 'melee', dmg: 3.1, rate: 0.5, arc: 125, reach: 2.0, knock: 1.4, noise: 6, heat: 0.5, dur: 70, rank: 2, tier: 'uncommon' },
  machete: { kind: 'melee', dmg: 3.8, rate: 0.38, arc: 140, reach: 2.3, knock: 0.7, noise: 4, heat: 0.4, dur: 110, rank: 3, tier: 'rare' },
  pistol: { kind: 'gun', dmg: 2, rate: 0.34, noise: 20, heat: 1.2, ammo: 1, dur: 100, spread: 0.04, life: 0.75, speed: 42, rank: 3, tier: 'common', sfx: 'pistol', muzzle: 0.36 },
  axe: { kind: 'melee', dmg: 3.2, rate: 0.55, arc: 130, reach: 2.1, knock: 0.9, noise: 6, heat: 0.5, dur: 90, rank: 3, tier: 'uncommon' },
  stone_axe: { kind: 'melee', dmg: 2.4, rate: 0.52, arc: 115, reach: 1.9, knock: 0.7, noise: 5, heat: 0.4, dur: 45, rank: 1, tier: 'common' },
  stone_pick: { kind: 'melee', dmg: 2.0, rate: 0.56, arc: 100, reach: 1.9, knock: 0.6, noise: 5, heat: 0.4, dur: 40, rank: 1, tier: 'common' },
  knife: { kind: 'melee', dmg: 1.8, rate: 0.32, arc: 90, reach: 1.4, knock: 0.3, noise: 2, heat: 0.15, dur: 35, rank: 1, tier: 'common' },
  pickaxe: { kind: 'melee', dmg: 2.8, rate: 0.6, arc: 110, reach: 2.0, knock: 0.9, noise: 6, heat: 0.5, dur: 80, rank: 2, tier: 'uncommon' },
  katana: { kind: 'melee', dmg: 4.4, rate: 0.34, arc: 160, reach: 2.4, knock: 0.6, noise: 4, heat: 0.4, dur: 70, rank: 5, tier: 'epic' },
  shotgun: { kind: 'gun', dmg: 1.1, pellets: 6, rate: 0.85, noise: 32, heat: 4, ammo: 2, durCost: 2, dur: 40, spread: 0.22, life: 0.3, speed: 42, rank: 4, tier: 'rare', sfx: 'shotgun', muzzle: 0.86 },
  rifle: { kind: 'gun', dmg: 4.5, rate: 0.26, noise: 34, heat: 3, ammo: 1, dur: 55, spread: 0.025, life: 0.95, speed: 62, pierce: 1, rank: 4, tier: 'rare', sfx: 'rifle', muzzle: 0.68 },
};
const newBase = () => ({ fire: 0, fireB: false, bench: 0, tent: 0, grill: false, storage: false, water: 1, waterH: 0, sand: [1, 7], store: [], bagUp: false });
const S = {
  running: false, over: false, paused: false, hp: 100, hunger: 80, thirst: 70, energy: 90, kills: 0, deaths: 0, shake: 0, t: 0, hurtT: 0,
  bag: [], bagCap: CFG.bagBase, slots: [null, null, null, null], sel: -1, torch: true, jamT: 0, healT: 0, healFrom: 0, healTo: 0, healDur: 1.4,
  startH: START_H, totalH: 0, clockH: START_H, phase: phaseOf(START_H), day: 1, heat: 0, hordeCd: 0, hordeT: 0, hordeDir: { x: 1, z: 0 }, noiseLvl: 0,
  looted: 0, popT: 0, tickT: 0, search: null, play: 0, pity: 0, gathered: 0, sleptDay: 0, emerge: null, safeT: 0, awayNote: null, started: 0, got: {}, flags: {}, obj: 0, base: newBase(), sleep: null, act: null, actT: 0, saveT: 0, custom: false,
};
const zombies = []; const corpses = [];
let player = null;
const keys = new Set();
const input = { mx: 0, mz: 0, ax: 0, az: 1, firing: false, manualAimT: 0, aimAt: -99 }; // aimAt = last time the player aimed by hand (right stick / mouse)
const camTarget = new THREE.Vector3(), camLook = new THREE.Vector3();
const bagUsed = () => S.bag.length;
const bagCount = (id) => stackCount(S.bag, id);
function bagAdd(id, n) { const a = stackAdd(S.bag, S.bagCap, id, n); if (a > 0) { S.got[id] = (S.got[id] || 0) + a; updateHud(); } return a; }
function bagTake(id, n) { const a = stackTake(S.bag, id, n); updateHud(); return a; }
const payCost = (cost) => { for (const k of Object.keys(cost)) bagTake(k, cost[k]); };

const _hm = (c, e = 0, m = 0.35) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: m, emissive: e });
function mkBox(w, h, d, x, y, z, mat) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; return m; }
function makeHeld() { // hand-held weapon models (plain boxes, no crosses anywhere), built in the rifle pivot's local space (+Z = forward)
  const steel = _hm(0x9aa6b3, 0, 0.8), dark = _hm(0x23262b), wood = _hm(0x6b4a2b, 0, 0.05), blade = _hm(0xe3edf5, 0x1a2a3a, 0.9), grip = _hm(0x2c2f36), rope = _hm(0xc9b88a, 0, 0);
  const H = {};
  H.pistol = new THREE.Group(); H.pistol.add(mkBox(0.06, 0.09, 0.26, 0, 0.0, 0.2, dark), mkBox(0.05, 0.12, 0.07, 0, -0.09, 0.12, grip), mkBox(0.04, 0.04, 0.1, 0, 0.02, 0.33, steel));
  H.shotgun = new THREE.Group(); H.shotgun.add(mkBox(0.05, 0.06, 0.8, 0, 0.0, 0.46, steel), mkBox(0.06, 0.1, 0.34, 0, -0.01, 0.0, wood), mkBox(0.075, 0.07, 0.22, 0, -0.06, 0.4, wood), mkBox(0.05, 0.05, 0.5, 0, -0.07, 0.46, dark));
  H.axe = new THREE.Group(); H.axe.add(mkBox(0.05, 0.05, 0.95, 0, 0, 0.38, wood), mkBox(0.03, 0.22, 0.18, 0, 0.09, 0.78, steel), mkBox(0.06, 0.07, 0.07, 0, 0.0, 0.7, dark));
  H.katana = new THREE.Group(); H.katana.add(mkBox(0.025, 0.07, 1.0, 0, 0, 0.62, blade), mkBox(0.045, 0.045, 0.3, 0, 0, 0.0, grip));
  const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 14).rotateX(Math.PI / 2), steel); guard.position.set(0, 0, 0.16); H.katana.add(guard);
  H.stick = new THREE.Group(); H.stick.add(mkBox(0.045, 0.045, 0.85, 0, 0, 0.36, wood), mkBox(0.06, 0.06, 0.05, 0.0, 0.0, 0.8, wood));
  H.spear = new THREE.Group(); H.spear.add(mkBox(0.035, 0.035, 1.55, 0, 0, 0.55, wood), mkBox(0.05, 0.03, 0.26, 0, 0, 1.4, steel), mkBox(0.055, 0.05, 0.05, 0, 0, 1.22, rope));
  H.bat = new THREE.Group(); H.bat.add(mkBox(0.04, 0.04, 0.35, 0, 0, 0.12, wood), mkBox(0.08, 0.08, 0.55, 0, 0, 0.62, wood), mkBox(0.03, 0.03, 0.03, 0.045, 0, 0.7, steel), mkBox(0.03, 0.03, 0.03, -0.045, 0.01, 0.6, steel), mkBox(0.03, 0.03, 0.03, 0, 0.045, 0.78, steel));
  H.stone_axe = new THREE.Group(); H.stone_axe.add(mkBox(0.05, 0.05, 0.85, 0, 0, 0.34, wood), mkBox(0.09, 0.16, 0.2, 0, 0.07, 0.72, _hm(0x8d8f90, 0, 0.1)), mkBox(0.06, 0.06, 0.06, 0, 0, 0.62, rope));
  H.stone_pick = new THREE.Group(); H.stone_pick.add(mkBox(0.05, 0.05, 0.85, 0, 0, 0.34, wood), mkBox(0.05, 0.05, 0.5, 0, 0.05, 0.74, _hm(0x8d8f90, 0, 0.1)), mkBox(0.06, 0.06, 0.06, 0, 0, 0.7, rope));
  H.pickaxe = new THREE.Group(); H.pickaxe.add(mkBox(0.05, 0.05, 0.95, 0, 0, 0.38, wood), mkBox(0.05, 0.06, 0.6, 0, 0.05, 0.8, steel));
  H.knife = new THREE.Group(); H.knife.add(mkBox(0.03, 0.06, 0.34, 0, 0, 0.3, _hm(0x5d6670, 0, 0.3)), mkBox(0.04, 0.04, 0.14, 0, 0, 0.08, grip));
  H.machete = new THREE.Group(); H.machete.add(mkBox(0.03, 0.11, 0.72, 0, 0, 0.58, blade), mkBox(0.045, 0.05, 0.26, 0, 0, 0.1, grip), mkBox(0.04, 0.04, 0.05, 0, 0.0, 0.2, steel));
  for (const k of Object.keys(H)) { H[k].visible = false; }
  return H;
}

// ------------------------------------------------------------------ look (character customisation)
const SKINS = [null, '#f1c9a5', '#d9a47a', '#b97c52', '#8a5636', '#5b3a24'];
const JACKETS = [null, '#3f6b4a', '#3a4f7a', '#7a3a3a', '#4a4a4f', '#c9b787'];
const PANTS = [null, '#2f3a2c', '#2b3446', '#5a4a36', '#1e1e22', '#6b6e57'];
const HEADS = ['helmet', 'cap', 'beanie', 'shemagh', 'ghutra', 'bandana', 'hair', 'hairlong', 'curly', 'none'];
const HAIRS = [null, '#1b1713', '#4a3222', '#8a6a3a', '#b8b0a0', '#8a2a20'];
const HEAD_NAMES = { helmet: ['خوذة', 'Helmet'], cap: ['كاب', 'Cap'], beanie: ['قبعة', 'Beanie'], shemagh: ['شماغ', 'Shemagh'], ghutra: ['غترة', 'Ghutra'], bandana: ['باندانا', 'Bandana'], hair: ['شعر قصير', 'Short hair'], hairlong: ['شعر طويل', 'Long hair'], curly: ['شعر مجعد', 'Curly hair'], none: ['بدون', 'None'] };
const DEFLOOK = { skin: 0, jacket: 0, pants: 0, hair: 0, head: 'cap', beard: 'stubble', vest: false, pack: true, goggles: false, name: '' };
const look = { ...DEFLOOK };
try { Object.assign(look, JSON.parse(localStorage.getItem('gw3dLook') || '{}')); } catch (e) { /* storage blocked */ }
const saveLook = () => { try { localStorage.setItem('gw3dLook', JSON.stringify(look)); } catch (e) { /* private mode */ } };
const gm = (name, col) => new THREE.MeshStandardMaterial({ name, color: new THREE.Color(col), roughness: 0.85 });
function headGear(kind) { // built in the neck's local space (head centre is about y 0.14, z 0.035, radius 0.125)
  const out = [], add = (geo, mat, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); out.push(m); return m; };
  const sph = (r, ws = 14, hs = 10, phi = Math.PI * 2, th = Math.PI) => new THREE.SphereGeometry(r, ws, hs, 0, phi, 0, th);
  if (kind === 'hair') { add(sph(0.138, 14, 10, Math.PI * 2, Math.PI * 0.55), gm('g_hair', '#1b1713'), 0, 0.16, 0.0); }
  else if (kind === 'cap') {
    add(sph(0.142, 14, 10, Math.PI * 2, Math.PI * 0.5), gm('g_cap', '#2f5d3a'), 0, 0.19, 0.0);
    add(new THREE.BoxGeometry(0.2, 0.02, 0.14), gm('g_cap', '#2f5d3a'), 0, 0.2, 0.15);
  } else if (kind === 'shemagh' || kind === 'ghutra') {
    const base = kind === 'ghutra' ? '#f3f1ec' : '#c8342f', trim = kind === 'ghutra' ? '#e4e0d6' : '#f1ece4';
    add(sph(0.148, 16, 12, Math.PI * 2, Math.PI * 0.62), gm('g_cloth', base), 0, 0.17, -0.005);
    add(new THREE.BoxGeometry(0.34, 0.28, 0.06), gm('g_cloth', base), 0, 0.02, -0.13);       // back drape
    add(new THREE.BoxGeometry(0.06, 0.24, 0.2), gm('g_cloth', base), 0.15, 0.04, -0.03);     // side drapes
    add(new THREE.BoxGeometry(0.06, 0.24, 0.2), gm('g_cloth', base), -0.15, 0.04, -0.03);
    add(new THREE.BoxGeometry(0.2, 0.012, 0.06), gm('g_trim', trim), 0, 0.2, 0.13);          // front fold
    const ring = add(new THREE.TorusGeometry(0.14, 0.014, 6, 20), gm('g_igal', '#15161a'), 0, 0.23, -0.005, Math.PI / 2); ring.name = 'igal';
  }
  return out;
}
// ---- skinned hero (hero.glb): body parts, clothes, headgear and beards are separate meshes toggled by name; materials are tinted by role
const HEAD_PART = { helmet: 'H_Helmet', cap: 'H_Cap', beanie: 'H_Beanie', shemagh: 'H_Shemagh', ghutra: 'H_Ghutra', bandana: 'H_Bandana', hair: 'H_Hair_Short', hairlong: 'H_Hair_Long', curly: 'H_Hair_Curly', none: null };
const BEARD_PART = { none: null, stubble: 'B_Stubble', beard: 'B_Beard' };
function initHeroSkinned(g) {
  A.hero = g; A.playerClips = g.animations; const names = [];
  g.scene.traverse((o) => { if (/^(P_|H_|B_)/.test(o.name)) { const n = o.name.replace(/_\d+$/, ''); if (!names.includes(n)) names.push(n); } });
  A.heroParts = names; A.playerProto = buildPlayerProto();
}
function buildPlayerProto() {
  if (!A.hero) return buildLegacyPlayerProto();
  const want = new Set(['P_Body', 'P_Jacket', 'P_Pants', 'P_Boots']);
  if (look.vest) want.add('P_Vest'); if (look.pack) want.add('P_Pack'); if (look.goggles) want.add('H_Goggles');
  const hp = HEAD_PART[look.head]; if (hp) want.add(hp); const bp = BEARD_PART[look.beard || 'none']; if (bp) want.add(bp);
  const root = prepChar(SkeletonUtils.clone(A.hero.scene), (v) => want.has(v) || !/^(P_|H_|B_)/.test(v), A.heroParts);
  const sk = SKINS[look.skin], jk = JACKETS[look.jacket], pn = PANTS[look.pants], hc = HAIRS[look.hair || 0];
  root.traverse((o) => {
    if (!o.isMesh && !o.isSkinnedMesh) return; const arr = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of arr) { if (!m.color || isGlowMat(m)) continue; const n = m.name; if (n === 'skin' && sk) m.color.set(sk); else if ((n === 'jacket' || n === 'shirt') && jk) m.color.set(jk); else if (n === 'pants' && pn) m.color.set(pn); else if (n === 'hair' && hc) m.color.set(hc); }
  });
  return root;
}
function buildLegacyPlayerProto() { // bakes the old soldier GLB with the chosen colours and head gear
  const root = A.playerSrc.clone(true), drop = [];
  if (look.head !== 'helmet') drop.push('P_Helmet', 'P_Rim', 'P_Goggles', 'P_Strap');
  if (!look.vest) drop.push('P_Vest', 'P_Pouch0', 'P_Pouch1', 'P_Pouch2');
  for (const n of drop) { const o = root.getObjectByName(n); if (o && o.parent) o.parent.remove(o); }
  const neck = root.getObjectByName('P_Neck');
  if (neck) for (const m of headGear(look.head)) neck.add(m);
  const sk = SKINS[look.skin], jk = JACKETS[look.jacket], pn = PANTS[look.pants];
  const tint = (n, c) => { if (n === 'p_skin' && sk) c.set(sk); else if (n === 'p_jacket' && jk) c.set(jk); else if (n === 'p_pants' && pn) c.set(pn); };
  return bakeRig(root, { tint, cast: true });
}
function rebuildPlayer() {
  const old = player; const st = old ? { x: old.x, z: old.z, yaw: old.yaw } : null;
  if (old) { scene.remove(old.obj); scene.remove(old.blob); }
  const prev = A.playerProto; A.playerProto = buildPlayerProto();
  player = makePlayer(); if (st) Object.assign(player, st);
  if (prev && !A.hero) prev.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); });
  player.obj.position.set(player.x, 0, player.z); setHeld();
}
// weapon id -> Blender weapon model (weapons.glb); anything missing falls back to the simple box models
const WMODEL = { stick: 'W_Stick', spear: 'W_Spear_Wood', bat: 'W_Bat_Nails', machete: 'W_Machete', axe: 'W_Axe_Iron', katana: 'W_Machete', pistol: 'W_Pistol', shotgun: 'W_Shotgun', rifle: 'W_Rifle_Hunting', stone_axe: 'W_Axe_Stone', hatchet: 'W_Hatchet', pickaxe: 'W_Pickaxe', stone_pick: 'W_Pickaxe', club: 'W_Branch_Club', torch: 'W_Torch', knife: 'W_Knife_Hunting', hammer: 'W_Hammer', crowbar: 'W_Crowbar', stone_spear: 'W_Spear_Stone', revolver: 'W_Revolver', ak: 'W_Rifle_Assault' };
const wMesh = (name) => { const t = A.props[name]; if (!t) return null; const g = new THREE.Group(); if (t.lit) { const m = new THREE.Mesh(t.lit, MAT_LIT); m.castShadow = true; g.add(m); } if (t.glow) g.add(new THREE.Mesh(t.glow, MAT_GLOW)); g.userData.len = (t.meta && t.meta.len) || 0.8; return g; };
function makePlayer() {
  const obj = A.hero ? SkeletonUtils.clone(A.playerProto) : A.playerProto.clone(true);
  const mixer = new THREE.AnimationMixer(obj);
  const acts = {}; for (const c of A.playerClips) acts[c.name] = mixer.clipAction(c);
  acts.Idle.play(); acts.Run.setEffectiveWeight(0).play(); acts.Walk.setEffectiveWeight(0).play();
  let rifle, muzzle, rifleMeshes = [], held, hand = null;
  if (A.hero) {
    hand = obj.getObjectByName('Hand_R'); rifle = new THREE.Group(); muzzle = new THREE.Object3D(); rifle.add(muzzle);
    if (hand) { obj.updateMatrixWorld(true); const q = new THREE.Quaternion(); hand.getWorldQuaternion(q); rifle.quaternion.copy(q.invert()); rifle.position.set(...HAND_OFF); hand.add(rifle); } else obj.add(rifle);
    held = {}; for (const id of Object.keys(WDEF)) { const g = WMODEL[id] ? wMesh(WMODEL[id]) : null; if (g) { held[id] = g; rifle.add(g); } }
    const lg = makeHeld(); for (const k of Object.keys(lg)) if (!held[k]) { held[k] = lg[k]; rifle.add(lg[k]); }
    rifle.userData.base = rifle.position.clone(); muzzle.userData.base = muzzle.position.clone();
  } else {
    rifle = obj.getObjectByName('P_Rifle'); rifle.userData.base = rifle.position.clone();
    muzzle = obj.getObjectByName('P_Muzzle'); muzzle.userData.base = muzzle.position.clone();
    rifleMeshes = rifle.children.filter((c) => c.isMesh);
    held = makeHeld(); for (const k of Object.keys(held)) rifle.add(held[k]);
  }
  const spot = new THREE.SpotLight(0xfff0cc, 140, 24, 0.5, 0.7, 1.4);
  spot.position.set(0, 1.5, 0.2); const tgt = new THREE.Object3D(); tgt.position.set(0, 0.2, 9); obj.add(spot, tgt); spot.target = tgt;
  const flash = new THREE.PointLight(0xffb347, 0, 9, 2); flash.position.set(0, 1.3, 0.9); obj.add(flash);
  scene.add(obj);
  const blob = new THREE.Mesh(blobGeo, blobMat); blob.scale.set(1.5, 1, 1.5); blob.position.y = 0.03; scene.add(blob);
  return { obj, mixer, acts, rifle, rifleMeshes, held, muzzle, spot, flash, blob, hand, skinned: !!A.hero, w: { Idle: 1, Walk: 0, Run: 0 }, act: null, x: 0, z: 0, yaw: 0, speed: 0, cd: 0, recoil: 0, flashT: 0, swingT: 1, swingDir: 1, r: 0.45, anim: 'Idle' };
}
let HAND_OFF = [0, 0.05, 0]; // grip offset inside the Hand_R bone (tuned against the hero model)
function setPlayerAnim(p, name, ts = 1) {
  p.anim = name; p.acts[name].timeScale = ts;
  if (!p.skinned) for (const k of ['Idle', 'Run', 'Walk']) p.acts[k].setEffectiveWeight(k === name ? 1 : 0);
}
function pAction(p, name, loop = false, ts = 1) { // one-shot full-body clip (Swing / Shoot / Gather / Hurt) over the locomotion layer
  const a = p.acts[name]; if (!p.skinned || !a) return;
  if (p.act && p.act.a === a && loop) return;
  if (p.act) p.act.a.stop();
  a.reset(); a.enabled = true; a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = true; a.timeScale = ts; a.setEffectiveWeight(0); a.play();
  p.act = { name, a, t: 0, dur: a.getClip().duration / ts, loop };
}
function pActionEnd(p, name) { if (p.act && (!name || p.act.name === name) && p.act.loop) p.act.loop = false, p.act.t = Math.max(p.act.t, p.act.dur - 0.15); }
function updatePlayerAnim(p, dt) { // blends Idle/Walk/Run and the one-shot overlay (skinned hero only)
  if (!p.skinned) return;
  let aw = 0;
  if (p.act) {
    p.act.t += dt; const { dur } = p.act;
    if (p.act.loop && p.act.t > dur) p.act.t -= dur;
    aw = Math.min(1, p.act.t / 0.07) * (p.act.loop ? 1 : Math.min(1, Math.max(0, (dur - p.act.t) / 0.14)));
    p.act.a.setEffectiveWeight(aw);
    if (!p.act.loop && p.act.t >= dur) { p.act.a.stop(); p.act = null; aw = 0; }
  }
  for (const k of ['Idle', 'Walk', 'Run']) { const tgt = k === p.anim ? 1 : 0; p.w[k] += (tgt - p.w[k]) * Math.min(1, dt * 10); p.acts[k].setEffectiveWeight(p.w[k] * (1 - aw)); }
}
const curW = () => { const s = S.slots[S.sel]; return s ? { id: s.id, def: WDEF[s.id], item: s } : { id: 'fists', def: WDEF.fists, item: null }; };
function setHeld() {
  if (!player) return; const w = curW();
  for (const m of player.rifleMeshes) m.visible = w.id === 'rifle';
  for (const k of Object.keys(player.held)) player.held[k].visible = k === w.id;
  const hm = player.held[w.id];
  if (player.skinned) { const z = (hm && hm.userData.len) ? Math.max(0.3, hm.userData.len) : (w.def.muzzle || 0.5); player.muzzle.position.set(0, 0.03, z); }
  else { player.muzzle.position.copy(player.muzzle.userData.base); if (w.def.muzzle) player.muzzle.position.z = w.def.muzzle; }
}

// ------------------------------------------------------------------ zombies
const ZTYPES = {
  walker: { hp: 6, speed: 1.5, wander: 0.55, sight: 11, r: 0.5, dmg: 8, scale: 1.0, anim: 1.0 },
  runner: { hp: 4, speed: 3.5, wander: 0.7, sight: 14, r: 0.45, dmg: 6, scale: 0.92, anim: 1.9 },
  brute: { hp: 22, speed: 1.2, wander: 0.5, sight: 11, r: 0.85, dmg: 22, scale: 1.55, anim: 0.85 },
};
const alertTex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 7; g.strokeStyle = '#fff'; g.strokeText('!', 32, 34); g.fillStyle = '#e8261f'; g.fillText('!', 32, 34); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const alerts = []; for (let i = 0; i < 8; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: alertTex, depthTest: false, transparent: true, fog: false })); sp.visible = false; sp.renderOrder = 10; scene.add(sp); alerts.push({ sp, t: 0, z: null }); }
function showAlert(z) { const a = alerts.find((q) => q.t <= 0); if (!a) return; a.t = 1.1; a.z = z; a.sp.visible = true; }
function updateAlerts(dt) {
  for (const a of alerts) { if (a.t <= 0) continue; a.t -= dt; if (a.t <= 0 || !a.z || a.z.state === 'dead') { a.t = 0; a.sp.visible = false; continue; } const k = Math.min(1, (1.1 - a.t) * 8); a.sp.position.set(a.z.x, 2.5 * a.z.def.scale + Math.sin(S.t * 14) * 0.05, a.z.z); a.sp.scale.setScalar(0.35 + 0.65 * k); }
}
// ---- skinned zombies (zombies.glb: one Rig + Z_<Variant> meshes; clips Idle/Walk/Run/Attack/Hit/Death)
const ZV = []; // {name, root, kind, h}
const isGlowMat = (m) => m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.01;
function charMat(m, hasCol) { // glTF material -> game material (lit with baked AO, or flat glowing)
  if (isGlowMat(m)) { const g = new THREE.MeshBasicMaterial({ color: m.emissive.clone().multiplyScalar(m.emissiveIntensity || 1), toneMapped: false, fog: true }); g.name = m.name; return g; }
  const l = new THREE.MeshStandardMaterial({ color: m.color.clone(), vertexColors: hasCol, roughness: 0.82, metalness: 0.05 }); l.name = m.name; return l;
}
function variantOf(o, names) { for (let q = o; q; q = q.parent) { const n = q.name.replace(/_\d+$/, ''); if (names.includes(q.name)) return q.name; if (names.includes(n)) return n; } return null; }
function prepChar(root, keep, names) { // keep only the meshes of the wanted variants / parts, convert materials
  const drop = [];
  root.traverse((o) => {
    if (!(o.isMesh || o.isSkinnedMesh)) return;
    const v = variantOf(o, names);
    if (v && !keep(v)) { drop.push(o); return; }
    const arr = Array.isArray(o.material) ? o.material : [o.material]; const hasCol = !!o.geometry.attributes.color;
    const nm = arr.map((m) => charMat(m, hasCol)); o.material = Array.isArray(o.material) ? nm : nm[0];
    o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; o.userData.part = v;
  });
  for (const o of drop) if (o.parent) o.parent.remove(o);
  return root;
}
function initZombieSkinned(g) {
  A.zombieClips = g.animations;
  const names = []; const meta = (A.zmeta && A.zmeta.variants) || {};
  for (const k of Object.keys(meta)) names.push(k);
  if (!names.length) g.scene.traverse((o) => { if (/^Z_/.test(o.name)) { const n = o.name.replace(/_\d+$/, ''); if (!names.includes(n)) names.push(n); } });
  for (const nm of names) {
    const root = prepChar(SkeletonUtils.clone(g.scene), (v) => v === nm, names);
    const kind = /Runner/i.test(nm) ? 'runner' : /Brute|Bloat/i.test(nm) ? 'brute' : /Soldier/i.test(nm) ? 'soldier' : 'walker';
    ZV.push({ name: nm, root, kind, h: (meta[nm] && meta[nm].h) || 1.8, sc: (meta[nm] && meta[nm].scale) || 1 });
  }
}
function zTint(m) { // per-zombie colour variety for the tintable material roles
  const n = m.name; if (!m.color) return;
  if (n === 'skin') m.color.offsetHSL(rand(-0.03, 0.03), rand(-0.12, 0.04), rand(-0.07, 0.05));
  else if (n === 'shirt' || n === 'jacket' || n === 'cloth') m.color.offsetHSL(rand(-0.5, 0.5), rand(-0.1, 0.05), rand(-0.06, 0.04));
  else if (n === 'pants') m.color.offsetHSL(rand(-0.05, 0.05), rand(-0.1, 0.05), rand(-0.05, 0.03));
}
function zPlay(z, name, once = false, fade = 0.2) {
  const a = z.acts[name] || z.acts.Walk; if (!a || z.cur === a) return;
  a.reset(); a.enabled = true; a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, Infinity); a.clampWhenFinished = once; a.setEffectiveWeight(1); a.play();
  if (z.cur) z.cur.crossFadeTo(a, fade, false); z.cur = a;
}
function zAnim(z, name) {
  if (z.skinned) { zPlay(z, name); return; }
  z.acts.Walk.setEffectiveWeight(name === 'Walk' ? 1 : 0); z.acts.Attack.setEffectiveWeight(name === 'Attack' ? 1 : 0); z.acts.Idle.setEffectiveWeight(name === 'Idle' ? 1 : 0);
}
function setZ(z, st) {
  if (z.state === st) return; z.state = st; z.stateT = 0;
  if (st === 'attack') { zAnim(z, 'Attack'); sfx.zattack(z.x, z.z); if (!z.skinned) { z.acts.Attack.reset().play(); } z.atkT = 0; }
  else if (st === 'idle' || st === 'rising') zAnim(z, 'Idle');
  else if (st === 'chase' && z.skinned && z.acts.Run && (z.def.run || z.horde)) zPlay(z, 'Run');
  else zAnim(z, 'Walk');
}
function pickVariant(type) {
  const pool = ZV.filter((v) => v.kind === type); const list = pool.length ? pool : ZV.filter((v) => v.kind === 'walker');
  return list[Math.floor(Math.random() * list.length)];
}
function createZombie(type, x, z, state = 'idle') {
  const T0 = ZTYPES[type];
  let obj, mats = [], skinned = false, sc = T0.scale, vname = '';
  if (ZV.length) {
    const v = pickVariant(type); obj = SkeletonUtils.clone(v.root); skinned = true; vname = v.name; sc = v.sc * 0.92 * (0.96 + Math.random() * 0.1); // authored ~1.96 m, the hero is 1.8 m
    obj.traverse((o) => { if (!(o.isMesh || o.isSkinnedMesh)) return; const arr = Array.isArray(o.material) ? o.material : [o.material]; const nm = arr.map((m) => { const c = m.clone(); zTint(c); if (c.emissive && !isGlowMat(c)) mats.push(c); return c; }); o.material = Array.isArray(o.material) ? nm : nm[0]; });
  } else {
    const variant = type === 'brute' ? 3 : type === 'runner' ? 2 : 1 + Math.floor(Math.random() * 2) - (Math.random() < 0.4 ? 1 : 0);
    obj = ZPROTO[clamp(variant, 0, ZPROTO.length - 1)].clone(true);
    const matL = MAT_LIT.clone(); obj.traverse((o) => { if (o.isMesh && o.material === MAT_LIT) o.material = matL; }); mats.push(matL); sc = T0.scale * (0.95 + Math.random() * 0.1);
  }
  obj.scale.setScalar(sc); obj.rotation.order = 'YXZ';
  const mixer = new THREE.AnimationMixer(obj);
  const acts = {}; for (const c of A.zombieClips) acts[c.name] = mixer.clipAction(c);
  const zb = { obj, mixer, acts, blob: null, mats, skinned, vname, cur: null, type, def: T0, hp: T0.hp, x, z, yaw: Math.random() * 6.28, state: '', stateT: 0, atkT: 0, deadT: 0, wob: Math.random() * 6, r: T0.r, tx: x, tz: z, lostT: 0, horde: false, flashT: 0, riseT: 0 };
  if (!skinned) { acts.Walk.play(); acts.Walk.time = Math.random() * 1.0; acts.Attack.setEffectiveWeight(0).play(); acts.Idle.setEffectiveWeight(0).play(); }
  scene.add(obj);
  const blob = new THREE.Mesh(blobGeo, blobMat); blob.scale.set(sc * 1.5, 1, sc * 1.5); blob.position.y = 0.03; scene.add(blob); zb.blob = blob;
  obj.position.set(x, 0, z); blob.position.set(x, 0.03, z);
  zombies.push(zb); setZ(zb, state);
  if (skinned && zb.cur) zb.cur.time = Math.random() * zb.cur.getClip().duration;
  if (state === 'rising') { zb.blob.visible = false; zb.obj.position.y = -2.2; burst(x, 0.2, z, 16, 0x5a4630, 3, 3); }
  if (state === 'idle') zb.stateT = -Math.random() * 3;
  return zb;
}
const zFlash = (z, r, g, b) => { for (const m of z.mats) m.emissive.setRGB(r, g, b); };
function aware(z) { if (z.state === 'chase' || z.state === 'attack' || z.state === 'dead' || z.state === 'rising') return; setZ(z, 'chase'); showAlert(z); if (Math.random() < 0.6) sfx.growl(z.x, z.z); }
function makeNoise(x, z, radius, ring = true) {
  S.noiseLvl = Math.max(S.noiseLvl, radius);
  for (const zb of zombies) {
    if (zb.state === 'dead' || zb.state === 'rising') continue;
    const d = Math.hypot(zb.x - x, zb.z - z); if (d > radius) continue;
    if (d < radius * 0.5) aware(zb);
    else if (zb.state !== 'chase' && zb.state !== 'attack') { zb.tx = x + (Math.random() - 0.5) * 4; zb.tz = z + (Math.random() - 0.5) * 4; if (zb.state !== 'investigate') { setZ(zb, 'investigate'); if (Math.random() < 0.4) showAlert(zb); } }
  }
  if (ring && radius >= 15) spawnNoiseRing(x, z, radius);
}
const noiseRings = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false })); m.visible = false; m.position.y = 0.09; scene.add(m); noiseRings.push({ m, t: 0, r: 1 }); }
function spawnNoiseRing(x, z, r) { const q = noiseRings.find((n) => n.t <= 0); if (!q) return; q.t = 0.7; q.r = r; q.m.position.x = x; q.m.position.z = z; q.m.visible = true; }
function updateNoiseRings(dt) { for (const q of noiseRings) { if (q.t <= 0) continue; q.t -= dt; const k = 1 - Math.max(0, q.t) / 0.7; q.m.scale.setScalar(Math.max(0.5, q.r * (0.15 + 0.85 * k))); q.m.material.opacity = 0.4 * (1 - k); if (q.t <= 0) q.m.visible = false; } }

// ---- debris particles (instanced)
const MAXP = 200;
const partMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.12, 0.12), new THREE.MeshBasicMaterial({ toneMapped: false }), MAXP);
partMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); partMesh.frustumCulled = false;
const parts = []; for (let i = 0; i < MAXP; i++) parts.push({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 1 });
partMesh.setColorAt(0, new THREE.Color(1, 1, 1)); scene.add(partMesh);
let partCursor = 0; const _m = new THREE.Matrix4(), _c = new THREE.Color(), _z = new THREE.Matrix4().makeScale(0, 0, 0);
for (let i = 0; i < MAXP; i++) partMesh.setMatrixAt(i, _z);
function burst(x, y, z, n, color, spd = 4, up = 3) {
  for (let i = 0; i < n; i++) {
    const p = parts[partCursor], idx = partCursor; partCursor = (partCursor + 1) % MAXP;
    p.life = 0.5 + Math.random() * 0.5; p.p.set(x, y, z);
    const a = Math.random() * Math.PI * 2, s = Math.random() * spd; p.v.set(Math.cos(a) * s, up * (0.4 + Math.random()), Math.sin(a) * s); p.s = 0.6 + Math.random() * 0.9;
    _c.set(color).offsetHSL(0, 0, (Math.random() - 0.5) * 0.15); partMesh.setColorAt(idx, _c);
  }
  if (partMesh.instanceColor) partMesh.instanceColor.needsUpdate = true;
}
function updateParts(dt) {
  for (let i = 0; i < MAXP; i++) {
    const p = parts[i]; if (p.life <= 0) continue;
    p.life -= dt; p.v.y -= 14 * dt; p.p.addScaledVector(p.v, dt);
    if (p.p.y < 0.05) { p.p.y = 0.05; p.v.multiplyScalar(0.4); p.v.y = 0; }
    const s = p.life > 0 ? p.s * Math.min(1, p.life * 3) : 0;
    _m.makeScale(s, s, s); _m.setPosition(p.p); partMesh.setMatrixAt(i, _m);
    if (p.life <= 0) partMesh.setMatrixAt(i, _z);
  }
  partMesh.instanceMatrix.needsUpdate = true;
}
// ---- blood decals (instanced, they shrink away)
const MAXD = 40, decals = []; let decalCursor = 0;
const decalMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: radialTexture('rgba(120,10,16,.85)', 'rgba(120,10,16,0)'), transparent: true, depthWrite: false }), MAXD);
decalMesh.frustumCulled = false; scene.add(decalMesh);
for (let i = 0; i < MAXD; i++) { decals.push({ x: 0, z: 0, s: 0, age: 99 }); decalMesh.setMatrixAt(i, _z); }
function addDecal(x, z, s) { const d = decals[decalCursor]; decalCursor = (decalCursor + 1) % MAXD; d.x = x; d.z = z; d.s = s; d.age = 0; }
function updateDecals(dt) {
  for (let i = 0; i < MAXD; i++) {
    const d = decals[i]; if (d.age > 60) continue; d.age += dt;
    const k = d.age < 45 ? Math.min(1, d.age * 6) : Math.max(0, 1 - (d.age - 45) / 15);
    _m.makeScale(d.s * k, 1, d.s * k); _m.setPosition(d.x, 0.02 + i * 0.0004, d.z); decalMesh.setMatrixAt(i, d.age > 60 ? _z : _m);
  }
  decalMesh.instanceMatrix.needsUpdate = true;
}

// ---- bullets (pooled tracers)
const MAXB = 56; const bullets = [];
const tracerGeo = new THREE.BoxGeometry(0.05, 0.05, 1.1).translate(0, 0, -0.55);
const tracerMat = new THREE.MeshBasicMaterial({ color: 0xffe59a, toneMapped: false });
for (let i = 0; i < MAXB; i++) { const m = new THREE.Mesh(tracerGeo, tracerMat); m.visible = false; scene.add(m); bullets.push({ m, on: false, x: 0, z: 0, y: 1.1, dx: 0, dz: 0, life: 0, speed: 40, dmg: 1, pierce: 0, last: null }); }
function fireGun(w) {
  player.muzzle.getWorldPosition(tmpV); const mx = tmpV.x, my = tmpV.y, mz = tmpV.z;
  for (let i = 0; i < (w.pellets || 1); i++) {
    const b = bullets.find((q) => !q.on); if (!b) break;
    const sp = (Math.random() * 2 - 1) * w.spread, c = Math.cos(sp), s = Math.sin(sp);
    const dx = input.ax * c - input.az * s, dz = input.ax * s + input.az * c;
    b.on = true; b.life = w.life; b.speed = w.speed; b.dmg = w.dmg; b.pierce = w.pierce || 0; b.last = null;
    b.x = mx; b.z = mz; b.y = my; b.dx = dx; b.dz = dz; b.m.visible = true; b.m.rotation.y = Math.atan2(dx, dz) + Math.PI; b.m.position.set(b.x, b.y, b.z);
  }
  player.recoil = 1; player.flashT = 0.05; player.flash.intensity = w.pellets ? 22 : 14; S.shake = Math.min(0.5, S.shake + (w.pellets ? 0.14 : 0.05));
}
function segHit(ax, az, bx, bz, cx, cz, r) {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz; let t = l2 > 0 ? ((cx - ax) * dx + (cz - az) * dz) / l2 : 0; t = clamp(t, 0, 1);
  const px = ax + dx * t - cx, pz = az + dz * t - cz; return px * px + pz * pz <= r * r ? t : -1;
}
function updateBullets(dt) {
  for (const b of bullets) {
    if (!b.on) continue;
    const sp = b.speed * dt, nx = b.x + b.dx * sp, nz = b.z + b.dz * sp;
    let best = -1, bz = null, bb = null;
    for (const z of zombies) { if (z.state === 'dead' || z.state === 'rising' || z === b.last) continue; const t = segHit(b.x, b.z, nx, nz, z.x, z.z, z.r + 0.05); if (t >= 0 && (best < 0 || t < best)) { best = t; bz = z; } }
    for (const q of barrels) { if (q.dead) continue; const t = segHit(b.x, b.z, nx, nz, q.x, q.z, q.r + 0.05); if (t >= 0 && (best < 0 || t < best)) { best = t; bz = null; bb = q; } }
    let hitStatic = false;
    if (best < 0) nearColliders(nx, nz, 1.5, (c) => { if (!c.dead && c.kind !== 'barrel' && (nx - c.x) ** 2 + (nz - c.z) ** 2 < c.r * c.r) hitStatic = true; });
    if (bz) { damageZombie(bz, b.dmg, b.dx, b.dz); if (b.pierce > 0) { b.pierce--; b.dmg *= 0.6; b.last = bz; b.x = nx; b.z = nz; b.m.position.set(b.x, b.y, b.z); } else b.on = false; }
    else if (bb) { bb.hp--; burst(bb.x, 1, bb.z, 5, 0x7dff4f, 2, 2); sfx.clank(bb.x, bb.z); if (bb.hp <= 0) explodeBarrel(bb); b.on = false; }
    else if (hitStatic || (b.life -= dt) <= 0 || Math.hypot(nx, nz) > WORLD + 4) { if (hitStatic) burst(nx, b.y, nz, 3, 0xcfd3d8, 2, 2); b.on = false; }
    else { b.x = nx; b.z = nz; b.m.position.set(b.x, b.y, b.z); }
    if (!b.on) b.m.visible = false;
  }
}
function explodeBarrel(q) {
  q.dead = true; scene.remove(q.obj); sfx.boom(q.x, q.z);
  burst(q.x, 0.8, q.z, 40, 0x7dff4f, 9, 7); burst(q.x, 0.8, q.z, 16, 0xffb347, 7, 6);
  S.shake = 0.9; S.heat += 15; makeNoise(q.x, q.z, 38);
  for (const z of zombies) if (z.state !== 'dead' && z.state !== 'rising' && Math.hypot(z.x - q.x, z.z - q.z) < 6) damageZombie(z, 9, z.x - q.x, z.z - q.z, true);
  for (const o of barrels) if (!o.dead && o !== q && Math.hypot(o.x - q.x, o.z - q.z) < 5) { o.hp = 0; setTimeout(() => !o.dead && explodeBarrel(o), 140); }
  if (Math.hypot(player.x - q.x, player.z - q.z) < 3.2) hurtPlayer(15);
  const l = player.flash; l.position.set(q.x - player.x, 2, q.z - player.z); l.intensity = 30; player.flashT = 0.12;
  setTimeout(() => l.position.set(0, 1.3, 0.9), 120);
}
function damageZombie(z, dmg, dx, dz, quiet, knock = 0.18) {
  if (z.state === 'dead' || z.state === 'rising') return;
  z.hp -= dmg; const l = Math.hypot(dx, dz) || 1;
  z.x += dx / l * knock; z.z += dz / l * knock; z.flashT = 0.1;
  burst(z.x, 1.1, z.z, 4, 0x6e1014, 2.5, 2.5); if (!quiet) sfx.hit(z.x, z.z);
  if (z.state !== 'chase' && z.state !== 'attack') aware(z);
  if (z.hp <= 0) killZombie(z);
}
function killZombie(z) {
  z.state = 'dead'; z.deadT = 0; zFlash(z, 0, 0, 0);
  if (z.skinned && z.acts.Death) zPlay(z, 'Death', true, 0.08); else if (!z.skinned) { z.acts.Walk.paused = true; z.acts.Attack.paused = true; z.acts.Idle.paused = true; }
  S.kills++; sfx.die(z.x, z.z); burst(z.x, 1, z.z, 14, 0x5f7a42, 4, 4); addDecal(z.x, z.z, 1.6 + Math.random() * 1.2);
  corpses.push(z);
  if (corpses.length > 14) { const old = corpses.shift(); removeZombie(old); }
}
function removeZombie(z) { scene.remove(z.obj); scene.remove(z.blob); for (const m of z.mats) m.dispose(); const i = zombies.indexOf(z); if (i >= 0) zombies.splice(i, 1); }


// ------------------------------------------------------------------ hurt / damage helpers
function hurtPlayer(d) {
  if (S.over || S.sleep) return; S.hp = Math.max(0, S.hp - d); S.hurtT = 0.35; S.shake = Math.min(0.6, S.shake + 0.25); sfx.hurt();
  $('hurt').style.opacity = '1'; if (P.fn) closePanel(); S.search = null; updateHud();
  if (S.hp <= 0) die();
}

// ------------------------------------------------------------------ HUD helpers
let bannerTimer = 0;
function banner(txt, ms = 1800) { const b = $('banner'); b.textContent = txt; b.classList.add('show'); clearTimeout(bannerTimer); bannerTimer = setTimeout(() => b.classList.remove('show'), ms); }
function toast(txt, cls = '') {
  const f = $('feed'); const d = document.createElement('div'); d.className = 'toast ' + cls; d.textContent = txt; f.appendChild(d);
  while (f.children.length > 4) f.removeChild(f.firstChild);
  setTimeout(() => d.remove(), 2700);
}
const ICON = {
  fists: '<svg viewBox="0 0 36 20"><rect x="11" y="3" width="14" height="13" rx="4"/></svg>',
  stick: '<svg viewBox="0 0 36 20"><path d="M7 18L29 4"/></svg>',
  spear: '<svg viewBox="0 0 36 20"><path d="M5 18L27 6"/><path d="M26 2l7 5-8 2z"/></svg>',
  bat: '<svg viewBox="0 0 36 20"><path d="M6 18L24 7"/><path d="M22 5l9 3-2 4z"/></svg>',
  machete: '<svg viewBox="0 0 36 20"><path d="M6 17L20 8"/><path d="M19 7c5-4 10-4 12-1-4 4-9 6-12 8z"/></svg>',
  pistol: '<svg viewBox="0 0 36 20"><path d="M7 4h22v6H18l-2 7h-5l2-7H7z"/></svg>',
  axe: '<svg viewBox="0 0 36 20"><path d="M7 18L25 3"/><path d="M22 2c6 1 9 5 9 9-5-1-9-4-9-9z"/></svg>',
  katana: '<svg viewBox="0 0 36 20"><path d="M6 18L30 3"/><circle cx="8" cy="16" r="2.4"/></svg>',
  shotgun: '<svg viewBox="0 0 36 20"><path d="M3 8h30v4H13l-3 6H6l2-6H3z"/></svg>',
  rifle: '<svg viewBox="0 0 36 20"><path d="M2 9h32v3H15l-2 6H9l2-6H2z"/></svg>',
  stone_axe: '<svg viewBox="0 0 36 20"><path d="M7 18L25 3"/><path d="M21 2l9 3-3 6-8-4z"/></svg>',
  stone_pick: '<svg viewBox="0 0 36 20"><path d="M7 18L24 6"/><path d="M14 3c6-1 14 1 18 6-8-2-13-2-18-6z"/></svg>',
  pickaxe: '<svg viewBox="0 0 36 20"><path d="M7 18L24 6"/><path d="M12 2c7-1 16 1 21 7-9-3-15-3-21-7z"/></svg>',
  knife: '<svg viewBox="0 0 36 20"><path d="M8 17L18 9"/><path d="M17 8c5-4 10-4 12-2-3 4-8 6-12 7z"/></svg>',
};
const wmax = (s) => s.max || WDEF[s.id].dur;
function renderSlots() {
  const el = $('slots'); el.innerHTML = '';
  S.slots.forEach((s, i) => {
    const d = document.createElement('div'); d.className = 'slot' + (s ? ' r-' + WDEF[s.id].tier : ' empty') + (s && i === S.sel ? ' on' : '');
    d.innerHTML = `<span class="k">${i + 1}</span>${s ? ICON[s.id] : ''}<div class="db"><i></i></div>`;
    d.addEventListener('pointerdown', (e) => { e.stopPropagation(); unlockAudio(); selectSlot(i); });
    el.appendChild(d);
  });
  updateSlotBars();
}
function updateSlotBars() {
  const els = $('slots').children;
  S.slots.forEach((s, i) => { const e = els[i]; if (!e) return; const r = s ? clamp(s.dur / WDEF[s.id].dur, 0, 1) : 0; e.querySelector('.db i').style.transform = `scaleX(${r})`; e.classList.toggle('warn', !!s && r < 0.25); });
}
function selectSlot(i) { if (!S.slots[i] || S.sel === i) return; S.sel = i; S.jamT = 0; setHeld(); renderSlots(); sfx.click(); }
const hasGun = () => S.slots.some((s) => s && WDEF[s.id].kind === 'gun');
function updateHud() {
  $('hpNum').textContent = Math.ceil(S.hp); $('hpFill').style.transform = `scaleX(${S.hp / 100})`;
  const ammo = bagCount('ammo'), med = bagCount('medkit') + bagCount('bandage');
  $('nAmmo').textContent = ammo; $('nMed').textContent = med; $('nBag').textContent = `${S.bag.length}/${S.bagCap}`;
  $('chipAmmo').style.display = hasGun() || ammo > 0 ? '' : 'none';
  $('chipAmmo').classList.toggle('low', hasGun() && ammo === 0); $('chipMed').classList.toggle('low', med === 0); $('chipBag').classList.toggle('low', S.bag.length >= S.bagCap);
  for (const [id, v] of [['nHunger', S.hunger], ['nThirst', S.thirst], ['nEnergy', S.energy]]) { const el = $(id); el.firstElementChild.nextElementSibling.firstElementChild.style.transform = `scaleX(${clamp(v / 100, 0, 1)})`; el.classList.toggle('low', v < 22); }
}

// ------------------------------------------------------------------ inventory: weapons live in 4 hotbar slots, everything else in the bag
function addWeapon(id, frac = 1, durAbs = null) {
  const d = WDEF[id], dur = durAbs != null ? durAbs : Math.max(5, Math.round(d.dur * frac)), name = T().w[id];
  const idx = S.slots.findIndex((s) => !s);
  if (idx < 0) { toast(tr('خانات الأسلحة ممتلئة. ارمِ سلاحًا من الشنطة', 'Weapon slots are full. Drop one from the bag'), 'bad'); return false; }
  S.slots[idx] = { id, dur, max: d.dur };
  const cur = S.slots[S.sel];
  if (!cur || d.rank > WDEF[cur.id].rank) S.sel = idx;
  toast(d.rank >= 4 ? tr(`سلاح نادر: ${name}!`, `Rare weapon: ${name}!`) : `+ ${name}`, d.rank >= 4 ? 'rare' : '');
  sfx.pick(); setHeld(); renderSlots(); updateHud(); return true;
}
function bestSlot() { let best = -1, br = -1; S.slots.forEach((q, j) => { if (q && WDEF[q.id].rank > br) { br = WDEF[q.id].rank; best = j; } }); return best; }
function breakWeapon(i) {
  const s = S.slots[i]; if (!s) return; toast(T().broke(T().w[s.id]), 'bad'); sfx.snap(); S.slots[i] = null;
  S.sel = bestSlot(); S.jamT = 0; setHeld(); renderSlots();
}
function wear(item, n) { item.dur -= n; if (item.dur <= 0) breakWeapon(S.slots.indexOf(item)); else updateSlotBars(); }

// ------------------------------------------------------------------ using items (food, water, heals)
function useItem(id) {
  const u = ITEM[id].use; if (!u || !S.running || S.sleep) return false;
  if (S.healT > 0) return false;
  const onlyHp = u.hp > 0 && !u.hunger && !u.thirst;
  if (onlyHp && S.hp >= 99.5) { toast(tr('صحتك كاملة', 'Health is full')); return false; }
  if (u.hunger && !u.thirst && !u.hp && S.hunger > 96) { toast(tr('مو جوعان', 'Not hungry')); return false; }
  if (u.thirst && !u.hunger && !u.hp && S.thirst > 96) { toast(tr('مو عطشان', 'Not thirsty')); return false; }
  if (!bagTake(id, 1)) return false;
  if (u.hunger) S.hunger = clamp(S.hunger + u.hunger, 0, 100);
  if (u.thirst) S.thirst = clamp(S.thirst + u.thirst, 0, 100);
  if (u.hp > 0) { S.healT = u.time || 0.7; S.healDur = S.healT; S.healFrom = S.hp; S.healTo = Math.min(100, S.hp + u.hp); $('healBar').style.display = 'block'; sfx.heal(); }
  else if (u.hp < 0) { S.hp = Math.max(1, S.hp + u.hp); S.hurtT = 0.3; $('hurt').style.opacity = '1'; sfx.hurt(); toast(tr('حسّيت بمغص...', 'Your stomach turns...'), 'bad'); }
  if (u.hunger || u.thirst) { sfx.eat(); toast(`${itemName(id)}`); }
  updateHud(); return true;
}
function quickHeal() { // H key / medkit chip
  if (S.hp >= 99.5) { toast(tr('صحتك كاملة', 'Health is full')); return; }
  const order = S.hp < 55 ? ['medkit', 'bandage'] : ['bandage', 'medkit'];
  for (const id of order) if (bagCount(id) > 0) { useItem(id); return; }
  toast(tr('ما عندك علاج', 'No healing items'), 'bad');
}

// ------------------------------------------------------------------ panels (loot, bag, crafting, stations)
const P = { fn: null, target: null };
const PA = {};
function openPanel(fn, target = null) { P.fn = fn; P.target = target; S.search = null; $('panel').classList.add('show'); renderPanel(); sfx.click(); }
function closePanel() { P.fn = null; P.target = null; $('panel').classList.remove('show'); }
function renderPanel() { if (P.fn) $('pCard').innerHTML = P.fn(); }
$('panel').addEventListener('pointerdown', (e) => { if (e.target === $('panel')) closePanel(); });
$('pCard').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; unlockAudio(); const f = PA[b.dataset.a]; if (f) f(b.dataset.i, b.dataset.j); if (P.fn) renderPanel(); });
const row = (dot, name, sub, ct, btns) => `<div class="it"><i class="dot" style="background:${dot}"></i><div class="nm">${name}${sub ? `<small>${sub}</small>` : ''}</div>${ct ? `<span class="ct">${ct}</span>` : ''}${btns || ''}</div>`;
const bt = (txt, a, i = '', cls = '', dis = false, j = '') => `<button class="${cls}" data-a="${a}" data-i="${i}" data-j="${j}"${dis ? ' disabled' : ''}>${txt}</button>`;
const foot = (...b) => `<div class="cardfoot">${b.join('')}${bt(tr('إغلاق', 'Close'), 'close', '', 'cbtn')}</div>`;
PA.close = () => closePanel();
const pct = (s) => Math.round(s.dur / wmax(s) * 100) + '%';

// ---- loot a container
function pLoot(c) {
  const rows = c.items.map((it, i) => (it.t === 'weapon'
    ? row('#cbd5e1', T().w[it.id], `${tr('سلاح', 'Weapon')} · ${Math.round(it.dur / WDEF[it.id].dur * 100)}%`, '', bt(tr('خذ', 'Take'), 'take', i, 'go'))
    : row(ITEM[it.id].col, itemName(it.id), '', '×' + it.n, bt(tr('خذ', 'Take'), 'take', i, 'go')))).join('') || `<div class="sub">${tr('فاضي', 'Empty')}</div>`;
  return `<h2>${cname(c)}</h2><div class="sub">${tr('خذ اللي تحتاجه وخلّ الباقي', 'Take what you need, leave the rest')} · ${tr('الشنطة', 'Bag')} ${S.bag.length}/${S.bagCap}</div>${rows}${foot(bt(tr('خذ الكل', 'Take all'), 'takeAll', '', 'cbtn go', !c.items.length))}`;
}
function afterTake(c) { if (!c || !c.items || !c.items.length) { finishContainer(c); closePanel(); } updateHud(); }
PA.take = (i) => {
  const c = P.target; if (!c || !c.items) return; const it = c.items[+i]; if (!it) return;
  if (it.t === 'weapon') { if (addWeapon(it.id, 1, it.dur)) c.items.splice(+i, 1); }
  else { const a = bagAdd(it.id, it.n); if (a > 0) { sfx.pick(); toast(`+${a} ${itemName(it.id)}`); it.n -= a; if (it.n <= 0) c.items.splice(+i, 1); } else toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad'); }
  afterTake(c);
};
PA.takeAll = () => {
  const c = P.target; if (!c || !c.items) return; for (let i = c.items.length - 1; i >= 0; i--) { const it = c.items[i]; if (it.t === 'weapon') { if (addWeapon(it.id, 1, it.dur)) c.items.splice(i, 1); } else { const a = bagAdd(it.id, it.n); if (a > 0) { it.n -= a; if (it.n <= 0) c.items.splice(i, 1); } } }
  if (c.items.length) toast(tr('بقي أغراض ما اتسع لها مكان', 'Some items did not fit'), 'bad'); else sfx.pick();
  afterTake(c);
};
function finishContainer(c) { if (c.kind === 'corpse') removeContainer(c); else setLooted(c, true); }
function revealContainer(c) {
  c.revealed = true; c.items = rollLoot(c); sfx.open();
  if (c.kind !== 'corpse' && c.kind !== 'start') { S.looted++; makeNoise(c.x, c.z, 6, false); }
  openPanel(() => pLoot(c), c);
}

// ---- bag
function pBag() {
  let h = `<h2>${tr('الشنطة', 'Bag')} <small style="opacity:.6;font-size:13px">${S.bag.length}/${S.bagCap}</small></h2>`;
  h += `<div class="sub">${tr('جوع', 'Food')} ${Math.round(S.hunger)}% · ${tr('عطش', 'Water')} ${Math.round(S.thirst)}% · ${tr('طاقة', 'Rest')} ${Math.round(S.energy)}%</div>`;
  if (!S.bag.length) h += `<div class="sub">${tr('الشنطة فاضية', 'The bag is empty')}</div>`;
  S.bag.forEach((s, i) => { const u = ITEM[s.id].use; h += row(ITEM[s.id].col, itemName(s.id), u ? useHint(s.id) : '', '×' + s.n, (u ? bt(tr('استخدم', 'Use'), 'use', i, 'go') : '') + bt(tr('ارمِ', 'Drop'), 'drop', i)); });
  const ws = S.slots.map((s, i) => (s ? row('#cbd5e1', T().w[s.id], `${tr('متانة', 'Durability')} ${pct(s)}`, '', (STONE_T.includes(s.id) ? bt(tr('صلّح', 'Fix'), 'repairS', i, 'go', !bagCount('stone') || !bagCount('fiber') || wmax(s) - s.dur < 1) : '') + bt(tr('ارمِ', 'Drop'), 'dropW', i)) : '')).join('');
  if (ws) h += `<h3>${tr('الأسلحة', 'Weapons')}</h3>${ws}`;
  return h + foot(bt(tr('الصناعة', 'Craft'), 'openCraft', '', 'cbtn'));
}
const STONE_T = ['stone_axe', 'stone_pick', 'knife'];
PA.repairS = (i) => { const s = S.slots[+i]; if (!s || !STONE_T.includes(s.id) || !bagCount('stone') || !bagCount('fiber')) return; const d = WDEF[s.id].dur; bagTake('stone', 1); bagTake('fiber', 1); s.max = Math.max(d * CFG.repairFloor, wmax(s) - d * CFG.repairLoss); s.dur = Math.min(wmax(s), s.dur + 18); sfx.craft(); updateSlotBars(); updateHud(); };
PA.use = (i) => { const s = S.bag[+i]; if (s) useItem(s.id); };
PA.drop = (i) => { const s = S.bag[+i]; if (!s) return; S.bag.splice(+i, 1); toast(tr(`رميت ${itemName(s.id)}`, `Dropped ${itemName(s.id)}`)); updateHud(); };
PA.dropW = (i) => { const s = S.slots[+i]; if (!s) return; S.slots[+i] = null; if (S.sel === +i) S.sel = bestSlot(); setHeld(); renderSlots(); updateHud(); };
PA.openCraft = () => openPanel(() => pCraft());
const openBag = () => { if (S.running && !S.sleep) openPanel(pBag); };

// ---- crafting
const nearSite = (kind, extra = 0.8) => SITES.find((s) => s.kind === kind && Math.hypot(s.x - player.x, s.z - player.z) < s.r + extra);
function recipeState(r) {
  const lvl = r.st.startsWith('bench') ? +r.st.slice(5) : 0, b = S.base;
  if (lvl) { if (!nearSite('bench')) return { ok: false, why: tr('عند الورشة', 'At the workbench') }; if (b.bench < lvl) return { ok: false, why: tr(`الورشة مستوى ${lvl}`, `Workbench level ${lvl}`) }; }
  if (r.st === 'fire') { if (!b.fireB) return { ok: false, why: tr('ابنِ النار أول', 'Build the fire first') }; if (!nearSite('fire')) return { ok: false, why: tr('عند النار', 'At the campfire') }; if (b.fire < 0.5) return { ok: false, why: tr('أشعل النار أول', 'Light the fire first') }; }
  if (r.st === 'grill') { if (!b.grill) return { ok: false, why: tr('ابنِ الفرن الطيني', 'Build the clay oven') }; if (!nearSite('grill')) return { ok: false, why: tr('عند الفرن', 'At the oven') }; if (b.fire <= 0) return { ok: false, why: tr('أشعل النار أول', 'Light the fire first') }; }
  if (r.once && b[r.once]) return { ok: false, why: tr('تم', 'Done') };
  if (r.out.w && !S.slots.some((s) => !s)) return { ok: false, why: tr('خانات الأسلحة ممتلئة', 'Weapon slots full') };
  if (!hasAll(r.cost)) return { ok: false, why: '' };
  return { ok: true, why: '' };
}
function recipeRow(r) {
  const st = recipeState(r), locked = st.why && !hasAll(r.cost) === false && !st.ok;
  return `<div class="it${!st.ok && st.why ? ' locked' : ''}"><i class="dot" style="background:${r.out.w ? '#cbd5e1' : r.out.i ? ITEM[r.out.i].col : '#e2d6b8'}"></i><div class="nm">${r[lang]}<small>${r[lang === 'ar' ? 'dar' : 'den']}</small><div class="req">${costHtml(r.cost)}${st.why ? ` · <b class="no">${st.why}</b>` : ''}</div></div>${bt(tr('اصنع', 'Craft'), 'craft', r.id, 'go', !st.ok)}</div>`;
}
function pCraft() {
  let h = `<h2>${tr('الصناعة', 'Crafting')}</h2><div class="sub">${tr('أغلب الأدوات تصنعها بيدك. النار والورشة لها وصفات أكثر', 'Most tools are made by hand. The fire and workbench unlock more')}</div>`;
  if (nearSite('bench') && S.base.bench >= 1) h += benchExtras();
  let last = ''; for (const r of RECIPES) { if (r.st !== last) { last = r.st; h += `<h3>${RST[r.st][lang === 'ar' ? 0 : 1]}</h3>`; } h += recipeRow(r); }
  return h + foot();
}
PA.craft = (id) => {
  const r = RECIPES.find((q) => q.id === id); if (!r || !recipeState(r).ok) return;
  payCost(r.cost); sfx.craft();
  if (r.id === 'boil') { S.base.fire = Math.max(0, S.base.fire - 0.5); applyBase(); }
  if (r.out.w) { addWeapon(r.out.w, 1); S.flags.craftW = (S.flags.craftW || 0) + 1; if (r.out.w === 'stick') S.flags.stick = 1; if (r.out.w === 'stone_axe') S.flags.axe = 1; if (r.out.w === 'spear' || r.out.w === 'bat' || r.out.w === 'machete') S.flags.wpn2 = 1; }
  else if (r.out.bag) { S.base.bagUp = true; S.bagCap += CFG.bagUp; toast(tr(`+${CFG.bagUp} خانات في الشنطة`, `+${CFG.bagUp} bag slots`), 'rare'); }
  else { const a = bagAdd(r.out.i, r.out.n); if (a < r.out.n) toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad'); else toast(`+${r.out.n} ${itemName(r.out.i)}`); }
  updateHud();
};

// ---- buildable camp pieces: one clear panel per piece (what it gives, every material you have / need, where to find it)
const SRC = { wood: ['غصون وأشجار', 'branches and trees'], stone: ['حجارة وصخور', 'loose stones and rocks'], fiber: ['حشائش وقصب', 'tall grass and reeds'], rope: ['اصنعه من 3 ألياف', 'craft it from 3 fibre'],
  scrap: ['أكوام الخردة والسيارات', 'scrap heaps and wrecks'], nails: ['أكوام الخردة والسيارات، أو اصنعها من خردة وحجر', 'scrap heaps and wrecks, or make them from scrap + a stone'], cloth: ['أكوام القماش والخزائن', 'rag piles and cabinets'], hide: ['فخ الأرانب مع سكين', 'rabbit snares + a knife'],
  clay: ['ضفة الطين عند البركة', 'the clay bank by the pond'], flint: ['عرق الصوّان قرب البركة', 'the flint seam near the pond'] };
const SITE_INFO = {
  fire: { nm: ['نار المخيم', 'Campfire'], gives: ['تغلي الماء وتضيء الليل وتعالجك وأنت جنبها', 'Boils water, lights the night, heals you while you rest by it'], cost: () => (S.base.fireB ? null : UPG.fire), act: 'buildFire', col: '#ff9a3c' },
  bench: { nm: ['الورشة', 'Workbench'], cost: () => (S.base.bench < 3 ? UPG.bench[S.base.bench] : null), act: 'upBench', col: '#ffb066',
    gives: () => [[tr('تصليح الأسلحة، مسامير، مضرب مسامير، حقيبة جلد', 'Weapon repairs, nails, nail bat, hide bag'), tr('أدوات حديد وعلبة إسعاف', 'Iron tools and medkits'), tr('ساطور وأفضل تصليح', 'Machete and the best repairs')][Math.min(2, S.base.bench)], ''] },
  tent: { nm: ['الخيمة', 'Tent'], cost: () => (S.base.tent < 2 ? UPG.tent[S.base.tent] : null), act: 'upTent', col: '#e2d6b8',
    gives: () => [S.base.tent === 0 ? tr('نوم يقصّر الليل ويرجّع طاقتك، وتحفظ تقدمك', 'Sleep through the night, recover energy, save your game') : tr('سرير: ترجع طاقتك أسرع', 'A bed: faster recovery'), ''] },
  grill: { nm: ['الفرن الطيني', 'Clay oven'], gives: ['تشوي اللحم والفطر (النار لازم تكون مشتعلة)', 'Cooks meat and mushrooms (needs the fire lit)'], cost: () => (S.base.grill ? null : UPG.grill), act: 'build', i: 'grill', col: '#c8774a' },
  storage: { nm: ['صندوق التخزين', 'Storage chest'], gives: ['12 خانة تبقى لو مت', '12 slots that survive your death'], cost: () => (S.base.storage ? null : UPG.storage), act: 'build', i: 'storage', col: '#a8834e', need: () => (S.base.bench >= 1 ? '' : tr('يحتاج ورشة مصلحة أولاً', 'Repair the workbench first')) },
};
const siteLevel = (k) => { const b = S.base; return k === 'bench' ? b.bench : k === 'tent' ? b.tent : k === 'fire' ? (b.fireB ? 1 : 0) : k === 'grill' ? (b.grill ? 1 : 0) : k === 'storage' ? (b.storage ? 1 : 0) : 0; };
const siteCost = (k) => { const f = SITE_INFO[k] && SITE_INFO[k].cost; return f ? f() : null; };
const siteReady = (k) => { const c = siteCost(k), I = SITE_INFO[k]; return !!c && hasAll(c) && !(I.need && I.need()); };
const missText = (c) => { const m = Object.keys(c).filter((k) => bagCount(k) < c[k]).map((k) => `${c[k] - bagCount(k)} ${itemName(k)}`); return m.length ? tr('ينقصك: ', 'Missing: ') + m.join('، ') : tr('عندك كل شي ✓', 'You have everything ✓'); };
function reqRows(c) {
  return Object.keys(c).map((k) => {
    const h = bagCount(k), n = c[k], ok = h >= n, src = SRC[k] ? SRC[k][lang === 'ar' ? 0 : 1] : '';
    const extra = ok ? '' : k === 'rope' && bagCount('fiber') >= 3 ? bt(tr('اصنع حبل', 'Make rope'), 'craft', 'rope', 'go') : k === 'nails' && bagCount('scrap') >= 2 && bagCount('stone') >= 1 ? bt(tr('اصنع مسامير', 'Make nails'), 'craft', 'nails_hand', 'go') : '';
    return `<div class="it req-row${ok ? ' have' : ''}"><i class="dot" style="background:${(ITEM[k] && ITEM[k].col) || '#ccc'}"></i><div class="nm">${itemName(k)}<small>${ok ? tr('جاهز', 'ready') : src}</small></div>${extra}<span class="ct ${ok ? 'ok' : 'no'}">${h}/${n}</span></div>`;
  }).join('');
}
function pSite(k) {
  const b0 = S.base; if (k === 'fire' && b0.fireB) return pFire(); if (k === 'tent' && b0.tent >= 1) return pTent(); if (k === 'grill' && b0.grill) return pGrill(); if (k === 'storage' && b0.storage) return pStore();
  const I = SITE_INFO[k], c = siteCost(k), L = siteLevel(k), nm = I.nm[lang === 'ar' ? 0 : 1];
  const gv = typeof I.gives === 'function' ? I.gives()[0] : I.gives[lang === 'ar' ? 0 : 1];
  const multi = k === 'bench' || k === 'tent';
  let h = `<div class="site-head"><i style="background:${I.col}"></i><div><h2>${nm}</h2><div class="sub">${L === 0 ? tr('مكسورة / غير مبنية', 'Broken / not built') : multi ? tr(`مستوى ${L}`, `Level ${L}`) : tr('مبنية', 'Built')}</div></div></div>`;
  if (c) {
    const need = I.need ? I.need() : '', ready = !need && hasAll(c);
    const verb = L === 0 ? (k === 'bench' || k === 'tent' ? tr('أصلح', 'Repair') : tr('ابنِ', 'Build')) : tr('طوّر', 'Upgrade');
    h += `<div class="site-gives"><b>${L === 0 ? tr('بعد البناء:', 'Once built:') : tr(`المستوى ${L + 1} يعطيك:`, `Level ${L + 1} gives:`)}</b> ${gv}</div>`;
    h += `<h3>${tr('المواد المطلوبة', 'Materials needed')}</h3>${reqRows(c)}`;
    h += `<button class="site-go${ready ? '' : ' off'}" data-a="${I.act}" data-i="${I.i || ''}"${ready ? '' : ' disabled'}>${verb} ${nm}<small>${need || missText(c)}</small></button>`;
  } else h += `<div class="site-gives">${tr('وصلت أعلى مستوى', 'Fully upgraded')}</div>`;
  if (k === 'bench' && L >= 1) h += benchRepairRows() + `<div class="cardfoot" style="justify-content:center">${bt(tr('افتح وصفات الصناعة', 'Open crafting recipes'), 'openCraft', '', 'cbtn go')}</div>`;
  return h + foot();
}
function benchRepairRows() {
  const L = S.base.bench; if (!L) return '';
  const rows = S.slots.map((s, i) => { if (!s) return ''; const miss = wmax(s) - s.dur, rate = REPAIR_RATE[L - 1], need = Math.ceil(miss / rate); return row('#cbd5e1', T().w[s.id], `${pct(s)} · ${tr('الحد الأعلى', 'max')} ${Math.round(wmax(s) / WDEF[s.id].dur * 100)}%`, miss > 0.5 ? `${need} ${itemName('scrap')}` : '', bt(tr('صلّح', 'Repair'), 'repairW', i, 'go', miss < 0.5 || bagCount('scrap') < 1)); }).join('');
  return rows ? `<h3>${tr('تصليح الأسلحة (كل تصليح ينقص المتانة القصوى قليلاً)', 'Repair weapons (each repair lowers the max a little)')}</h3>${rows}` : '';
}
PA.openCraft = () => openPanel(pCraft);
// floating hammer markers over camp pieces that still wait to be built (green when you carry everything)
const MARK = [];
function hammerTex(ring) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 96; const g = cv.getContext('2d');
  g.fillStyle = 'rgba(10,16,26,.82)'; g.beginPath(); g.arc(48, 48, 40, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = ring; g.stroke();
  g.save(); g.translate(48, 50); g.rotate(-0.75); g.fillStyle = '#c99a62'; g.fillRect(-5, -6, 10, 34); g.fillStyle = '#e8edf2'; g.fillRect(-18, -20, 36, 15); g.fillStyle = '#9aa3ad'; g.fillRect(-18, -8, 36, 3); g.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function buildMarkers() {
  const tW = hammerTex('#ffb066'), tG = hammerTex('#5fe08a');
  for (const k of ['fire', 'bench', 'tent', 'grill', 'storage']) {
    const s = SITES.find((q) => q.kind === k); if (!s) continue;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tW, depthTest: false, transparent: true, fog: false })); sp.scale.set(0.9, 0.9, 1); sp.renderOrder = 9; scene.add(sp);
    MARK.push({ k, s, sp, tW, tG, y: k === 'tent' ? 2.6 : 2.0 });
  }
}
function updateMarkers() {
  if (player) { // build-slot ghosts only show up close by, so the camp does not look littered with blue boxes
    const near = (x, z, r = 5) => Math.hypot(x - player.x, z - player.z) < r, b = S.base;
    for (const sl of BASE.sand) sl.g.visible = !b.sand.includes(sl.i) && near(sl.x, sl.z, 4);
    if (BASE.grillG) BASE.grillG.visible = !b.grill && near(BASE.grill.x, BASE.grill.z);
    if (BASE.storeG) BASE.storeG.visible = !b.storage && near(BASE.store.x, BASE.store.z);
    if (BASE.fireG) BASE.fireG.visible = !b.fireB && near(0, 0);
  }
  for (const m of MARK) {
    const show = S.running && siteLevel(m.k) === 0 && (m.k !== 'storage' || S.base.bench >= 1); m.sp.visible = show; if (!show) continue;
    const ready = siteReady(m.k); m.sp.material.map = ready ? m.tG : m.tW;
    m.sp.position.set(m.s.x, m.y + Math.sin(S.t * 2.4 + m.s.x) * 0.12, m.s.z); const k = ready ? 1 + 0.08 * Math.sin(S.t * 6) : 1; m.sp.scale.set(0.9 * k, 0.9 * k, 1);
  }
}

// ---- workbench: upgrade + repair
function benchExtras() {
  const L = S.base.bench; let h = '';
  if (L < 3) { const cost = UPG.bench[L]; h += `<div class="it"><i class="dot" style="background:#ffb066"></i><div class="nm">${tr(`طوّر الورشة إلى مستوى ${L + 1}`, `Upgrade workbench to level ${L + 1}`)}<small>${[tr('مسامير ومضرب وحقيبة جلد', 'Nails, nail bat, hide bag'), tr('أدوات حديد وعلبة إسعاف', 'Iron tools and medkits'), tr('ساطور وأفضل تصليح', 'Machete and the best repairs')][L]}</small><div class="req">${costHtml(cost)}</div></div>${bt(tr('طوّر', 'Upgrade'), 'upBench', '', 'go', !hasAll(cost))}</div>`; }
  const rows = S.slots.map((s, i) => { if (!s) return ''; const miss = wmax(s) - s.dur, rate = REPAIR_RATE[L - 1], need = Math.ceil(miss / rate), floor = WDEF[s.id].dur * CFG.repairFloor; const capped = wmax(s) <= floor + 0.01; return row('#cbd5e1', T().w[s.id], `${pct(s)} · ${tr('الحد الأعلى', 'max')} ${Math.round(wmax(s) / WDEF[s.id].dur * 100)}%`, miss > 0.5 ? `${need} ${itemName('scrap')}` : '', bt(tr('صلّح', 'Repair'), 'repairW', i, 'go', miss < 0.5 || bagCount('scrap') < 1)); }).join('');
  if (rows) h += `<h3>${tr('تصليح الأسلحة (كل تصليح ينقص المتانة القصوى قليلاً)', 'Repair weapons (each repair lowers the max a little)')}</h3>${rows}`;
  return h;
}
PA.upBench = () => { const L = S.base.bench; if (L >= 3 || !hasAll(UPG.bench[L])) return; payCost(UPG.bench[L]); S.base.bench = L + 1; applyBase(); sfx.build(); toast(L === 0 ? tr('أصلحت الورشة!', 'Workbench repaired!') : tr(`الورشة مستوى ${L + 1}`, `Workbench level ${L + 1}`), 'rare'); updateHud(); saveGame(); };
PA.repairW = (i) => {
  const s = S.slots[+i]; if (!s || !S.base.bench) return; const L = S.base.bench, rate = REPAIR_RATE[L - 1], miss = wmax(s) - s.dur; if (miss < 0.5) return;
  const have = bagCount('scrap'); if (!have) return; const use = Math.min(Math.ceil(miss / rate), have);
  s.dur = Math.min(wmax(s), s.dur + use * rate); bagTake('scrap', use);
  s.max = Math.max(WDEF[s.id].dur * CFG.repairFloor, wmax(s) - WDEF[s.id].dur * CFG.repairLoss); s.dur = Math.min(s.dur, s.max);
  sfx.craft(); updateSlotBars(); updateHud();
};

// ---- campfire: built from stones, lit with flint, fed with wood
function pFire() {
  const b = S.base, f = b.fire; let h = `<h2>${tr('نار المخيم', 'Campfire')}</h2>`;
  if (!b.fireB) { const c = UPG.fire; return h + `<div class="sub">${tr('حلقة حجارة وحطب. تعالج وتضيء وتغلي الماء', 'A ring of stones and wood. Heals, lights and boils water')}</div><div class="it"><i class="dot" style="background:#ffb066"></i><div class="nm">${tr('ابنِ النار', 'Build the fire')}<div class="req">${costHtml(c)}</div></div>${bt(tr('ابنِ', 'Build'), 'buildFire', '', 'go', !hasAll(c))}</div>${foot()}`; }
  const full = f >= CFG.fuelMax - 0.01;
  h += `<div class="sub">${f > 0 ? tr(`مشتعلة · باقي ${f.toFixed(1)} ساعة`, `Burning · ${f.toFixed(1)} h of fuel left`) : tr('مطفية. الإشعال يحتاج حطب وصوّان', 'Out. Lighting needs wood and flint')}</div>`;
  if (f <= 0) { const c = { wood: 1, flint: 1 }; h += `<div class="it"><i class="dot" style="background:#ff9a3c"></i><div class="nm">${tr('أشعل النار', 'Light the fire')}<small>${tr('يعطي', 'gives')} ${CFG.fuelPerWood} ${tr('ساعات', 'hours')}</small><div class="req">${costHtml(c)}</div></div>${bt(tr('أشعل', 'Light'), 'lightFire', '', 'go', !hasAll(c))}</div>`; }
  else h += `<div class="it"><i class="dot" style="background:#b9824a"></i><div class="nm">${tr('أضف حطب', 'Add wood')}<small>+${CFG.fuelPerWood} ${tr('ساعات', 'hours')} · ${tr('تعالج وتضيء وتغلي الماء', 'heals, lights and boils water')}</small><div class="req">${costHtml({ wood: 1 })}</div></div>${bt(tr('أضف', 'Add'), 'addWood', '', 'go', bagCount('wood') < 1 || full)}</div>`;
  h += RECIPES.filter((r) => r.st === 'fire').map(recipeRow).join('');
  return h + foot();
}
PA.buildFire = () => { if (S.base.fireB || !hasAll(UPG.fire)) return; payCost(UPG.fire); S.base.fireB = true; S.flags.fireB = 1; applyBase(); sfx.build(); toast(tr('بنيت حلقة النار', 'Campfire built'), 'rare'); };
PA.lightFire = () => { const c = { wood: 1, flint: 1 }; if (S.base.fire > 0 || !hasAll(c)) return; payCost(c); S.base.fire = CFG.fuelPerWood; S.flags.fire = 1; if (sfx.ignite) sfx.ignite(); else sfx.heal(); banner(tr('اشتعلت النار', 'The fire is lit'), 1400); applyBase(); };
PA.addWood = () => { if (bagCount('wood') < 1 || S.base.fire <= 0 || S.base.fire >= CFG.fuelMax - 0.01) return; bagTake('wood', 1); S.base.fire = Math.min(CFG.fuelMax, S.base.fire + CFG.fuelPerWood); sfx.craft(); applyBase(); };

// ---- tent: repair, upgrade, sleep, save
function pTent() {
  const L = S.base.tent; let h = `<h2>${tr('الخيمة', 'Tent')}</h2>`;
  if (L === 0) { const c = UPG.tent[0]; h += `<div class="sub">${tr('ممزقة. أصلحها عشان تنام وتحفظ', 'Torn. Fix it to sleep and save')}</div><div class="it"><i class="dot" style="background:#e2d6b8"></i><div class="nm">${tr('أصلح الخيمة', 'Repair the tent')}<div class="req">${costHtml(c)}</div></div>${bt(tr('أصلح', 'Repair'), 'upTent', '', 'go', !hasAll(c))}</div>`; return h + foot(); }
  h += `<div class="sub">${tr('نام عشان ترجع طاقتك وتقصّر الليل (يقل الجوع والعطش أبطأ)', 'Sleep to recover and skip the night (hunger and thirst drain slower)')}</div>`;
  h += `<div class="it"><i class="dot" style="background:#b48be8"></i><div class="nm">${tr('نوم', 'Sleep')}<small>${tr('يحفظ التقدم عند الاستيقاظ', 'Saves when you wake up')}</small></div>${bt(tr('نام', 'Sleep'), 'sleep', '', 'go')}</div>`;
  h += `<div class="it"><i class="dot" style="background:#5fe08a"></i><div class="nm">${tr('احفظ الآن', 'Save now')}</div>${bt(tr('احفظ', 'Save'), 'saveNow')}</div>`;
  if (L < 2) { const c = UPG.tent[1]; h += `<div class="it"><i class="dot" style="background:#e2d6b8"></i><div class="nm">${tr('أضف سرير', 'Add a bed')}<small>${tr('نوم أريح: طاقة أسرع', 'Better rest: faster recovery')}</small><div class="req">${costHtml(c)}</div></div>${bt(tr('ابنِ', 'Build'), 'upTent', '', 'go', !hasAll(c))}</div>`; }
  return h + foot();
}
PA.upTent = () => { const L = S.base.tent; if (L >= 2 || !hasAll(UPG.tent[L])) return; payCost(UPG.tent[L]); S.base.tent = L + 1; applyBase(); sfx.build(); toast(L === 0 ? tr('أصلحت الخيمة!', 'Tent repaired!') : tr('أضفت سرير', 'Bed added'), 'rare'); updateHud(); saveGame(); };
PA.saveNow = () => { saveGame(true); };
PA.sleep = () => startSleep();

// ---- build sites (grill / storage), storage chest, water barrel
function pBuild(kind) {
  const c = UPG[kind], ok = kind === 'grill' || S.base.bench >= 1; const nm = kind === 'grill' ? tr('فرن طين', 'Clay oven') : tr('صندوق التخزين', 'Storage chest');
  const sub = kind === 'grill' ? tr('اشوي اللحم والفطر عند النار', 'Cook meat and mushrooms over the fire') : tr(`12 خانة تنجو لو مت`, '12 slots that survive your death');
  return `<h2>${tr('ابنِ', 'Build')} ${nm}</h2><div class="sub">${sub}${ok ? '' : ' · ' + tr('تحتاج ورشة مصلحة', 'Needs a repaired workbench')}</div><div class="it"><i class="dot" style="background:#ffb066"></i><div class="nm">${nm}<div class="req">${costHtml(c)}</div></div>${bt(tr('ابنِ', 'Build'), 'build', kind, 'go', !ok || !hasAll(c))}</div>${foot()}`;
}
PA.build = (kind) => { if ((kind !== 'grill' && S.base.bench < 1) || !hasAll(UPG[kind])) return; payCost(UPG[kind]); S.base[kind === 'grill' ? 'grill' : 'storage'] = true; applyBase(); sfx.craft(); toast(tr('تم البناء', 'Built'), 'rare'); closePanel(); saveGame(); };
function pGrill() { return `<h2>${tr('الفرن الطيني', 'Clay oven')}</h2><div class="sub">${S.base.fire > 0 ? tr('النار مشتعلة', 'The fire is lit') : tr('أشعل النار أول', 'Light the fire first')}</div>${RECIPES.filter((r) => r.st === 'grill').map(recipeRow).join('')}${foot()}`; }
const STORE_CAP = 12;
function pStore() {
  let h = `<h2>${tr('صندوق التخزين', 'Storage')} <small style="opacity:.6;font-size:13px">${S.base.store.length}/${STORE_CAP}</small></h2><div class="sub">${tr('أغراضك هنا تنجو لو مت', 'Items here survive your death')}</div>`;
  h += `<h3>${tr('في الصندوق', 'In storage')}</h3>` + (S.base.store.map((s, i) => row(ITEM[s.id].col, itemName(s.id), '', '×' + s.n, bt(tr('خذ', 'Take'), 'unstore', i, 'go'))).join('') || `<div class="sub">${tr('فاضي', 'Empty')}</div>`);
  h += `<h3>${tr('في الشنطة', 'In your bag')}</h3>` + (S.bag.map((s, i) => row(ITEM[s.id].col, itemName(s.id), '', '×' + s.n, bt(tr('خزّن', 'Store'), 'store', i))).join('') || `<div class="sub">${tr('فاضية', 'Empty')}</div>`);
  return h + foot();
}
PA.store = (i) => { const s = S.bag[+i]; if (!s) return; const a = stackAdd(S.base.store, STORE_CAP, s.id, s.n); if (!a) { toast(tr('الصندوق ممتلئ', 'Storage is full'), 'bad'); return; } s.n -= a; if (s.n <= 0) S.bag.splice(+i, 1); sfx.pick(); updateHud(); };
PA.unstore = (i) => { const s = S.base.store[+i]; if (!s) return; const a = stackAdd(S.bag, S.bagCap, s.id, s.n); if (!a) { toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad'); return; } s.n -= a; if (s.n <= 0) S.base.store.splice(+i, 1); sfx.pick(); updateHud(); };

// ------------------------------------------------------------------ the action button: one nearest thing to interact with
function nearestAct() {
  const p = player; let best = null, bd = 1e9;
  const test = (kind, ref, x, z, r) => { const d = Math.hypot(x - p.x, z - p.z); if (d < r) { const sc = d - Math.min(r, 1.5); if (sc < bd) { bd = sc; best = { kind, ref }; } } }; // large camp sites must not hide the plant at your feet
  for (const c of containers) if (!c.looted && !c.locked) test('cont', c, c.x, c.z, c.sr);
  for (const n of RES) { if (n.st !== 'full' || n.parentGone) continue; test('res', n, n.x, n.z, n.rr); }
  for (const s of SITES) { if (s.kind === 'sand' && S.base.sand.includes(s.i)) continue; test(s.kind, s, s.x, s.z, s.r); }
  return best;
}
function resLabel(n) {
  const nd = n.nd, g = gatherPlan(n), verb = nd.vb[lang === 'ar' ? 0 : 1];
  let sub = '';
  if (!g.ok) sub = g.why;
  else {
    sub = `${g.s.toFixed(1)} ${tr('ث', 's')}`;
    if (g.tool) sub += ` · ${T().w[g.tool.id]}`; else if (nd.cls) sub += ` · ${tr('باليد', 'bare hands')}`;
    if (nd.uses) sub += ` · ${n.uses}/${nd.uses}`;
  }
  return [`${verb} ${nd[lang]}`, sub];
}
function actLabel(a) {
  const b = S.base;
  switch (a.kind) {
    case 'cont': { const c = a.ref; return [c.kind === 'corpse' ? tr('استرجع أغراضك', 'Recover your gear') : c.revealed ? tr(`افتح ${cname(c)}`, `Open ${cname(c)}`) : tr(`فتّش ${cname(c)}`, `Search ${cname(c)}`), c.revealed ? '' : tr('قف ساكن أثناء التفتيش', 'Stand still while searching')]; }
    case 'res': return resLabel(a.ref);
    case 'fire': return [!b.fireB ? tr('ابنِ نار المخيم', 'Build the campfire') : b.fire > 0 ? tr('النار', 'Campfire') : tr('أشعل النار', 'Light the fire'), !b.fireB ? costText(UPG.fire) : b.fire > 0 ? tr(`باقي ${b.fire.toFixed(1)} س`, `${b.fire.toFixed(1)} h left`) : tr('حطب وصوّان', 'Wood and flint')];
    case 'bench': return [b.bench === 0 ? tr('أصلح الورشة', 'Repair workbench') : tr('الورشة', 'Workbench'), b.bench === 0 ? (siteReady('bench') ? tr('جاهز للإصلاح ✓', 'Ready to repair ✓') : tr('اضغط لتشوف المواد', 'Tap to see materials')) : tr(`مستوى ${b.bench} · تصليح وصناعة`, `Level ${b.bench} · repair and craft`)];
    case 'tent': return [b.tent === 0 ? tr('أصلح الخيمة', 'Repair the tent') : tr('الخيمة', 'Tent'), b.tent === 0 ? tr('ممزقة', 'Torn') : tr('نوم وحفظ', 'Sleep and save')];
    case 'grill': return [b.grill ? tr('الفرن الطيني', 'Clay oven') : tr('ابنِ فرن طين', 'Build a clay oven'), b.grill ? '' : siteReady('grill') ? tr('جاهز للبناء ✓', 'Ready to build ✓') : tr('اضغط لتشوف المواد', 'Tap to see materials')];
    case 'storage': return [b.storage ? tr('صندوق التخزين', 'Storage') : tr('ابنِ صندوق تخزين', 'Build storage'), b.storage ? '' : b.bench < 1 ? tr('يحتاج ورشة مصلحة', 'Needs the workbench') : siteReady('storage') ? tr('جاهز للبناء ✓', 'Ready to build ✓') : tr('اضغط لتشوف المواد', 'Tap to see materials')];
    case 'barrel': return [tr('برميل الماء', 'Water barrel'), tr(`${b.water} متوفر`, `${b.water} ready`)];
    case 'sand': return [tr('ابنِ أكياس رمل', 'Build sandbags'), costText(UPG.sand)];
    case 'track': return [tr('آثار أرنب', 'Rabbit tracks'), bagCount('snare') ? tr('ضع فخ هنا', 'Set a snare here') : tr('تحتاج فخ', 'Needs a snare')];
    case 'snare': return a.ref.s.st === 'caught' ? [tr('خذ الصيد', 'Take the catch'), tr('جلد مع السكين', 'Hide with a knife')] : [tr('الفخ', 'Snare'), tr('ارفعه', 'Pick it up')];
  }
  return ['', ''];
}
const costText = (c) => Object.keys(c).map((k) => `${c[k]} ${itemName(k)}`).join(' + ');
function doAct() {
  if (!S.running || S.over || S.sleep || S.emerge || P.fn || !S.act) return; const a = S.act, b = S.base; unlockAudio();
  switch (a.kind) {
    case 'cont': { const c = a.ref; if (c.revealed) { openPanel(() => pLoot(c), c); break; } S.search = { c, prog: 0 }; if (!c.noised) { c.noised = true; makeNoise(c.x, c.z, 5, false); } break; }
    case 'res': {
      const n = a.ref, g = gatherPlan(n); if (!g.ok) { toast(g.why, 'bad'); sfx.click(); break; }
      const dx = n.x - player.x, dz = n.z - player.z, l = Math.hypot(dx, dz) || 1; input.ax = dx / l; input.az = dz / l; input.manualAimT = 1.2;
      S.search = { n, prog: 0, need: g.s, plan: g, hitT: 0.15 }; break;
    }
    case 'fire': openPanel(b.fireB ? pFire : () => pSite('fire')); break;
    case 'bench': openPanel(() => pSite('bench')); break;
    case 'tent': openPanel(b.tent === 0 ? () => pSite('tent') : pTent); break;
    case 'grill': openPanel(b.grill ? pGrill : () => pSite('grill')); break;
    case 'storage': openPanel(b.storage ? pStore : () => pSite('storage')); break;
    case 'barrel': { if (b.water <= 0) { toast(tr('البرميل فاضي. ينتظر المطر', 'The barrel is empty. Wait for rain'), 'bad'); break; } if (!bagAdd('water_dirty', 1)) { toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad'); break; } b.water--; applyBase(); sfx.pick(); toast(`+1 ${itemName('water_dirty')}`); break; }
    case 'sand': { if (b.bench < 0) break; if (!hasAll(UPG.sand)) { toast(tr('تحتاج: ', 'Needs: ') + costText(UPG.sand), 'bad'); break; } payCost(UPG.sand); b.sand.push(a.ref.i); applyBase(); sfx.craft(); toast(tr('بنيت أكياس رمل', 'Sandbags built')); break; }
    case 'track': {
      const t = a.ref; if (!bagCount('snare')) { toast(tr('تحتاج فخ: اصنعه من حبل وحطب وحجر', 'You need a snare: craft one from rope, wood and a stone'), 'bad'); break; }
      if (SNARES.some((s) => Math.hypot(s.x - t.x, s.z - t.z) < 3.4)) { toast(tr('فيه فخ هنا', 'A snare is already here'), 'bad'); break; }
      bagTake('snare', 1); placeSnare(t.x + 0.9, t.z + 0.7); S.flags.snare = 1; sfx.build(); toast(tr('نصبت الفخ. ارجع بعد الفجر', 'Snare set. Check it after dawn')); break;
    }
    case 'snare': {
      const s = a.ref.s;
      if (s.st === 'caught') {
        const knife = S.slots.some((q) => q && q.id === 'knife'); let any = bagAdd('meat_raw', 1) > 0; if (knife) any = (bagAdd('hide', 1) > 0) || any;
        if (!any) { toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad'); break; }
        sfx.pick(); toast(`+1 ${itemName('meat_raw')}${knife ? ' · +1 ' + itemName('hide') : ''}`); s.n++;
        if (s.n >= 3) { removeSnare(s); toast(tr('انكسر الفخ', 'The snare broke'), 'bad'); } else { s.st = 'set'; snareLook(s); }
      } else { if (bagAdd('snare', 1)) { removeSnare(s); sfx.pick(); } else toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad'); }
      break;
    }
  }
}
// bench uses the craft panel (it shows upgrades and repairs when you stand next to it)
function updateAct(dt) {
  S.actT -= dt; const btn = $('act');
  if (S.search) { btn.style.display = 'none'; return; }
  if (S.actT <= 0) { S.actT = 0.1; S.act = nearestAct(); }
  if (!S.act || P.fn || !S.running || S.sleep) { btn.style.display = 'none'; return; }
  const [l, s] = actLabel(S.act); btn.style.display = 'block';
  btn.innerHTML = `${l}<kbd>E</kbd>${s ? `<small>${s}</small>` : ''}`;
}
// ------------------------------------------------------------------ search / gather progress (you start it, then stand still)
const MMC = { branch: '#a57a48', loose_stone: '#c9c9c4', fiber_plant: '#b4c46a', dead_tree: '#7a6a52', acacia: '#5f8a3e', palm: '#4f9a52', date_cluster: '#c98a4a', rock_outcrop: '#9a9a9a', flint_vein: '#6e8aa6', clay_bank: '#c4784c', herb_bush: '#7fc46a', berry_bush: '#c0386a', mushroom_patch: '#e0b890', bird_nest: '#efe3c6', wild_hive: '#e8a92a', pond: '#4aa3df', seep: '#4a9ac4', well: '#6fc3ff', scrap_pile: '#9aa6b3', rag_pile: '#e2d6b8' };
const HITC = { rustle: 0x7f9a45, dig: 0x8a6a4a, chop: 0x9a7a4a, mine: 0xb5b5b0, splash: 0x6fb4ff, clank: 0x9aa6b3 };
function gatherHit(q) { // one swing / tug: sound, debris, noise
  const n = q.n, nd = n.nd, g = q.plan, f = sfx[nd.snd]; if (f) f(n.x, n.z);
  const dx = n.x - player.x, dz = n.z - player.z, l = Math.hypot(dx, dz) || 1, k = nd.big ? 0.5 : 0.1;
  burst(n.x - dx / l * k, nd.big ? 1.1 : 0.4, n.z - dz / l * k, nd.big ? 5 : 3, HITC[nd.snd] || 0x9a9a9a, 2.5, 2);
  if (nd.big) S.shake = Math.min(0.3, S.shake + 0.04);
  if (nd.noise) makeNoise(n.x, n.z, nd.noise * (g.tier === 'metal' ? 1.15 : 1), false);
  S.heat += nd.heat * (g.tier === 'metal' ? 1.3 : g.tier === 'hands' ? 0.5 : 1);
}
function updateGatherAnim() { const want = !!(S.search && S.search.n); if (want && !player.gA) { player.gA = true; pAction(player, 'Gather', true, 1); } else if (!want && player.gA) { player.gA = false; pActionEnd(player, 'Gather'); } }
function updateSearch(dt) {
  const q = S.search, bar = $('search'); if (!q) { if (!S.showRepair) bar.style.display = 'none'; return; }
  const c = q.c || q.n, sr = q.c ? q.c.sr : q.n.rr + 0.5;
  if (player.speed > 0.3 || Math.hypot(c.x - player.x, c.z - player.z) > sr + 0.6) { S.search = null; bar.style.display = 'none'; return; }
  q.prog += dt;
  if (q.n) {
    q.hitT -= dt; if (q.hitT <= 0) { q.hitT = 0.6; gatherHit(q); }
    if (q.n.st !== 'full') { S.search = null; bar.style.display = 'none'; return; }
  } else { S.tickT -= dt; if (S.tickT <= 0) { S.tickT = 0.28; sfx.tick(); } }
  const need = q.c ? q.c.K.need : q.need;
  bar.style.display = 'block'; $('searchLabel').textContent = q.n ? `${q.n.nd[lang]}...` : tr('تفتيش...', 'Searching...'); $('searchFill').style.transform = `scaleX(${clamp(q.prog / need, 0, 1)})`;
  if (q.prog >= need) { S.search = null; bar.style.display = 'none'; if (q.c) revealContainer(q.c); else finishGather(q); }
}
const lockC = (c, on) => { c.locked = on; c.ring.visible = !on && !c.looted; if (c.obj) setGrey(c.obj, on || c.looted); };
function updateContainers(dt) {
  const ph = playH(), gu = gunsUnlocked();
  for (const c of containers) {
    if (c.K.gated) { if (!gu && !c.locked) lockC(c, true); else if (gu && c.locked) { lockC(c, false); if (!S.flags.sirens) { S.flags.sirens = 1; toast(tr('سمعت صفارات بعيدة... صناديق الشرطة انفتحت', 'Distant sirens... the police crates are reachable now'), 'rare'); } } }
    if (c.looted) { if (c.respawn && ph >= c.respH && Math.hypot(c.x - player.x, c.z - player.z) > 20) setLooted(c, false); }
    else if (c.kind === 'corpse' && S.totalH >= c.expH) removeContainer(c);
  }
  const k = 0.42 + 0.22 * Math.sin(S.t * 3.2); for (const m of Object.values(ringMats)) m.opacity = k;
}
// ---- rabbit snares
function placeSnare(x, z, st = 'set', n = 0) {
  if (!ensureProp('Prop_Snare')) return null;
  const obj = propMesh('Prop_Snare'); obj.position.set(x, 0, z); obj.rotation.y = rand(0, 6.28); scene.add(obj);
  const s = { x, z, st, n, obj, hare: null, site: null }; s.site = { kind: 'snare', x, z, r: 1.9, s }; SITES.push(s.site); SNARES.push(s); snareLook(s); return s;
}
function snareLook(s) { if (s.st === 'caught' && !s.hare) { s.hare = bx(0.34, 0.18, 0.5, 0, 0.14, 0.1, 0x8a6a4a); s.obj.add(s.hare); } else if (s.st !== 'caught' && s.hare) { s.obj.remove(s.hare); s.hare = null; } }
function removeSnare(s) { scene.remove(s.obj); const i = SITES.indexOf(s.site); if (i >= 0) SITES.splice(i, 1); const j = SNARES.indexOf(s); if (j >= 0) SNARES.splice(j, 1); }
function resolveSnares() { let got = 0; for (const s of SNARES) if (s.st === 'set' && Math.random() < 0.45) { s.st = 'caught'; snareLook(s); got++; } return got; }
// ---- coming out of the tent (new game, continue, respawn)
function startEmerge() {
  const t = BASE.tent; player.x = t.x; player.z = t.z; player.speed = 0; S.emerge = { t: 0, dur: 1.6, fx: t.x, fz: t.z }; S.safeT = 45;
  player.yaw = Math.atan2(BASE.spawn.x - t.x, BASE.spawn.z - t.z); input.ax = Math.sin(player.yaw); input.az = Math.cos(player.yaw); camLook.set(0, 0, 0);
  player.obj.position.set(player.x, 0, player.z); player.blob.position.x = player.x; player.blob.position.z = player.z;
  fadeEl.textContent = ''; fadeEl.style.transition = 'none'; fadeEl.style.opacity = '1'; void fadeEl.offsetWidth; fadeEl.style.transition = 'opacity 1.1s'; fadeEl.style.opacity = '0';
}
function updateEmerge(dt) {
  const e = S.emerge, p = player; e.t += dt; const k = clamp(e.t / e.dur, 0, 1), s = k * k * (3 - 2 * k);
  p.x = lerp(e.fx, BASE.spawn.x, s); p.z = lerp(e.fz, BASE.spawn.z, s); p.speed = 0.5;
  setPlayerAnim(p, 'Walk', 1.0); updatePlayerAnim(p, dt); p.mixer.update(dt);
  p.obj.position.set(p.x, 0, p.z); p.obj.rotation.y = p.yaw; p.blob.position.x = p.x; p.blob.position.z = p.z;
  if (k >= 1) { S.emerge = null; p.speed = 0; pushOut(p, p.r); }
}
// ---- time that passed while the game was closed (generous but capped: nobody dies offline, nothing can be farmed)
function applyAway(h) {
  const before = S.startH + S.totalH; S.hunger = Math.max(Math.min(S.hunger, 20), S.hunger - CFG.hungerH * h * 0.5); S.thirst = Math.max(Math.min(S.thirst, 20), S.thirst - CFG.thirstH * h * 0.5);
  const b = S.base; b.fire = Math.max(0, b.fire - h); b.waterH += h; while (b.waterH >= CFG.waterRefillH && b.water < CFG.waterMax) { b.waterH -= CFG.waterRefillH; b.water++; }
  S.play += h * (DAY_LEN / 24);
  let add = h; const cl = (S.startH + S.totalH + h) % 24; if (cl >= 22 || cl < 4) add += (5 - cl + 24) % 24;
  S.totalH += add; if (Math.floor((S.startH + S.totalH - 5) / 24) > Math.floor((before - 5) / 24) || add > h) resolveSnares();
  resetYards();
}
// a panel that points at a place closes when you walk away
function updatePanelDistance() {
  if (!P.fn) return; const t = P.target; if (!t) { if (S.act === null && P.fn !== pBag && P.fn !== pCraft && false) closePanel(); return; }
  if (t.x != null && Math.hypot(t.x - player.x, t.z - player.z) > (t.sr || 3) + 2.2) closePanel();
}

// ------------------------------------------------------------------ base + needs
function updateBase(dt, hours) {
  const b = S.base, p = player;
  if (b.fire > 0) { b.fire = Math.max(0, b.fire - hours); if (b.fire <= 0) { toast(tr('انطفأت النار', 'The fire went out'), 'bad'); applyBase(); } }
  if (b.water < CFG.waterMax) { b.waterH += hours; if (b.waterH >= CFG.waterRefillH) { b.waterH = 0; b.water++; applyBase(); } }
  if (b.fire > 0 && Math.hypot(p.x, p.z) < 3.6 && S.hp < 100 && S.healT <= 0 && S.hunger > 15 && S.thirst > 15 && !S.sleep) { S.hp = Math.min(100, S.hp + CFG.fireHeal * dt); updateHud(); }
}
function updateNeeds(dt, hours) {
  const sl = S.sleep ? CFG.sleepDrain : 1;
  S.hunger = clamp(S.hunger - CFG.hungerH * hours * sl, 0, 100); S.thirst = clamp(S.thirst - CFG.thirstH * hours * sl, 0, 100);
  S.energy = S.sleep ? clamp(S.energy + CFG.sleepGain * (S.base.tent >= 2 ? 1.25 : 1) * hours, 0, 100) : clamp(S.energy - CFG.energyH * hours, 0, 100);
  let d = 0; if (S.hunger <= 0) d += CFG.starve; if (S.thirst <= 0) d += CFG.dehydrate; if (S.energy <= 0) d += CFG.exhaust;
  if (S.sleep) { S.hp = Math.min(100, S.hp + CFG.sleepHp * hours); d = 0; }
  if (d > 0 && !S.over) { S.hp = Math.max(0, S.hp - d * dt); S.noteT = (S.noteT || 0) - dt; if (S.noteT <= 0) { S.noteT = 6; toast(S.thirst <= 0 ? tr('عطشان! اشرب', 'Dehydrated! Drink') : S.hunger <= 0 ? tr('جوعان! كُل', 'Starving! Eat') : tr('منهك! نم', 'Exhausted! Sleep'), 'bad'); } if (S.hp <= 0) die(); }
  S.needT = (S.needT || 0) - dt; if (S.needT <= 0) { S.needT = 0.5; updateHud(); }
}
// ------------------------------------------------------------------ sleeping (time-lapse)
const fadeEl = document.createElement('div'); fadeEl.id = 'fade'; fadeEl.style.cssText = 'position:fixed;inset:0;z-index:6;background:#02040a;opacity:0;pointer-events:none;transition:opacity .6s;display:flex;align-items:center;justify-content:center;font-size:22px;color:#9fb4d8;letter-spacing:2px'; document.body.appendChild(fadeEl);
function startSleep() {
  if (zombies.some((z) => (z.state === 'chase' || z.state === 'attack') && Math.hypot(z.x - player.x, z.z - player.z) < 30)) { toast(tr('ما تقدر تنام والخطر قريب', 'You cannot sleep with danger close'), 'bad'); return; }
  const night = S.phase === 'night' || S.phase === 'dusk';
  if (S.energy >= 70) { toast(tr('مو متعب الحين', 'You are not tired'), 'bad'); return; }
  if (night && S.sleptDay === S.day) { toast(tr('نمت هالليلة. الليل ما ينام مرتين', 'You already slept tonight'), 'bad'); return; }
  if (night) S.sleptDay = S.day;
  closePanel();
  const target = night ? clamp((6.5 - S.clockH + 24) % 24, 2, 10) : clamp((100 - S.energy) / CFG.sleepGain, 2, 6);
  S.sleep = { left: target, total: target }; fadeEl.textContent = tr('نوم...', 'Sleeping...'); fadeEl.style.opacity = '1'; S.search = null;
}
function updateSleep(dt) {
  const sl = S.sleep; const hrs = Math.min(sl.left, dt * CFG.sleepSpeed * (1 + 0)); sl.left -= hrs;
  advanceClock(hrs); updateNeeds(dt, hrs); updateBase(dt, hrs); updateRes(); updateContainers(dt);
  if (sl.left <= 0.001) { S.sleep = null; fadeEl.style.opacity = '0'; for (const z of [...zombies]) if (z.state !== 'dead' && Math.hypot(z.x, z.z) < 18) removeZombie(z); S.heat = 0; banner(T().phaseMsg[S.phase], 2200); sfx.dawn(); saveGame(); }
}

// ------------------------------------------------------------------ objectives (the tutorial thread, then open goals)
const OBJS = [
  { ar: 'اجمع من حول المخيم: 3 حطب و2 حجر و2 ألياف', en: 'Gather around camp: 3 wood, 2 stone, 2 fibre', done: () => (S.got.wood || 0) >= 3 && (S.got.stone || 0) >= 2 && (S.got.fiber || 0) >= 2 },
  { ar: 'اصنع فأس حجري (C): أول أداة لك', en: 'Craft a stone axe (C): your first tool', done: () => !!S.flags.axe },
  { ar: 'اذهب للبركة: اسحب ماء، احفر طين، اكسر صوّان', en: 'Go to the pond: draw water, dig clay, break flint', done: () => !!S.flags.drew && (S.got.clay || 0) >= 2 && (S.got.flint || 0) >= 1 },
  { ar: 'ابنِ نار المخيم (حطب وحجر) وأشعلها بالصوّان', en: 'Build the campfire (wood and stone) and light it with flint', done: () => !!S.flags.fire },
  { ar: 'اصنع رمح (حطب وصوّان وليف)', en: 'Craft a spear (wood, flint, fibre)', done: () => !!S.flags.wpn2 },
  { ar: 'ابنِ الفرن الطيني (طين وحجر)', en: 'Build the clay oven (clay and stone)', done: () => S.base.grill },
  { ar: 'أصلح الورشة (مستوى 1)', en: 'Repair the workbench (level 1)', done: () => S.base.bench >= 1 },
  { ar: 'فتّش 3 صناديق بره المخيم', en: 'Search 3 containers outside camp', done: () => S.looted >= 3 },
  { ar: 'أصلح الخيمة عشان تنام وتحفظ', en: 'Repair the tent so you can sleep and save', done: () => S.base.tent >= 1 },
  { ar: 'انصب فخ عند آثار أرنب', en: 'Set a snare by rabbit tracks', done: () => !!S.flags.snare },
  { ar: 'اصمد لين اليوم الثالث', en: 'Survive until day 3', done: () => S.day >= 3 },
  { ar: 'طوّر الورشة للمستوى 2', en: 'Upgrade the workbench to level 2', done: () => S.base.bench >= 2 },
  { ar: 'ابنِ صندوق التخزين', en: 'Build the storage chest', done: () => S.base.storage },
  { ar: 'اصمد لين اليوم السادس', en: 'Survive until day 6', done: () => S.day >= 6 },
];
function updateObjectives() {
  let i = S.obj; while (i < OBJS.length && OBJS[i].done()) i++;
  if (i !== S.obj) { S.obj = i; toast(tr('✓ أنجزت المهمة', '✓ Goal complete'), 'rare'); sfx.pick(); }
  const el = $('obj'); if (!SET.hints || !S.running) { el.style.display = 'none'; return; }
  el.style.display = 'block';
  $('objS').innerHTML = S.obj >= OBJS.length ? tr('اصمد وطوّر قاعدتك. لا يوجد هدف نهائي', 'Survive and grow your camp. There is no final goal') : `<b>${S.obj + 1}/${OBJS.length}</b> ${OBJS[S.obj][lang]}`;
}

// ------------------------------------------------------------------ death: your gear stays in a bag where you fell
function makeCorpse() {
  const items = S.bag.map((s) => ({ t: 'item', id: s.id, n: s.n })); S.slots.forEach((s) => { if (s) items.push({ t: 'weapon', id: s.id, dur: Math.max(1, Math.round(s.dur)) }); });
  if (!items.length) return;
  const [cx, cz] = cwx(player.x, player.z, 2); const c = addContainer('corpse', cx, cz, 0.5, { dyn: true, respawn: false, fixed: items });
  c.expH = S.totalH + CFG.corpseH; return c;
}
function die() {
  if (S.over) return; S.over = true; S.running = false; S.deaths++; sfx.pdie(); closePanel(); S.search = null; $('healBar').style.display = 'none'; S.healT = 0;
  makeCorpse();
  S.bag.length = 0; S.slots = [null, null, null, null]; S.sel = -1; setHeld(); renderSlots(); updateHud();
  let best = S.day; try { best = Math.max(S.day, parseInt(localStorage.getItem('gw3dBest') || '0', 10) || 0); localStorage.setItem('gw3dBest', String(best)); } catch (e) { /* storage blocked */ }
  const st = T().stats;
  $('overStats').innerHTML = `<div><b>${S.day}</b>${st.days}</div><div><b>${Math.floor(S.totalH)}</b>${st.hours}</div><div><b>${S.kills}</b>${st.kills}</div><div><b>${S.looted}</b>${st.loot}</div><div><b>${S.deaths}</b>${st.deaths}</div><div><b>${best}</b>${st.best}</div>`;
  $('overNote').textContent = tr('أغراضك بقيت في شنطة مكان موتك (تظهر في الخريطة الصغيرة ليوم كامل). القاعدة والصندوق سليمين.', 'Your gear stays in a bag where you fell (shown on the minimap for a full day). Your camp and storage are safe.');
  saveGame(false, true); $('over').classList.remove('hidden');
}
function respawn() {
  S.over = false; S.hp = 50; S.hunger = Math.max(S.hunger, 60); S.thirst = Math.max(S.thirst, 60); S.energy = Math.max(S.energy, 60);
  if (S.deaths >= 2) addWeapon('stick', 1);
  S.heat = 0; S.hordeT = 0; startEmerge();
  for (const z of [...zombies]) if (z.state !== 'dead' && Math.hypot(z.x - player.x, z.z - player.z) < 22) removeZombie(z);
  S.running = true; $('over').classList.add('hidden'); updateHud(); banner(tr('صحيت في القاعدة', 'You wake at camp'), 1800);
}


// ------------------------------------------------------------------ clock, population, hordes
function advanceClock(hours) {
  S.totalH += hours; S.clockH = (S.startH + S.totalH) % 24;
  const ph = phaseOf(S.clockH);
  if (ph !== S.phase) {
    S.phase = ph;
    if (!S.sleep) { banner(T().phaseMsg[ph], 2800); if (ph === 'dawn') sfx.dawn(); else if (ph === 'dusk' || ph === 'night') sfx.dusk(); }
    if (ph === 'dawn') { const g = resolveSnares(); if (g && !S.sleep) toast(tr('فخ فيه صيد!', 'A snare caught something!'), 'rare'); saveGame(); }
    if (ph === 'night') resetYards();
  }
  S.day = Math.max(1, Math.floor((S.startH + S.totalH - 5 + 24) / 24));
  applySky(S.clockH);
}
const NIGHT_RING = [[0, 0, 0, 0, 0], [0, 0, 1, 2, 2], [1, 2, 3, 4, 5], [2, 3, 4, 6, 7]]; // zombies at night per ring R0..R3 by day band
const NIGHT_TOT = [3, 5, 8, 12, 14];
const dayBand = (d) => (d <= 1 ? 0 : d <= 3 ? 1 : d <= 7 ? 2 : d <= 14 ? 3 : 4);
function validSpawn(x, z) { let ok = Math.hypot(x, z) > 11 && Math.hypot(x, z) < WORLD - 1.5; nearColliders(x, z, 1, (c) => { if (!c.dead && Math.hypot(c.x - x, c.z - z) < c.r + 0.6) ok = false; }); return ok; }
function rollType() {
  const brutes = zombies.filter((q) => q.type === 'brute' && q.state !== 'dead').length;
  if (S.day >= 6 && brutes < 1 + Math.floor((S.day - 3) / 3) && Math.random() < 0.07) return 'brute';
  if (S.day >= 3 && Math.random() < Math.min(0.08 + (S.day - 2) * 0.04, 0.32)) return 'runner';
  return 'walker';
}
function popTarget() { const d = Math.min(S.day - 1, 12), v = S.phase === 'night' ? 3 + 0.9 * d : (S.phase === 'dusk') ? 2 + 0.6 * d : 1 + 0.45 * d; return Math.min(14, Math.round(v)); }
function spawnAmbient() { // the rings share the target the way the night table does: nothing near camp early on, the edge is the dangerous part
  const p = player, band = dayBand(S.day), tgt = popTarget(), cnt = [0, 0, 0, 0];
  for (const z of zombies) if (z.state !== 'dead' && !z.grave && !z.horde) cnt[ringOf(z.x, z.z)]++;
  let ring = -1, bd = 0; for (let r = 1; r <= 3; r++) { const d = Math.round(NIGHT_RING[r][band] * tgt / NIGHT_TOT[band]) - cnt[r]; if (d > bd) { bd = d; ring = r; } }
  if (ring < 0) return;
  const type = rollType(), [r0, r1] = RINGR[ring], minD = S.safeT > 0 ? 25 : 16;
  for (let i = 0; i < 14; i++) {
    const r = Math.sqrt(rr(r0 * r0, r1 * r1)), a = Math.random() * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x - p.x, z - p.z) < minD || !validSpawn(x, z)) continue;
    createZombie(type, x, z, Math.random() < 0.5 ? 'wander' : 'idle'); return;
  }
}
function updatePopulation(dt) {
  S.safeT = Math.max(0, (S.safeT || 0) - dt);
  S.popT -= dt; if (S.popT > 0) return; S.popT = 1.6;
  let alive = 0; for (const z of zombies) if (z.state !== 'dead' && !z.grave && !z.horde) alive++;
  const target = popTarget();
  if (alive < target) spawnAmbient();
  else if (alive > target + 2) {
    let far = null, fd = 20 * 20; for (const z of zombies) { if (z.state === 'dead' || z.state === 'chase' || z.state === 'attack' || z.horde || z.grave) continue; const d = (z.x - player.x) ** 2 + (z.z - player.z) ** 2; if (d > fd) { fd = d; far = z; } }
    if (far) removeZombie(far);
  }
  for (const z of [...zombies]) { // the risen go back to the ground half a minute after dawn
    if (!z.grave || S.phase === 'night' || S.phase === 'dusk' || z.state === 'dead') continue;
    z.graveT = (z.graveT || 0) + 1.6; if (z.graveT > 30) { burst(z.x, 0.3, z.z, 8, 0x5a4630, 2, 2); removeZombie(z); }
  }
  for (const z of [...zombies]) if (z.state !== 'dead' && !z.horde && z.state !== 'chase' && z.state !== 'attack' && (z.x - player.x) ** 2 + (z.z - player.z) ** 2 > 60 * 60) removeZombie(z);
}
function triggerHorde() {
  const n = Math.min(2 + Math.floor(S.day / 2), 12); let a0 = Math.random() * Math.PI * 2;
  for (let t = 0; t < 8; t++) { const x = Math.cos(a0) * 30, z = Math.sin(a0) * 30; if (Math.hypot(x - player.x, z - player.z) > 20) break; a0 = Math.random() * Math.PI * 2; }
  for (let i = 0; i < n; i++) {
    const a = a0 + (Math.random() - 0.5) * 0.5, d = rand(26, 33);
    const z = createZombie(rollType(), Math.cos(a) * d, Math.sin(a) * d, 'chase'); z.horde = true;
  }
  S.heat = Math.max(0, S.heat - 45); S.hordeCd = 90; S.hordeT = 6; S.hordeDir = { x: Math.cos(a0) - player.x / 40, z: Math.sin(a0) - player.z / 40 };
  { const l = Math.hypot(S.hordeDir.x, S.hordeDir.z) || 1; S.hordeDir.x /= l; S.hordeDir.z /= l; }
  banner(T().horde, 2800); sfx.horn(); S.shake = 0.4;
}
function updateHeat(dt) {
  S.heat = Math.max(0, S.heat - (S.phase === 'night' ? 1.8 : 3) * dt); S.hordeCd = Math.max(0, S.hordeCd - dt);
  if (S.torch && SKY.dark > 0.4) S.heat += 0.25 * dt;
  if (S.hordeCd <= 0 && S.day >= 4 && S.heat > (S.phase === 'night' ? 55 : 80)) triggerHorde();
  const ha = $('hordeArrow');
  if (S.hordeT > 0) {
    S.hordeT -= dt; ha.style.display = 'block'; const R = Math.min(innerWidth, innerHeight) * 0.36, ax = S.hordeDir.x, az = S.hordeDir.z;
    ha.style.transform = `translate(${ax * R}px, ${az * R * 0.8}px) rotate(${Math.atan2(ax, -az)}rad)`;
  } else ha.style.display = 'none';
  S.noiseLvl = Math.max(player.speed > 0.05 ? 5 : 0, S.noiseLvl - 16 * dt);
}


// ------------------------------------------------------------------ player
function nearestZombie(maxD, awakeOnly) {
  let best = null, bd = maxD * maxD;
  for (const z of zombies) {
    if (z.state === 'dead' || z.state === 'rising') continue;
    const dx = z.x - player.x, dz = z.z - player.z, d2 = dx * dx + dz * dz; if (d2 > bd) continue;
    if (awakeOnly && z.state !== 'chase' && z.state !== 'attack' && d2 > 9) continue;
    bd = d2; best = z;
  }
  return best;
}
const slashGeos = {}; const slash = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false, fog: false }));
slash.visible = false; slash.position.y = 0.55; scene.add(slash); let slashT = 0;
function showSlash(id, d, yaw) {
  const g = slashGeos[id] || (slashGeos[id] = new THREE.RingGeometry(d.reach * 0.5, d.reach, 24, 1, Math.PI / 2 - d.arc * Math.PI / 360, d.arc * Math.PI / 180).rotateX(Math.PI / 2));
  slash.geometry = g; slash.position.x = player.x; slash.position.z = player.z; slash.rotation.y = yaw; slash.visible = true; slashT = 0.17;
}
function useWeapon(w) {
  const p = player, d = w.def;
  if (d.kind === 'gun') {
    if (bagCount('ammo') < d.ammo) { p.cd = 0.3; sfx.click(); if (S.t - (S.noAmmoT || 0) > 1.5) { S.noAmmoT = S.t; toast(T().noAmmo, 'bad'); } return; }
    if (w.item.dur / wmax(w.item) < 0.2 && Math.random() < 0.15) { S.jamT = 0.9; p.cd = 0.9; toast(T().jam, 'bad'); sfx.click(); return; }
    bagTake('ammo', d.ammo); p.cd = d.rate; pAction(p, 'Shoot', false, 1.4); fireGun(d); sfx[d.sfx](); S.heat += d.heat; makeNoise(p.x, p.z, d.noise);
    updateHud(); wear(w.item, d.durCost || 1);
  } else {
    p.cd = d.rate; p.swingT = 0; sfx.swing(); pAction(p, 'Swing', false, Math.max(0.8, 0.6 / d.rate));
    const ax = input.ax, az = input.az, half = d.arc * Math.PI / 360, aim = Math.atan2(ax, az); let n = 0;
    for (const z of zombies) {
      if (z.state === 'dead' || z.state === 'rising') continue;
      const dx = z.x - p.x, dz = z.z - p.z, dist = Math.hypot(dx, dz); if (dist > d.reach + z.r) continue;
      if (Math.abs(angDiff(aim, Math.atan2(dx, dz))) < half || dist < z.r + 0.5) { damageZombie(z, d.dmg, dx, dz, true, d.knock); n++; }
    }
    for (const q of barrels) { if (q.dead) continue; const dx = q.x - p.x, dz = q.z - p.z; if (Math.hypot(dx, dz) < d.reach + 0.4 && Math.abs(angDiff(aim, Math.atan2(dx, dz))) < half) { q.hp -= 1; sfx.clank(q.x, q.z); if (q.hp <= 0) explodeBarrel(q); } }
    if (n) { sfx.thud(); S.shake = Math.min(0.5, S.shake + 0.08 * n); }
    showSlash(w.id, d, aim); makeNoise(p.x, p.z, d.noise, false); S.heat += d.heat;
    if (w.item) wear(w.item, TOOLS[w.id] ? 2 : 1);
  }
}
const aimAssist = () => SET.aim || Q.has('auto');
function updatePlayer(dt) {
  const p = player;
  let mx = input.mx, mz = input.mz;
  if (!P.fn) {
    if (keys.has('KeyW') || keys.has('ArrowUp')) mz -= 1; if (keys.has('KeyS') || keys.has('ArrowDown')) mz += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1; if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  }
  const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  const spd = 5.4 * (S.energy < 15 ? 0.85 : 1) * (S.hunger <= 0 ? 0.88 : 1); p.x += mx * spd * dt; p.z += mz * spd * dt; pushOut(p, p.r);
  p.speed = ml > 1 ? 1 : ml;
  const w = curW(), d = w.def;
  let firing = input.firing && !P.fn;
  input.manualAimT -= dt;
  if (aimAssist() && input.manualAimT <= 0 && !P.fn) {
    const t = nearestZombie(d.kind === 'gun' ? 15 : d.reach + 1.0, true);
    if (t) { const dx = t.x - p.x, dz = t.z - p.z, l = Math.hypot(dx, dz) || 1; input.ax = dx / l; input.az = dz / l; firing = d.kind === 'gun' || l < d.reach + 0.6; }
    else if (ml > 0.2) { input.ax = mx / ml; input.az = mz / ml; }
  } else if (input.assist && firing && d.kind === 'gun') {
    const t = nearestZombie(16, true);
    if (t) { const dx = t.x - p.x, dz = t.z - p.z, l = Math.hypot(dx, dz) || 1, cs = (dx * input.ax + dz * input.az) / l; if (cs > 0.975) { input.ax = lerp(input.ax, dx / l, 0.5); input.az = lerp(input.az, dz / l, 0.5); const q = Math.hypot(input.ax, input.az) || 1; input.ax /= q; input.az /= q; } }
  }
  // walking turns the body to face where it goes; aiming by hand (right stick, mouse, firing) takes over for a moment
  if (ml > 0.15 && !firing && S.t - input.aimAt > (IS_TOUCH ? 0.3 : 1.2)) { input.ax = mx / ml; input.az = mz / ml; }
  const want = Math.atan2(input.ax, input.az);
  p.yaw += angDiff(p.yaw, want) * Math.min(1, dt * 16);
  p.obj.position.set(p.x, 0, p.z); p.obj.rotation.y = p.yaw; p.blob.position.x = p.x; p.blob.position.z = p.z;
  if (p.speed > 0.6) setPlayerAnim(p, 'Run', 0.9 + p.speed * 0.25); else if (p.speed > 0.05) setPlayerAnim(p, 'Walk', 1.0); else setPlayerAnim(p, 'Idle', 1);
  if (p.speed > 0.05) { p.stepT = (p.stepT || 0) - dt; if (p.stepT <= 0) { const run = p.speed > 0.6; p.stepT = run ? 0.3 : 0.48; sfx.step(p.x, p.z, run); } } else p.stepT = 0.08;
  updatePlayerAnim(p, dt); p.mixer.update(dt);
  p.cd -= dt; S.jamT -= dt;
  if (firing && p.cd <= 0 && S.jamT <= 0 && !S.over) useWeapon(w);
  p.recoil = Math.max(0, p.recoil - dt * 14);
  p.rifle.position.z = p.rifle.userData.base.z - p.recoil * 0.07;
  if (p.skinned) p.swingT = 1; else if (p.swingT < 1) { p.swingT = Math.min(1, p.swingT + dt / 0.2); const e = p.swingT * p.swingT * (3 - 2 * p.swingT); p.rifle.rotation.y = lerp(1.0, -1.0, e); } else p.rifle.rotation.y = 0;
  if (p.flashT > 0) { p.flashT -= dt; if (p.flashT <= 0) p.flash.intensity = 0; }
  if (slashT > 0) { slashT -= dt; slash.material.opacity = Math.max(0, slashT / 0.17) * 0.55; if (slashT <= 0) slash.visible = false; }
  if (S.healT > 0) {
    S.healT -= dt; const k = 1 - Math.max(0, S.healT) / S.healDur; S.hp = lerp(S.healFrom, S.healTo, k); $('healFill').style.transform = `scaleX(${k})`; updateHud();
    if (S.healT <= 0) $('healBar').style.display = 'none';
  }
}
const camFocus = new THREE.Vector3(); let camFov = 48;
function updateCamera(dt) {
  const aspect = innerWidth / innerHeight; camera.aspect = aspect;
  const kk = 1 - Math.exp(-dt * 3);
  if (S.custom) { // turntable close-up for the character screen; the sheet covers one side, so shift the view away from it
    const land = aspect > 1.15;
    camTarget.set(player.x, 0.92, player.z); camFocus.lerp(camTarget, 1 - Math.exp(-dt * 6));
    camera.position.lerp(tmpS.set(player.x + 0.4, 1.25, player.z + (land ? 4.4 : 5.4)), 1 - Math.exp(-dt * 5));
    camFov = lerp(camFov, 34, 1 - Math.exp(-dt * 5));
    camera.setViewOffset(innerWidth, innerHeight, land ? innerWidth * 0.16 : 0, land ? 0 : innerHeight * 0.2, innerWidth, innerHeight);
  } else {
    if (camera.view && camera.view.enabled) camera.clearViewOffset();
    const dist = (aspect < 1 ? 20 : 15.5) * SET.zoom, pr = SET.pitch * Math.PI / 180;
    camLook.x = lerp(camLook.x, input.ax * 1.1, kk); camLook.z = lerp(camLook.z, input.az * 1.1, kk);
    camTarget.set(player.x + camLook.x, 0.8, player.z + 0.5 + camLook.z); camFocus.lerp(camTarget, 1 - Math.exp(-dt * 9));
    const goal = tmpS.set(camFocus.x, Math.sin(pr) * dist, camFocus.z + Math.cos(pr) * dist);
    camera.position.lerp(goal, 1 - Math.exp(-dt * 7));
    camFov = lerp(camFov, 46, 1 - Math.exp(-dt * 5));
    S.shake = Math.max(0, S.shake - dt * 1.8);
    if (S.shake > 0) camera.position.add(tmpV.set((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake * 0.6, (Math.random() - 0.5) * S.shake));
  }
  camera.fov = camFov; camera.lookAt(camFocus); camera.updateProjectionMatrix();
  if (player) { SEE.uP.value.set(player.x, 1.0, player.z); SEE.uC.value.copy(camera.position); SEE.uOn.value = S.running && !S.custom ? 1 : 0; }
  sun.position.copy(camFocus).add(sunOff); sun.target.position.copy(camFocus);
}
let lampT = 0;
function updateLights(dt) {
  lampT -= dt;
  if (lampT <= 0) {
    lampT = 0.4;
    const sorted = lampPos.map((l) => ({ l, d: (l.x - player.x) ** 2 + (l.z - player.z) ** 2 })).sort((a, b) => a.d - b.d);
    for (let i = 0; i < lampLights.length; i++) { const s = sorted[i]; if (s && s.d < 30 * 30) { lampLights[i].position.copy(s.l); lampLights[i].userData.on = true; } else lampLights[i].userData.on = false; }
  }
  const dk = SKY.dark, lit = S.base.fire > 0;
  for (const l of lampLights) l.intensity = l.userData.on ? 55 * dk : 0;
  const fl = 0.86 + 0.14 * Math.sin(S.t * 13) * Math.sin(S.t * 7.3);
  fireLight.intensity = lit ? (16 + 26 * dk) * fl * smooth(0, 0.6, S.base.fire) : 0;
  if (BASE.flame) { BASE.flame.visible = lit; BASE.flame.scale.set(1 + 0.07 * Math.sin(S.t * 9), 0.88 + 0.28 * Math.abs(Math.sin(S.t * 11 + Math.sin(S.t * 3))), 1 + 0.07 * Math.cos(S.t * 8)); }
  player.spot.intensity = S.torch && dk > 0.25 && !S.custom ? 140 * smooth(0.25, 0.7, dk) : 0;
  $('darkTint').style.opacity = (dk * 0.9).toFixed(2);
}

// ------------------------------------------------------------------ minimap + per-frame HUD
const mini = $('mini'), mctx = mini.getContext('2d'); let miniT = 0;
function drawMini() {
  const W = mini.width, R = W / 2, k = R / 34, p = player; mctx.clearRect(0, 0, W, W);
  mctx.save(); mctx.beginPath(); mctx.arc(R, R, R - 1, 0, 7); mctx.clip(); mctx.fillStyle = 'rgba(10,18,28,.8)'; mctx.fillRect(0, 0, W, W);
  const X = (x) => R + (x - p.x) * k, Z = (z) => R + (z - p.z) * k;
  mctx.strokeStyle = 'rgba(255,90,90,.5)'; mctx.lineWidth = 2; mctx.beginPath(); mctx.arc(X(0), Z(0), WORLD * k, 0, 7); mctx.stroke();
  mctx.fillStyle = S.base.fire > 0 ? '#ff9a3c' : '#6b5a48'; mctx.beginPath(); mctx.arc(X(0), Z(0), 5, 0, 7); mctx.fill();
  mctx.strokeStyle = 'rgba(255,154,60,.35)'; mctx.lineWidth = 1.5; mctx.beginPath(); mctx.arc(X(0), Z(0), 9 * k, 0, 7); mctx.stroke();
  for (const n of RES) { if (n.st !== 'full' || n.parentGone) continue; const x = X(n.x), y = Z(n.z); if (x < -4 || y < -4 || x > W + 4 || y > W + 4) continue; mctx.fillStyle = MMC[n.type] || '#aaa'; const sz = n.nd.big || n.nd.uses ? 3.2 : 2; mctx.fillRect(x - sz / 2, y - sz / 2, sz, sz); }
  for (const sn of SNARES) { mctx.fillStyle = sn.st === 'caught' ? '#ff6a4a' : '#e8c26a'; mctx.fillRect(X(sn.x) - 2, Z(sn.z) - 2, 4, 4); }
  for (const c of containers) {
    if (c.looted) continue;
    if (c.kind === 'corpse') { mctx.fillStyle = '#fff'; mctx.save(); mctx.translate(X(c.x), Z(c.z)); mctx.rotate(Math.PI / 4); mctx.fillRect(-4, -4, 8, 8); mctx.restore(); continue; }
    mctx.fillStyle = '#' + TIER[c.K.tier].toString(16).padStart(6, '0'); mctx.fillRect(X(c.x) - 2.5, Z(c.z) - 2.5, 5, 5);
  }
  for (const z of zombies) {
    if (z.state === 'dead' || z.state === 'rising') continue; const dx = z.x - p.x, dz = z.z - p.z; if (dx * dx + dz * dz > 34 * 34) continue;
    const hot = z.state === 'chase' || z.state === 'attack'; mctx.fillStyle = hot ? '#ff3b3b' : 'rgba(210,120,120,.55)'; mctx.beginPath(); mctx.arc(X(z.x), Z(z.z), hot ? 3.2 : 2.2, 0, 7); mctx.fill();
  }
  mctx.restore();
  mctx.save(); mctx.translate(R, R); mctx.rotate(Math.atan2(input.ax, -input.az)); mctx.fillStyle = '#fff'; mctx.beginPath(); mctx.moveTo(0, -7); mctx.lineTo(5, 5); mctx.lineTo(-5, 5); mctx.closePath(); mctx.fill(); mctx.restore();
}
const pad2 = (n) => String(n).padStart(2, '0');
function updateHudFrame(dt) {
  const h = S.clockH; $('clockTime').textContent = pad2(Math.floor(h)) + ':' + pad2(Math.floor((h % 1) * 60));
  $('dayNo').textContent = S.day; $('phase').textContent = T().phase[S.phase];
  $('noiseFill').style.transform = `scaleX(${clamp(S.noiseLvl / 36, 0, 1)})`;
  miniT -= dt; if (miniT <= 0) { miniT = 0.1; drawMini(); }
}

// ------------------------------------------------------------------ saving (one slot, per browser)
const SAVE_KEY = 'gw3dSave3', OLD_KEY = 'gw3dSave2';
const rawSave = () => { try { return localStorage.getItem(SAVE_KEY) || localStorage.getItem(OLD_KEY); } catch (e) { return null; } };
const hasSave = () => !!rawSave();
const clearSave = () => { try { localStorage.removeItem(SAVE_KEY); localStorage.removeItem(OLD_KEY); } catch (e) { /* storage blocked */ } };
const dangerNear = () => zombies.some((z) => z.state !== 'dead' && z.state !== 'rising' && (z.state === 'chase' || z.state === 'attack' || Math.hypot(z.x - player.x, z.z - player.z) < 12));
const resDefault = (n) => n.st === 'full' && !n.parentGone && (!n.nd.uses || n.uses === n.nd.uses);
function snapshot() {
  const r2 = (v) => Math.round(v * 100) / 100;
  return {
    v: 3, t: Date.now(), nres: RES.length, ncont: containers.filter((c) => !c.dyn).length,
    s: { hp: S.hp, hunger: S.hunger, thirst: S.thirst, energy: S.energy, kills: S.kills, deaths: S.deaths, looted: S.looted, totalH: S.totalH, startH: S.startH, torch: S.torch, sel: S.sel, obj: S.obj, bagCap: S.bagCap, play: S.play, pity: S.pity, gathered: S.gathered, sleptDay: S.sleptDay },
    slots: S.slots, bag: S.bag, base: S.base, flags: S.flags, got: S.got,
    cont: containers.filter((c) => !c.dyn).map((c) => (c.looted ? [1, r2(c.respH)] : c.revealed ? [2, c.items] : 0)),
    corpses: containers.filter((c) => c.dyn && c.kind === 'corpse').map((c) => ({ x: c.x, z: c.z, items: c.items || c.fixed, exp: c.expH })),
    res: RES.map((n) => (resDefault(n) ? 0 : [n.st, r2(n.respH), r2(n.sapH), n.uses, r2(n.nextH), n.parentGone ? 1 : 0])),
    snares: SNARES.map((s) => [r2(s.x), r2(s.z), s.st, s.n]),
    p: { x: player.x, z: player.z, yaw: player.yaw },
  };
}
function saveGame(manual = false, force = false) {
  if (!player || (!S.running && !S.over) || S.sleep || S.emerge) return false;
  if (!force && S.running && dangerNear()) { if (manual) toast(tr('ما تقدر تحفظ والخطر قريب', 'You cannot save with danger close'), 'bad'); return false; } // no reload-escape
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot())); S.saveT = CFG.autosave; if (manual) { toast(tr('تم الحفظ', 'Game saved'), 'rare'); sfx.pick(); } return true; }
  catch (e) { if (manual) toast(tr('تعذّر الحفظ', 'Could not save'), 'bad'); return false; }
}
function wipeWorld() {
  for (const z of [...zombies]) removeZombie(z); corpses.length = 0;
  for (const b of bullets) { b.on = false; b.m.visible = false; }
  for (const q of barrels) if (q.dead) { q.dead = false; q.hp = 3; scene.add(q.obj); }
  for (const c of [...containers]) { if (c.dyn) removeContainer(c); else { if (c.looted) setLooted(c, false); c.revealed = false; c.items = null; c.prog = 0; c.noised = false; } }
  for (const f of fallers) scene.remove(f.g); fallers.length = 0;
  for (const n of RES) { n.respH = 0; n.sapH = 0; n.uses = n.nd.uses || 0; n.nextH = 0; n.parentGone = false; setRes(n, 'full'); } flushRes();
  for (const s of [...SNARES]) removeSnare(s); resetYards();
  for (const d of decals) d.age = 99;
}
function loadGame() {
  let sv; try { sv = JSON.parse(rawSave()); } catch (e) { return false; }
  if (!sv || (sv.v !== 3 && sv.v !== 2)) return false;
  const v2 = sv.v === 2; // v2 saves keep the character and camp, the new world starts fresh
  wipeWorld();
  Object.assign(S, { hp: 100, over: false, shake: 0, jamT: 0, healT: 0, heat: 0, hordeCd: 60, hordeT: 0, noiseLvl: 0, popT: 0, search: null, sleep: null, act: null, emerge: null, play: 0, pity: 0, gathered: 0, sleptDay: 0 }, sv.s);
  S.slots = sv.slots.map((s) => (s && WDEF[s.id] ? { ...s, max: s.max || WDEF[s.id].dur } : null)); S.bag = sv.bag.filter((s) => ITEM[s.id]); S.base = Object.assign(newBase(), sv.base); S.flags = sv.flags || {}; S.got = sv.got || {};
  if (v2) { S.base.fireB = true; S.play = (S.totalH || 0) * DAY_LEN / 24; }
  for (const s of [...S.bag, ...S.base.store]) if (ITEM[s.id].life && s.ex == null) s.ex = S.totalH + ITEM[s.id].life;
  if (!v2) for (const q of sv.snares || []) placeSnare(q[0], q[1], q[2], q[3]);
  const away = Math.max(0, (Date.now() - (sv.t || Date.now())) / 60000), credit = Math.min(6, away * 0.2); S.awayNote = null;
  if (credit >= 0.05) { applyAway(credit); S.awayNote = { min: Math.round(away), h: credit }; }
  S.clockH = (S.startH + S.totalH) % 24; S.phase = phaseOf(S.clockH); S.day = Math.max(1, Math.floor((S.startH + S.totalH - 5 + 24) / 24));
  if (!v2 && sv.nres === RES.length && sv.ncont === containers.filter((c) => !c.dyn).length) {
    const fixed = containers.filter((c) => !c.dyn);
    (sv.cont || []).forEach((st, i) => { const c = fixed[i]; if (!c || !st) return; if (st[0] === 1) { setLooted(c, true); c.respH = st[1]; } else { c.revealed = true; c.items = st[1]; } });
    (sv.res || []).forEach((r, i) => { const n = RES[i]; if (!n || !r) return; n.respH = r[1]; n.sapH = r[2]; n.uses = r[3]; n.nextH = r[4]; n.parentGone = !!r[5]; setRes(n, r[0]); }); flushRes();
  }
  for (const cp of sv.corpses || []) { const [cx, cz] = cwx(cp.x, cp.z, 2); const c = addContainer('corpse', cx, cz, 0.5, { dyn: true, respawn: false, fixed: cp.items }); c.expH = cp.exp; }
  if (S.hp <= 0) { S.hp = 50; S.hunger = Math.max(S.hunger, 60); S.thirst = Math.max(S.thirst, 60); S.energy = Math.max(S.energy, 60); } // closed on the death screen
  applySky(S.clockH); applyBase(); setHeld(); renderSlots(); updateHud(); startEmerge();
  return true;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
addEventListener('pagehide', () => saveGame());

// ------------------------------------------------------------------ game flow
function resetGame() {
  wipeWorld();
  if (!player) player = makePlayer();
  Object.assign(S, { hp: 100, hunger: 80, thirst: 70, energy: 90, kills: 0, deaths: 0, over: false, shake: 0, bag: [], bagCap: CFG.bagBase, slots: [null, null, null, null], sel: -1, jamT: 0, healT: 0, totalH: 0, startH: START_H, clockH: START_H, phase: phaseOf(START_H), day: 1, heat: 0, hordeCd: 60, hordeT: 0, noiseLvl: 0, looted: 0, popT: 0, search: null, sleep: null, act: null, got: {}, flags: {}, obj: 0, base: newBase(), saveT: CFG.autosave, play: 0, pity: 0, gathered: 0, sleptDay: 0, emerge: null, awayNote: null });
  $('healBar').style.display = 'none'; $('hordeArrow').style.display = 'none'; $('search').style.display = 'none'; $('feed').innerHTML = '';
  applySky(S.clockH); applyBase(); setHeld(); renderSlots(); updateHud(); startEmerge();
  banner(tr('خرجت من الخيمة. اجمع من حولك: حطب، حجارة، ألياف', 'You step out of the tent. Gather wood, stones and fibre around you'), 3600);
}
function startGame(mode = 'new') {
  unlockAudio(); $('start').classList.add('hidden'); $('over').classList.add('hidden'); closePanel();
  if (mode === 'continue' && loadGame()) { banner(tr(`اليوم ${S.day}. خرجت من الخيمة`, `Day ${S.day}. You step out of the tent`), 2400); if (S.awayNote) toast(tr(`غبت ${S.awayNote.min} دقيقة. مرّت ${S.awayNote.h.toFixed(1)} ساعة في العالم`, `You were away ${S.awayNote.min} min. ${S.awayNote.h.toFixed(1)} h passed in the world`)); }
  else { clearSave(); resetGame(); }
  S.running = true; S.paused = false; applyLang();
}

// ------------------------------------------------------------------ settings
function setShadows(on) { if (renderer.shadowMap.enabled === on) return; renderer.shadowMap.enabled = on; sun.castShadow = on; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); }
function applyQuality() {
  const q = SET.quality, dpr = window.devicePixelRatio || 1;
  if (q === 'low') { pixelRatio = 1; setShadows(false); }
  else if (q === 'high') { pixelRatio = Math.min(dpr, 2); setShadows(!Q.has('noshadow')); }
  else { pixelRatio = Q.has('pr') ? parseFloat(Q.get('pr')) : Math.min(dpr, IS_TOUCH ? 2 : 1.5); setShadows(!Q.has('noshadow')); qLevel = 0; }
  renderer.setPixelRatio(pixelRatio); resize();
}
function applySettings(what) {
  if (master) master.gain.value = SET.vol;
  document.body.classList.toggle('lefty', !!SET.lefty);
  $('fps').style.display = SET.fps || Q.has('debug') ? 'block' : 'none';
  if (what === 'quality') applyQuality();
  if (SET.lang !== lang) { lang = SET.lang === 'en' ? 'en' : 'ar'; applyLang(); if (P.fn) renderPanel(); }
  saveSet();
}
function renderSettings() {
  const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${String(SET[key]) === String(v) ? 'on' : ''}" data-s="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const rg = (key, min, max, step) => `<input type="range" min="${min}" max="${max}" step="${step}" value="${SET[key]}" data-r="${key}">`;
  const onOff = [[true, tr('تشغيل', 'On')], [false, tr('إيقاف', 'Off')]];
  $('setCard').innerHTML = `<h2>${tr('الإعدادات', 'Settings')}</h2>
    <div class="set"><span>${tr('اللغة', 'Language')}</span>${seg('lang', [['ar', 'العربية'], ['en', 'English']])}</div>
    <div class="set"><span>${tr('قرب الكاميرا', 'Camera zoom')}</span>${rg('zoom', 0.7, 1.5, 0.05)}</div>
    <div class="set"><span>${tr('زاوية الكاميرا', 'Camera tilt')}</span>${rg('pitch', 36, 64, 1)}</div>
    <div class="set"><span>${tr('الصوت', 'Volume')}</span>${rg('vol', 0, 1, 0.05)}</div>
    <div class="set"><span>${tr('مساعد التصويب', 'Aim assist')}</span>${seg('aim', onOff)}</div>
    <div class="set"><span>${tr('وضع اليد اليسرى', 'Left-handed layout')}</span>${seg('lefty', onOff)}</div>
    <div class="set"><span>${tr('الجودة', 'Quality')}</span>${seg('quality', [['auto', tr('تلقائي', 'Auto')], ['low', tr('منخفضة', 'Low')], ['high', tr('عالية', 'High')]])}</div>
    <div class="set"><span>${tr('المهام المساعدة', 'Goal hints')}</span>${seg('hints', onOff)}</div>
    <div class="set"><span>${tr('عرض الأداء (FPS)', 'Show FPS')}</span>${seg('fps', onOff)}</div>
    <div class="cardfoot" style="flex-wrap:wrap"><button class="cbtn" data-x="custom">${tr('تخصيص الشخصية', 'Customize character')}</button>${S.running ? `<button class="cbtn" data-x="save">${tr('احفظ الآن', 'Save now')}</button>` : ''}<button class="cbtn" data-x="reset">${tr('مسح التقدم', 'Erase progress')}</button><button class="cbtn go" data-x="close">${tr('رجوع', 'Back')}</button></div>`;
}
function openSettings() { if (S.sleep) return; closePanel(); S.paused = true; renderSettings(); $('settings').classList.add('show'); }
function closeSettings() { $('settings').classList.remove('show'); if (!S.custom) S.paused = false; }
let eraseArm = 0;
$('setCard').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; unlockAudio();
  if (b.dataset.s) { let v = b.dataset.v; v = v === 'true' ? true : v === 'false' ? false : v; SET[b.dataset.s] = v; applySettings(b.dataset.s === 'quality' ? 'quality' : ''); renderSettings(); return; }
  const x = b.dataset.x;
  if (x === 'close') closeSettings();
  else if (x === 'save') { saveGame(true); }
  else if (x === 'custom') { openCustom(); }
  else if (x === 'reset') { if (S.t - eraseArm < 3) { clearSave(); eraseArm = 0; closeSettings(); if (S.running) startGame('new'); else { $('btnContinue').style.display = 'none'; applyLang(); } } else { eraseArm = S.t; b.textContent = tr('اضغط مرة ثانية للتأكيد', 'Tap again to confirm'); } }
});
$('setCard').addEventListener('input', (e) => { const r = e.target.dataset.r; if (!r) return; SET[r] = parseFloat(e.target.value); applySettings(); });
$('settings').addEventListener('pointerdown', (e) => { if (e.target === $('settings')) closeSettings(); });

// ------------------------------------------------------------------ character customisation
const SWDEF = { skin: '#d6a784', jacket: '#587a3a', pants: '#2b2d31' };
function swatches(key, list) { return list.map((c, i) => `<span class="sw ${look[key] === i ? 'on' : ''}" style="background:${c || SWDEF[key]}" data-k="${key}" data-v="${i}"></span>`).join(''); }
function renderCustom() {
  $('custom').innerHTML = `<div class="swrow"><span>${tr('الاسم', 'Name')}</span><input type="text" maxlength="14" value="${look.name.replace(/"/g, '')}" data-name placeholder="${tr('اسم الناجي', 'Survivor name')}"></div>
    <div class="swrow"><span>${tr('البشرة', 'Skin')}</span>${swatches('skin', SKINS)}</div>
    <div class="swrow"><span>${tr('الجاكيت', 'Jacket')}</span>${swatches('jacket', JACKETS)}</div>
    <div class="swrow"><span>${tr('البنطال', 'Pants')}</span>${swatches('pants', PANTS)}</div>
    <div class="swrow"><span>${tr('الرأس', 'Head')}</span>${HEADS.map((h) => `<button class="hbtn ${look.head === h ? 'on' : ''}" data-h="${h}">${HEAD_NAMES[h][lang === 'ar' ? 0 : 1]}</button>`).join('')}</div>
    <div class="swrow"><span>${tr('السترة', 'Vest')}</span><button class="hbtn ${look.vest ? 'on' : ''}" data-vest>${look.vest ? tr('مفعّلة', 'On') : tr('بدون', 'Off')}</button></div>
    <div class="swrow" style="justify-content:space-between"><button class="hbtn" data-reset>${tr('الأصلي', 'Default')}</button><button class="hbtn on" data-done style="padding:8px 26px">${tr('تم', 'Done')}</button></div>`;
}
let studio = null, studioBack = null;
function findStudio() { // the emptiest patch of ground: the character screen stands there so props never block the view
  if (studio) return studio; let best = { x: 0, z: 30, d: -1 };
  for (let x = -40; x <= 40; x += 4) for (let z = -40; z <= 40; z += 4) {
    if (Math.hypot(x, z) > 28 || Math.hypot(x, z) < 12) continue; let d = 99; nearColliders(x, z, 12, (c) => { d = Math.min(d, Math.hypot(c.x - x, c.z - z) - c.r); }); if (d > best.d) best = { x, z, d };
  }
  return (studio = best);
}
function openCustom() {
  S.custom = true; S.paused = true; $('settings').classList.remove('show'); $('start').classList.add('hidden'); document.body.classList.add('customizing');
  if (player) { studioBack = { x: player.x, z: player.z, yaw: player.yaw }; const st = findStudio(); player.x = st.x; player.z = st.z; player.yaw = 0; camFocus.set(st.x, 0.9, st.z); camera.position.set(st.x + 0.4, 1.25, st.z + 5.5); }
  renderCustom(); $('custom').classList.add('show');
}
function closeCustom() {
  if (player && studioBack) { player.x = studioBack.x; player.z = studioBack.z; player.yaw = studioBack.yaw; studioBack = null; player.obj.position.set(player.x, 0, player.z); player.obj.rotation.y = player.yaw; player.blob.position.x = player.x; player.blob.position.z = player.z; camFocus.set(player.x, 0.8, player.z); }
  S.custom = false; $('custom').classList.remove('show'); document.body.classList.remove('customizing'); saveLook();
  if (!S.running) $('start').classList.remove('hidden'); S.paused = false;
}
$('custom').addEventListener('click', (e) => {
  const t = e.target; unlockAudio();
  if (t.dataset.k) { look[t.dataset.k] = +t.dataset.v; rebuildPlayer(); saveLook(); renderCustom(); }
  else if (t.dataset.h) { look.head = t.dataset.h; rebuildPlayer(); saveLook(); renderCustom(); }
  else if ('vest' in t.dataset) { look.vest = !look.vest; rebuildPlayer(); saveLook(); renderCustom(); }
  else if ('reset' in t.dataset) { const nm = look.name; Object.assign(look, DEFLOOK, { name: nm }); rebuildPlayer(); saveLook(); renderCustom(); }
  else if ('done' in t.dataset) closeCustom();
});
$('custom').addEventListener('input', (e) => { if ('name' in e.target.dataset) { look.name = e.target.value.slice(0, 14); saveLook(); } });

// ------------------------------------------------------------------ zombie brain
function moveZ(z, tx, tz, speed, dt, face = true) {
  const dx = tx - z.x, dz = tz - z.z, d = Math.hypot(dx, dz) || 1;
  const side = z.state === 'chase' ? Math.sin(z.wob) * 0.25 : 0, sx = dx / d, sz = dz / d;
  z.x += (sx - sz * side) * speed * dt; z.z += (sz + sx * side) * speed * dt;
  if (face) z.yaw += angDiff(z.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 6);
  { const wa = z.cur && z.skinned ? z.cur : z.acts.Walk; if (wa) wa.timeScale = z.def.anim * clamp(speed / z.def.speed, 0.35, 1.25); }
  return d;
}
function updateZombie(z, dt) {
  const p = player, dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz) || 1;
  if (z.flashT > 0) { z.flashT -= dt; const f = Math.max(0, z.flashT / 0.1); zFlash(z, 0.7 * f, 0.08 * f, 0.05 * f); z.fl = true; } else if (z.fl) { zFlash(z, 0, 0, 0); z.fl = false; }
  z.wob += dt * 1.7; z.stateT += dt;
  if (z.state === 'rising') {
    z.riseT += dt; const k = clamp(z.riseT / 1.5, 0, 1); z.obj.position.y = -2.2 * (1 - k) * (1 - k); z.obj.rotation.x = (1 - k) * -0.5;
    if (!z.burst2 && z.riseT > 0.7) { z.burst2 = true; burst(z.x, 0.3, z.z, 10, 0x5a4630, 3, 3); sfx.rise(z.x, z.z); }
    if (k >= 1) { z.obj.position.y = 0; z.obj.rotation.x = 0; z.blob.visible = true; if (d < 30 && Math.random() < 0.5) { setZ(z, 'chase'); showAlert(z); } else setZ(z, 'wander'); }
    return;
  }
  if (z.state === 'dead') {
    z.deadT += dt; if (!(z.skinned && z.acts.Death)) z.obj.rotation.x = -Math.min(1.5, z.deadT * 5.5);
    if (z.deadT > 3) z.obj.position.y = -Math.min(0.5, (z.deadT - 3) * 0.2);
    return;
  }
  // senses
  if (z.state !== 'chase' && z.state !== 'attack' && S.running && !S.over) {
    const night = SKY.dark > 0.6; let sr = z.def.sight * (night ? 0.72 : 1) + (S.torch && SKY.dark > 0.4 ? 4 : 0);
    if (d < sr) { if (d < 2.6) aware(z); else { const fx = Math.sin(z.yaw), fz = Math.cos(z.yaw); if ((fx * dx + fz * dz) / d > -0.34) aware(z); } }
  }
  const reach = z.r + p.r + 0.35;
  switch (z.state) {
    case 'idle': if (z.stateT > 2.5 + (z.wob % 2)) { const a = Math.random() * 6.28, r = 3 + Math.random() * 6; [z.tx, z.tz] = cwx(z.x + Math.cos(a) * r, z.z + Math.sin(a) * r, 1); setZ(z, 'wander'); } break;
    case 'wander': if (moveZ(z, z.tx, z.tz, z.def.wander, dt) < 0.8 || z.stateT > 9) setZ(z, 'idle'); break;
    case 'investigate': if (moveZ(z, z.tx, z.tz, z.def.speed * 0.75, dt) < 1.2 || z.stateT > 12) setZ(z, 'idle'); break;
    case 'chase':
      if (d < reach) { setZ(z, 'attack'); break; }
      moveZ(z, p.x, p.z, z.def.speed * (z.horde ? 1.06 : 1), dt);
      if (d > 30 && !z.horde) { z.lostT += dt; if (z.lostT > 5) { z.lostT = 0; z.tx = p.x; z.tz = p.z; setZ(z, 'investigate'); } } else z.lostT = 0;
      break;
    case 'attack':
      z.yaw += angDiff(z.yaw, Math.atan2(dx, dz)) * Math.min(1, dt * 9);
      if (d > reach + 0.6) { setZ(z, 'chase'); break; }
      z.atkT += dt; if (z.atkT > 0.42) { z.atkT = -0.5; if (S.running) hurtPlayer(z.def.dmg); }
      break;
  }
}
function updateZombies(dt) {
  const p = player;
  for (const z of zombies) updateZombie(z, dt);
  for (let i = 0; i < zombies.length; i++) {
    const a = zombies[i]; if (a.state === 'dead' || a.state === 'rising') continue;
    for (let j = i + 1; j < zombies.length; j++) {
      const b = zombies[j]; if (b.state === 'dead' || b.state === 'rising') continue;
      const dx = b.x - a.x, dz = b.z - a.z, min = (a.r + b.r) * 0.9, d2 = dx * dx + dz * dz;
      if (d2 < min * min && d2 > 1e-6) { const d = Math.sqrt(d2), k = (min - d) / d * 0.5; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; }
    }
    const dxp = a.x - p.x, dzp = a.z - p.z, minp = a.r + p.r - 0.05, dp2 = dxp * dxp + dzp * dzp;
    if (dp2 < minp * minp && dp2 > 1e-6) { const d = Math.sqrt(dp2), k = (minp - d) / d; a.x += dxp * k; a.z += dzp * k; }
    pushOut(a, a.r);
  }
  for (const z of zombies) {
    z.obj.position.x = z.x; z.obj.position.z = z.z; z.blob.position.x = z.x; z.blob.position.z = z.z; z.obj.rotation.y = z.yaw;
    if ((z.state !== 'dead' || (z.skinned && z.deadT < 2.5)) && (Math.abs(z.x - p.x) < 42 && Math.abs(z.z - p.z) < 42)) z.mixer.update(dt);
  }
  for (let i = corpses.length - 1; i >= 0; i--) if (corpses[i].deadT > 8) { removeZombie(corpses[i]); corpses.splice(i, 1); }
}


// ------------------------------------------------------------------ language + labels
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const t = T();
  $('tHp').textContent = t.hp; $('tDay').textContent = t.day; $('tNoise').textContent = t.noise;
  $('tHunger').textContent = t.hunger; $('tThirst').textContent = t.thirst; $('tEnergy').textContent = t.energy; $('objT').textContent = t.obj;
  $('tSub').textContent = t.sub; $('tHow').textContent = IS_TOUCH ? t.howTouch : t.howDesk;
  $('btnMenu').textContent = t.menu; document.querySelectorAll('.menuLink').forEach((a) => { a.textContent = '← ' + t.menu; });
  $('btnTorch').textContent = t.torch + ': ' + (S.torch ? '✓' : '✗'); $('btnTorch').classList.toggle('on', S.torch);
  const saved = hasSave();
  $('btnContinue').textContent = t.cont + (saved ? `  ·  ${tr('يوم', 'Day')} ${savedDay()}` : ''); $('btnContinue').style.display = saved && !S.running ? '' : 'none';
  $('btnStart').textContent = !assetsReady ? t.loading : saved ? t.start : t.startFirst;
  $('btnCustom').textContent = t.custom; $('btnSettings').textContent = t.settings;
  $('btnAgain').textContent = t.again; $('tOver').textContent = t.over;
  if (S.phase) $('phase').textContent = t.phase[S.phase];
  if (S.running) updateHud();
  SET.lang = lang; saveSet(); try { localStorage.setItem('gw3dLang', lang); } catch (e) { /* private mode */ }
}
function savedDay() { try { const sv = JSON.parse(rawSave()); return Math.max(1, Math.floor((sv.s.startH + sv.s.totalH - 5 + 24) / 24)); } catch (e) { return 1; } }
function updateClock(dt) { advanceClock(dt * 24 / DAY_LEN); }

// ------------------------------------------------------------------ input
function toggleTorch() { S.torch = !S.torch; sfx.click(); applyLang(); }
const interactive = () => S.running && !S.over && !S.sleep && !S.custom && !S.paused && !S.emerge;
addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  keys.add(e.code);
  if (e.code === 'Escape') { if ($('settings').classList.contains('show')) closeSettings(); else if (S.custom) closeCustom(); else if (P.fn) closePanel(); else if (S.running) openSettings(); return; }
  if (e.code === 'Space') { if (interactive() && !P.fn) input.firing = true; e.preventDefault(); }
  if (!interactive()) return;
  unlockAudio();
  if (e.code === 'KeyE') { if (P.fn) closePanel(); else doAct(); }
  else if (e.code === 'KeyB') { if (P.fn === pBag) closePanel(); else if (!P.fn) openBag(); }
  else if (e.code === 'KeyC') { if (P.fn) closePanel(); else openPanel(pCraft); }
  else if (P.fn) return;
  else if (e.code.startsWith('Digit')) { const n = parseInt(e.code.slice(5), 10); if (n >= 1 && n <= 4) selectSlot(n - 1); }
  else if (e.code === 'KeyH') quickHeal();
  else if (e.code === 'KeyF') toggleTorch();
  else if (e.code === 'KeyQ') { for (let i = 1; i <= 4; i++) { const j = (S.sel + i + 4) % 4; if (S.slots[j]) { selectSlot(j); break; } } }
});
addEventListener('keyup', (e) => { keys.delete(e.code); if (e.code === 'Space') input.firing = false; });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.9);
function mouseAim(e) {
  if (e.pointerType === 'touch' || !player || P.fn) return;
  ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  if (ray.ray.intersectPlane(plane, tmpV)) { const dx = tmpV.x - player.x, dz = tmpV.z - player.z, l = Math.hypot(dx, dz); if (l > 0.3) { input.ax = dx / l; input.az = dz / l; input.manualAimT = 0.3; input.aimAt = S.t; } }
}
canvas.addEventListener('pointermove', mouseAim);
canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; unlockAudio(); if (!interactive() || P.fn) return; mouseAim(e); input.firing = true; });
addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') input.firing = false; });
addEventListener('contextmenu', (e) => { if (!(e.target && e.target.tagName === 'INPUT')) e.preventDefault(); });

function bindStick(zoneId, stickId, onMove, onEnd) {
  const zone = $(zoneId), st = $(stickId), knob = st.firstElementChild; let id = null, ox = 0, oy = 0; const R = 56;
  zone.addEventListener('pointerdown', (e) => {
    if (id !== null) return; id = e.pointerId; zone.setPointerCapture(id); ox = e.clientX; oy = e.clientY; unlockAudio();
    st.style.display = 'block'; st.style.left = ox + 'px'; st.style.top = oy + 'px'; knob.style.transform = 'translate(0,0)'; onMove(0, 0);
  });
  zone.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return; let dx = e.clientX - ox, dy = e.clientY - oy; const l = Math.hypot(dx, dy);
    if (l > R) { dx = dx / l * R; dy = dy / l * R; } knob.style.transform = `translate(${dx}px,${dy}px)`; onMove(dx / R, dy / R);
  });
  const end = (e) => { if (e.pointerId !== id) return; id = null; st.style.display = 'none'; onEnd(); };
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
}
bindStick('zoneL', 'stickL', (x, y) => { input.mx = x; input.mz = y; }, () => { input.mx = 0; input.mz = 0; });
bindStick('zoneR', 'stickR', (x, y) => {
  const l = Math.hypot(x, y);
  if (l > 0.28) { input.ax = x / l; input.az = y / l; input.firing = !P.fn; input.manualAimT = 0.35; input.assist = true; input.aimAt = S.t; } else input.firing = false;
}, () => { input.firing = false; });

let newArm = -99;
function onTap(el, fn) { // fires once per tap: pointerup on the same element (works even if the finger slid a little)
  let down = false;
  el.addEventListener('pointerdown', (e) => { down = true; e.stopPropagation(); });
  el.addEventListener('pointerleave', () => { down = false; });
  el.addEventListener('pointerup', (e) => { if (!down) return; down = false; e.stopPropagation(); e.preventDefault(); if (!el.disabled) fn(e); });
  el.addEventListener('click', (e) => { if (e.detail === 0 && !el.disabled) fn(e); }); // keyboard Enter / Space
}
onTap($('btnStart'), () => {
  if (!assetsReady) return;
  if (hasSave() && S.t - newArm > 4) { newArm = S.t; $('btnStart').textContent = tr('اضغط مرة ثانية: يمسح تقدمك المحفوظ', 'Tap again: this erases your saved game'); setTimeout(applyLang, 4200); return; }
  startGame('new');
});
onTap($('btnContinue'), () => { if (assetsReady) startGame('continue'); });
onTap($('btnAgain'), () => { respawn(); });
onTap($('btnCustom'), () => { unlockAudio(); if (assetsReady) openCustom(); });
onTap($('btnSettings'), () => { unlockAudio(); openSettings(); });
onTap($('btnGear'), () => { unlockAudio(); if (S.running) openSettings(); });
onTap($('btnTorch'), toggleTorch);
$('chipBag').addEventListener('pointerdown', (e) => { e.stopPropagation(); unlockAudio(); if (!interactive()) return; if (P.fn === pBag) closePanel(); else openBag(); });
$('chipCraft').addEventListener('pointerdown', (e) => { e.stopPropagation(); unlockAudio(); if (!interactive()) return; if (P.fn === pCraft) closePanel(); else openPanel(pCraft); });
$('chipMed').addEventListener('pointerdown', (e) => { e.stopPropagation(); unlockAudio(); if (interactive()) quickHeal(); });
$('act').addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); unlockAudio(); doAct(); });
if (/\/3d\/(index\.html)?$/.test(location.pathname)) { $('btnMenu').style.display = ''; document.querySelectorAll('.menuLink').forEach((a) => { a.style.display = ''; }); } // only when served beside the 2D game
// stop the browser from scrolling/zooming while playing on iOS (panels may scroll)
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (e.target.closest && e.target.closest('.card, #custom, input, button, a, .overlay')) return; e.preventDefault(); }, { passive: false });

// ------------------------------------------------------------------ loop + adaptive quality
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); addEventListener('orientationchange', resize); resize();
const clock = new THREE.Clock(); let fpsAcc = 0, fpsN = 0, fpsShow = 0, qLevel = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05); S.t += dt;
  updateAudio(S.running && !S.paused ? dt : 0);
  if (S.running && player && !S.paused) {
    if (S.sleep) { updateSleep(dt); updateZombies(dt * 0.2); } else {
      const hours = dt * 24 / DAY_LEN;
      S.play += dt; updateClock(dt); if (S.emerge) updateEmerge(dt); else updatePlayer(dt); updateSearch(dt); updateGatherAnim(); updateContainers(dt); updateRes(); updateFallers(dt); updateYards(dt); spoilCheck(); updateNeeds(dt, hours); updateBase(dt, hours);
      updateZombies(dt); updateBullets(dt); updatePopulation(dt); updateHeat(dt); updateAct(dt); updatePanelDistance(); updateObjectives(); updateMarkers();
      S.saveT -= dt; if (S.saveT <= 0) saveGame();
    }
  } else if (player && !S.paused) { player.mixer.update(dt); updateZombies(dt); }
  else if (player && S.custom) { setPlayerAnim(player, 'Idle', 1); updatePlayerAnim(player, dt); player.mixer.update(dt); player.yaw += dt * 0.55; player.obj.position.set(player.x, 0, player.z); player.obj.rotation.y = player.yaw; player.blob.position.x = player.x; player.blob.position.z = player.z; }
  if (S.hurtT > 0) { S.hurtT -= dt; if (S.hurtT <= 0) $('hurt').style.opacity = '0'; }
  updateParts(dt); updateDecals(dt); updateAlerts(dt); updateNoiseRings(dt);
  if (player) { updateCamera(dt); updateLights(dt); updateHudFrame(dt); }
  else { camera.position.set(0, 18, 14); camera.lookAt(0, 0, 0); }
  renderer.render(scene, camera);
  fpsAcc += dt; fpsN++;
  if (fpsAcc >= 2) {
    const fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; fpsShow = fps;
    if ($('fps').style.display === 'block') $('fps').textContent = `${fps.toFixed(0)} fps · calls ${renderer.info.render.calls} · tris ${(renderer.info.render.triangles / 1000).toFixed(0)}k · z ${zombies.length}`;
    if (S.running && !S.paused && fps < 34 && qLevel < 2 && SET.quality === 'auto') { // adaptive: lower resolution first, then drop shadows
      qLevel++; if (qLevel === 1) { pixelRatio = Math.max(1, pixelRatio * 0.75); renderer.setPixelRatio(pixelRatio); resize(); } else setShadows(false);
    }
  }
}
if (Q.has('debug')) $('fps').style.display = 'block';

// debug / test hook
window.__gw = {
  S, zombies, containers, BASE, RES, SNARES, YARDS, SET, audio: () => ({ st: ac && ac.state, ids: Object.keys(BUF).length, dec: Object.values(BUF).reduce((a, l) => a + l.filter(Boolean).length, 0), loops: Object.keys(LOOPS) }), look, P, CFG, get player() { return player; }, input, camera, renderer, scene, WDEF,
  spawn: (n = 5, t = 'walker', st = 'chase', dist = 9) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = dist + Math.random() * 3; { const [sx, sz] = cwx(player.x + Math.cos(a) * d, player.z + Math.sin(a) * d, 1); createZombie(t, sx, sz, st); } } },
  setHour: (h) => { S.startH = h; S.totalH = 0; S.clockH = h; S.phase = phaseOf(h); applySky(h); },
  tp: (x, z) => { player.x = x; player.z = z; },
  give: (id, f = 1) => addWeapon(id, f), item: (id, n = 1) => bagAdd(id, n), horde: () => triggerHorde(), noise: (r) => makeNoise(player.x, player.z, r),
  act: () => doAct(), save: () => saveGame(true), load: () => loadGame(), die: () => die(), respawn: () => respawn(), open: (n) => openPanel(n.startsWith('site:') ? () => pSite(n.slice(5)) : { bag: pBag, craft: pCraft, tent: pTent, fire: pFire }[n]),
  advance: (h) => { advanceClock(h); S.play += h * DAY_LEN / 24; updateNeeds(0.1, h); updateBase(0.1, h); updateRes(); },
  stats: () => ({ fps: fpsShow, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, zombies: zombies.length, hp: S.hp, day: S.day, hour: S.clockH, kills: S.kills, heat: S.heat }),
};

(async function boot() {
  applyLang(); $('btnStart').disabled = true;
  try {
    await loadAssets(); buildWorld(); buildMarkers(); applyBase(); applyQuality(); player = makePlayer(); player.x = 0; player.z = 4; applySky(START_H); setHeld(); renderSlots(); updateHud();
    S.running = false; assetsReady = true; $('btnStart').disabled = false; applyLang(); applySettings();
    if (Q.has('autostart')) startGame(Q.has('continue') && hasSave() ? 'continue' : 'new');
  } catch (err) {
    console.error(err); $('btnStart').textContent = 'Error: ' + (err && err.message || err);
  }
  frame();
})();
