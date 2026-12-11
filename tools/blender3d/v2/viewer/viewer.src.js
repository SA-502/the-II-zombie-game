// Gravewave contact-sheet viewer: renders GLB models with the game's own look (ACES, hemi+sun, shadows, vertex colours).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

const Q = new URLSearchParams(location.search);
const cfg = JSON.parse(decodeURIComponent(Q.get('cfg') || '{}'));
// cfg: {glb, mode:'props'|'chars', names:[...], cols, tile:[w,h], view:'iso'|'front'|'top'|'side', hour, tiles:[{label, show:[regex], clip, t, yaw}], bg}
const W = cfg.tile?.[0] || 420, H = cfg.tile?.[1] || 340, cols = cfg.cols || 4;

const MAT_LIT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0.05 });
const MAT_GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const isGlow = (m) => m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.01;
function paint(geom, c) { const n = geom.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geom.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
// SAME as the game's collect(): keeps COLOR_0 (baked AO/gradient) when present
function collect(meshes, relFn) {
  const lit = [], glow = [];
  for (const m of meshes) {
    const g = m.geometry.clone(); const hasCol = !!g.attributes.color;
    let col = null;
    if (hasCol) { const a = g.attributes.color; col = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { col[i * 3] = a.getX(i); col[i * 3 + 1] = a.getY(i); col[i * 3 + 2] = a.getZ(i); } }
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(relFn(m)); const mat = m.material;
    if (isGlow(mat)) { paint(g, mat.emissive.clone().multiplyScalar(mat.emissiveIntensity ?? 1)); glow.push(g); }
    else if (col) { g.setAttribute('color', new THREE.BufferAttribute(col, 3)); lit.push(g); }
    else { paint(g, mat.color.clone()); lit.push(g); }
  }
  return { lit: lit.length ? mergeGeometries(lit, false) : null, glow: glow.length ? mergeGeometries(glow, false) : null };
}

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
const rows = 1; // set later
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setScissorTest(true);
document.body.style.margin = '0'; document.body.style.background = '#111';
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const bg = new THREE.Color(cfg.bg || 0x93b0c4); scene.background = bg;
const hemi = new THREE.HemisphereLight(0xcfe0f0, 0x55503f, 1.7); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff6e4, 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
const SC = sun.shadow.camera; SC.left = -8; SC.right = 8; SC.top = 8; SC.bottom = -8; SC.near = 1; SC.far = 80; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
sun.position.set(-14, 26, 12); scene.add(sun, sun.target);
if (cfg.night) { scene.background = new THREE.Color(0x0b121c); hemi.color.set(0x7f93c4); hemi.groundColor.set(0x2b2b33); hemi.intensity = 1.0; sun.color.set(0xa9bcff); sun.intensity = 1.5; renderer.toneMappingExposure = 1.25; }
// game ground look
const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g2 = cv.getContext('2d'); g2.fillStyle = '#3b4a35'; g2.fillRect(0, 0, 128, 128);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 800; i++) { const v = rnd(); g2.fillStyle = v < .45 ? 'rgba(22,32,20,.35)' : v < .8 ? 'rgba(84,104,66,.3)' : 'rgba(98,80,56,.25)'; g2.fillRect(rnd() * 128, rnd() * 128, 1 + rnd() * 3, 1 + rnd() * 4); }
const gt = new THREE.CanvasTexture(cv); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(30, 30); gt.colorSpace = THREE.SRGBColorSpace;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: gt, roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

const loader = new GLTFLoader();
const gltf = await new Promise((res, rej) => loader.load(cfg.glb, res, undefined, rej));
gltf.scene.updateMatrixWorld(true);
const mixers = [];
const tiles = []; // {obj, label, bbox}

