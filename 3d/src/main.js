// Gravewave 3D - top-down survival (no rounds).
// Models (zombie / player / props) are authored in Blender (see ../../tools/blender3d)
// and exported as GLB. Everything else is Three.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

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
    sub: 'سرفايفل مفتوح بلا راوندات: تبدأ بقبضتيك فقط في قاعدة مهجورة. اجمع الحطب، أشعل النار، أصلح الورشة واصنع سلاحك، وكل ليلة أصعب من اللي قبلها.',
    howTouch: 'اسحب يسارًا للحركة ويمينًا للتصويب والهجوم. زر الإجراء للتفتيش والنار والورشة، والشنطة والصناعة من الأزرار فوق.',
    howDesk: 'الحركة (WASD) · الماوس للتصويب والهجوم · (E) إجراء · (B) الشنطة · (C) الصناعة · (1-4) الأسلحة · (H) علاج · (F) الكشاف · (Esc) الإعدادات',
    start: 'لعبة جديدة', startFirst: 'ابدأ البقاء', cont: 'متابعة', loading: 'جاري التحميل...', hp: 'الصحة', day: 'اليوم', noise: 'الضجيج',
    hunger: 'جوع', thirst: 'عطش', energy: 'طاقة', obj: 'المهمة',
    menu: 'القائمة', over: 'مِتّ', again: 'ارجع للقاعدة', torch: 'الكشاف', custom: 'تخصيص الشخصية', settings: 'الإعدادات',
    phase: { dawn: 'الفجر', day: 'النهار', dusk: 'الغروب', night: 'الليل' },
    phaseMsg: { dawn: 'طلع الفجر... أخف الخطر', day: 'النهار. وقت الجمع والتفتيش', dusk: 'الغروب قرب. ارجع للقاعدة', night: 'الليل نزل. الزومبي يطلعون من القبور' },
    stats: { days: 'يوم', hours: 'ساعة', kills: 'زومبي', loot: 'تفتيش', best: 'أفضل بقاء', deaths: 'مرات الموت' },
    broke: (n) => `انكسر: ${n}!`, jam: 'تعطّل السلاح!', noAmmo: 'ما عندك ذخيرة', horde: 'قطيع قادم! اتجه للأمان',
    w: { fists: 'قبضتين', stick: 'عصا', spear: 'رمح', bat: 'مضرب مسامير', machete: 'ساطور', pistol: 'مسدس', axe: 'فأس', katana: 'كاتانا', shotgun: 'شوتقن', rifle: 'رشاش' },
  },
  en: {
    sub: 'Open-ended survival with no rounds: you start with bare fists in an abandoned camp. Gather wood, light the fire, fix the workbench and craft your first weapon. Every night is harder than the last.',
    howTouch: 'Drag left to move, right to aim and attack. The action button searches, tends the fire and uses stations. Bag and crafting are the buttons on top.',
    howDesk: 'WASD move · mouse aim and attack · E action · B bag · C craft · 1-4 weapons · H heal · F flashlight · Esc settings',
    start: 'New game', startFirst: 'Start surviving', cont: 'Continue', loading: 'Loading...', hp: 'Health', day: 'Day', noise: 'Noise',
    hunger: 'Food', thirst: 'Water', energy: 'Rest', obj: 'Goal',
    menu: 'Menu', over: 'You died', again: 'Back to camp', torch: 'Light', custom: 'Customize', settings: 'Settings',
    phase: { dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' },
    phaseMsg: { dawn: 'Dawn breaks... the danger fades', day: 'Daytime. Time to scavenge', dusk: 'Dusk is near. Head back to camp', night: 'Night falls. The dead rise from their graves' },
    stats: { days: 'days', hours: 'hours', kills: 'zombies', loot: 'searches', best: 'Best survival', deaths: 'deaths' },
    broke: (n) => `${n} broke!`, jam: 'Weapon jammed!', noAmmo: 'Out of ammo', horde: 'A horde is coming! Find cover',
    w: { fists: 'Fists', stick: 'Stick', spear: 'Spear', bat: 'Nail bat', machete: 'Machete', pistol: 'Pistol', axe: 'Axe', katana: 'Katana', shotgun: 'Shotgun', rifle: 'Rifle' },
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
const WORLD = 48; // playable half-size (96 x 96 m)
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (a, b) => a + Math.random() * (b - a);
const irand = (a, b) => Math.floor(rand(a, b + 1));

// ------------------------------------------------------------------ audio (tiny synthesized sfx, no music)
let ac = null, master = null;
function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ac && AC) { try { ac = new AC(); master = ac.createGain(); master.gain.value = SET.vol; master.connect(ac.destination); } catch (e) { ac = null; master = null; } }
  if (ac && ac.state === 'suspended') ac.resume();
}
function noiseBurst(dur, f0, f1, vol, type = 'lowpass') {
  if (!ac || ac.state !== 'running') return;
  const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource(); s.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, ac.currentTime); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), ac.currentTime + dur);
  const g = ac.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start();
}
function tone(dur, f0, f1, vol, wave = 'sawtooth') {
  if (!ac || ac.state !== 'running') return;
  const o = ac.createOscillator(); o.type = wave; o.frequency.setValueAtTime(f0, ac.currentTime); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), ac.currentTime + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  o.connect(g); g.connect(master); o.start(); o.stop(ac.currentTime + dur);
}
const sfx = {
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
};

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
const SC = sun.shadow.camera; SC.left = -24; SC.right = 24; SC.top = 24; SC.bottom = -24; SC.near = 1; SC.far = 100;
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
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(relFn(m));
    const mat = m.material;
    if (isGlow(mat)) { paint(g, mat.emissive.clone().multiplyScalar(mat.emissiveIntensity ?? 1)); glow.push(g); }
    else { const c = mat.color.clone(); if (tint) tint(mat.name, c); paint(g, c); lit.push(g); }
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
function bakeStatic(parts) { // parts: [{lit, glow, matrix}] -> two meshes
  const L = [], G = [];
  for (const p of parts) {
    if (p.lit) L.push(p.lit.clone().applyMatrix4(p.matrix));
    if (p.glow) G.push(p.glow.clone().applyMatrix4(p.matrix));
  }
  const out = new THREE.Group();
  if (L.length) { const m = new THREE.Mesh(mergeGeometries(L, false), MAT_LIT); m.castShadow = true; m.receiveShadow = true; out.add(m); }
  if (G.length) out.add(new THREE.Mesh(mergeGeometries(G, false), MAT_GLOW));
  return out;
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
async function loadAssets() {
  const loader = new GLTFLoader();
  // Models are plain .glb files. Hosts that cannot serve .glb (e.g. the artifact viewer) use models/models.json (base64 copies).
  let b64 = null;
  const isGlb = (buf) => buf && buf.byteLength > 12 && new Uint8Array(buf, 0, 4).join() === '103,108,84,70';
  const loadGLB = async (name) => {
    let buf = null;
    try { const r = await fetch(`models/${name}.glb`); if (r.ok) buf = await r.arrayBuffer(); } catch (e) { /* fall through */ }
    if (!isGlb(buf)) {
      if (!b64) b64 = await (await fetch('models/models.json')).json();
      const bin = atob(b64[name]); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); buf = u8.buffer;
    }
    return new Promise((res, rej) => loader.parse(buf, '', res, rej));
  };
  const [zg, pg, rg] = await Promise.all(['zombie', 'player', 'props'].map(loadGLB));
  A.zombieClips = zg.animations; A.playerClips = pg.animations;
  for (let i = 0; i < ZTINT.length; i++) ZPROTO.push(bakeRig(zg.scene.clone(true), { tint: ZTINT[i] }));
  A.playerSrc = pg.scene; A.playerProto = buildPlayerProto();
  rg.scene.updateMatrixWorld(true);
  for (const node of rg.scene.children) {
    const inv = new THREE.Matrix4().copy(node.matrixWorld).invert();
    const meshes = []; node.traverse((o) => { if (o.isMesh) meshes.push(o); });
    const { lit, glow } = collect(meshes, (m) => new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    const t = { name: node.name, lit, glow, colliders: PROP_COLLIDERS[node.name] || [] };
    const lamp = node.getObjectByName('Lamp_Light');
    if (lamp) t.lamp = lamp.position.clone();
    A.props[node.name] = t;
  }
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
  p.x = clamp(p.x, -WORLD, WORLD); p.z = clamp(p.z, -WORLD, WORLD);
}

const staticParts = []; const lampPos = []; const barrels = [];
const rng = mulberry32(1337); const rr = (a, b) => a + rng() * (b - a);
const spots = []; // spacing book-keeping {x,z,r}
const spotFree = (x, z, r) => { for (const s of spots) if (Math.hypot(s.x - x, s.z - z) < s.r + r) return false; return true; };
const tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3();
function placeStatic(type, x, z, yaw = 0, scale = 1, { collide = true, spacing = 0 } = {}) {
  const t = A.props[type]; if (!t) return;
  tmpQ.setFromAxisAngle(UP, yaw);
  const matrix = new THREE.Matrix4().compose(tmpV.set(x, 0, z), tmpQ, tmpS.set(scale, scale, scale));
  staticParts.push({ lit: t.lit, glow: t.glow, matrix });
  if (collide) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const [lx, lz, lr] of t.colliders) addCollider({ x: x + (lx * c + lz * s) * scale, z: z + (-lx * s + lz * c) * scale, r: lr * scale, kind: type });
  }
  if (spacing) spots.push({ x, z, r: spacing });
  if (t.lamp) lampPos.push(new THREE.Vector3(x + (t.lamp.x * Math.cos(yaw) + t.lamp.z * Math.sin(yaw)) * scale, t.lamp.y * scale, z + (-t.lamp.x * Math.sin(yaw) + t.lamp.z * Math.cos(yaw)) * scale));
}
function propMesh(type) { // dynamic (non-merged) copy of a prop, shares the baked geometry
  const t = A.props[type]; const g = new THREE.Group();
  if (t.lit) { const m = new THREE.Mesh(t.lit, MAT_LIT); m.castShadow = true; m.receiveShadow = true; g.add(m); }
  if (t.glow) g.add(new THREE.Mesh(t.glow, MAT_GLOW));
  return g;
}
function addBarrel(x, z) {
  const g = propMesh('Prop_BarrelToxic'); g.position.set(x, 0, z); scene.add(g);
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
  scrap: { ar: 'خردة', en: 'Scrap', st: 10, col: '#9aa6b3' },
  cloth: { ar: 'قماش', en: 'Cloth', st: 10, col: '#e2d6b8' },
  nails: { ar: 'مسامير', en: 'Nails', st: 20, col: '#8a929c' },
  ammo: { ar: 'ذخيرة', en: 'Ammo', st: 30, col: '#e5c15a' },
  can: { ar: 'معلّبات', en: 'Canned food', st: 4, col: '#d98b3a', use: { hunger: 38 } },
  dates: { ar: 'تمر', en: 'Dates', st: 6, col: '#8a5230', use: { hunger: 9, thirst: 2 } },
  meat_raw: { ar: 'لحم نيء', en: 'Raw meat', st: 3, col: '#d86a6a', use: { hunger: 12, hp: -8 } },
  meat_cooked: { ar: 'لحم مشوي', en: 'Grilled meat', st: 3, col: '#b5683a', use: { hunger: 35, hp: 6 } },
  water_dirty: { ar: 'ماء غير نظيف', en: 'Dirty water', st: 3, col: '#8a8f55', use: { thirst: 25, hp: -6 } },
  water_clean: { ar: 'ماء نظيف', en: 'Clean water', st: 3, col: '#6fc3ff', use: { thirst: 45 } },
  bandage: { ar: 'ضمادة', en: 'Bandage', st: 5, col: '#f1efe6', use: { hp: 16, time: 0.9 } },
  medkit: { ar: 'علبة إسعاف', en: 'Medkit', st: 2, col: '#e5504a', use: { hp: 45, time: 1.5 } },
};
const itemName = (id) => ITEM[id][lang];
const useHint = (id) => { const u = ITEM[id].use; if (!u) return ''; const p = []; if (u.hunger) p.push(`${tr('جوع', 'food')} +${u.hunger}`); if (u.thirst) p.push(`${tr('عطش', 'water')} +${u.thirst}`); if (u.hp) p.push(`${tr('صحة', 'hp')} ${u.hp > 0 ? '+' : ''}${u.hp}`); return p.join(' · '); };

