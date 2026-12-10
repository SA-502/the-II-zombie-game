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

// ------------------------------------------------------------------ i18n
const TXT = {
  ar: {
    sub: 'سرفايفل مفتوح بلا راوندات: نهار وليل، وضجيج يجذب الزومبي، وغنائم، وأسلحة تتآكل وتحتاج تصليح. الشخصيات والأغراض مصممة في بلندر.',
    howTouch: 'اسحب يسارًا للحركة ويمينًا للتصويب والهجوم. قف جنب الصناديق لتفتيشها، وصلّح أسلحتك عند الورشة، واحذر: كل رصاصة ترفع الضجيج!',
    howDesk: 'الحركة (WASD) · الماوس للتصويب والهجوم · (1-4) تبديل السلاح · (H) علاج · (F) الكشاف. قف قرب الصناديق لتفتيشها.',
    start: 'ابدأ البقاء', loading: 'جاري التحميل...', hp: 'الصحة', day: 'اليوم', noise: 'الضجيج',
    menu: 'القائمة', over: 'انتهى بقاؤك', again: 'ابدأ من جديد', auto: 'تصويب تلقائي', lang: 'EN', torch: 'الكشاف',
    phase: { dawn: 'الفجر', day: 'النهار', dusk: 'الغروب', night: 'الليل' },
    phaseMsg: { dawn: 'طلع الفجر... أخف الخطر', day: 'النهار. وقت التفتيش', dusk: 'الغروب قرب. ارجع للقاعدة', night: 'الليل نزل. الزومبي يطلعون من القبور' },
    stats: { days: 'يوم', hours: 'ساعة', kills: 'زومبي', loot: 'صندوق', best: 'أفضل بقاء' },
    search: 'تفتيش...', repair: 'تصليح...', heal: 'علاج...', full: 'الصحة كاملة', noMed: 'ما عندك علاج',
    broke: (n) => `انكسر: ${n}!`, jam: 'تعطّل السلاح!', noAmmo: 'ما عندك ذخيرة', swapped: (a, b) => `استبدلت ${a} بـ ${b}`,
    got: (n) => `+${n}`, horde: 'قطيع قادم! اتجه للأمان', empty: 'فاضي', rare: (n) => `سلاح نادر: ${n}!`,
    w: { fists: 'قبضتين', pistol: 'مسدس', axe: 'فأس', katana: 'كاتانا', shotgun: 'شوتقن', rifle: 'رشاش' },
    item: { ammo: 'ذخيرة', scrap: 'خردة', medkit: 'علاج' },
    dead: 'يوم', warnLight: 'الكشاف يجذبهم',
  },
  en: {
    sub: 'Open-ended survival with no rounds: a day and night cycle, noise that attracts zombies, loot, and weapons that wear out and need repairs. Characters and props are made in Blender.',
    howTouch: 'Drag left to move, right to aim and attack. Stand next to crates to search them, repair weapons at the workbench, and remember: every shot raises the noise!',
    howDesk: 'WASD to move · mouse to aim and attack · 1-4 switch weapon · H heal · F flashlight. Stand near crates to search them.',
    start: 'Start surviving', loading: 'Loading...', hp: 'Health', day: 'Day', noise: 'Noise',
    menu: 'Menu', over: 'You did not make it', again: 'Start again', auto: 'Auto-aim', lang: 'AR', torch: 'Light',
    phase: { dawn: 'Dawn', day: 'Day', dusk: 'Dusk', night: 'Night' },
    phaseMsg: { dawn: 'Dawn breaks... the danger fades', day: 'Daytime. Time to scavenge', dusk: 'Dusk is near. Head back to camp', night: 'Night falls. The dead rise from their graves' },
    stats: { days: 'days', hours: 'hours', kills: 'zombies', loot: 'crates', best: 'Best survival' },
    search: 'Searching...', repair: 'Repairing...', heal: 'Healing...', full: 'Health is full', noMed: 'No medkits',
    broke: (n) => `${n} broke!`, jam: 'Weapon jammed!', noAmmo: 'Out of ammo', swapped: (a, b) => `Swapped ${a} for ${b}`,
    got: (n) => `+${n}`, horde: 'A horde is coming! Find cover', empty: 'Empty', rare: (n) => `Rare weapon: ${n}!`,
    w: { fists: 'Fists', pistol: 'Pistol', axe: 'Axe', katana: 'Katana', shotgun: 'Shotgun', rifle: 'Rifle' },
    item: { ammo: 'ammo', scrap: 'scrap', medkit: 'medkit' },
    dead: 'day', warnLight: 'Light attracts them',
  },
};
let lang = Q.get('lang') || 'ar';
try { lang = Q.get('lang') || localStorage.getItem('gw3dLang') || 'ar'; } catch (e) { /* storage blocked */ }
if (!TXT[lang]) lang = 'ar';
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
let ac = null;
function unlockAudio() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ac && AC) { try { ac = new AC(); } catch (e) { ac = null; } }
  if (ac && ac.state === 'suspended') ac.resume();
}
function noiseBurst(dur, f0, f1, vol, type = 'lowpass') {
  if (!ac || ac.state !== 'running') return;
  const n = Math.floor(ac.sampleRate * dur), buf = ac.createBuffer(1, n, ac.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ac.createBufferSource(); s.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(f0, ac.currentTime); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), ac.currentTime + dur);
  const g = ac.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(ac.destination); s.start();
}
function tone(dur, f0, f1, vol, wave = 'sawtooth') {
  if (!ac || ac.state !== 'running') return;
  const o = ac.createOscillator(); o.type = wave; o.frequency.setValueAtTime(f0, ac.currentTime); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), ac.currentTime + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(vol, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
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
let assetsReady = false, autoAim = Q.has('auto'); // aiming is manual by default (survival feel)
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
  A.playerProto = bakeRig(pg.scene.clone(true), { cast: true });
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

// ------------------------------------------------------------------ loot containers
const TIER = { common: 0xcfd6dd, uncommon: 0x7be08a, rare: 0x6fb4ff, epic: 0xffc24d };
const CKIND = { // search time (s), prop, collider radius, ring tier, ring size
  crate: { need: 1.1, prop: 'Prop_Crate', cr: 0.62, tier: 'common', ring: 1.0 },
  bag: { need: 0.8, prop: 'Prop_Duffel', cr: 0.45, tier: 'uncommon', ring: 0.8 },
  supply: { need: 1.4, prop: 'Prop_SupplyBox', cr: 0.6, tier: 'rare', ring: 1.0 },
  chest: { need: 1.6, prop: 'Prop_Chest', cr: 0.55, tier: 'epic', ring: 1.0 },
  car: { need: 1.3, prop: null, cr: 1.4, tier: 'common', ring: 1.9 },
  start: { need: 0.6, prop: 'Prop_Crate', cr: 0.62, tier: 'epic', ring: 1.0 },
};
const containers = [];
const ringGeo = new THREE.RingGeometry(0.78, 1.0, 28).rotateX(-Math.PI / 2);
const ringMats = {}; for (const k of Object.keys(TIER)) ringMats[k] = new THREE.MeshBasicMaterial({ color: TIER[k], transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false, fog: false });
const MAT_LOOTED = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0x6a6a6a, roughness: 0.95 });
function addContainer(kind, x, z, yaw = 0, opts = {}) {
  const K = CKIND[kind]; let obj = null;
  if (K.prop) {
    obj = propMesh(K.prop); obj.position.set(x, 0, z); obj.rotation.y = yaw; scene.add(obj);
    addCollider({ x, z, r: K.cr, kind: 'container' });
  }
  const ring = new THREE.Mesh(ringGeo, ringMats[K.tier]); ring.position.set(x, 0.06, z); ring.scale.setScalar(K.ring); scene.add(ring);
  const c = { kind, K, x, z, obj, ring, looted: false, prog: 0, respT: 0, noised: false, respawn: opts.respawn !== false, fixed: opts.fixed || null, sr: K.cr + 1.5 };
  containers.push(c); spots.push({ x, z, r: K.cr + 0.8 });
  return c;
}
function setLooted(c, on) {
  c.looted = on; c.ring.visible = !on; c.prog = 0; c.noised = false;
  if (c.obj) c.obj.traverse((o) => { if (o.isMesh && o.material === MAT_LIT) o.material = MAT_LOOTED; else if (o.isMesh && !on && o.material === MAT_LOOTED) o.material = MAT_LIT; });
  if (on) c.respT = 420 + Math.random() * 120;
}

