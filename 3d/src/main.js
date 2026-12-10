// Gravewave 3D - top-down prototype.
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
    sub: 'نموذج تجريبي لمنظور علوي ثلاثي الأبعاد. الشخصيات والأغراض مصممة في بلندر.',
    howTouch: 'اسحب في النصف الأيسر للحركة، وفي النصف الأيمن للتصويب والإطلاق. زر التصويب التلقائي يطلق على أقرب زومبي.',
    howDesk: 'WASD للحركة، الماوس للتصويب، والنقر للإطلاق. أطلق على البراميل الخضراء لتنفجر.',
    start: 'ابدأ', loading: 'جاري التحميل...', hp: 'الصحة', wave: 'الموجة', score: 'النقاط',
    menu: 'القائمة', over: 'انتهت اللعبة', again: 'العب مرة ثانية', auto: 'تصويب تلقائي', lang: 'EN',
    overStats: (w, k, s) => `وصلت للموجة ${w} وقتلت ${k} زومبي بمجموع ${s} نقطة`,
    waveN: (n) => `الموجة ${n}`, clear: 'تم تنظيف الموجة', boom: 'انفجار!',
  },
  en: {
    sub: 'Top-down 3D prototype. Characters and props are made in Blender.',
    howTouch: 'Drag on the left half to move, on the right half to aim and fire. Auto-aim shoots the nearest zombie.',
    howDesk: 'WASD to move, mouse to aim, click to fire. Shoot the green barrels to blow them up.',
    start: 'Start', loading: 'Loading...', hp: 'Health', wave: 'Wave', score: 'Score',
    menu: 'Menu', over: 'Game Over', again: 'Play again', auto: 'Auto-aim', lang: 'AR',
    overStats: (w, k, s) => `You reached wave ${w}, killed ${k} zombies and scored ${s}`,
    waveN: (n) => `Wave ${n}`, clear: 'Wave cleared', boom: 'Boom!',
  },
};
let lang = Q.get('lang') || 'ar';
try { lang = Q.get('lang') || localStorage.getItem('gw3dLang') || 'ar'; } catch (e) { /* storage blocked */ }
if (!TXT[lang]) lang = 'ar';
const T = () => TXT[lang];
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('tHp').textContent = T().hp; $('tWave').textContent = T().wave; $('tScore').textContent = T().score;
  $('tSub').textContent = T().sub; $('tHow').textContent = IS_TOUCH ? T().howTouch : T().howDesk;
  $('btnMenu').textContent = T().menu; document.querySelectorAll('.menuLink').forEach((a) => { a.textContent = '← ' + T().menu; }); $('btnLang').textContent = T().lang; $('btnAuto').textContent = T().auto + ': ' + (autoAim ? '✓' : '✗');
  $('btnStart').textContent = assetsReady ? T().start : T().loading;
  $('btnAgain').textContent = T().again; $('tOver').textContent = T().over;
  try { localStorage.setItem('gw3dLang', lang); } catch (e) { /* private mode */ }
}

// ------------------------------------------------------------------ utils
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
function angDiff(a, b) { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }
const UP = new THREE.Vector3(0, 1, 0);
const WORLD = 35.2; // playable half-size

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
  shot: () => noiseBurst(0.07, 2400, 500, 0.16),
  hit: () => noiseBurst(0.05, 900, 400, 0.10, 'bandpass'),
  die: () => tone(0.35, 150, 45, 0.10),
  boom: () => noiseBurst(0.7, 900, 60, 0.45),
  hurt: () => tone(0.16, 240, 110, 0.10, 'square'),
};

// ------------------------------------------------------------------ renderer / scene
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !IS_TOUCH, powerPreference: 'high-performance' });
let pixelRatio = Math.min(window.devicePixelRatio || 1, IS_TOUCH ? 2 : 1.5);
if (Q.has('pr')) pixelRatio = parseFloat(Q.get('pr'));
renderer.setPixelRatio(pixelRatio);
renderer.shadowMap.enabled = !Q.has('noshadow');
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

const scene = new THREE.Scene();
const FOG = 0x0b121c;
scene.background = new THREE.Color(FOG);
scene.fog = new THREE.FogExp2(FOG, 0.016);

const camera = new THREE.PerspectiveCamera(48, 1, 0.5, 220);