// generic stack lists (the bag and the storage chest share these)
function stackAdd(list, cap, id, n) {
  const st = ITEM[id].st; let left = n;
  for (const s of list) if (s.id === id && s.n < st && left > 0) { const k = Math.min(st - s.n, left); s.n += k; left -= k; }
  while (left > 0 && list.length < cap) { const k = Math.min(st, left); list.push({ id, n: k }); left -= k; }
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

// ------------------------------------------------------------------ recipes and upgrade costs
const RECIPES = [
  { id: 'stick', st: 'hand', ar: 'عصا', en: 'Stick', dar: 'سلاح بدائي. تتكسر بسرعة', den: 'A crude weapon. Breaks fast', cost: { wood: 2 }, out: { w: 'stick' } },
  { id: 'bandage', st: 'hand', ar: 'ضمادة', en: 'Bandage', dar: 'من قماش. تعالج قليل', den: 'Made from cloth. Heals a little', cost: { cloth: 1 }, out: { i: 'bandage', n: 1 } },
  { id: 'boil', st: 'fire', ar: 'غلي الماء', en: 'Boil water', dar: 'عند النار المشتعلة', den: 'Needs a lit campfire', cost: { water_dirty: 1 }, out: { i: 'water_clean', n: 1 } },
  { id: 'grill', st: 'grill', ar: 'شوي اللحم', en: 'Grill meat', dar: 'عند الشواية والنار مشتعلة', den: 'At the grill, with the fire lit', cost: { meat_raw: 1 }, out: { i: 'meat_cooked', n: 1 } },
  { id: 'nails', st: 'bench1', ar: 'مسامير', en: 'Nails', dar: 'خردة تتحول مسامير', den: 'Scrap into nails', cost: { scrap: 2 }, out: { i: 'nails', n: 3 } },
  { id: 'spear', st: 'bench1', ar: 'رمح', en: 'Spear', dar: 'مدى طويل، ضربة مستقيمة', den: 'Long reach, narrow thrust', cost: { wood: 3, scrap: 1, cloth: 1 }, out: { w: 'spear' } },
  { id: 'bat', st: 'bench1', ar: 'مضرب مسامير', en: 'Nail bat', dar: 'ضربة قوية وتدفع الزومبي', den: 'Heavy hits that shove them back', cost: { wood: 4, nails: 5 }, out: { w: 'bat' } },
  { id: 'bag', st: 'bench1', once: 'bagUp', ar: 'حقيبة قماش', en: 'Canvas bag', dar: '+4 خانات في الشنطة', den: '+4 bag slots', cost: { cloth: 5, scrap: 2 }, out: { bag: 1 } },
  { id: 'machete', st: 'bench2', ar: 'ساطور', en: 'Machete', dar: 'سريع وقوي ويتحمل', den: 'Fast, strong and durable', cost: { scrap: 8, wood: 2, cloth: 2 }, out: { w: 'machete' } },
  { id: 'medkit', st: 'bench2', ar: 'علبة إسعاف', en: 'Medkit', dar: 'من 3 ضمادات', den: 'Built from 3 bandages', cost: { bandage: 3, scrap: 2 }, out: { i: 'medkit', n: 1 } },
  { id: 'ammo', st: 'bench3', ar: 'ذخيرة ×4', en: 'Ammo x4', dar: 'صناعة يدوية بطيئة وغالية', den: 'Slow, expensive handloads', cost: { scrap: 3, cloth: 1 }, out: { i: 'ammo', n: 4 } },
];
const UPG = {
  bench: [{ wood: 8, scrap: 3 }, { wood: 12, scrap: 8, nails: 8, cloth: 4 }, { wood: 20, scrap: 20, nails: 16, cloth: 8 }],
  tent: [{ cloth: 4, wood: 3 }, { cloth: 6, wood: 4, nails: 2 }],
  grill: { scrap: 4, wood: 6 }, storage: { wood: 8, nails: 4 }, sand: { cloth: 1, wood: 2 },
};
const REPAIR_RATE = [10, 16, 26]; // weapon durability restored per scrap, by workbench level

// ------------------------------------------------------------------ loot containers
const TIER = { common: 0xcfd6dd, uncommon: 0x7be08a, rare: 0x6fb4ff, epic: 0xffc24d };
const CKIND = { // search time (s), prop, collider radius, ring tier, ring size
  crate: { need: 1.2, prop: 'Prop_Crate', cr: 0.62, tier: 'common', ring: 1.0, ar: 'صندوق', en: 'Crate' },
  bag: { need: 0.9, prop: 'Prop_Duffel', cr: 0.45, tier: 'uncommon', ring: 0.8, ar: 'شنطة', en: 'Duffel bag' },
  supply: { need: 1.6, prop: 'Prop_SupplyBox', cr: 0.6, tier: 'rare', ring: 1.0, ar: 'صندوق إمداد', en: 'Supply box' },
  chest: { need: 1.8, prop: 'Prop_Chest', cr: 0.55, tier: 'epic', ring: 1.0, ar: 'صندوق المقبرة', en: 'Crypt chest' },
  car: { need: 1.5, prop: null, cr: 1.4, tier: 'common', ring: 1.9, ar: 'سيارة', en: 'Wreck' },
  start: { need: 0.4, prop: 'Prop_Crate', cr: 0.62, tier: 'epic', ring: 1.0, ar: 'صندوق قديم', en: 'Old crate' },
  corpse: { need: 0.5, prop: 'Prop_Duffel', cr: 0.45, tier: 'epic', ring: 1.0, ar: 'أغراضك', en: 'Your gear' },
};
// [item, chance, min, max]. Deliberately scarce: a full sweep of the map gives a few dozen items, not hundreds.
const LOOT = {
  crate: [['scrap', 0.30, 1, 2], ['wood', 0.35, 1, 2], ['cloth', 0.30, 1, 1], ['nails', 0.25, 2, 4], ['dates', 0.14, 1, 2], ['water_dirty', 0.12, 1, 1], ['can', 0.10, 1, 1], ['bandage', 0.10, 1, 1], ['ammo', 0.08, 3, 5]],
  bag: [['cloth', 0.55, 1, 2], ['dates', 0.30, 1, 3], ['bandage', 0.25, 1, 1], ['can', 0.20, 1, 1], ['water_dirty', 0.20, 1, 1], ['nails', 0.20, 2, 3], ['ammo', 0.12, 3, 6], ['meat_raw', 0.08, 1, 1], ['medkit', 0.04, 1, 1]],
  car: [['scrap', 0.70, 1, 3], ['nails', 0.40, 2, 5], ['ammo', 0.25, 4, 8], ['bandage', 0.20, 1, 1], ['can', 0.15, 1, 1], ['medkit', 0.06, 1, 1]],
  supply: [['can', 0.70, 1, 2], ['water_clean', 0.50, 1, 2], ['bandage', 0.50, 1, 3], ['scrap', 0.50, 2, 4], ['nails', 0.40, 3, 6], ['ammo', 0.40, 6, 12], ['medkit', 0.20, 1, 1], ['meat_raw', 0.15, 1, 2]],
  chest: [['ammo', 0.60, 8, 14], ['scrap', 0.70, 3, 5], ['medkit', 0.35, 1, 1], ['bandage', 0.50, 2, 3], ['can', 0.40, 1, 2]],
};
const LWEAP = { // weapon chance + weighted choices
  crate: [0.025, [['axe', 1]]], car: [0.04, [['pistol', 4], ['bat', 1]]], supply: [0.14, [['axe', 3], ['pistol', 3], ['shotgun', 2], ['rifle', 2], ['katana', 1]]],
  chest: [0.80, [['katana', 20], ['rifle', 25], ['shotgun', 25], ['pistol', 20], ['axe', 10]]],
};
function rollLoot(c) {
  if (c.fixed) return c.fixed.map((x) => ({ ...x }));
  const out = [], tbl = LOOT[c.kind] || [];
  for (const [id, p, a, b] of tbl) if (Math.random() < p) out.push({ t: 'item', id, n: irand(a, b) });
  const w = LWEAP[c.kind];
  if (w && Math.random() < w[0]) { let t = Math.random() * w[1].reduce((s, q) => s + q[1], 0), id = w[1][0][0]; for (const q of w[1]) { t -= q[1]; if (t <= 0) { id = q[0]; break; } } out.push({ t: 'weapon', id, dur: Math.max(6, Math.round(WDEF[id].dur * rand(0.45, 0.9))) }); }
  if (!out.length) out.push({ t: 'item', id: pick(['scrap', 'cloth', 'wood']), n: 1 });
  return out;
}
const containers = [];
const ringGeo = new THREE.RingGeometry(0.78, 1.0, 28).rotateX(-Math.PI / 2);
const ringMats = {}; for (const k of Object.keys(TIER)) ringMats[k] = new THREE.MeshBasicMaterial({ color: TIER[k], transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false, fog: false });
const MAT_LOOTED = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x6a6a6a, roughness: 0.95 });
function setGrey(g, on) { g.traverse((o) => { if (!o.isMesh) return; if (on && o.material === MAT_LIT) o.material = MAT_LOOTED; else if (!on && o.material === MAT_LOOTED) o.material = MAT_LIT; }); }
function addContainer(kind, x, z, yaw = 0, opts = {}) {
  const K = CKIND[kind]; let obj = null, col = null;
  if (K.prop) {
    obj = propMesh(K.prop); obj.position.set(x, 0, z); obj.rotation.y = yaw; scene.add(obj);
    col = { x, z, r: K.cr, kind: 'container' }; addCollider(col);
  }
  const ring = new THREE.Mesh(ringGeo, ringMats[K.tier]); ring.position.set(x, 0.06, z); ring.scale.setScalar(K.ring); scene.add(ring);
  const c = { kind, K, x, z, obj, col, ring, looted: false, revealed: false, items: null, prog: 0, respH: 0, noised: false, respawn: opts.respawn !== false, fixed: opts.fixed || null, dyn: !!opts.dyn, sr: K.cr + 1.5 };
  containers.push(c); if (!opts.dyn) spots.push({ x, z, r: K.cr + 0.8 });
  return c;
}
function setLooted(c, on) {
  c.looted = on; c.ring.visible = !on; c.prog = 0; c.noised = false;
  if (c.obj) setGrey(c.obj, on);
  if (on) c.respH = S.totalH + CFG.respawnH * (0.9 + Math.random() * 0.3); else { c.revealed = false; c.items = null; }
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
const NODES = []; // forage piles: branches, junk, rags
const nodeInst = {};
function placeDyn(type, x, z, yaw, scale = 1) { // a movable (non-merged) prop with its own colliders
  const g = propMesh(type); g.position.set(x, 0, z); g.rotation.y = yaw; g.scale.setScalar(scale); scene.add(g);
  const t = A.props[type], c = Math.cos(yaw), s = Math.sin(yaw), cols = [];
  for (const [lx, lz, lr] of t.colliders) { const col = { x: x + (lx * c + lz * s) * scale, z: z + (-lx * s + lz * c) * scale, r: lr * scale, kind: type }; addCollider(col); cols.push(col); }
  spots.push({ x, z, r: 1.5 });
  return { obj: g, cols };
}
const ghostMat = new THREE.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: 0.22, depthWrite: false, toneMapped: false, fog: false });
const ghostBox = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), ghostMat); m.position.set(x, y, z); return m; };
function buildNodes() {
  const defs = {
    wood: { n: 30, geo: [[0.9, 0.05, 0.05, 0, 0.05, 0, 0.2, 0, '#6b4a2b'], [0.8, 0.05, 0.05, 0.05, 0.1, 0.08, 0.38, 0.05, '#7a5532'], [0.7, 0.045, 0.045, -0.05, 0.14, -0.07, 0.05, -0.03, '#5e4026'], [0.5, 0.04, 0.04, 0.1, 0.18, 0, 0.5, 0.08, '#7a5532']] },
    scrap: { n: 12, geo: [[0.55, 0.05, 0.4, 0, 0.03, 0, 0.3, 0, '#7b858f'], [0.3, 0.2, 0.3, 0.1, 0.14, 0.05, -0.4, 0, '#5d636b'], [0.35, 0.04, 0.18, -0.15, 0.1, -0.1, 0.8, 0.2, '#9aa0a8']] },
    cloth: { n: 14, geo: [[0.6, 0.03, 0.45, 0, 0.02, 0, 0.2, 0, '#d6c9a8'], [0.4, 0.05, 0.3, 0.1, 0.06, 0.05, -0.5, 0.1, '#a8423a'], [0.3, 0.09, 0.3, -0.12, 0.07, -0.1, 0.9, 0, '#c9bda0']] },
  };
  const yields = { wood: ['wood', 1, 2], scrap: ['scrap', 1, 2], cloth: ['cloth', 1, 2] };
  for (const [type, d] of Object.entries(defs)) {
    const im = new THREE.InstancedMesh(mergedBoxes(d.geo), MAT_LIT, d.n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); nodeInst[type] = im;
    const fixed = type === 'wood' ? [[5.5, 4.5], [-6.5, 5.2], [8.5, -5.5], [-9, -2.5], [1.8, -8.5], [-2.5, 8.8], [10.5, 3.0], [-11, 7.5]] : type === 'cloth' ? [[-8, -6.5], [7, 8.5], [11.5, -1]] : [[6.5, -8.5], [-5.5, -10.5], [12, 6]];
    let n = 0, guard = 0;
    while (n < d.n && guard++ < 1500) {
      let x, z;
      if (n < fixed.length) { x = fixed[n][0]; z = fixed[n][1]; } else { x = rr(-WORLD + 3, WORLD - 3); z = rr(-WORLD + 3, WORLD - 3); if (Math.hypot(x, z) < 14 || !spotFree(x, z, 1.2)) continue; }
      spots.push({ x, z, r: 1.0 });
      NODES.push({ type, y: yields[type], x, z, yaw: rr(0, 6.28), on: true, respH: 0, im, idx: n }); n++;
    }
  }
  nodeRefresh();
}
const _nm = new THREE.Matrix4(), _nq = new THREE.Quaternion(), _nv = new THREE.Vector3(), _ns = new THREE.Vector3(1, 1, 1), _nz = new THREE.Matrix4().makeScale(0, 0, 0);
function nodeSet(n) { n.im.setMatrixAt(n.idx, n.on ? _nm.compose(_nv.set(n.x, 0, n.z), _nq.setFromAxisAngle(UP, n.yaw), _ns) : _nz); n.im.instanceMatrix.needsUpdate = true; }
function nodeRefresh() { for (const n of NODES) nodeSet(n); }