// ------------------------------------------------------------------ build the map
const risePts = []; // grave positions zombies climb out of at night
const base = { x: 0, z: 0, flame: null, bench: { x: 4.5, z: -1.6 } };
function buildWorld() {
  // --- the base camp (campfire, workbench, tent, sandbags, a starter crate)
  placeStatic('Prop_Campfire', 0, 0, 0, 1, { spacing: 1.6 });
  placeStatic('Prop_Workbench', base.bench.x, base.bench.z, -0.25, 1, { spacing: 1.8 });
  placeStatic('Prop_Tent', -5, -3, 0.35, 1, { spacing: 2.4 });
  for (let i = 0; i < 18; i++) {
    if ([2, 3, 8, 9, 14, 15].includes(i)) continue;
    const a = (i * 20 + 5) * Math.PI / 180;
    placeStatic('Prop_Sandbags', Math.cos(a) * 9, Math.sin(a) * 9, Math.atan2(-Math.cos(a), -Math.sin(a)), 1, { spacing: 1.2 });
  }
  addContainer('start', 2.4, 3.3, 0.3, { respawn: false, fixed: [{ t: 'weapon', id: 'axe', f: 0.9 }, { t: 'medkit', n: 1 }, { t: 'ammo', n: 10 }] });
  for (const [x, z] of [[-3.4, 2.6], [6.4, 2.8]]) placeStatic('Prop_Lamp', x, z, rr(0, 6.28), 1, { spacing: 1.4 });
  // the flame is a separate dynamic mesh so it can flicker
  base.flame = propMesh('Prop_Flame'); scene.add(base.flame);
  // --- crypts: landmarks, each with a locked-look chest in front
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
  // --- supply clusters: two crates to search, a duffel, barrels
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
}