if ((cfg.mode || 'props') === 'props') {
  for (const node of gltf.scene.children) {
    if (!/^(Prop_|W_)/.test(node.name)) continue;
    if (cfg.names?.length && !cfg.names.some((n) => node.name.includes(n))) continue;
    const inv = new THREE.Matrix4().copy(node.matrixWorld).invert(); const meshes = []; node.traverse((o) => { if (o.isMesh) meshes.push(o); });
    const { lit, glow } = collect(meshes, (m) => new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    const grp = new THREE.Group();
    if (lit) { const m = new THREE.Mesh(lit, MAT_LIT); m.castShadow = m.receiveShadow = true; grp.add(m); }
    if (glow) grp.add(new THREE.Mesh(glow, MAT_GLOW));
    tiles.push({ obj: grp, label: node.name.replace(/^(Prop_|W_)/, ''), yaw: cfg.yaw ?? 0 });
  }
} else { // chars: each tile = scene clone showing only meshes matching regexes, posed from a clip
  const specs = cfg.tiles || [{ label: 'all', show: ['.*'] }];
  for (const sp of specs) {
    const root = SkeletonUtils.clone(gltf.scene);
    const res = (sp.show || ['.*']).map((r) => new RegExp(r));
    root.traverse((o) => { if (o.isMesh || o.isSkinnedMesh) o.visible = res.some((r) => r.test(o.name)); if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } });
    if (sp.clip) { const clip = gltf.animations.find((a) => a.name === sp.clip); if (clip) { const mx = new THREE.AnimationMixer(root); const act = mx.clipAction(clip); act.play(); mx.setTime(sp.t ?? 0); } else console.warn('no clip', sp.clip, 'have', gltf.animations.map((a) => a.name)); }
    root.updateMatrixWorld(true);
    tiles.push({ obj: root, label: sp.label, yaw: sp.yaw ?? cfg.yaw ?? 0 });
  }
}
const n = tiles.length, nrows = Math.ceil(n / cols);
renderer.setSize(W * cols, H * nrows); renderer.setPixelRatio(1);
const labels = [];
for (const t of tiles) {
  scene.add(t.obj);
  t.obj.rotation.y = t.yaw * Math.PI / 180; t.obj.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(t.obj, true); if (bb.isEmpty()) bb.set(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 2, 1));
  t.bb = bb; t.obj.visible = false;
}
const cam = new THREE.PerspectiveCamera(36, W / H, 0.1, 400);
const dirOf = { iso: new THREE.Vector3(0.55, 0.62, 0.95), front: new THREE.Vector3(0, 0.22, 1), side: new THREE.Vector3(1, 0.22, 0), top: new THREE.Vector3(0.001, 1, 0.12), back: new THREE.Vector3(0.4, 0.5, -1) };
const view = cfg.view || 'iso';
tiles.forEach((t, i) => {
  const cx = i % cols, cy = Math.floor(i / cols);
  t.obj.visible = true;
  const c = t.bb.getCenter(new THREE.Vector3()), s = t.bb.getSize(new THREE.Vector3()); const R = Math.max(0.6, s.length() * 0.5);
  const d = (cfg.views?.[i] && dirOf[cfg.views[i]]) || dirOf[view];
  cam.position.copy(c).addScaledVector(d.clone().normalize(), R / Math.sin(THREE.MathUtils.degToRad(cam.fov / 2)) * 1.05); cam.lookAt(c); cam.updateMatrixWorld();
  sun.position.set(c.x - 10, c.y + 22, c.z + 10); sun.target.position.copy(c); sun.target.updateMatrixWorld();
  const e = Math.max(4, R * 1.8); SC.left = -e; SC.right = e; SC.top = e; SC.bottom = -e; SC.updateProjectionMatrix();
  ground.position.set(c.x, 0, c.z);
  renderer.setViewport(cx * W, (nrows - 1 - cy) * H, W, H); renderer.setScissor(cx * W, (nrows - 1 - cy) * H, W, H);
  renderer.render(scene, cam);
  t.obj.visible = false;
  labels.push({ x: cx * W + 6, y: cy * H + 4, text: `${t.label}  ${s.x.toFixed(1)}×${s.z.toFixed(1)}×${s.y.toFixed(1)}m` });
});
for (const l of labels) { const d = document.createElement('div'); d.textContent = l.text; d.style.cssText = `position:absolute;left:${l.x}px;top:${l.y}px;font:12px monospace;color:#fff;background:#0009;padding:1px 4px`; document.body.appendChild(d); }
window.__done = true; window.__info = { tiles: tiles.map((t) => ({ label: t.label, size: t.bb.getSize(new THREE.Vector3()).toArray().map((v) => +v.toFixed(2)), min: t.bb.min.toArray().map((v) => +v.toFixed(2)), max: t.bb.max.toArray().map((v) => +v.toFixed(2)) })), anims: gltf.animations.map((a) => `${a.name}:${a.duration.toFixed(2)}s`) };