function buildWorld() {
  // --- the base camp: campfire (unlit), broken workbench, torn tent, a few sandbag slots, a starter crate
  BASE.fireO = placeDyn('Prop_Campfire', 0, 0, 0); // dynamic so the embers can go cold
  SITES.push({ kind: 'fire', x: 0, z: 0, r: 2.7 });
  const bn = BASE.bench, tn = BASE.tent;
  BASE.benchO = placeDyn('Prop_Workbench', bn.x, bn.z, bn.yaw); BASE.benchX = makeBenchExtra(); for (const g of BASE.benchX) { g.position.set(bn.x, 0, bn.z); g.rotation.y = bn.yaw; scene.add(g); }
  SITES.push({ kind: 'bench', x: bn.x, z: bn.z, r: 3.0 });
  BASE.tentO = placeDyn('Prop_Tent', tn.x, tn.z, tn.yaw);
  SITES.push({ kind: 'tent', x: tn.x, z: tn.z, r: 3.0 });
  const gr = BASE.grill; BASE.grillO = makeGrill(); BASE.grillO.position.set(gr.x, 0, gr.z); BASE.grillO.rotation.y = gr.yaw; scene.add(BASE.grillO);
  BASE.grillG = ghostBox(1.0, 0.7, 0.55, gr.x, 0.35, gr.z); BASE.grillG.rotation.y = gr.yaw; scene.add(BASE.grillG);
  BASE.grillCol = { x: gr.x, z: gr.z, r: 0.55, kind: 'grill' }; addCollider(BASE.grillCol);
  SITES.push({ kind: 'grill', x: gr.x, z: gr.z, r: 2.3 });
  const st = BASE.store; BASE.storeO = placeDyn('Prop_Chest', st.x, st.z, st.yaw, 1.15); BASE.storeG = ghostBox(1.1, 0.8, 0.8, st.x, 0.4, st.z); BASE.storeG.rotation.y = st.yaw; scene.add(BASE.storeG);
  SITES.push({ kind: 'storage', x: st.x, z: st.z, r: 2.3 });
  const br = BASE.barrel; BASE.barrelO = placeDyn('Prop_Barrel', br.x, br.z, 0); BASE.water = bx(0.5, 0.03, 0.5, br.x, 0.95, br.z, 0x4aa3df, 0.5); scene.add(BASE.water);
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
  // the flame is a separate dynamic mesh so it can flicker (and go out)
  BASE.flame = propMesh('Prop_Flame'); scene.add(BASE.flame);
  // --- crypts: landmarks, each with a chest in front
  for (const [x, z, yaw, sc] of [[0, -31, 0, 1.15], [-35, 21, 0.25, 1.0], [37, 17, -0.3, 1.0]]) {
    placeStatic('Prop_Crypt', x, z, yaw, sc, { spacing: 4.6 });
    addContainer('chest', x + Math.sin(yaw) * 3.3, z + Math.cos(yaw) * 3.3, yaw);
  }
  // --- boundary iron fence
  for (let x = -WORLD - 0.8; x <= WORLD + 0.8; x += 2.1) { placeStatic('Prop_Fence', x, -WORLD - 0.8, 0, 1, { collide: false }); placeStatic('Prop_Fence', x, WORLD + 0.8, 0, 1, { collide: false }); }
  for (let z = -WORLD - 0.8; z <= WORLD + 0.8; z += 2.1) { placeStatic('Prop_Fence', -WORLD - 0.8, z, Math.PI / 2, 1, { collide: false }); placeStatic('Prop_Fence', WORLD + 0.8, z, Math.PI / 2, 1, { collide: false }); }
  // --- wrecks you can search
  for (const [x, z, yaw] of [[-14, 11, 0.4], [16, 13, -1.2], [-21, -9, 1.9], [24, -11, 0.2], [4, 28, 1.3], [-33, -31, 0.8], [31, 34, -0.5], [-41, 3, 1.4]]) {
    placeStatic('Prop_Car', x, z, yaw, 1, { spacing: 3.2 }); addContainer('car', x, z, yaw);
  }
  // --- street lamps
  for (const [x, z] of [[-10, 0], [11, -3], [0, 14], [-8, -15], [12, -17], [-22, 4], [20, 3], [-4, 29], [14, 27], [-30, -24], [30, -24], [0, -17], [-37, 14], [38, -9], [1, -40], [-19, 38], [23, 40]])
    placeStatic('Prop_Lamp', x, z, rr(0, 6.28), 1, { spacing: 1.6 });
  // --- supply clusters: two crates, a duffel, barrels
  const clusters = [[-18, -18], [18, -21], [-31, 8], [31, 0], [-8, 21], [9, 18], [-25, 32], [25, 32], [-41, -15], [41, -17], [-13, -40], [15, -41], [-39, 38], [39, 41]];
  for (const [x, z] of clusters) {
    addContainer('crate', x + rr(-1, 0.4), z + rr(-1.4, -0.4), rr(0, 6.28)); addContainer('crate', x + rr(0.6, 1.8), z + rr(0, 1.4), rr(0, 6.28));
    placeStatic('Prop_Crate', x - 2.1, z - 1.6, rr(0, 6.28), 1, { spacing: 1.2 });
    addContainer('bag', x - 0.2, z + 2.2, rr(0, 6.28));
    addBarrel(x + 2.8, z + 0.4); placeStatic('Prop_Barrel', x - 2.6, z + 0.8, 0, 1, { spacing: 1 });
  }
  for (const [x, z] of [[-6, -23], [23, -5], [-29, -13], [6, 39], [-21, 24], [35, 23]]) addContainer('supply', x, z, rr(0, 6.28));
  // --- graveyards (graves also mark where the dead rise at night)
  const yards = [[-45, -13, -31, -5], [13, 45, -31, -5], [-45, -17, 11, 45], [15, 45, 27, 45]];
  for (const [x0, x1, z0, z1] of yards) {
    for (let x = x0; x <= x1; x += 3.4) for (let z = z0; z <= z1; z += 3.6) {
      const px = x + rr(-0.6, 0.6), pz = z + rr(-0.6, 0.6);
      if (Math.hypot(px, pz) < 11 || !spotFree(px, pz, 1.2) || rng() < 0.28) continue;
      const k = rng(); const type = k < 0.38 ? 'Prop_Tombstone' : k < 0.52 ? 'Prop_Obelisk' : k < 0.66 ? 'Prop_Urn' : k < 0.82 ? 'Prop_Ledger' : 'Prop_TombstoneBroken';
      placeStatic(type, px, pz, rr(-0.22, 0.22), rr(0.9, 1.15), { spacing: 1.0 });
      risePts.push({ x: px, z: pz + 1.1 });
    }
  }
  // --- dead trees inside + a thick forest beyond the fence, rocks
  let n = 0, guard = 0;
  while (n < 52 && guard++ < 900) { const x = rr(-45, 45), z = rr(-45, 45); if (Math.hypot(x, z) < 12 || !spotFree(x, z, 1.4)) continue; placeStatic('Prop_DeadTree', x, z, rr(0, 6.28), rr(0.9, 1.4), { spacing: 1.2 }); n++; }
  for (let i = 0; i < 150; i++) { const x = rr(-66, 66), z = rr(-66, 66); if (Math.max(Math.abs(x), Math.abs(z)) < 51) continue; placeStatic('Prop_DeadTree', x, z, rr(0, 6.28), rr(1.0, 1.7), { collide: false }); }
  n = 0; guard = 0;
  while (n < 34 && guard++ < 900) { const x = rr(-46, 46), z = rr(-46, 46); if (Math.hypot(x, z) < 11 || !spotFree(x, z, 1.2)) continue; placeStatic(rng() < 0.5 ? 'Prop_Rock1' : 'Prop_Rock2', x, z, rr(0, 6.28), rr(0.8, 1.3), { spacing: 1.0 }); n++; }
  scene.add(bakeStatic(staticParts));
  buildNodes();
}
// make the camp match the saved / current state
function applyBase() {
  const b = S.base;
  const bo = BASE.benchO.obj; setGrey(bo, b.bench === 0); bo.rotation.z = b.bench === 0 ? 0.16 : 0; bo.position.y = b.bench === 0 ? -0.05 : 0;
  BASE.benchX[0].visible = b.bench >= 2; BASE.benchX[1].visible = b.bench >= 3;
  const to = BASE.tentO.obj; setGrey(to, b.tent === 0); to.scale.set(1, b.tent === 0 ? 0.45 : 1, 1); to.rotation.z = b.tent === 0 ? 0.14 : 0;
  BASE.grillO.visible = b.grill; BASE.grillG.visible = !b.grill; BASE.grillO.traverse((o) => { if (o.name === 'coal') o.visible = b.fire > 0; });
  BASE.grillCol.dead = !b.grill;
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
  katana: { kind: 'melee', dmg: 4.4, rate: 0.34, arc: 160, reach: 2.4, knock: 0.6, noise: 4, heat: 0.4, dur: 70, rank: 5, tier: 'epic' },
  shotgun: { kind: 'gun', dmg: 1.1, pellets: 6, rate: 0.85, noise: 32, heat: 4, ammo: 2, durCost: 2, dur: 40, spread: 0.22, life: 0.3, speed: 42, rank: 4, tier: 'rare', sfx: 'shotgun', muzzle: 0.86 },
  rifle: { kind: 'gun', dmg: 4.5, rate: 0.26, noise: 34, heat: 3, ammo: 1, dur: 55, spread: 0.025, life: 0.95, speed: 62, pierce: 1, rank: 4, tier: 'rare', sfx: 'rifle', muzzle: 0.68 },
};
const newBase = () => ({ fire: 0, bench: 0, tent: 0, grill: false, storage: false, water: 1, waterH: 0, sand: [1, 7], store: [], bagUp: false });
const S = {
  running: false, over: false, paused: false, hp: 100, hunger: 80, thirst: 70, energy: 90, kills: 0, deaths: 0, shake: 0, t: 0, hurtT: 0,
  bag: [], bagCap: CFG.bagBase, slots: [null, null, null, null], sel: -1, torch: true, jamT: 0, healT: 0, healFrom: 0, healTo: 0, healDur: 1.4,
  startH: START_H, totalH: 0, clockH: START_H, phase: phaseOf(START_H), day: 1, heat: 0, hordeCd: 0, hordeT: 0, hordeDir: { x: 1, z: 0 }, noiseLvl: 0,
  looted: 0, popT: 0, tickT: 0, search: null, started: 0, got: {}, flags: {}, obj: 0, base: newBase(), sleep: null, act: null, actT: 0, saveT: 0, custom: false,
};
const zombies = []; const corpses = [];
let player = null;
const keys = new Set();
const input = { mx: 0, mz: 0, ax: 0, az: 1, firing: false, manualAimT: 0 };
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
  H.machete = new THREE.Group(); H.machete.add(mkBox(0.03, 0.11, 0.72, 0, 0, 0.58, blade), mkBox(0.045, 0.05, 0.26, 0, 0, 0.1, grip), mkBox(0.04, 0.04, 0.05, 0, 0.0, 0.2, steel));
  for (const k of Object.keys(H)) { H[k].visible = false; }
  return H;
}