// ------------------------------------------------------------------ game state
const DAY_LEN = parseFloat(Q.get('daylen')) || 420; // real seconds for 24 in-game hours
const START_H = Q.has('hour') ? parseFloat(Q.get('hour')) : 8;
const WDEF = {
  fists: { kind: 'melee', dmg: 1, rate: 0.5, arc: 100, reach: 1.6, knock: 0.5, noise: 3, heat: 0.2, dur: 0, rank: 0, tier: 'common' },
  pistol: { kind: 'gun', dmg: 2, rate: 0.34, noise: 20, heat: 1.2, ammo: 1, dur: 100, spread: 0.04, life: 0.75, speed: 42, rank: 1, tier: 'common', sfx: 'pistol', muzzle: 0.36 },
  axe: { kind: 'melee', dmg: 3.2, rate: 0.55, arc: 130, reach: 2.1, knock: 0.9, noise: 6, heat: 0.5, dur: 70, rank: 2, tier: 'uncommon' },
  katana: { kind: 'melee', dmg: 4.4, rate: 0.34, arc: 160, reach: 2.4, knock: 0.6, noise: 4, heat: 0.4, dur: 45, rank: 4, tier: 'epic' },
  shotgun: { kind: 'gun', dmg: 1.1, pellets: 6, rate: 0.85, noise: 32, heat: 4, ammo: 2, durCost: 2, dur: 40, spread: 0.22, life: 0.3, speed: 42, rank: 3, tier: 'rare', sfx: 'shotgun', muzzle: 0.86 },
  rifle: { kind: 'gun', dmg: 4.5, rate: 0.26, noise: 34, heat: 3, ammo: 1, dur: 55, spread: 0.025, life: 0.95, speed: 62, pierce: 1, rank: 3, tier: 'rare', sfx: 'rifle', muzzle: 0.68 },
};
const S = {
  running: false, over: false, hp: 100, kills: 0, shake: 0, t: 0, hurtT: 0,
  ammo: 24, scrap: 8, med: 1, slots: [null, null, null, null], sel: 0, torch: true, jamT: 0, healT: 0, healFrom: 0, healTo: 0,
  startH: START_H, totalH: 0, clockH: START_H, phase: phaseOf(START_H), day: 1, heat: 0, hordeCd: 0, hordeT: 0, hordeDir: { x: 1, z: 0 }, noiseLvl: 0,
  looted: 0, popT: 0, repT: 0, tickT: 0, searchC: null, aimedAt: null, started: 0,
};
const zombies = []; const corpses = [];
let player = null;
const keys = new Set();
const input = { mx: 0, mz: 0, ax: 0, az: 1, firing: false, manualAimT: 0 };
const camTarget = new THREE.Vector3(), camLook = new THREE.Vector3();
const _hm = (c, e = 0, m = 0.35) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: m, emissive: e });
function mkBox(w, h, d, x, y, z, mat) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; return m; }
function makeHeld() { // hand-held weapon models (plain boxes, no crosses anywhere), built in the rifle pivot's local space (+Z = forward)
  const steel = _hm(0x9aa6b3, 0, 0.8), dark = _hm(0x23262b), wood = _hm(0x6b4a2b, 0, 0.05), blade = _hm(0xe3edf5, 0x1a2a3a, 0.9), grip = _hm(0x2c2f36);
  const H = {};
  H.pistol = new THREE.Group(); H.pistol.add(mkBox(0.06, 0.09, 0.26, 0, 0.0, 0.2, dark), mkBox(0.05, 0.12, 0.07, 0, -0.09, 0.12, grip), mkBox(0.04, 0.04, 0.1, 0, 0.02, 0.33, steel));
  H.shotgun = new THREE.Group(); H.shotgun.add(mkBox(0.05, 0.06, 0.8, 0, 0.0, 0.46, steel), mkBox(0.06, 0.1, 0.34, 0, -0.01, 0.0, wood), mkBox(0.075, 0.07, 0.22, 0, -0.06, 0.4, wood), mkBox(0.05, 0.05, 0.5, 0, -0.07, 0.46, dark));
  H.axe = new THREE.Group(); H.axe.add(mkBox(0.05, 0.05, 0.95, 0, 0, 0.38, wood), mkBox(0.03, 0.22, 0.18, 0, 0.09, 0.78, steel), mkBox(0.06, 0.07, 0.07, 0, 0.0, 0.7, dark));
  H.katana = new THREE.Group(); H.katana.add(mkBox(0.025, 0.07, 1.0, 0, 0, 0.62, blade), mkBox(0.045, 0.045, 0.3, 0, 0, 0.0, grip));
  const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 14).rotateX(Math.PI / 2), steel); guard.position.set(0, 0, 0.16); H.katana.add(guard);
  for (const k of Object.keys(H)) { H[k].visible = false; }
  return H;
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
  walker: { hp: 4, speed: 1.5, wander: 0.55, sight: 11, r: 0.5, dmg: 8, scale: 1.0, anim: 1.0 },
  runner: { hp: 3, speed: 3.5, wander: 0.7, sight: 14, r: 0.45, dmg: 6, scale: 0.92, anim: 1.9 },
  brute: { hp: 18, speed: 1.2, wander: 0.5, sight: 11, r: 0.85, dmg: 22, scale: 1.55, anim: 0.85 },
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
function hurtPlayer(d) {
  if (S.over) return; S.hp = Math.max(0, S.hp - d); S.hurtT = 0.35; S.shake = Math.min(0.6, S.shake + 0.25); sfx.hurt();
  $('hurt').style.opacity = '1'; updateHud();
  if (S.hp <= 0) gameOver();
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
  pistol: '<svg viewBox="0 0 36 20"><path d="M7 4h22v6H18l-2 7h-5l2-7H7z"/></svg>',
  axe: '<svg viewBox="0 0 36 20"><path d="M7 18L25 3"/><path d="M22 2c6 1 9 5 9 9-5-1-9-4-9-9z"/></svg>',
  katana: '<svg viewBox="0 0 36 20"><path d="M6 18L30 3"/><circle cx="8" cy="16" r="2.4"/></svg>',
  shotgun: '<svg viewBox="0 0 36 20"><path d="M3 8h30v4H13l-3 6H6l2-6H3z"/></svg>',
  rifle: '<svg viewBox="0 0 36 20"><path d="M2 9h32v3H15l-2 6H9l2-6H2z"/></svg>',
};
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
function updateHud() {
  $('hpNum').textContent = Math.ceil(S.hp); $('hpFill').style.transform = `scaleX(${S.hp / 100})`;
  $('nAmmo').textContent = S.ammo; $('nScrap').textContent = S.scrap; $('nMed').textContent = S.med;
  $('chipAmmo').classList.toggle('low', S.ammo === 0); $('chipMed').classList.toggle('low', S.med === 0);
}