const hemi = new THREE.HemisphereLight(0x7f93c4, 0x2b2b33, 1.0);
scene.add(hemi);
const moon = new THREE.DirectionalLight(0xa9bcff, 1.5);
moon.castShadow = renderer.shadowMap.enabled;
moon.shadow.mapSize.set(IS_TOUCH ? 1024 : 2048, IS_TOUCH ? 1024 : 2048);
const SC = moon.shadow.camera; SC.left = -24; SC.right = 24; SC.top = 24; SC.bottom = -24; SC.near = 1; SC.far = 90;
moon.shadow.bias = -0.0006; moon.shadow.normalBias = 0.04;
scene.add(moon, moon.target);
const MOON_OFF = new THREE.Vector3(-14, 34, 12);

// pool of 3 warm lamp lights that hop to the nearest street lamps
const lampLights = [];
for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffc678, 0, 15, 1.6); scene.add(l); lampLights.push(l); }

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
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ map: makeGroundTexture(), roughness: 1, metalness: 0 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

function radialTexture(inner, outer) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'); const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const dirt = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), new THREE.MeshBasicMaterial({ map: radialTexture('rgba(70,56,40,.85)', 'rgba(70,56,40,0)'), transparent: true, depthWrite: false }));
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
let assetsReady = false, autoAim = IS_TOUCH || Q.has('auto');
const A = { zombie: null, player: null, props: {}, lamps: [] };
const PROP_COLLIDERS = { // local (x, z, r) in metres
  Prop_Tombstone: [[0, 0, 0.5]], Prop_Obelisk: [[0, 0, 0.5]], Prop_Urn: [[0, 0, 0.45]], Prop_Ledger: [[0, 0.7, 0.5], [0, -0.3, 0.5]], Prop_TombstoneBroken: [[0, 0, 0.5]],
  Prop_DeadTree: [[0, 0, 0.34]], Prop_Crate: [[0, 0, 0.62]], Prop_Barrel: [[0, 0, 0.38]], Prop_BarrelToxic: [[0, 0, 0.38]],
  Prop_Car: [[0, -1.35, 1.05], [0, 0, 1.05], [0, 1.35, 1.05]], Prop_Lamp: [[0, 0, 0.2]],
  Prop_Rock1: [[0, 0, 0.8]], Prop_Rock2: [[0, 0, 0.5]], Prop_Fence: [[-0.9, 0, 0.35], [0, 0, 0.35], [0.9, 0, 0.35]],
  Prop_Crypt: [[-1.15, -0.8, 1.0], [0, -0.8, 1.0], [1.15, -0.8, 1.0], [-1.15, 0.8, 1.0], [0, 0.8, 1.0], [1.15, 0.8, 1.0]],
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

// ------------------------------------------------------------------ world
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
function addBarrel(x, z) {
  const t = A.props.Prop_BarrelToxic;
  const g = new THREE.Group();
  if (t.lit) { const m = new THREE.Mesh(t.lit, MAT_LIT); m.castShadow = true; g.add(m); }
  if (t.glow) g.add(new THREE.Mesh(t.glow, MAT_GLOW));
  g.position.set(x, 0, z); scene.add(g);
  const c = { x, z, r: 0.4, kind: 'barrel', hp: 3, obj: g, dead: false };
  addCollider(c); barrels.push(c); spots.push({ x, z, r: 1.1 });
}
function buildWorld() {
  // two crypts act as landmarks
  placeStatic('Prop_Crypt', 0, -27, 0, 1.15, { spacing: 4.5 });
  placeStatic('Prop_Crypt', -26, 17, 0.25, 1.0, { spacing: 4 });
  placeStatic('Prop_Crypt', 27, 14, -0.3, 1.0, { spacing: 4 });
  // boundary iron fence (no colliders, the clamp handles the border)
  for (let x = -WORLD - 0.8; x <= WORLD + 0.8; x += 2.1) { placeStatic('Prop_Fence', x, -WORLD - 0.8, 0, 1, { collide: false }); placeStatic('Prop_Fence', x, WORLD + 0.8, 0, 1, { collide: false }); }
  for (let z = -WORLD - 0.8; z <= WORLD + 0.8; z += 2.1) { placeStatic('Prop_Fence', -WORLD - 0.8, z, Math.PI / 2, 1, { collide: false }); placeStatic('Prop_Fence', WORLD + 0.8, z, Math.PI / 2, 1, { collide: false }); }
  // fixed wrecks
  for (const [x, z, yaw] of [[-14, 10, 0.4], [15, 12, -1.2], [-20, -8, 1.9], [23, -10, 0.2], [4, 26, 1.3]]) placeStatic('Prop_Car', x, z, yaw, 1, { spacing: 3.2 });
  // lamps
  for (const [x, z] of [[-10, 0], [10, -2], [0, 12], [-8, -14], [12, -16], [-22, 4], [20, 2], [-4, 27], [14, 26], [-30, -24], [30, -24], [0, -16]]) placeStatic('Prop_Lamp', x, z, rr(0, 6.28), 1, { spacing: 1.6 });
  // supply clusters
  for (const [x, z] of [[-18, -18], [18, -20], [-30, 8], [30, 0], [-8, 20], [8, 17], [-24, 30], [24, 30]]) {
    for (let i = 0; i < 3; i++) placeStatic('Prop_Crate', x + rr(-1.6, 1.6), z + rr(-1.6, 1.6), rr(0, 6.28), rr(0.9, 1.1), { spacing: 1.2 });
    addBarrel(x + 2.4, z + 0.4);
    placeStatic('Prop_Barrel', x - 2.2, z + 0.6, 0, 1, { spacing: 1 });
  }
  // graveyards
  const yards = [[-34, -9, -22, -3], [9, 33, -22, -3], [-34, -12, 6, 33], [10, 32, 22, 33]];
  for (const [x0, x1, z0, z1] of yards) {
    for (let x = x0; x <= x1; x += 3.4) for (let z = z0; z <= z1; z += 3.6) {
      const px = x + rr(-0.6, 0.6), pz = z + rr(-0.6, 0.6);
      if (Math.hypot(px, pz) < 7 || !spotFree(px, pz, 1.2) || rng() < 0.28) continue;
      const k = rng(); const type = k < 0.38 ? 'Prop_Tombstone' : k < 0.52 ? 'Prop_Obelisk' : k < 0.66 ? 'Prop_Urn' : k < 0.82 ? 'Prop_Ledger' : 'Prop_TombstoneBroken';
      placeStatic(type, px, pz, rr(-0.22, 0.22), rr(0.9, 1.15), { spacing: 1.0 });
    }
  }
  // dead trees inside + a thick ring outside the fence
  let n = 0, guard = 0;
  while (n < 34 && guard++ < 600) { const x = rr(-33, 33), z = rr(-33, 33); if (Math.hypot(x, z) < 9 || !spotFree(x, z, 1.4)) continue; placeStatic('Prop_DeadTree', x, z, rr(0, 6.28), rr(0.9, 1.4), { spacing: 1.2 }); n++; }
  for (let i = 0; i < 90; i++) { const a = rng() * Math.PI * 2, d = rr(40, 52); const x = Math.cos(a) * d * 1.05, z = Math.sin(a) * d * 1.05; if (Math.max(Math.abs(x), Math.abs(z)) < 38) continue; placeStatic('Prop_DeadTree', x, z, rr(0, 6.28), rr(1.0, 1.7), { collide: false }); }
  // rocks
  n = 0; guard = 0;
  while (n < 26 && guard++ < 600) { const x = rr(-34, 34), z = rr(-34, 34); if (Math.hypot(x, z) < 8 || !spotFree(x, z, 1.2)) continue; placeStatic(rng() < 0.5 ? 'Prop_Rock1' : 'Prop_Rock2', x, z, rr(0, 6.28), rr(0.8, 1.3), { spacing: 1.0 }); n++; }
  scene.add(bakeStatic(staticParts));
}

// ------------------------------------------------------------------ game state
const S = { running: false, over: false, hp: 100, score: 0, kills: 0, wave: 0, toSpawn: 0, spawnT: 0, interT: 0, shake: 0, t: 0, hurtT: 0 };
const zombies = []; const corpses = [];
let player = null;
const keys = new Set();
const input = { mx: 0, mz: 0, ax: 0, az: 1, firing: false, manualAimT: 0 };
const camTarget = new THREE.Vector3();

function makePlayer() {
  const obj = A.playerProto.clone(true);
  const mixer = new THREE.AnimationMixer(obj);
  const acts = {}; for (const c of A.playerClips) acts[c.name] = mixer.clipAction(c);
  acts.Idle.play(); acts.Run.setEffectiveWeight(0).play(); acts.Walk.setEffectiveWeight(0).play();
  const rifle = obj.getObjectByName('P_Rifle'); rifle.userData.base = rifle.position.clone();
  const muzzle = obj.getObjectByName('P_Muzzle');
  const spot = new THREE.SpotLight(0xfff0cc, 140, 24, 0.5, 0.7, 1.4);
  spot.position.set(0, 1.5, 0.2); const tgt = new THREE.Object3D(); tgt.position.set(0, 0.2, 9); obj.add(spot, tgt); spot.target = tgt;
  const flash = new THREE.PointLight(0xffb347, 0, 9, 2); flash.position.set(0, 1.3, 0.9); obj.add(flash);
  scene.add(obj);
  const blob = new THREE.Mesh(blobGeo, blobMat); blob.scale.set(1.5, 1, 1.5); blob.position.y = 0.03; scene.add(blob);
  return { obj, mixer, acts, rifle, muzzle, flash, blob, x: 0, z: 0, yaw: 0, speed: 0, cd: 0, recoil: 0, flashT: 0, r: 0.45, anim: 'Idle' };
}
function setPlayerAnim(p, name, ts = 1) {
  if (p.anim !== name) {
    for (const k of ['Idle', 'Run', 'Walk']) p.acts[k].setEffectiveWeight(k === name ? 1 : 0);
    p.anim = name;
  }
  p.acts[name].timeScale = ts;
}

const ZTYPES = {
  walker: { hp: 3, speed: 1.7, r: 0.5, dmg: 8, score: 10, scale: 1.0, anim: 1.0 },
  runner: { hp: 2, speed: 3.6, r: 0.45, dmg: 6, score: 15, scale: 0.92, anim: 1.9 },
  brute: { hp: 12, speed: 1.15, r: 0.85, dmg: 20, score: 60, scale: 1.55, anim: 0.85 },
};
function spawnZombie(type) {
  const T0 = ZTYPES[type];
  let x, z, tries = 0;
  do {
    const a = Math.random() * Math.PI * 2, d = 20 + Math.random() * 8;
    x = clamp(player.x + Math.cos(a) * d, -WORLD, WORLD); z = clamp(player.z + Math.sin(a) * d, -WORLD, WORLD);
  } while (Math.hypot(x - player.x, z - player.z) < 16 && ++tries < 8);
  const variant = type === 'brute' ? 3 : type === 'runner' ? 2 : 1 + Math.floor(Math.random() * 2) - (Math.random() < 0.4 ? 1 : 0);
  const obj = ZPROTO[clamp(variant, 0, ZPROTO.length - 1)].clone(true);
  obj.scale.setScalar(T0.scale * (0.95 + Math.random() * 0.1)); obj.rotation.order = 'YXZ';
  const mixer = new THREE.AnimationMixer(obj);
  const acts = {}; for (const c of A.zombieClips) acts[c.name] = mixer.clipAction(c);
  acts.Walk.play(); acts.Walk.time = Math.random() * 1.0; acts.Attack.setEffectiveWeight(0).play(); acts.Idle.setEffectiveWeight(0).play();
  scene.add(obj);
  const blob = new THREE.Mesh(blobGeo, blobMat); blob.scale.set(T0.scale * 1.5, 1, T0.scale * 1.5); blob.position.y = 0.03; scene.add(blob);
  const z0 = { obj, mixer, acts, blob, type, def: T0, hp: T0.hp, x, z, yaw: 0, state: 'walk', atkT: 0, deadT: 0, wob: Math.random() * 6, r: T0.r };
  acts.Walk.timeScale = T0.anim;
  zombies.push(z0);
}
function setZState(zb, st) {
  if (zb.state === st) return; zb.state = st;
  zb.acts.Walk.setEffectiveWeight(st === 'walk' ? 1 : 0); zb.acts.Attack.setEffectiveWeight(st === 'attack' ? 1 : 0);
  if (st === 'attack') { zb.acts.Attack.reset().play(); zb.atkT = 0; }
}

// ---- debris particles (instanced)
const MAXP = 160;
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

// ---- bullets (pooled tracers)
const MAXB = 48; const bullets = [];
const tracerGeo = new THREE.BoxGeometry(0.05, 0.05, 1.1).translate(0, 0, -0.55);
const tracerMat = new THREE.MeshBasicMaterial({ color: 0xffe59a, toneMapped: false });
for (let i = 0; i < MAXB; i++) { const m = new THREE.Mesh(tracerGeo, tracerMat); m.visible = false; scene.add(m); bullets.push({ m, on: false, x: 0, z: 0, y: 1.1, dx: 0, dz: 0, life: 0 }); }
function fireBullet() {
  const b = bullets.find((q) => !q.on); if (!b) return;
  player.muzzle.getWorldPosition(tmpV);
  const sp = (Math.random() - 0.5) * 0.06, c = Math.cos(sp), s = Math.sin(sp);
  const dx = input.ax * c - input.az * s, dz = input.ax * s + input.az * c;
  b.on = true; b.life = 0.75; b.x = tmpV.x; b.z = tmpV.z; b.y = tmpV.y; b.dx = dx; b.dz = dz; b.m.visible = true;
  b.m.rotation.y = Math.atan2(dx, dz) + Math.PI; // tracer is built along -Z
  b.m.position.set(b.x, b.y, b.z);
  player.recoil = 1; player.flashT = 0.05; player.flash.intensity = 14; S.shake = Math.min(0.35, S.shake + 0.05);
  sfx.shot();
}
function segHit(ax, az, bx, bz, cx, cz, r) {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz; let t = l2 > 0 ? ((cx - ax) * dx + (cz - az) * dz) / l2 : 0; t = clamp(t, 0, 1);
  const px = ax + dx * t - cx, pz = az + dz * t - cz; return px * px + pz * pz <= r * r ? t : -1;
}
function updateBullets(dt) {
  for (const b of bullets) {
    if (!b.on) continue;
    const sp = 40 * dt, nx = b.x + b.dx * sp, nz = b.z + b.dz * sp;
    let best = -1, bz = null, bb = null;
    for (const z of zombies) { if (z.state === 'dead') continue; const t = segHit(b.x, b.z, nx, nz, z.x, z.z, z.r + 0.05); if (t >= 0 && (best < 0 || t < best)) { best = t; bz = z; } }
    for (const q of barrels) { if (q.dead) continue; const t = segHit(b.x, b.z, nx, nz, q.x, q.z, q.r + 0.05); if (t >= 0 && (best < 0 || t < best)) { best = t; bz = null; bb = q; } }
    let hitStatic = false;
    if (best < 0) nearColliders(nx, nz, 1.5, (c) => { if (!c.dead && c.kind !== 'barrel' && (nx - c.x) ** 2 + (nz - c.z) ** 2 < c.r * c.r) hitStatic = true; });
    if (bz) { damageZombie(bz, 1, b.dx, b.dz); b.on = false; }
    else if (bb) { bb.hp--; burst(bb.x, 1, bb.z, 5, 0x7dff4f, 2, 2); sfx.hit(); if (bb.hp <= 0) explodeBarrel(bb); b.on = false; }
    else if (hitStatic || (b.life -= dt) <= 0 || Math.abs(nx) > WORLD + 3 || Math.abs(nz) > WORLD + 3) { if (hitStatic) burst(nx, b.y, nz, 3, 0xcfd3d8, 2, 2); b.on = false; }
    else { b.x = nx; b.z = nz; b.m.position.set(b.x, b.y, b.z); }
    if (!b.on) b.m.visible = false;
  }
}
function explodeBarrel(q) {
  q.dead = true; scene.remove(q.obj); sfx.boom();
  burst(q.x, 0.8, q.z, 40, 0x7dff4f, 9, 7); burst(q.x, 0.8, q.z, 16, 0xffb347, 7, 6);
  S.shake = 0.9; banner(T().boom, 700);
  for (const z of zombies) if (z.state !== 'dead' && Math.hypot(z.x - q.x, z.z - q.z) < 6) damageZombie(z, 9, z.x - q.x, z.z - q.z, true);
  for (const o of barrels) if (!o.dead && o !== q && Math.hypot(o.x - q.x, o.z - q.z) < 5) { o.hp = 0; setTimeout(() => !o.dead && explodeBarrel(o), 140); }
  if (Math.hypot(player.x - q.x, player.z - q.z) < 3.2) hurtPlayer(15);
  const l = player.flash; l.position.set(q.x - player.x, 2, q.z - player.z); // quick flash reuse
  setTimeout(() => l.position.set(0, 1.3, 0.9), 90);
}
function damageZombie(z, dmg, dx, dz, quiet) {
  z.hp -= dmg; const l = Math.hypot(dx, dz) || 1;
  z.x += dx / l * 0.18; z.z += dz / l * 0.18;
  burst(z.x, 1.1, z.z, 4, 0x6e1014, 2.5, 2.5); if (!quiet) sfx.hit();
  if (z.hp <= 0 && z.state !== 'dead') killZombie(z);
}
function killZombie(z) {
  z.state = 'dead'; z.deadT = 0; z.acts.Walk.paused = true; z.acts.Attack.paused = true;
  S.kills++; S.score += z.def.score; sfx.die(); burst(z.x, 1, z.z, 14, 0x5f7a42, 4, 4);
  corpses.push(z);
  if (corpses.length > 14) { const old = corpses.shift(); removeZombie(old); }
  updateHud();
}
function removeZombie(z) { scene.remove(z.obj); scene.remove(z.blob); const i = zombies.indexOf(z); if (i >= 0) zombies.splice(i, 1); }
function hurtPlayer(d) {
  if (S.over) return; S.hp = Math.max(0, S.hp - d); S.hurtT = 0.35; S.shake = Math.min(0.6, S.shake + 0.25); sfx.hurt();
  $('hurt').style.opacity = '1'; updateHud();
  if (S.hp <= 0) gameOver();
}

// ------------------------------------------------------------------ HUD
let bannerTimer = 0;
function banner(txt, ms = 1800) { const b = $('banner'); b.textContent = txt; b.classList.add('show'); clearTimeout(bannerTimer); bannerTimer = setTimeout(() => b.classList.remove('show'), ms); }
function updateHud() {
  $('hpNum').textContent = Math.ceil(S.hp); $('hpFill').style.transform = `scaleX(${S.hp / 100})`;
  $('wave').textContent = S.wave; $('score').textContent = S.score;
}

// ------------------------------------------------------------------ waves
function startWave(n) {
  S.wave = n; S.toSpawn = Math.min(6 + n * 3, 42); S.spawnT = 0; S.interT = 0; S.brutes = n % 3 === 0 ? 1 + Math.floor(n / 3) : 0; updateHud(); banner(T().waveN(n));
}
function updateWaves(dt) {
  const alive = zombies.filter((z) => z.state !== 'dead').length;
  if (S.toSpawn > 0 || S.brutes > 0) {
    S.spawnT -= dt;
    if (S.spawnT <= 0 && alive < 30) {
      S.spawnT = Math.max(0.35, 0.9 - S.wave * 0.04);
      if (S.brutes > 0) { spawnZombie('brute'); S.brutes--; }
      else { spawnZombie(S.wave >= 2 && Math.random() < Math.min(0.12 + S.wave * 0.04, 0.4) ? 'runner' : 'walker'); S.toSpawn--; }
    }
  } else if (alive === 0 && !S.over) {
    if (S.interT === 0) { banner(T().clear, 1600); S.hp = Math.min(100, S.hp + 25); updateHud(); }
    S.interT += dt; if (S.interT > 3.2) startWave(S.wave + 1);
  }
}

// ------------------------------------------------------------------ main update
function nearestZombie(maxD, dirX, dirZ, coneCos) {
  let best = null, bd = maxD * maxD;
  for (const z of zombies) {
    if (z.state === 'dead') continue;
    const dx = z.x - player.x, dz = z.z - player.z, d2 = dx * dx + dz * dz; if (d2 > bd) continue;
    if (coneCos !== undefined) { const l = Math.sqrt(d2) || 1; if ((dx * dirX + dz * dirZ) / l < coneCos) continue; }
    bd = d2; best = z;
  }
  return best;
}
function updatePlayer(dt) {
  const p = player;
  let mx = input.mx, mz = input.mz;
  if (keys.has('KeyW') || keys.has('ArrowUp')) mz -= 1; if (keys.has('KeyS') || keys.has('ArrowDown')) mz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1; if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
  const spd = 5.4; p.x += mx * spd * dt; p.z += mz * spd * dt; pushOut(p, p.r);
  p.speed = ml > 1 ? 1 : ml;
  // aim
  let firing = input.firing;
  input.manualAimT -= dt;
  if (autoAim && input.manualAimT <= 0) {
    const t = nearestZombie(15);
    if (t) { const dx = t.x - p.x, dz = t.z - p.z, l = Math.hypot(dx, dz) || 1; input.ax = dx / l; input.az = dz / l; firing = true; }
    else if (ml > 0.2) { input.ax = mx / ml; input.az = mz / ml; }
  } else if (input.assist && firing) { // gentle snap to a zombie near the aim cone
    const t = nearestZombie(16, input.ax, input.az, 0.975);
    if (t) { const dx = t.x - p.x, dz = t.z - p.z, l = Math.hypot(dx, dz) || 1; input.ax = lerp(input.ax, dx / l, 0.5); input.az = lerp(input.az, dz / l, 0.5); const q = Math.hypot(input.ax, input.az) || 1; input.ax /= q; input.az /= q; }
  }
  const want = Math.atan2(input.ax, input.az);
  p.yaw += angDiff(p.yaw, want) * Math.min(1, dt * 16);
  p.obj.position.set(p.x, 0, p.z); p.obj.rotation.y = p.yaw; p.blob.position.x = p.x; p.blob.position.z = p.z;
  if (p.speed > 0.6) setPlayerAnim(p, 'Run', 0.9 + p.speed * 0.25); else if (p.speed > 0.05) setPlayerAnim(p, 'Walk', 1.0); else setPlayerAnim(p, 'Idle', 1);
  p.mixer.update(dt);
  // fire
  p.cd -= dt;
  if (firing && p.cd <= 0) { p.cd = 0.115; fireBullet(); }
  p.recoil = Math.max(0, p.recoil - dt * 14);
  p.rifle.position.z = p.rifle.userData.base.z - p.recoil * 0.07;
  if (p.flashT > 0) { p.flashT -= dt; if (p.flashT <= 0) p.flash.intensity = 0; }
}
function updateZombies(dt) {
  const p = player;
  for (const z of zombies) {
    if (z.state === 'dead') {
      z.deadT += dt; z.obj.rotation.x = -Math.min(1.5, z.deadT * 5.5);
      if (z.deadT > 3) z.obj.position.y = -Math.min(0.5, (z.deadT - 3) * 0.2);
      z.blob.material.opacity = 1; z.mixer.update(0); continue;
    }
    const dx = p.x - z.x, dz = p.z - z.z, d = Math.hypot(dx, dz) || 1;
    const reach = z.r + p.r + 0.35;
    z.wob += dt * 1.7;
    if (d < reach) {
      setZState(z, 'attack');
      z.atkT += dt;
      if (z.atkT > 0.42) { z.atkT = -0.5; hurtPlayer(z.def.dmg); }
    } else {
      setZState(z, 'walk');
      const sx = dx / d, sz = dz / d, side = Math.sin(z.wob) * 0.25;
      z.x += (sx - sz * side) * z.def.speed * dt; z.z += (sz + sx * side) * z.def.speed * dt;
    }
    const want = Math.atan2(dx, dz); z.yaw += angDiff(z.yaw, want) * Math.min(1, dt * 7);
    z.obj.rotation.y = z.yaw;
  }
  // separation + obstacles
  for (let i = 0; i < zombies.length; i++) {
    const a = zombies[i]; if (a.state === 'dead') continue;
    for (let j = i + 1; j < zombies.length; j++) {
      const b = zombies[j]; if (b.state === 'dead') continue;
      const dx = b.x - a.x, dz = b.z - a.z, min = (a.r + b.r) * 0.9, d2 = dx * dx + dz * dz;
      if (d2 < min * min && d2 > 1e-6) { const d = Math.sqrt(d2), k = (min - d) / d * 0.5; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k; }
    }
    const dxp = a.x - p.x, dzp = a.z - p.z, minp = a.r + p.r - 0.05, dp2 = dxp * dxp + dzp * dzp;
    if (dp2 < minp * minp && dp2 > 1e-6) { const d = Math.sqrt(dp2), k = (minp - d) / d; a.x += dxp * k; a.z += dzp * k; }
    pushOut(a, a.r);
  }
  for (const z of zombies) {
    z.obj.position.x = z.x; z.obj.position.z = z.z; z.blob.position.x = z.x; z.blob.position.z = z.z;
    if (z.state !== 'dead') z.mixer.update(dt * (z.state === 'walk' ? 1 : 1));
  }
  // corpses cleanup
  for (let i = corpses.length - 1; i >= 0; i--) if (corpses[i].deadT > 7) { removeZombie(corpses[i]); corpses.splice(i, 1); }
}
function updateCamera(dt) {
  const aspect = innerWidth / innerHeight; camera.aspect = aspect;
  const dist = aspect < 1 ? 21 : 15.5;
  camTarget.set(player.x, 0, player.z + 1.2);
  const goal = new THREE.Vector3(camTarget.x, dist * 0.84, camTarget.z + dist * 0.56);
  camera.position.lerp(goal, 1 - Math.exp(-dt * 7));
  S.shake = Math.max(0, S.shake - dt * 1.8);
  if (S.shake > 0) camera.position.add(tmpV.set((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake * 0.6, (Math.random() - 0.5) * S.shake));
  camera.lookAt(camTarget); camera.updateProjectionMatrix();
  moon.position.copy(camTarget).add(MOON_OFF); moon.target.position.copy(camTarget);
}
let lampT = 0;
function updateLamps(dt) {
  lampT -= dt; if (lampT > 0) return; lampT = 0.4;
  const sorted = lampPos.map((l) => ({ l, d: (l.x - player.x) ** 2 + (l.z - player.z) ** 2 })).sort((a, b) => a.d - b.d);
  for (let i = 0; i < lampLights.length; i++) { const s = sorted[i]; if (s && s.d < 30 * 30) { lampLights[i].position.copy(s.l); lampLights[i].intensity = 55; } else lampLights[i].intensity = 0; }
}

// ------------------------------------------------------------------ game flow
function resetGame() {
  for (const z of [...zombies]) removeZombie(z); corpses.length = 0;
  for (const b of bullets) { b.on = false; b.m.visible = false; }
  for (const q of barrels) if (q.dead) { q.dead = false; q.hp = 3; scene.add(q.obj); }
  if (!player) player = makePlayer();
  player.x = 0; player.z = 4; player.yaw = Math.PI; input.ax = 0; input.az = -1;
  Object.assign(S, { hp: 100, score: 0, kills: 0, over: false, shake: 0, interT: 0 });
  startWave(1);
}
function startGame() {
  unlockAudio(); $('start').classList.add('hidden'); $('over').classList.add('hidden');
  resetGame(); S.running = true;
}
function gameOver() {
  S.over = true; S.running = false; sfx.die();
  $('overStats').textContent = T().overStats(S.wave, S.kills, S.score); $('over').classList.remove('hidden');
}

// ------------------------------------------------------------------ input
addEventListener('keydown', (e) => { keys.add(e.code); if (e.code === 'Space') { input.firing = true; e.preventDefault(); } if (S.running) unlockAudio(); });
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

$('btnStart').addEventListener('click', () => { if (assetsReady) startGame(); });
$('btnAgain').addEventListener('click', startGame);
if (/\/3d\/(index\.html)?$/.test(location.pathname)) { $('btnMenu').style.display = ''; document.querySelectorAll('.menuLink').forEach((a) => { a.style.display = ''; }); } // only when served beside the 2D game
$('btnLang').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; applyLang(); });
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
  if (S.running && player) { updatePlayer(dt); updateZombies(dt); updateBullets(dt); updateWaves(dt); }
  else if (player) { player.mixer.update(dt); updateZombies(dt); }
  if (S.hurtT > 0) { S.hurtT -= dt; if (S.hurtT <= 0) $('hurt').style.opacity = '0'; }
  updateParts(dt);
  if (player) { updateCamera(dt); updateLamps(dt); }
  else { camera.position.set(0, 18, 14); camera.lookAt(0, 0, 0); }
  renderer.render(scene, camera);
  fpsAcc += dt; fpsN++;
  if (fpsAcc >= 2) {
    const fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; fpsShow = fps;
    if ($('fps').style.display === 'block') $('fps').textContent = `${fps.toFixed(0)} fps · calls ${renderer.info.render.calls} · tris ${(renderer.info.render.triangles / 1000).toFixed(0)}k · z ${zombies.length}`;
    if (S.running && fps < 34 && qLevel < 2) { // adaptive: lower resolution first, then drop shadows
      qLevel++; if (qLevel === 1) { pixelRatio = Math.max(1, pixelRatio * 0.75); renderer.setPixelRatio(pixelRatio); resize(); }
      else { moon.castShadow = false; renderer.shadowMap.enabled = false; scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; }); }
    }
  }
}
if (Q.has('debug')) $('fps').style.display = 'block';

// debug / test hook
window.__gw = {
  S, zombies, get player() { return player; }, input, camera, renderer, scene,
  spawn: (n = 5, t = 'walker') => { for (let i = 0; i < n; i++) spawnZombie(t); },
  stats: () => ({ fps: fpsShow, calls: renderer.info.render.calls, tris: renderer.info.render.triangles, zombies: zombies.length, hp: S.hp, wave: S.wave, kills: S.kills, score: S.score }),
};

(async function boot() {
  applyLang(); $('btnStart').disabled = true;
  try {
    await loadAssets(); buildWorld(); player = makePlayer(); player.z = 4;
    assetsReady = true; $('btnStart').disabled = false; applyLang();
    if (Q.has('autostart')) startGame();
  } catch (err) {
    console.error(err); $('btnStart').textContent = 'Error: ' + (err && err.message || err);
  }
  frame();
})();