// ------------------------------------------------------------------ look (character customisation)
const SKINS = [null, '#f1c9a5', '#d9a47a', '#b97c52', '#8a5636', '#5b3a24'];
const JACKETS = [null, '#3f6b4a', '#3a4f7a', '#7a3a3a', '#4a4a4f', '#c9b787'];
const PANTS = [null, '#2f3a2c', '#2b3446', '#5a4a36', '#1e1e22', '#6b6e57'];
const HEADS = ['helmet', 'cap', 'shemagh', 'ghutra', 'hair', 'none'];
const HEAD_NAMES = { helmet: ['خوذة', 'Helmet'], cap: ['كاب', 'Cap'], shemagh: ['شماغ', 'Shemagh'], ghutra: ['غترة', 'Ghutra'], hair: ['شعر', 'Hair'], none: ['بدون', 'None'] };
const DEFLOOK = { skin: 0, jacket: 0, pants: 0, head: 'helmet', vest: true, name: '' };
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
function buildPlayerProto() { // bakes the soldier GLB with the chosen colours and head gear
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
  if (old) { scene.remove(old.obj); scene.remove(old.blob); old.obj.traverse((o) => { if (o.isMesh && o.geometry && o.material !== MAT_LIT) return; }); }
  const prev = A.playerProto; A.playerProto = buildPlayerProto();
  player = makePlayer(); if (st) Object.assign(player, st);
  if (prev) prev.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); });
  player.obj.position.set(player.x, 0, player.z); setHeld();
}
function makePlayer() {
  const obj = A.playerProto.clone(true);
  const mixer = new THREE.AnimationMixer(obj);
  const acts = {}; for (const c of A.playerClips) acts[c.name] = mixer.clipAction(c);
  acts.Idle.play(); acts.Run.setEffectiveWeight(0).play(); acts.Walk.setEffectiveWeight(0).play();
  const rifle = obj.getObjectByName('P_Rifle'); rifle.userData.base = rifle.position.clone();
  const muzzle = obj.getObjectByName('P_Muzzle'); muzzle.userData.base = muzzle.position.clone();
  const rifleMeshes = rifle.children.filter((c) => c.isMesh);
  const held = makeHeld(); for (const k of Object.keys(held)) rifle.add(held[k]);
  const spot = new THREE.SpotLight(0xfff0cc, 140, 24, 0.5, 0.7, 1.4);
  spot.position.set(0, 1.5, 0.2); const tgt = new THREE.Object3D(); tgt.position.set(0, 0.2, 9); obj.add(spot, tgt); spot.target = tgt;
  const flash = new THREE.PointLight(0xffb347, 0, 9, 2); flash.position.set(0, 1.3, 0.9); obj.add(flash);
  scene.add(obj);
  const blob = new THREE.Mesh(blobGeo, blobMat); blob.scale.set(1.5, 1, 1.5); blob.position.y = 0.03; scene.add(blob);
  return { obj, mixer, acts, rifle, rifleMeshes, held, muzzle, spot, flash, blob, x: 0, z: 0, yaw: 0, speed: 0, cd: 0, recoil: 0, flashT: 0, swingT: 1, swingDir: 1, r: 0.45, anim: 'Idle' };
}
function setPlayerAnim(p, name, ts = 1) {
  if (p.anim !== name) {
    for (const k of ['Idle', 'Run', 'Walk']) p.acts[k].setEffectiveWeight(k === name ? 1 : 0);
    p.anim = name;
  }
  p.acts[name].timeScale = ts;
}
const curW = () => { const s = S.slots[S.sel]; return s ? { id: s.id, def: WDEF[s.id], item: s } : { id: 'fists', def: WDEF.fists, item: null }; };
function setHeld() {
  if (!player) return; const w = curW();
  for (const m of player.rifleMeshes) m.visible = w.id === 'rifle';
  for (const k of Object.keys(player.held)) player.held[k].visible = k === w.id;
  player.muzzle.position.copy(player.muzzle.userData.base); if (w.def.muzzle) player.muzzle.position.z = w.def.muzzle;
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
function zAnim(z, name) { z.acts.Walk.setEffectiveWeight(name === 'Walk' ? 1 : 0); z.acts.Attack.setEffectiveWeight(name === 'Attack' ? 1 : 0); z.acts.Idle.setEffectiveWeight(name === 'Idle' ? 1 : 0); }
function setZ(z, st) {
  if (z.state === st) return; z.state = st; z.stateT = 0;
  if (st === 'attack') { zAnim(z, 'Attack'); z.acts.Attack.reset().play(); z.atkT = 0; }
  else if (st === 'idle' || st === 'rising') zAnim(z, 'Idle');
  else zAnim(z, 'Walk');
}
function createZombie(type, x, z, state = 'idle') {
  const T0 = ZTYPES[type];
  const variant = type === 'brute' ? 3 : type === 'runner' ? 2 : 1 + Math.floor(Math.random() * 2) - (Math.random() < 0.4 ? 1 : 0);
  const obj = ZPROTO[clamp(variant, 0, ZPROTO.length - 1)].clone(true);
  const matL = MAT_LIT.clone(); obj.traverse((o) => { if (o.isMesh && o.material === MAT_LIT) o.material = matL; });
  obj.scale.setScalar(T0.scale * (0.95 + Math.random() * 0.1)); obj.rotation.order = 'YXZ';
  const mixer = new THREE.AnimationMixer(obj);
  const acts = {}; for (const c of A.zombieClips) acts[c.name] = mixer.clipAction(c);
  acts.Walk.play(); acts.Walk.time = Math.random() * 1.0; acts.Attack.setEffectiveWeight(0).play(); acts.Idle.setEffectiveWeight(0).play();
  scene.add(obj);
  const blob = new THREE.Mesh(blobGeo, blobMat); blob.scale.set(T0.scale * 1.5, 1, T0.scale * 1.5); blob.position.y = 0.03; scene.add(blob);
  const zb = { obj, mixer, acts, blob, matL, type, def: T0, hp: T0.hp, x, z, yaw: Math.random() * 6.28, state: '', stateT: 0, atkT: 0, deadT: 0, wob: Math.random() * 6, r: T0.r, tx: x, tz: z, lostT: 0, horde: false, flashT: 0, riseT: 0 };
  obj.position.set(x, 0, z); blob.position.set(x, 0.03, z);
  zombies.push(zb); setZ(zb, state);
  if (state === 'rising') { zb.blob.visible = false; zb.obj.position.y = -2.2; burst(x, 0.2, z, 16, 0x5a4630, 3, 3); }
  if (state === 'idle') zb.stateT = -Math.random() * 3;
  return zb;
}
function aware(z) { if (z.state === 'chase' || z.state === 'attack' || z.state === 'dead' || z.state === 'rising') return; setZ(z, 'chase'); showAlert(z); if (Math.random() < 0.5) sfx.growl(); }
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
    else if (bb) { bb.hp--; burst(bb.x, 1, bb.z, 5, 0x7dff4f, 2, 2); sfx.hit(); if (bb.hp <= 0) explodeBarrel(bb); b.on = false; }
    else if (hitStatic || (b.life -= dt) <= 0 || Math.abs(nx) > WORLD + 3 || Math.abs(nz) > WORLD + 3) { if (hitStatic) burst(nx, b.y, nz, 3, 0xcfd3d8, 2, 2); b.on = false; }
    else { b.x = nx; b.z = nz; b.m.position.set(b.x, b.y, b.z); }
    if (!b.on) b.m.visible = false;
  }
}
function explodeBarrel(q) {
  q.dead = true; scene.remove(q.obj); sfx.boom();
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
  burst(z.x, 1.1, z.z, 4, 0x6e1014, 2.5, 2.5); if (!quiet) sfx.hit();
  if (z.state !== 'chase' && z.state !== 'attack') aware(z);
  if (z.hp <= 0) killZombie(z);
}
function killZombie(z) {
  z.state = 'dead'; z.deadT = 0; z.acts.Walk.paused = true; z.acts.Attack.paused = true; z.acts.Idle.paused = true; z.matL.emissive.setRGB(0, 0, 0);
  S.kills++; sfx.die(); burst(z.x, 1, z.z, 14, 0x5f7a42, 4, 4); addDecal(z.x, z.z, 1.6 + Math.random() * 1.2);
  corpses.push(z);
  if (corpses.length > 14) { const old = corpses.shift(); removeZombie(old); }
}
function removeZombie(z) { scene.remove(z.obj); scene.remove(z.blob); z.matL.dispose(); const i = zombies.indexOf(z); if (i >= 0) zombies.splice(i, 1); }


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
function afterTake(c) { if (!c.items.length) { finishContainer(c); closePanel(); } updateHud(); }
PA.take = (i) => {
  const c = P.target; const it = c.items[+i]; if (!it) return;
  if (it.t === 'weapon') { if (addWeapon(it.id, 1, it.dur)) c.items.splice(+i, 1); }
  else { const a = bagAdd(it.id, it.n); if (a > 0) { sfx.pick(); toast(`+${a} ${itemName(it.id)}`); it.n -= a; if (it.n <= 0) c.items.splice(+i, 1); } else toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad'); }
  afterTake(c);
};
PA.takeAll = () => {
  const c = P.target; for (let i = c.items.length - 1; i >= 0; i--) { const it = c.items[i]; if (it.t === 'weapon') { if (addWeapon(it.id, 1, it.dur)) c.items.splice(i, 1); } else { const a = bagAdd(it.id, it.n); if (a > 0) { it.n -= a; if (it.n <= 0) c.items.splice(i, 1); } } }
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
  const ws = S.slots.map((s, i) => (s ? row('#cbd5e1', T().w[s.id], `${tr('متانة', 'Durability')} ${pct(s)}`, '', bt(tr('ارمِ', 'Drop'), 'dropW', i)) : '')).join('');
  if (ws) h += `<h3>${tr('الأسلحة', 'Weapons')}</h3>${ws}`;
  return h + foot(bt(tr('الصناعة', 'Craft'), 'openCraft', '', 'cbtn'));
}
PA.use = (i) => { const s = S.bag[+i]; if (s) useItem(s.id); };
PA.drop = (i) => { const s = S.bag[+i]; if (!s) return; S.bag.splice(+i, 1); toast(tr(`رميت ${itemName(s.id)}`, `Dropped ${itemName(s.id)}`)); updateHud(); };
PA.dropW = (i) => { const s = S.slots[+i]; if (!s) return; S.slots[+i] = null; if (S.sel === +i) S.sel = bestSlot(); setHeld(); renderSlots(); updateHud(); };
PA.openCraft = () => openPanel(() => pCraft());
const openBag = () => { if (S.running && !S.sleep) openPanel(pBag); };

// ---- crafting
const nearSite = (kind, extra = 0.8) => SITES.find((s) => s.kind === kind && Math.hypot(s.x - player.x, s.z - player.z) < s.r + extra);
function recipeState(r) {
  const lvl = r.st.startsWith('bench') ? +r.st.slice(5) : 0;
  if (lvl) { if (!nearSite('bench')) return { ok: false, why: tr('عند الورشة', 'At the workbench') }; if (S.base.bench < lvl) return { ok: false, why: tr(`الورشة مستوى ${lvl}`, `Workbench level ${lvl}`) }; }
  if (r.st === 'fire') { if (!nearSite('fire')) return { ok: false, why: tr('عند النار', 'At the campfire') }; if (S.base.fire <= 0) return { ok: false, why: tr('أشعل النار أول', 'Light the fire first') }; }
  if (r.st === 'grill') { if (!S.base.grill) return { ok: false, why: tr('ابنِ الشواية', 'Build the grill') }; if (!nearSite('grill')) return { ok: false, why: tr('عند الشواية', 'At the grill') }; if (S.base.fire <= 0) return { ok: false, why: tr('أشعل النار أول', 'Light the fire first') }; }
  if (r.once && S.base[r.once]) return { ok: false, why: tr('تم', 'Done') };
  if (r.out.w && !S.slots.some((s) => !s)) return { ok: false, why: tr('خانات الأسلحة ممتلئة', 'Weapon slots full') };
  if (!hasAll(r.cost)) return { ok: false, why: '' };
  return { ok: true, why: '' };
}
function recipeRow(r) {
  const st = recipeState(r), locked = st.why && !hasAll(r.cost) === false && !st.ok;
  return `<div class="it${!st.ok && st.why ? ' locked' : ''}"><i class="dot" style="background:${r.out.w ? '#cbd5e1' : r.out.i ? ITEM[r.out.i].col : '#e2d6b8'}"></i><div class="nm">${r[lang]}<small>${r[lang === 'ar' ? 'dar' : 'den']}</small><div class="req">${costHtml(r.cost)}${st.why ? ` · <b class="no">${st.why}</b>` : ''}</div></div>${bt(tr('اصنع', 'Craft'), 'craft', r.id, 'go', !st.ok)}</div>`;
}
function pCraft() {
  let h = `<h2>${tr('الصناعة', 'Crafting')}</h2><div class="sub">${tr('الورشة والنار لها وصفات أكثر', 'The workbench and the fire unlock more')}</div>`;
  if (nearSite('bench') && S.base.bench >= 1) h += benchExtras();
  h += RECIPES.map(recipeRow).join('');
  return h + foot();
}
PA.craft = (id) => {
  const r = RECIPES.find((q) => q.id === id); if (!r || !recipeState(r).ok) return;
  payCost(r.cost); sfx.craft();
  if (r.out.w) { addWeapon(r.out.w, 1); S.flags.craftW = (S.flags.craftW || 0) + 1; if (r.out.w === 'stick') S.flags.stick = 1; if (r.out.w === 'spear' || r.out.w === 'bat' || r.out.w === 'machete') S.flags.wpn2 = 1; }
  else if (r.out.bag) { S.base.bagUp = true; S.bagCap += CFG.bagUp; toast(tr(`+${CFG.bagUp} خانات في الشنطة`, `+${CFG.bagUp} bag slots`), 'rare'); }
  else { const a = bagAdd(r.out.i, r.out.n); if (a < r.out.n) toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad'); else toast(`+${r.out.n} ${itemName(r.out.i)}`); }
  updateHud();
};

// ---- workbench: upgrade + repair
function benchExtras() {
  const L = S.base.bench; let h = '';
  if (L < 3) { const cost = UPG.bench[L]; h += `<div class="it"><i class="dot" style="background:#ffb066"></i><div class="nm">${tr(`طوّر الورشة إلى مستوى ${L + 1}`, `Upgrade workbench to level ${L + 1}`)}<small>${[tr('وصفات أكثر وتصليح أسرع', 'More recipes, cheaper repairs'), tr('ساطور وعلبة إسعاف', 'Machete and medkits'), tr('ذخيرة وتصليح ممتاز', 'Ammo and the best repairs')][L]}</small><div class="req">${costHtml(cost)}</div></div>${bt(tr('طوّر', 'Upgrade'), 'upBench', '', 'go', !hasAll(cost))}</div>`; }
  const rows = S.slots.map((s, i) => { if (!s) return ''; const miss = wmax(s) - s.dur, rate = REPAIR_RATE[L - 1], need = Math.ceil(miss / rate), floor = WDEF[s.id].dur * CFG.repairFloor; const capped = wmax(s) <= floor + 0.01; return row('#cbd5e1', T().w[s.id], `${pct(s)} · ${tr('الحد الأعلى', 'max')} ${Math.round(wmax(s) / WDEF[s.id].dur * 100)}%`, miss > 0.5 ? `${need} ${itemName('scrap')}` : '', bt(tr('صلّح', 'Repair'), 'repairW', i, 'go', miss < 0.5 || bagCount('scrap') < 1)); }).join('');
  if (rows) h += `<h3>${tr('تصليح الأسلحة (كل تصليح ينقص المتانة القصوى قليلاً)', 'Repair weapons (each repair lowers the max a little)')}</h3>${rows}`;
  return h + `<h3>${tr('وصفات', 'Recipes')}</h3>`;
}
PA.upBench = () => { const L = S.base.bench; if (L >= 3 || !hasAll(UPG.bench[L])) return; payCost(UPG.bench[L]); S.base.bench = L + 1; applyBase(); sfx.craft(); toast(L === 0 ? tr('أصلحت الورشة!', 'Workbench repaired!') : tr(`الورشة مستوى ${L + 1}`, `Workbench level ${L + 1}`), 'rare'); updateHud(); saveGame(); };
PA.repairW = (i) => {
  const s = S.slots[+i]; if (!s || !S.base.bench) return; const L = S.base.bench, rate = REPAIR_RATE[L - 1], miss = wmax(s) - s.dur; if (miss < 0.5) return;
  const have = bagCount('scrap'); if (!have) return; const use = Math.min(Math.ceil(miss / rate), have);
  s.dur = Math.min(wmax(s), s.dur + use * rate); bagTake('scrap', use);
  s.max = Math.max(WDEF[s.id].dur * CFG.repairFloor, wmax(s) - WDEF[s.id].dur * CFG.repairLoss); s.dur = Math.min(s.dur, s.max);
  sfx.craft(); updateSlotBars(); updateHud();
};

// ---- campfire
function pFire() {
  const f = S.base.fire, full = f >= CFG.fuelMax - 0.01;
  let h = `<h2>${tr('النار', 'Campfire')}</h2><div class="sub">${f > 0 ? tr(`مشتعلة · باقي ${f.toFixed(1)} ساعة`, `Burning · ${f.toFixed(1)} h of fuel left`) : tr('مطفية. أضف حطب عشان تشتعل', 'Out. Add wood to light it')}</div>`;
  h += `<div class="it"><i class="dot" style="background:#b9824a"></i><div class="nm">${tr('أضف حطب', 'Add wood')}<small>+${CFG.fuelPerWood} ${tr('ساعات', 'hours')} · ${tr('تعالج وتضيء وتغلي الماء', 'heals, lights and boils water')}</small><div class="req">${costHtml({ wood: 1 })}</div></div>${bt(tr('أضف', 'Add'), 'addWood', '', 'go', bagCount('wood') < 1 || full)}</div>`;
  h += RECIPES.filter((r) => r.st === 'fire').map(recipeRow).join('');
  return h + foot();
}
PA.addWood = () => { if (bagCount('wood') < 1 || S.base.fire >= CFG.fuelMax - 0.01) return; bagTake('wood', 1); const was = S.base.fire; S.base.fire = Math.min(CFG.fuelMax, S.base.fire + CFG.fuelPerWood); if (was <= 0) { S.flags.fire = 1; sfx.heal(); banner(tr('اشتعلت النار', 'The fire is lit'), 1400); } sfx.craft(); applyBase(); };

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
PA.upTent = () => { const L = S.base.tent; if (L >= 2 || !hasAll(UPG.tent[L])) return; payCost(UPG.tent[L]); S.base.tent = L + 1; applyBase(); sfx.craft(); toast(L === 0 ? tr('أصلحت الخيمة!', 'Tent repaired!') : tr('أضفت سرير', 'Bed added'), 'rare'); updateHud(); saveGame(); };
PA.saveNow = () => { saveGame(true); };
PA.sleep = () => startSleep();

// ---- build sites (grill / storage), storage chest, water barrel
function pBuild(kind) {
  const c = UPG[kind], ok = S.base.bench >= 1; const nm = kind === 'grill' ? tr('شواية', 'Grill') : tr('صندوق التخزين', 'Storage chest');
  const sub = kind === 'grill' ? tr('اشوي اللحم عند النار', 'Cook meat over the fire') : tr(`12 خانة تنجو لو مت`, '12 slots that survive your death');
  return `<h2>${tr('ابنِ', 'Build')} ${nm}</h2><div class="sub">${sub}${ok ? '' : ' · ' + tr('تحتاج الورشة مصلحة', 'Needs a repaired workbench')}</div><div class="it"><i class="dot" style="background:#ffb066"></i><div class="nm">${nm}<div class="req">${costHtml(c)}</div></div>${bt(tr('ابنِ', 'Build'), 'build', kind, 'go', !ok || !hasAll(c))}</div>${foot()}`;
}
PA.build = (kind) => { if (S.base.bench < 1 || !hasAll(UPG[kind])) return; payCost(UPG[kind]); S.base[kind === 'grill' ? 'grill' : 'storage'] = true; applyBase(); sfx.craft(); toast(tr('تم البناء', 'Built'), 'rare'); closePanel(); saveGame(); };
function pGrill() { return `<h2>${tr('الشواية', 'Grill')}</h2><div class="sub">${S.base.fire > 0 ? tr('النار مشتعلة', 'The fire is lit') : tr('أشعل النار أول', 'Light the fire first')}</div>${RECIPES.filter((r) => r.st === 'grill').map(recipeRow).join('')}${foot()}`; }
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
  const test = (kind, ref, x, z, r) => { const d = Math.hypot(x - p.x, z - p.z); if (d < r && d - r < bd) { bd = d - r; best = { kind, ref }; } };
  for (const c of containers) if (!c.looted) test('cont', c, c.x, c.z, c.sr);
  for (const n of NODES) if (n.on) test('node', n, n.x, n.z, 1.8);
  for (const s of SITES) { if (s.kind === 'sand' && S.base.sand.includes(s.i)) continue; test(s.kind, s, s.x, s.z, s.r); }
  return best;
}
const NODE_NAME = { wood: ['اجمع حطب', 'Gather wood'], scrap: ['اجمع خردة', 'Gather scrap'], cloth: ['اجمع قماش', 'Gather cloth'] };
function actLabel(a) {
  const b = S.base;
  switch (a.kind) {
    case 'cont': { const c = a.ref; return [c.kind === 'corpse' ? tr('استرجع أغراضك', 'Recover your gear') : c.revealed ? tr(`افتح ${cname(c)}`, `Open ${cname(c)}`) : tr(`فتّش ${cname(c)}`, `Search ${cname(c)}`), c.revealed ? '' : tr('قف ساكن أثناء التفتيش', 'Stand still while searching')]; }
    case 'node': return [NODE_NAME[a.ref.type][lang === 'ar' ? 0 : 1], ''];
    case 'fire': return [b.fire > 0 ? tr('النار', 'Campfire') : tr('أشعل النار', 'Light the fire'), b.fire > 0 ? tr(`باقي ${b.fire.toFixed(1)} س`, `${b.fire.toFixed(1)} h left`) : tr('تحتاج حطب', 'Needs wood')];
    case 'bench': return [b.bench === 0 ? tr('أصلح الورشة', 'Repair workbench') : tr('الورشة', 'Workbench'), b.bench === 0 ? tr('مكسورة', 'Broken') : tr(`مستوى ${b.bench}`, `Level ${b.bench}`)];
    case 'tent': return [b.tent === 0 ? tr('أصلح الخيمة', 'Repair the tent') : tr('الخيمة', 'Tent'), b.tent === 0 ? tr('ممزقة', 'Torn') : tr('نوم وحفظ', 'Sleep and save')];
    case 'grill': return [b.grill ? tr('الشواية', 'Grill') : tr('ابنِ شواية', 'Build a grill'), ''];
    case 'storage': return [b.storage ? tr('صندوق التخزين', 'Storage') : tr('ابنِ صندوق تخزين', 'Build storage'), ''];
    case 'barrel': return [tr('برميل الماء', 'Water barrel'), tr(`${b.water} متوفر`, `${b.water} ready`)];
    case 'sand': return [tr('ابنِ أكياس رمل', 'Build sandbags'), costText(UPG.sand)];
  }
  return ['', ''];
}
const costText = (c) => Object.keys(c).map((k) => `${c[k]} ${itemName(k)}`).join(' + ');
function doAct() {
  if (!S.running || S.over || S.sleep || P.fn || !S.act) return; const a = S.act, b = S.base; unlockAudio();
  switch (a.kind) {
    case 'cont': { const c = a.ref; if (c.revealed) { openPanel(() => pLoot(c), c); break; } S.search = { c, prog: 0 }; if (!c.noised) { c.noised = true; makeNoise(c.x, c.z, 5, false); } break; }
    case 'node': { const n = a.ref; const [id, lo, hi] = n.y; let q = irand(lo, hi); if (id === 'scrap' && Math.random() < 0.5) q = 1; const got = bagAdd(id, q); if (!got) { toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad'); break; } n.on = false; n.respH = S.totalH + CFG.nodeRespawnH * rand(0.9, 1.2); nodeSet(n); sfx.pick(); toast(`+${got} ${itemName(id)}`); if (id === 'scrap' && Math.random() < 0.2) { const k = bagAdd('nails', irand(1, 2)); if (k) toast(`+${k} ${itemName('nails')}`); } break; }
    case 'fire': openPanel(pFire); break;
    case 'bench': openPanel(() => pCraft(), null); break;
    case 'tent': openPanel(pTent); break;
    case 'grill': openPanel(b.grill ? pGrill : () => pBuild('grill')); break;
    case 'storage': openPanel(b.storage ? pStore : () => pBuild('storage')); break;
    case 'barrel': { if (b.water <= 0) { toast(tr('البرميل فاضي. ينتظر المطر', 'The barrel is empty. Wait for rain'), 'bad'); break; } if (!bagAdd('water_dirty', 1)) { toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad'); break; } b.water--; applyBase(); sfx.pick(); toast(`+1 ${itemName('water_dirty')}`); break; }
    case 'sand': { if (b.bench < 0) break; if (!hasAll(UPG.sand)) { toast(tr('تحتاج: ', 'Needs: ') + costText(UPG.sand), 'bad'); break; } payCost(UPG.sand); b.sand.push(a.ref.i); applyBase(); sfx.craft(); toast(tr('بنيت أكياس رمل', 'Sandbags built')); break; }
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
// ------------------------------------------------------------------ search progress (manual: you start it, then stand still)
function updateSearch(dt) {
  const q = S.search, bar = $('search'); if (!q) { if (!S.showRepair) bar.style.display = 'none'; return; }
  const c = q.c;
  if (player.speed > 0.3 || Math.hypot(c.x - player.x, c.z - player.z) > c.sr + 0.6) { S.search = null; bar.style.display = 'none'; return; }
  q.prog += dt; S.tickT -= dt; if (S.tickT <= 0) { S.tickT = 0.28; sfx.tick(); }
  bar.style.display = 'block'; $('searchLabel').textContent = tr('تفتيش...', 'Searching...'); $('searchFill').style.transform = `scaleX(${clamp(q.prog / c.K.need, 0, 1)})`;
  if (q.prog >= c.K.need) { S.search = null; bar.style.display = 'none'; revealContainer(c); }
}
function updateContainers(dt) {
  for (const c of containers) {
    if (c.looted) { if (c.respawn && S.totalH >= c.respH && Math.hypot(c.x - player.x, c.z - player.z) > 20) setLooted(c, false); }
    else if (c.kind === 'corpse' && S.totalH >= c.expH) removeContainer(c);
  }
  const k = 0.42 + 0.22 * Math.sin(S.t * 3.2); for (const m of Object.values(ringMats)) m.opacity = k;
}
function updateNodes() { for (const n of NODES) if (!n.on && S.totalH >= n.respH) { n.on = true; nodeSet(n); } }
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
  if (!night && S.energy > 75) { toast(tr('مو متعب الحين', 'You are not tired'), 'bad'); return; }
  closePanel();
  const target = night ? clamp((6.5 - S.clockH + 24) % 24, 2, 10) : clamp((100 - S.energy) / CFG.sleepGain, 2, 6);
  S.sleep = { left: target, total: target }; fadeEl.textContent = tr('نوم...', 'Sleeping...'); fadeEl.style.opacity = '1'; S.search = null;
}
function updateSleep(dt) {
  const sl = S.sleep; const hrs = Math.min(sl.left, dt * CFG.sleepSpeed * (1 + 0)); sl.left -= hrs;
  advanceClock(hrs); updateNeeds(dt, hrs); updateBase(dt, hrs); updateNodes(); updateContainers(dt);
  if (sl.left <= 0.001) { S.sleep = null; fadeEl.style.opacity = '0'; for (const z of [...zombies]) if (z.state !== 'dead' && Math.hypot(z.x, z.z) < 18) removeZombie(z); S.heat = 0; banner(T().phaseMsg[S.phase], 2200); sfx.dawn(); saveGame(); }
}

// ------------------------------------------------------------------ objectives (the tutorial thread, then open goals)
const OBJS = [
  { ar: 'اجمع 3 حطب من الأغصان حول القاعدة', en: 'Gather 3 wood from the branches around camp', done: () => (S.got.wood || 0) >= 3 },
  { ar: 'أشعل النار: افتحها وأضف حطب', en: 'Light the campfire: open it and add wood', done: () => !!S.flags.fire },
  { ar: 'اصنع عصا: افتح الصناعة (C) وخذ 2 حطب', en: 'Craft a stick: open Crafting (C), it costs 2 wood', done: () => !!S.flags.stick },
  { ar: 'أصلح الورشة (حطب وخردة)', en: 'Repair the workbench (wood and scrap)', done: () => S.base.bench >= 1 },
  { ar: 'اصنع رمح أو مضرب مسامير', en: 'Craft a spear or a nail bat', done: () => !!S.flags.wpn2 },
  { ar: 'فتّش 3 صناديق بره القاعدة', en: 'Search 3 containers outside camp', done: () => S.looted >= 3 },
  { ar: 'أصلح الخيمة عشان تنام وتحفظ', en: 'Repair the tent so you can sleep and save', done: () => S.base.tent >= 1 },
  { ar: 'ابنِ 4 أكياس رمل زيادة', en: 'Build 4 extra sandbag segments', done: () => S.base.sand.length >= 6 },
  { ar: 'اصمد لين اليوم الثالث', en: 'Survive until day 3', done: () => S.day >= 3 },
  { ar: 'طوّر الورشة للمستوى 2', en: 'Upgrade the workbench to level 2', done: () => S.base.bench >= 2 },
  { ar: 'ابنِ الشواية وصندوق التخزين', en: 'Build the grill and the storage chest', done: () => S.base.grill && S.base.storage },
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
  const c = addContainer('corpse', clamp(player.x, -WORLD + 2, WORLD - 2), clamp(player.z, -WORLD + 2, WORLD - 2), 0.5, { dyn: true, respawn: false, fixed: items });
  c.expH = S.totalH + CFG.corpseH; return c;
}
function die() {
  if (S.over) return; S.over = true; S.running = false; S.deaths++; sfx.die(); closePanel(); S.search = null; $('healBar').style.display = 'none'; S.healT = 0;
  makeCorpse();
  S.bag.length = 0; S.slots = [null, null, null, null]; S.sel = -1; setHeld(); renderSlots(); updateHud();
  let best = S.day; try { best = Math.max(S.day, parseInt(localStorage.getItem('gw3dBest') || '0', 10) || 0); localStorage.setItem('gw3dBest', String(best)); } catch (e) { /* storage blocked */ }
  const st = T().stats;
  $('overStats').innerHTML = `<div><b>${S.day}</b>${st.days}</div><div><b>${Math.floor(S.totalH)}</b>${st.hours}</div><div><b>${S.kills}</b>${st.kills}</div><div><b>${S.looted}</b>${st.loot}</div><div><b>${S.deaths}</b>${st.deaths}</div><div><b>${best}</b>${st.best}</div>`;
  $('overNote').textContent = tr('أغراضك بقيت في شنطة مكان موتك (تظهر في الخريطة الصغيرة ليوم كامل). القاعدة والصندوق سليمين.', 'Your gear stays in a bag where you fell (shown on the minimap for a full day). Your camp and storage are safe.');
  saveGame(); $('over').classList.remove('hidden');
}
function respawn() {
  S.over = false; S.hp = 50; S.hunger = Math.max(S.hunger, 60); S.thirst = Math.max(S.thirst, 60); S.energy = Math.max(S.energy, 60);
  if (S.deaths >= 2) addWeapon('stick', 1);
  player.x = BASE.tent.x + 2.2; player.z = BASE.tent.z + 3.4; player.yaw = 0; input.ax = 0; input.az = 1; S.heat = 0; S.hordeT = 0;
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
    if (ph === 'dawn') saveGame();
  }
  S.day = Math.max(1, Math.floor((S.startH + S.totalH - 5 + 24) / 24));
  applySky(S.clockH);
}
function validSpawn(x, z) { let ok = Math.hypot(x, z) > 11; nearColliders(x, z, 1, (c) => { if (Math.hypot(c.x - x, c.z - z) < c.r + 0.6) ok = false; }); return ok; }
function rollType() {
  const brutes = zombies.filter((q) => q.type === 'brute' && q.state !== 'dead').length;
  if (S.day >= 3 && brutes < 1 + Math.floor(S.day / 3) && Math.random() < 0.07) return 'brute';
  if (S.day >= 2 && Math.random() < Math.min(0.08 + S.day * 0.04, 0.32)) return 'runner';
  return 'walker';
}
function spawnAmbient() {
  const p = player, type = rollType();
  if (S.phase === 'night' && Math.random() < 0.55) {
    const c = risePts.filter((g) => { const d = Math.hypot(g.x - p.x, g.z - p.z); return d > 14 && d < 42; });
    if (c.length) { const g = pick(c); createZombie(type, g.x + (Math.random() - 0.5), g.z + (Math.random() - 0.5), 'rising'); return; }
  }
  for (let i = 0; i < 10; i++) {
    const a = Math.random() * Math.PI * 2, d = 22 + Math.random() * 16, x = clamp(p.x + Math.cos(a) * d, -WORLD, WORLD), z = clamp(p.z + Math.sin(a) * d, -WORLD, WORLD);
    if (Math.hypot(x - p.x, z - p.z) < 16 || !validSpawn(x, z)) continue;
    createZombie(type, x, z, Math.random() < 0.5 ? 'wander' : 'idle'); return;
  }
}
function popTarget() { const d = Math.min(S.day - 1, 7); return Math.min(24, Math.round(S.phase === 'night' ? 5 + d * 1.6 : S.phase === 'day' ? 2 + d * 0.8 : 3.5 + d * 1.1)); }
function updatePopulation(dt) {
  S.popT -= dt; if (S.popT > 0) return; S.popT = 1.6;
  let alive = 0; for (const z of zombies) if (z.state !== 'dead') alive++;
  const target = popTarget();
  if (alive < target) spawnAmbient();
  else if (alive > target + 2) {
    let far = null, fd = 26 * 26; for (const z of zombies) { if (z.state === 'dead' || z.state === 'chase' || z.state === 'attack' || z.horde) continue; const d = (z.x - player.x) ** 2 + (z.z - player.z) ** 2; if (d > fd) { fd = d; far = z; } }
    if (far) removeZombie(far);
  }
  for (const z of [...zombies]) if (z.state !== 'dead' && !z.horde && z.state !== 'chase' && z.state !== 'attack' && (z.x - player.x) ** 2 + (z.z - player.z) ** 2 > 60 * 60) removeZombie(z);
}
function triggerHorde() {
  const n = Math.min(3 + S.day, 14), a0 = Math.random() * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a = a0 + (Math.random() - 0.5) * 0.9, d = 28 + Math.random() * 7;
    const z = createZombie(rollType(), clamp(player.x + Math.cos(a) * d, -WORLD, WORLD), clamp(player.z + Math.sin(a) * d, -WORLD, WORLD), 'chase'); z.horde = true;
  }
  S.heat = Math.max(0, S.heat - 45); S.hordeCd = 60; S.hordeT = 6; S.hordeDir = { x: Math.cos(a0), z: Math.sin(a0) };
  banner(T().horde, 2800); sfx.horn(); S.shake = 0.4;
}
function updateHeat(dt) {
  S.heat = Math.max(0, S.heat - (S.phase === 'night' ? 1.8 : 3) * dt); S.hordeCd = Math.max(0, S.hordeCd - dt);
  if (S.torch && SKY.dark > 0.4) S.heat += 0.25 * dt;
  if (S.hordeCd <= 0 && S.day >= 2 && S.heat > (S.phase === 'night' ? 55 : 80)) triggerHorde();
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
    bagTake('ammo', d.ammo); p.cd = d.rate; fireGun(d); sfx[d.sfx](); S.heat += d.heat; makeNoise(p.x, p.z, d.noise);
    updateHud(); wear(w.item, d.durCost || 1);
  } else {
    p.cd = d.rate; p.swingT = 0; sfx.swing();
    const ax = input.ax, az = input.az, half = d.arc * Math.PI / 360, aim = Math.atan2(ax, az); let n = 0;
    for (const z of zombies) {
      if (z.state === 'dead' || z.state === 'rising') continue;
      const dx = z.x - p.x, dz = z.z - p.z, dist = Math.hypot(dx, dz); if (dist > d.reach + z.r) continue;
      if (Math.abs(angDiff(aim, Math.atan2(dx, dz))) < half || dist < z.r + 0.5) { damageZombie(z, d.dmg, dx, dz, true, d.knock); n++; }
    }
    for (const q of barrels) { if (q.dead) continue; const dx = q.x - p.x, dz = q.z - p.z; if (Math.hypot(dx, dz) < d.reach + 0.4 && Math.abs(angDiff(aim, Math.atan2(dx, dz))) < half) { q.hp -= 1; sfx.hit(); if (q.hp <= 0) explodeBarrel(q); } }
    if (n) { sfx.thud(); S.shake = Math.min(0.5, S.shake + 0.08 * n); }
    showSlash(w.id, d, aim); makeNoise(p.x, p.z, d.noise, false); S.heat += d.heat;
    if (w.item) wear(w.item, 1);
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
  const want = Math.atan2(input.ax, input.az);
  p.yaw += angDiff(p.yaw, want) * Math.min(1, dt * 16);
  p.obj.position.set(p.x, 0, p.z); p.obj.rotation.y = p.yaw; p.blob.position.x = p.x; p.blob.position.z = p.z;
  if (p.speed > 0.6) setPlayerAnim(p, 'Run', 0.9 + p.speed * 0.25); else if (p.speed > 0.05) setPlayerAnim(p, 'Walk', 1.0); else setPlayerAnim(p, 'Idle', 1);
  p.mixer.update(dt);
  p.cd -= dt; S.jamT -= dt;
  if (firing && p.cd <= 0 && S.jamT <= 0 && !S.over) useWeapon(w);
  p.recoil = Math.max(0, p.recoil - dt * 14);
  p.rifle.position.z = p.rifle.userData.base.z - p.recoil * 0.07;
  if (p.swingT < 1) { p.swingT = Math.min(1, p.swingT + dt / 0.2); const e = p.swingT * p.swingT * (3 - 2 * p.swingT); p.rifle.rotation.y = lerp(1.0, -1.0, e); } else p.rifle.rotation.y = 0;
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
    const dist = (aspect < 1 ? 14.5 : 11) * SET.zoom, pr = SET.pitch * Math.PI / 180;
    camLook.x = lerp(camLook.x, input.ax * 1.1, kk); camLook.z = lerp(camLook.z, input.az * 1.1, kk);
    camTarget.set(player.x + camLook.x, 0.8, player.z + 0.5 + camLook.z); camFocus.lerp(camTarget, 1 - Math.exp(-dt * 9));
    const goal = tmpS.set(camFocus.x, Math.sin(pr) * dist, camFocus.z + Math.cos(pr) * dist);
    camera.position.lerp(goal, 1 - Math.exp(-dt * 7));
    camFov = lerp(camFov, 46, 1 - Math.exp(-dt * 5));
    S.shake = Math.max(0, S.shake - dt * 1.8);
    if (S.shake > 0) camera.position.add(tmpV.set((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake * 0.6, (Math.random() - 0.5) * S.shake));
  }
  camera.fov = camFov; camera.lookAt(camFocus); camera.updateProjectionMatrix();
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
  mctx.strokeStyle = 'rgba(255,90,90,.5)'; mctx.lineWidth = 2; mctx.strokeRect(X(-WORLD), Z(-WORLD), WORLD * 2 * k, WORLD * 2 * k);
  mctx.fillStyle = S.base.fire > 0 ? '#ff9a3c' : '#6b5a48'; mctx.beginPath(); mctx.arc(X(0), Z(0), 5, 0, 7); mctx.fill();
  mctx.strokeStyle = 'rgba(255,154,60,.35)'; mctx.lineWidth = 1.5; mctx.beginPath(); mctx.arc(X(0), Z(0), 9 * k, 0, 7); mctx.stroke();
  for (const n of NODES) { if (!n.on) continue; mctx.fillStyle = n.type === 'wood' ? '#a57a48' : n.type === 'scrap' ? '#9aa6b3' : '#e2d6b8'; mctx.fillRect(X(n.x) - 1, Z(n.z) - 1, 2.2, 2.2); }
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
const SAVE_KEY = 'gw3dSave2';
const hasSave = () => { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } };
const clearSave = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* storage blocked */ } };
function snapshot() {
  return {
    v: 2, t: Date.now(),
    s: { hp: S.hp, hunger: S.hunger, thirst: S.thirst, energy: S.energy, kills: S.kills, deaths: S.deaths, looted: S.looted, totalH: S.totalH, startH: S.startH, torch: S.torch, sel: S.sel, obj: S.obj, bagCap: S.bagCap },
    slots: S.slots, bag: S.bag, base: S.base, flags: S.flags, got: S.got,
    cont: containers.filter((c) => !c.dyn).map((c) => (c.looted ? [1, c.respH] : c.revealed ? [2, c.items] : 0)),
    corpses: containers.filter((c) => c.dyn && c.kind === 'corpse').map((c) => ({ x: c.x, z: c.z, items: c.items || c.fixed, exp: c.expH })),
    nodes: NODES.map((n) => (n.on ? 0 : n.respH)),
    p: { x: player.x, z: player.z, yaw: player.yaw },
  };
}
function saveGame(manual = false) {
  if (!player || (!S.running && !S.over) || S.sleep) return false;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot())); S.saveT = CFG.autosave; if (manual) { toast(tr('تم الحفظ', 'Game saved'), 'rare'); sfx.pick(); } return true; }
  catch (e) { if (manual) toast(tr('تعذّر الحفظ', 'Could not save'), 'bad'); return false; }
}
function wipeWorld() {
  for (const z of [...zombies]) removeZombie(z); corpses.length = 0;
  for (const b of bullets) { b.on = false; b.m.visible = false; }
  for (const q of barrels) if (q.dead) { q.dead = false; q.hp = 3; scene.add(q.obj); }
  for (const c of [...containers]) { if (c.dyn) removeContainer(c); else { if (c.looted) setLooted(c, false); c.revealed = false; c.items = null; c.prog = 0; c.noised = false; } }
  for (const n of NODES) { n.on = true; n.respH = 0; } nodeRefresh();
  for (const d of decals) d.age = 99;
}
function loadGame() {
  let sv; try { sv = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return false; }
  if (!sv || sv.v !== 2) return false;
  wipeWorld();
  Object.assign(S, { hp: 100, over: false, shake: 0, jamT: 0, healT: 0, heat: 0, hordeCd: 20, hordeT: 0, noiseLvl: 0, popT: 0, search: null, sleep: null, act: null }, sv.s);
  S.slots = sv.slots.map((s) => (s ? { ...s, max: s.max || WDEF[s.id].dur } : null)); S.bag = sv.bag; S.base = Object.assign(newBase(), sv.base); S.flags = sv.flags || {}; S.got = sv.got || {};
  S.clockH = (S.startH + S.totalH) % 24; S.phase = phaseOf(S.clockH); S.day = Math.max(1, Math.floor((S.startH + S.totalH - 5 + 24) / 24));
  const fixed = containers.filter((c) => !c.dyn);
  (sv.cont || []).forEach((st, i) => { const c = fixed[i]; if (!c || !st) return; if (st[0] === 1) { setLooted(c, true); c.respH = st[1]; } else { c.revealed = true; c.items = st[1]; } });
  (sv.nodes || []).forEach((r, i) => { const n = NODES[i]; if (n && r) { n.on = false; n.respH = r; } }); nodeRefresh();
  for (const cp of sv.corpses || []) { const c = addContainer('corpse', cp.x, cp.z, 0.5, { dyn: true, respawn: false, fixed: cp.items }); c.expH = cp.exp; }
  player.x = sv.p.x; player.z = sv.p.z; player.yaw = sv.p.yaw || 0; input.ax = Math.sin(player.yaw); input.az = Math.cos(player.yaw); camLook.set(0, 0, 0);
  if (S.hp <= 0) { // the browser was closed on the death screen: wake at camp
    S.hp = 50; S.hunger = Math.max(S.hunger, 60); S.thirst = Math.max(S.thirst, 60); S.energy = Math.max(S.energy, 60);
    player.x = BASE.tent.x + 2.2; player.z = BASE.tent.z + 3.4; player.yaw = 0; input.ax = 0; input.az = 1;
  }
  applySky(S.clockH); applyBase(); setHeld(); renderSlots(); updateHud();
  return true;
}
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
addEventListener('pagehide', () => saveGame());