// ------------------------------------------------------------------ inventory
function addWeapon(id, frac = 1) {
  const d = WDEF[id], dur = Math.max(5, Math.round(d.dur * frac)), name = T().w[id];
  const ex = S.slots.findIndex((s) => s && s.id === id);
  if (ex >= 0) { const s = S.slots[ex]; s.dur = Math.min(d.dur, s.dur + Math.round(dur * 0.6)); toast(`${name} +`, 'rare'); }
  else {
    let idx = S.slots.findIndex((s) => !s);
    if (idx < 0) {
      let wi = -1, wr = 1e9; S.slots.forEach((s, i) => { const r = WDEF[s.id].rank * 10 + s.dur / WDEF[s.id].dur; if (r < wr) { wr = r; wi = i; } });
      if (d.rank * 10 + frac > wr) { toast(T().swapped(T().w[S.slots[wi].id], name)); idx = wi; }
      else { S.scrap = Math.min(99, S.scrap + 3); toast(`${T().got(3)} ${T().item.scrap}`); return; }
    }
    S.slots[idx] = { id, dur };
    const cur = S.slots[S.sel];
    if (!cur || S.sel === idx || d.rank > WDEF[cur.id].rank) S.sel = idx;
    if (d.rank >= 3) toast(T().rare(name), 'rare'); else toast(`+ ${name}`);
  }
  sfx.pick(); setHeld(); renderSlots(); updateHud();
}
function breakWeapon(i) {
  const s = S.slots[i]; if (!s) return; toast(T().broke(T().w[s.id]), 'bad'); sfx.snap(); S.slots[i] = null;
  let best = -1, br = -1; S.slots.forEach((q, j) => { if (q && WDEF[q.id].rank > br) { br = WDEF[q.id].rank; best = j; } });
  S.sel = best; S.jamT = 0; setHeld(); renderSlots();
}
function wear(item, n) { item.dur -= n; if (item.dur <= 0) breakWeapon(S.slots.indexOf(item)); else updateSlotBars(); }
function useMedkit() {
  if (!S.running || S.healT > 0) return;
  if (S.hp >= 99.5) { toast(T().full); return; }
  if (S.med <= 0) { toast(T().noMed, 'bad'); return; }
  S.med--; S.healT = 1.4; S.healFrom = S.hp; S.healTo = Math.min(100, S.hp + 45); sfx.heal(); $('healBar').style.display = 'block'; updateHud();
}

// ------------------------------------------------------------------ loot
function rollLoot(c) {
  if (c.fixed) return c.fixed;
  const out = [], r = Math.random(), wp = (ids, ws) => { let t = Math.random() * ws.reduce((a, b) => a + b, 0); for (let i = 0; i < ids.length; i++) { t -= ws[i]; if (t <= 0) return ids[i]; } return ids[0]; };
  switch (c.kind) {
    case 'crate': out.push({ t: 'scrap', n: irand(1, 4) }, { t: 'ammo', n: irand(4, 10) }); if (r < 0.08) out.push({ t: 'medkit', n: 1 }); if (Math.random() < 0.04) out.push({ t: 'weapon', id: 'axe', f: rand(0.55, 1) }); break;
    case 'bag': if (r < 0.35) out.push({ t: 'medkit', n: 1 }); out.push({ t: 'scrap', n: irand(1, 3) }, { t: 'ammo', n: irand(3, 6) }); break;
    case 'car': out.push({ t: 'ammo', n: irand(6, 14) }, { t: 'scrap', n: irand(2, 6) }); if (r < 0.04) out.push({ t: 'weapon', id: 'shotgun', f: rand(0.55, 0.9) }); break;
    case 'supply': out.push({ t: 'ammo', n: irand(10, 20) }, { t: 'scrap', n: irand(4, 8) }); if (r < 0.3) out.push({ t: 'medkit', n: 1 }); if (Math.random() < 0.25) out.push({ t: 'weapon', id: wp(['shotgun', 'rifle', 'katana', 'axe'], [4, 3, 1, 2]), f: rand(0.55, 1) }); break;
    case 'chest': if (r < 0.85) out.push({ t: 'weapon', id: wp(['katana', 'rifle', 'shotgun'], [30, 35, 35]), f: rand(0.55, 1) }); out.push({ t: 'ammo', n: irand(10, 20) }, { t: 'scrap', n: irand(6, 10) }); break;
    default: out.push({ t: 'scrap', n: 2 });
  }
  return out;
}
function openContainer(c) {
  setLooted(c, true); sfx.open(); S.looted++; if (c.kind !== 'start') makeNoise(c.x, c.z, 6, false);
  for (const it of rollLoot(c)) {
    if (it.t === 'ammo') { const n = Math.min(it.n, 99 - S.ammo); S.ammo += n; if (n > 0) toast(`${T().got(n)} ${T().item.ammo}`); }
    else if (it.t === 'scrap') { const n = Math.min(it.n, 99 - S.scrap); S.scrap += n; if (n > 0) toast(`${T().got(n)} ${T().item.scrap}`); }
    else if (it.t === 'medkit') { if (S.med < 5) { S.med++; toast(`${T().got(1)} ${T().item.medkit}`); sfx.pick(); } }
    else if (it.t === 'weapon') addWeapon(it.id, it.f || 1);
  }
  updateHud();
}
function updateContainers(dt) {
  const p = player; let near = null, nd = 1e9;
  for (const c of containers) {
    if (c.looted) { if (c.respawn && (c.respT -= dt) <= 0 && Math.hypot(c.x - p.x, c.z - p.z) > 20) setLooted(c, false); continue; }
    const d = Math.hypot(c.x - p.x, c.z - p.z); if (d < c.sr && d < nd) { nd = d; near = c; }
  }
  if (S.searchC && S.searchC !== near) S.searchC.prog = Math.max(0, S.searchC.prog - 0.3);
  S.searchC = near;
  if (near) {
    if (p.speed < 0.3) {
      if (!near.noised) { near.noised = true; makeNoise(near.x, near.z, 5, false); }
      near.prog += dt; S.tickT -= dt; if (S.tickT <= 0) { S.tickT = 0.28; sfx.tick(); }
      if (near.prog >= near.K.need) { openContainer(near); S.searchC = null; }
    } else near.prog = Math.max(0, near.prog - dt * 0.6);
  }
  // pulse the glow rings
  const k = 0.42 + 0.22 * Math.sin(S.t * 3.2); for (const m of Object.values(ringMats)) m.opacity = k;
}