// ------------------------------------------------------------------ game flow
function resetGame() {
  wipeWorld();
  if (!player) player = makePlayer();
  player.x = 1.4; player.z = 2.6; player.yaw = -2.6; input.ax = Math.sin(-2.6); input.az = Math.cos(-2.6); camLook.set(0, 0, 0);
  Object.assign(S, { hp: 100, hunger: 80, thirst: 70, energy: 90, kills: 0, deaths: 0, over: false, shake: 0, bag: [], bagCap: CFG.bagBase, slots: [null, null, null, null], sel: -1, jamT: 0, healT: 0, totalH: 0, startH: START_H, clockH: START_H, phase: phaseOf(START_H), day: 1, heat: 0, hordeCd: 25, hordeT: 0, noiseLvl: 0, looted: 0, popT: 0, search: null, sleep: null, act: null, got: {}, flags: {}, obj: 0, base: newBase(), saveT: CFG.autosave });
  $('healBar').style.display = 'none'; $('hordeArrow').style.display = 'none'; $('search').style.display = 'none'; $('feed').innerHTML = '';
  applySky(S.clockH); applyBase(); setHeld(); renderSlots(); updateHud();
  for (let i = 0; i < 4; i++) for (let t = 0; t < 12; t++) { const x = rr(-WORLD + 3, WORLD - 3), z = rr(-WORLD + 3, WORLD - 3); if (Math.hypot(x - player.x, z - player.z) < 24 || !validSpawn(x, z)) continue; createZombie('walker', x, z, Math.random() < 0.5 ? 'idle' : 'wander'); break; }
  banner(tr('أنت وحدك في معسكر مهجور. اجمع الحطب من حولك', 'You are alone in a ruined camp. Gather wood around you'), 3200);
}
function startGame(mode = 'new') {
  unlockAudio(); $('start').classList.add('hidden'); $('over').classList.add('hidden'); closePanel();
  if (mode === 'continue' && loadGame()) banner(tr(`اليوم ${S.day}. أكمل بقاءك`, `Day ${S.day}. Keep surviving`), 2200);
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
    let d = 99; nearColliders(x, z, 12, (c) => { d = Math.min(d, Math.hypot(c.x - x, c.z - z) - c.r); }); if (d > best.d) best = { x, z, d };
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
  z.acts.Walk.timeScale = z.def.anim * clamp(speed / z.def.speed, 0.35, 1.25);
  return d;
}
function updateZombie(z, dt) {
  const p = player, dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz) || 1;
  if (z.flashT > 0) { z.flashT -= dt; const f = Math.max(0, z.flashT / 0.1); z.matL.emissive.setRGB(0.7 * f, 0.08 * f, 0.05 * f); } else if (z.matL.emissive.r > 0) z.matL.emissive.setRGB(0, 0, 0);
  z.wob += dt * 1.7; z.stateT += dt;
  if (z.state === 'rising') {
    z.riseT += dt; const k = clamp(z.riseT / 1.5, 0, 1); z.obj.position.y = -2.2 * (1 - k) * (1 - k); z.obj.rotation.x = (1 - k) * -0.5;
    if (!z.burst2 && z.riseT > 0.7) { z.burst2 = true; burst(z.x, 0.3, z.z, 10, 0x5a4630, 3, 3); sfx.thud(); }
    if (k >= 1) { z.obj.position.y = 0; z.obj.rotation.x = 0; z.blob.visible = true; if (d < 30 && Math.random() < 0.5) { setZ(z, 'chase'); showAlert(z); } else setZ(z, 'wander'); }
    return;
  }
  if (z.state === 'dead') {
    z.deadT += dt; z.obj.rotation.x = -Math.min(1.5, z.deadT * 5.5);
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
    case 'idle': if (z.stateT > 2.5 + (z.wob % 2)) { const a = Math.random() * 6.28, r = 3 + Math.random() * 6; z.tx = clamp(z.x + Math.cos(a) * r, -WORLD, WORLD); z.tz = clamp(z.z + Math.sin(a) * r, -WORLD, WORLD); setZ(z, 'wander'); } break;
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
    if (z.state !== 'dead' && (Math.abs(z.x - p.x) < 42 && Math.abs(z.z - p.z) < 42)) z.mixer.update(dt);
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
function savedDay() { try { const sv = JSON.parse(localStorage.getItem(SAVE_KEY)); return Math.max(1, Math.floor((sv.s.startH + sv.s.totalH - 5 + 24) / 24)); } catch (e) { return 1; } }
function updateClock(dt) { advanceClock(dt * 24 / DAY_LEN); }

// ------------------------------------------------------------------ input
function toggleTorch() { S.torch = !S.torch; sfx.click(); applyLang(); }
const interactive = () => S.running && !S.over && !S.sleep && !S.custom && !S.paused;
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
  if (ray.ray.intersectPlane(plane, tmpV)) { const dx = tmpV.x - player.x, dz = tmpV.z - player.z, l = Math.hypot(dx, dz); if (l > 0.3) { input.ax = dx / l; input.az = dz / l; input.manualAimT = 0.3; } }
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
  if (l > 0.28) { input.ax = x / l; input.az = y / l; input.firing = !P.fn; input.manualAimT = 0.35; input.assist = true; } else input.firing = false;
}, () => { input.firing = false; });