// ------------------------------------------------------------------ base: campfire heals, workbench repairs
function updateBase(dt) {
  const p = player; let bar = -1, label = '';
  const dF = Math.hypot(p.x, p.z);
  if (dF < 3.6 && S.hp < 100 && S.healT <= 0) { S.hp = Math.min(100, S.hp + 2 * dt); updateHud(); }
  const dB = Math.hypot(p.x - base.bench.x, p.z - base.bench.z);
  if (dB < 2.7) {
    let t = null, tr = 2; const cw = S.slots[S.sel];
    if (cw && cw.dur < WDEF[cw.id].dur) t = cw; else for (const s of S.slots) { if (!s) continue; const r = s.dur / WDEF[s.id].dur; if (r < 0.999 && r < tr) { tr = r; t = s; } }
    if (t && S.scrap > 0) {
      const mx = WDEF[t.id].dur, add = Math.min(25 * dt, mx - t.dur); t.dur += add; S.repAcc = (S.repAcc || 0) + add;
      while (S.repAcc >= 10 && S.scrap > 0) { S.repAcc -= 10; S.scrap--; updateHud(); }
      updateSlotBars(); S.repT -= dt; if (S.repT <= 0) { S.repT = 0.22; sfx.tick(); }
      bar = t.dur / mx; label = T().repair;
    }
  }
  if (!S.searchC && bar >= 0) { $('search').style.display = 'block'; $('searchLabel').textContent = label; $('searchFill').style.transform = `scaleX(${bar})`; S.showRepair = true; }
  else S.showRepair = false;
}