let newArm = -99;
$('btnStart').addEventListener('click', () => {
  if (!assetsReady) return;
  if (hasSave() && S.t - newArm > 4) { newArm = S.t; $('btnStart').textContent = tr('اضغط مرة ثانية: يمسح تقدمك المحفوظ', 'Tap again: this erases your saved game'); setTimeout(applyLang, 4200); return; }
  startGame('new');
});
$('btnContinue').addEventListener('click', () => { if (assetsReady) startGame('continue'); });
$('btnAgain').addEventListener('click', () => { respawn(); });
$('btnCustom').addEventListener('click', () => { unlockAudio(); if (assetsReady) openCustom(); });
$('btnSettings').addEventListener('click', () => { unlockAudio(); openSettings(); });
$('btnGear').addEventListener('click', () => { unlockAudio(); if (S.running) openSettings(); });
$('btnTorch').addEventListener('click', toggleTorch);
$('chipBag').addEventListener('pointerdown', (e) => { e.stopPropagation(); unlockAudio(); if (!interactive()) return; if (P.fn === pBag) closePanel(); else openBag(); });
$('chipCraft').addEventListener('pointerdown', (e) => { e.stopPropagation(); unlockAudio(); if (!interactive()) return; if (P.fn === pCraft) closePanel(); else openPanel(pCraft); });
$('chipMed').addEventListener('pointerdown', (e) => { e.stopPropagation(); unlockAudio(); if (interactive()) quickHeal(); });
$('act').addEventListener('pointerdown', (e) => { e.stopPropagation(); e.preventDefault(); unlockAudio(); doAct(); });
if (/\/3d\/(index\.html)?$/.test(location.pathname)) { $('btnMenu').style.display = ''; document.querySelectorAll('.menuLink').forEach((a) => { a.style.display = ''; }); } // only when served beside the 2D game
// stop the browser from scrolling/zooming while playing on iOS (panels may scroll)
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (e.target.closest && e.target.closest('.card, #custom, input')) return; e.preventDefault(); }, { passive: false });