// ------------------------------------------------------------------ clock, population, hordes
function updateClock(dt) {
  S.totalH += dt * 24 / DAY_LEN; S.clockH = (S.startH + S.totalH) % 24;
  const ph = phaseOf(S.clockH);
  if (ph !== S.phase) { S.phase = ph; banner(T().phaseMsg[ph], 2800); if (ph === 'dawn') sfx.dawn(); else if (ph === 'dusk' || ph === 'night') sfx.dusk(); }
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
function updatePopulation(dt) {
  S.popT -= dt; if (S.popT > 0) return; S.popT = 1.3;
  let alive = 0; for (const z of zombies) if (z.state !== 'dead') alive++;
  const target = Math.min(26, Math.round((S.phase === 'night' ? 14 : S.phase === 'day' ? 5 : 9) + Math.min(S.day - 1, 6) * 1.2));
  if (alive < target) spawnAmbient();
  else if (alive > target + 2) {
    let far = null, fd = 26 * 26; for (const z of zombies) { if (z.state === 'dead' || z.state === 'chase' || z.state === 'attack' || z.horde) continue; const d = (z.x - player.x) ** 2 + (z.z - player.z) ** 2; if (d > fd) { fd = d; far = z; } }
    if (far) removeZombie(far);
  }
  for (const z of [...zombies]) if (z.state !== 'dead' && !z.horde && z.state !== 'chase' && z.state !== 'attack' && (z.x - player.x) ** 2 + (z.z - player.z) ** 2 > 60 * 60) removeZombie(z);
}
function triggerHorde() {
  const n = Math.min(4 + S.day, 14), a0 = Math.random() * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a = a0 + (Math.random() - 0.5) * 0.9, d = 28 + Math.random() * 7;
    const z = createZombie(rollType(), clamp(player.x + Math.cos(a) * d, -WORLD, WORLD), clamp(player.z + Math.sin(a) * d, -WORLD, WORLD), 'chase'); z.horde = true;
  }
  S.heat = Math.max(0, S.heat - 45); S.hordeCd = 45; S.hordeT = 6; S.hordeDir = { x: Math.cos(a0), z: Math.sin(a0) };
  banner(T().horde, 2800); sfx.horn(); S.shake = 0.4;
}
function updateHeat(dt) {
  S.heat = Math.max(0, S.heat - (S.phase === 'night' ? 1.8 : 3) * dt); S.hordeCd = Math.max(0, S.hordeCd - dt);
  if (S.torch && SKY.dark > 0.4) S.heat += 0.25 * dt;
  if (S.hordeCd <= 0 && S.heat > (S.phase === 'night' ? 55 : 80)) triggerHorde();
  const ha = $('hordeArrow');
  if (S.hordeT > 0) {
    S.hordeT -= dt; ha.style.display = 'block'; const R = Math.min(innerWidth, innerHeight) * 0.36, ax = S.hordeDir.x, az = S.hordeDir.z;
    ha.style.transform = `translate(${ax * R}px, ${az * R * 0.8}px) rotate(${Math.atan2(ax, -az)}rad)`;
  } else ha.style.display = 'none';
  S.noiseLvl = Math.max(player.speed > 0.05 ? 5 : 0, S.noiseLvl - 16 * dt);
}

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
    if (S.ammo < d.ammo) { p.cd = 0.3; sfx.click(); if (S.t - (S.noAmmoT || 0) > 1.5) { S.noAmmoT = S.t; toast(T().noAmmo, 'bad'); } return; }
    if (w.item.dur / d.dur < 0.2 && Math.random() < 0.15) { S.jamT = 0.9; p.cd = 0.9; toast(T().jam, 'bad'); sfx.click(); return; }
    S.ammo -= d.ammo; p.cd = d.rate; fireGun(d); sfx[d.sfx](); S.heat += d.heat; makeNoise(p.x, p.z, d.noise);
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
function updatePlayer(dt) {
  const p = player;
  let mx = input.mx, mz = input.mz;
  if (keys.has('KeyW') || keys.has('ArrowUp')) mz -= 1; if (keys.has('KeyS') || keys.has('ArrowDown')) mz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1; if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  const spd = 5.4; p.x += mx * spd * dt; p.z += mz * spd * dt; pushOut(p, p.r);
  p.speed = ml > 1 ? 1 : ml;
  const w = curW(), d = w.def;
  let firing = input.firing;
  input.manualAimT -= dt;
  if (autoAim && input.manualAimT <= 0) {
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
    S.healT -= dt; const k = 1 - Math.max(0, S.healT) / 1.4; S.hp = lerp(S.healFrom, S.healTo, k); $('healFill').style.transform = `scaleX(${k})`; updateHud();
    if (S.healT <= 0) $('healBar').style.display = 'none';
  }
}
function updateCamera(dt) {
  const aspect = innerWidth / innerHeight; camera.aspect = aspect;
  const dist = aspect < 1 ? 21 : 15.5, kk = 1 - Math.exp(-dt * 3);
  camLook.x = lerp(camLook.x, input.ax * 2.0, kk); camLook.z = lerp(camLook.z, input.az * 2.0, kk);
  camTarget.set(player.x + camLook.x, 0, player.z + 1.2 + camLook.z);
  const goal = tmpS.set(camTarget.x, dist * 0.84, camTarget.z + dist * 0.56);
  camera.position.lerp(goal, 1 - Math.exp(-dt * 7));
  S.shake = Math.max(0, S.shake - dt * 1.8);
  if (S.shake > 0) camera.position.add(tmpV.set((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake * 0.6, (Math.random() - 0.5) * S.shake));
  camera.lookAt(camTarget); camera.updateProjectionMatrix();
  sun.position.copy(camTarget).add(sunOff); sun.target.position.copy(camTarget);
}
let lampT = 0;
function updateLights(dt) {
  lampT -= dt;
  if (lampT <= 0) {
    lampT = 0.4;
    const sorted = lampPos.map((l) => ({ l, d: (l.x - player.x) ** 2 + (l.z - player.z) ** 2 })).sort((a, b) => a.d - b.d);
    for (let i = 0; i < lampLights.length; i++) { const s = sorted[i]; if (s && s.d < 30 * 30) { lampLights[i].position.copy(s.l); lampLights[i].userData.on = true; } else lampLights[i].userData.on = false; }
  }
  const dk = SKY.dark;
  for (const l of lampLights) l.intensity = l.userData.on ? 55 * dk : 0;
  const fl = 0.86 + 0.14 * Math.sin(S.t * 13) * Math.sin(S.t * 7.3);
  fireLight.intensity = (16 + 26 * dk) * fl;
  if (base.flame) base.flame.scale.set(1 + 0.07 * Math.sin(S.t * 9), 0.88 + 0.28 * Math.abs(Math.sin(S.t * 11 + Math.sin(S.t * 3))), 1 + 0.07 * Math.cos(S.t * 8));
  player.spot.intensity = S.torch && dk > 0.25 ? 140 * smooth(0.25, 0.7, dk) : 0;
  $('darkTint').style.opacity = (dk * 0.9).toFixed(2);
}

// ------------------------------------------------------------------ minimap + per-frame HUD
const mini = $('mini'), mctx = mini.getContext('2d'); let miniT = 0;
function drawMini() {
  const W = mini.width, R = W / 2, k = R / 34, p = player; mctx.clearRect(0, 0, W, W);
  mctx.save(); mctx.beginPath(); mctx.arc(R, R, R - 1, 0, 7); mctx.clip(); mctx.fillStyle = 'rgba(10,18,28,.8)'; mctx.fillRect(0, 0, W, W);
  const X = (x) => R + (x - p.x) * k, Z = (z) => R + (z - p.z) * k;
  mctx.strokeStyle = 'rgba(255,90,90,.5)'; mctx.lineWidth = 2; mctx.strokeRect(X(-WORLD), Z(-WORLD), WORLD * 2 * k, WORLD * 2 * k);
  mctx.fillStyle = '#ff9a3c'; mctx.beginPath(); mctx.arc(X(0), Z(0), 5, 0, 7); mctx.fill();
  mctx.strokeStyle = 'rgba(255,154,60,.35)'; mctx.lineWidth = 1.5; mctx.beginPath(); mctx.arc(X(0), Z(0), 9 * k, 0, 7); mctx.stroke();
  for (const c of containers) { if (c.looted) continue; mctx.fillStyle = '#' + TIER[c.K.tier].toString(16).padStart(6, '0'); mctx.fillRect(X(c.x) - 2.5, Z(c.z) - 2.5, 5, 5); }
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
  const sc = S.searchC, sb = $('search');
  if (sc && !sc.looted) { sb.style.display = 'block'; $('searchLabel').textContent = T().search; $('searchFill').style.transform = `scaleX(${clamp(sc.prog / sc.K.need, 0, 1)})`; }
  else if (!S.showRepair) sb.style.display = 'none';
  miniT -= dt; if (miniT <= 0) { miniT = 0.1; drawMini(); }
}

// ------------------------------------------------------------------ game flow
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('tHp').textContent = T().hp; $('tDay').textContent = T().day; $('tNoise').textContent = T().noise;
  $('tSub').textContent = T().sub; $('tHow').textContent = IS_TOUCH ? T().howTouch : T().howDesk;
  $('btnMenu').textContent = T().menu; document.querySelectorAll('.menuLink').forEach((a) => { a.textContent = '← ' + T().menu; });
  $('btnLang').textContent = T().lang; $('btnAuto').textContent = T().auto + ': ' + (autoAim ? '✓' : '✗');
  $('btnTorch').textContent = T().torch + ': ' + (S.torch ? '✓' : '✗'); $('btnTorch').classList.toggle('on', S.torch);
  $('btnStart').textContent = assetsReady ? T().start : T().loading;
  $('btnAgain').textContent = T().again; $('tOver').textContent = T().over;
  if (S.phase) $('phase').textContent = T().phase[S.phase];
  try { localStorage.setItem('gw3dLang', lang); } catch (e) { /* private mode */ }
}
function resetGame() {
  for (const z of [...zombies]) removeZombie(z); corpses.length = 0;
  for (const b of bullets) { b.on = false; b.m.visible = false; }
  for (const q of barrels) if (q.dead) { q.dead = false; q.hp = 3; scene.add(q.obj); }
  for (const c of containers) { if (c.looted) setLooted(c, false); c.prog = 0; }
  for (const d of decals) d.age = 99;
  if (!player) player = makePlayer();
  player.x = 0; player.z = 3.2; player.yaw = Math.PI; input.ax = 0; input.az = -1; camLook.set(0, 0, 0);
  Object.assign(S, { hp: 100, kills: 0, over: false, shake: 0, ammo: 24, scrap: 8, med: 1, slots: [{ id: 'pistol', dur: 100 }, null, null, null], sel: 0, jamT: 0, healT: 0, totalH: 0, clockH: START_H, phase: phaseOf(START_H), day: 1, heat: 0, hordeCd: 20, hordeT: 0, noiseLvl: 0, looted: 0, popT: 0, searchC: null });
  $('healBar').style.display = 'none'; $('hordeArrow').style.display = 'none'; $('search').style.display = 'none'; $('feed').innerHTML = '';
  applySky(S.clockH); setHeld(); renderSlots(); updateHud();
  for (let i = 0; i < 10; i++) for (let t = 0; t < 12; t++) { const x = rr(-WORLD + 3, WORLD - 3), z = rr(-WORLD + 3, WORLD - 3); if (Math.hypot(x - player.x, z - player.z) < 16 || !validSpawn(x, z)) continue; createZombie(rollType(), x, z, Math.random() < 0.5 ? 'idle' : 'wander'); break; }
  banner(T().phaseMsg[S.phase], 2400);
}
function startGame() {
  unlockAudio(); $('start').classList.add('hidden'); $('over').classList.add('hidden');
  resetGame(); S.running = true;
}
function gameOver() {
  S.over = true; S.running = false; sfx.die(); $('healBar').style.display = 'none';
  let best = S.day; try { best = Math.max(S.day, parseInt(localStorage.getItem('gw3dBest') || '0', 10) || 0); localStorage.setItem('gw3dBest', String(best)); } catch (e) { /* storage blocked */ }
  const st = T().stats;
  $('overStats').innerHTML = `<div><b>${S.day}</b>${st.days}</div><div><b>${Math.floor(S.totalH)}</b>${st.hours}</div><div><b>${S.kills}</b>${st.kills}</div><div><b>${S.looted}</b>${st.loot}</div><div><b>${best}</b>${st.best}</div>`;
  $('over').classList.remove('hidden');
}