// ------------------------------------------------------------------ loop + adaptive quality
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); addEventListener('orientationchange', resize); resize();
const clock = new THREE.Clock(); let fpsAcc = 0, fpsN = 0, fpsShow = 0, qLevel = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05); S.t += dt;
  if (S.running && player && !S.paused) {
    if (S.sleep) { updateSleep(dt); updateZombies(dt * 0.2); } else {
      const hours = dt * 24 / DAY_LEN;
      updateClock(dt); updatePlayer(dt); updateSearch(dt); updateContainers(dt); updateNodes(); updateNeeds(dt, hours); updateBase(dt, hours);
      updateZombies(dt); updateBullets(dt); updatePopulation(dt); updateHeat(dt); updateAct(dt); updatePanelDistance(); updateObjectives();
      S.saveT -= dt; if (S.saveT <= 0) saveGame();
    }
  } else if (player && !S.paused) { player.mixer.update(dt); updateZombies(dt); }
  else if (player && S.custom) { setPlayerAnim(player, 'Idle', 1); player.mixer.update(dt); player.yaw += dt * 0.55; player.obj.position.set(player.x, 0, player.z); player.obj.rotation.y = player.yaw; player.blob.position.x = player.x; player.blob.position.z = player.z; }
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
  S, zombies, containers, BASE, NODES, SET, look, P, CFG, get player() { return player; }, input, camera, renderer, scene, WDEF,
  spawn: (n = 5, t = 'walker', st = 'chase', dist = 9) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = dist + Math.random() * 3; createZombie(t, clamp(player.x + Math.cos(a) * d, -WORLD, WORLD), clamp(player.z + Math.sin(a) * d, -WORLD, WORLD), st); } },
  setHour: (h) => { S.startH = h; S.totalH = 0; S.clockH = h; S.phase = phaseOf(h); applySky(h); },
  tp: (x, z) => { player.x = x; player.z = z; },
  give: (id, f = 1) => addWeapon(id, f), item: (id, n = 1) => bagAdd(id, n), horde: () => triggerHorde(), noise: (r) => makeNoise(player.x, player.z, r),
  act: () => doAct(), save: () => saveGame(true), load: () => loadGame(), die: () => die(), respawn: () => respawn(), open: (n) => openPanel({ bag: pBag, craft: pCraft }[n]),
  advance: (h) => { advanceClock(h); updateNeeds(0.1, h); updateBase(0.1, h); updateNodes(); },
  stats: () => ({ fps: fpsShow, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, zombies: zombies.length, hp: S.hp, day: S.day, hour: S.clockH, kills: S.kills, heat: S.heat }),
};

(async function boot() {
  applyLang(); $('btnStart').disabled = true;
  try {
    await loadAssets(); buildWorld(); applyBase(); applyQuality(); player = makePlayer(); player.x = 0; player.z = 4; applySky(START_H); setHeld(); renderSlots(); updateHud();
    S.running = false; assetsReady = true; $('btnStart').disabled = false; applyLang(); applySettings();
    if (Q.has('autostart')) startGame(Q.has('continue') && hasSave() ? 'continue' : 'new');
  } catch (err) {
    console.error(err); $('btnStart').textContent = 'Error: ' + (err && err.message || err);
  }
  frame();
})();