// ------------------------------------------------------------------ input
addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'Space') { input.firing = true; e.preventDefault(); }
  if (S.running) {
    unlockAudio();
    if (e.code.startsWith('Digit')) { const n = parseInt(e.code.slice(5), 10); if (n >= 1 && n <= 4) selectSlot(n - 1); }
    else if (e.code === 'KeyH') useMedkit();
    else if (e.code === 'KeyF') toggleTorch();
    else if (e.code === 'KeyQ') { for (let i = 1; i <= 4; i++) { const j = (S.sel + i) % 4; if (S.slots[j]) { selectSlot(j); break; } } }
  }
});
addEventListener('keyup', (e) => { keys.delete(e.code); if (e.code === 'Space') input.firing = false; });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.9);
function mouseAim(e) {
  if (e.pointerType === 'touch' || !player) return;
  ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera);
  if (ray.ray.intersectPlane(plane, tmpV)) { const dx = tmpV.x - player.x, dz = tmpV.z - player.z, l = Math.hypot(dx, dz); if (l > 0.3) { input.ax = dx / l; input.az = dz / l; input.manualAimT = 0.3; } }
}
canvas.addEventListener('pointermove', mouseAim);
canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; unlockAudio(); mouseAim(e); input.firing = true; });
addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') input.firing = false; });
addEventListener('contextmenu', (e) => e.preventDefault());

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
  if (l > 0.28) { input.ax = x / l; input.az = y / l; input.firing = true; input.manualAimT = 0.35; input.assist = true; } else input.firing = false;
}, () => { input.firing = false; });

function toggleTorch() { S.torch = !S.torch; sfx.click(); applyLang(); }
$('btnStart').addEventListener('click', () => { if (assetsReady) startGame(); });
$('btnAgain').addEventListener('click', startGame);
if (/\/3d\/(index\.html)?$/.test(location.pathname)) { $('btnMenu').style.display = ''; document.querySelectorAll('.menuLink').forEach((a) => { a.style.display = ''; }); } // only when served beside the 2D game
$('btnLang').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; applyLang(); });
$('btnTorch').addEventListener('click', toggleTorch);
$('chipMed').addEventListener('pointerdown', (e) => { e.stopPropagation(); unlockAudio(); useMedkit(); });
if (IS_TOUCH || Q.has('touch')) $('btnAuto').style.display = '';
$('btnAuto').addEventListener('click', () => { autoAim = !autoAim; $('btnAuto').classList.toggle('on', autoAim); applyLang(); });
$('btnAuto').classList.toggle('on', autoAim);
// stop the browser from scrolling/zooming while playing on iOS
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

// ------------------------------------------------------------------ loop + adaptive quality
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); addEventListener('orientationchange', resize); resize();
const clock = new THREE.Clock(); let fpsAcc = 0, fpsN = 0, fpsShow = 0, qLevel = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(clock.getDelta(), 0.05); S.t += dt;
  if (S.running && player) {
    updateClock(dt); updatePlayer(dt); updateContainers(dt); updateBase(dt); updateZombies(dt); updateBullets(dt); updatePopulation(dt); updateHeat(dt);
  } else if (player) { player.mixer.update(dt); updateZombies(dt); }
  if (S.hurtT > 0) { S.hurtT -= dt; if (S.hurtT <= 0) $('hurt').style.opacity = '0'; }
  updateParts(dt); updateDecals(dt); updateAlerts(dt); updateNoiseRings(dt);
  if (player) { updateCamera(dt); updateLights(dt); updateHudFrame(dt); }
  else { camera.position.set(0, 18, 14); camera.lookAt(0, 0, 0); }
  renderer.render(scene, camera);
  fpsAcc += dt; fpsN++;
  if (fpsAcc >= 2) {
    const fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; fpsShow = fps;
    if ($('fps').style.display === 'block') $('fps').textContent = `${fps.toFixed(0)} fps · calls ${renderer.info.render.calls} · tris ${(renderer.info.render.triangles / 1000).toFixed(0)}k · z ${zombies.length}`;
    if (S.running && fps < 34 && qLevel < 2) { // adaptive: lower resolution first, then drop shadows
      qLevel++; if (qLevel === 1) { pixelRatio = Math.max(1, pixelRatio * 0.75); renderer.setPixelRatio(pixelRatio); resize(); }
      else { sun.castShadow = false; renderer.shadowMap.enabled = false; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); }
    }
  }
}
if (Q.has('debug')) $('fps').style.display = 'block';

// debug / test hook
window.__gw = {
  S, zombies, containers, get player() { return player; }, input, camera, renderer, scene, WDEF,
  spawn: (n = 5, t = 'walker', st = 'chase', dist = 9) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, d = dist + Math.random() * 3; createZombie(t, clamp(player.x + Math.cos(a) * d, -WORLD, WORLD), clamp(player.z + Math.sin(a) * d, -WORLD, WORLD), st); } },
  setHour: (h) => { S.startH = h; S.totalH = 0; S.clockH = h; S.phase = phaseOf(h); applySky(h); },
  tp: (x, z) => { player.x = x; player.z = z; },
  give: (id, f = 1) => addWeapon(id, f), horde: () => triggerHorde(), noise: (r) => makeNoise(player.x, player.z, r),
  stats: () => ({ fps: fpsShow, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, zombies: zombies.length, hp: S.hp, day: S.day, hour: S.clockH, kills: S.kills, heat: S.heat }),
};

(async function boot() {
  applyLang(); $('btnStart').disabled = true;
  try {
    await loadAssets(); buildWorld(); player = makePlayer(); player.z = 4; applySky(START_H); setHeld(); renderSlots(); updateHud();
    assetsReady = true; $('btnStart').disabled = false; applyLang();
    if (Q.has('autostart')) startGame();
  } catch (err) {
    console.error(err); $('btnStart').textContent = 'Error: ' + (err && err.message || err);
  }
  frame();
})();
