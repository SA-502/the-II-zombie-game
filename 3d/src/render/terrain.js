// Multi-biome seamless Nano Banana terrain textures, 1024px splat shader, and 3D heightfield relief (groundY)
import * as THREE from 'three';
import { mulberry32, clamp } from '../core/utils.js';
import { scene } from './pipeline.js';

let groundMesh = null;
let waterMeshes = [];
let splatTex = null;
let activeTerrainSpec = null;
let flatZones = [];
let roadSegs = [];

const cachedTex = {};
function loadGroundTile(name) {
  if (cachedTex[name]) return cachedTex[name];
  const loader = new THREE.TextureLoader();
  const tex = loader.load(`textures/ground_${name}.webp`);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 1;
  cachedTex[name] = tex;
  return tex;
}

// Biome layer config using the 4 seamless Nano Banana textures + subtle tint harmony
const BIOME_CFG = {
  camp:        { base: 'desert',  sec: 'grass',  road: 'asphalt', tintBase: 0xd8c9af, tintSec: 0xa2b678, tintRoad: 0x8e9094, hill: 3.6, und: 0.34 },
  najdi:       { base: 'desert',  sec: 'rock',   road: 'asphalt', tintBase: 0xecd8b6, tintSec: 0xd0be9d, tintRoad: 0x7c7f85, hill: 4.4, und: 0.42 },
  wadi:        { base: 'desert',  sec: 'grass',  road: 'desert',  tintBase: 0xe6d2ad, tintSec: 0x9ac074, tintRoad: 0xb6996e, hill: 4.8, und: 0.38 },
  highway:     { base: 'desert',  sec: 'rock',   road: 'asphalt', tintBase: 0xdfc9a2, tintSec: 0xc8b596, tintRoad: 0x74787e, hill: 4.2, und: 0.38 },
  forest:      { base: 'grass',   sec: 'rock',   road: 'desert',  tintBase: 0x9eb27c, tintSec: 0x969185, tintRoad: 0x8c7050, hill: 6.2, und: 0.48 },
  quarry:      { base: 'rock',    sec: 'desert', road: 'desert',  tintBase: 0xc2bcb2, tintSec: 0xb09f84, tintRoad: 0x958b7e, hill: 6.5, und: 0.46 },
  mine_b1:     { base: 'rock',    sec: 'rock',   road: 'rock',    tintBase: 0x625c56, tintSec: 0x4f4a44, tintRoad: 0x7a7166, hill: 0.0, und: 0.0 },
  sector_zero: { base: 'rock',    sec: 'asphalt', road: 'asphalt', tintBase: 0xc8c2b4, tintSec: 0x8d9298, tintRoad: 0x767c84, hill: 5.0, und: 0.32 },
  bunker:      { base: 'asphalt', sec: 'rock',   road: 'asphalt', tintBase: 0x7c848d, tintSec: 0x686e75, tintRoad: 0x8f98a2, hill: 0.0, und: 0.0 },
};

function pointToSegDist(x, z, x1, z1, x2, z2) {
  const vx = x2 - x1, vz = z2 - z1;
  const l2 = vx * vx + vz * vz;
  const t = l2 > 0 ? clamp(((x - x1) * vx + (z - z1) * vz) / l2, 0, 1) : 0;
  return Math.hypot(x - (x1 + vx * t), z - (z1 + vz * t));
}

function smoothstep(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

// Fast deterministic terrain elevation query (player/AI/buildings/clutter all ground cleanly onto this!)
export function groundY(x, z) {
  if (!activeTerrainSpec) return 0;
  const biome = activeTerrainSpec.terrainBiome || 'camp';
  const cfg = BIOME_CFG[biome] || BIOME_CFG.camp;
  if (cfg.hill <= 0 && cfg.und <= 0) return 0;

  // Keep Camp's 44x44m base building grid strictly level
  let flatMul = 1.0;
  if (activeTerrainSpec.id === 'camp') {
    flatMul = Math.min(flatMul, smoothstep(24, 35, Math.max(Math.abs(x), Math.abs(z))));
  }

  // Keep buildings, spawns, portals, exits, and sites level
  for (let i = 0; i < flatZones.length; i++) {
    const f = flatZones[i];
    const d = Math.hypot(x - f.x, z - f.z);
    if (d < f.r2) {
      flatMul = Math.min(flatMul, smoothstep(f.r1, f.r2, d));
      if (flatMul <= 0.001) break;
    }
  }

  // Keep roads & highway approaches smooth and level
  if (flatMul > 0.001) {
    for (let i = 0; i < roadSegs.length; i++) {
      const rd = roadSegs[i];
      const d = pointToSegDist(x, z, rd.x1, rd.z1, rd.x2, rd.z2);
      if (d < rd.r2) {
        flatMul = Math.min(flatMul, smoothstep(rd.r1, rd.r2, d));
      }
    }
  }

  // Gentle organic wilderness undulations
  const n1 = Math.sin(x * 0.052 + z * 0.031) * Math.cos(z * 0.048 - x * 0.027);
  const n2 = Math.sin(x * 0.125 - z * 0.105) * 0.35;
  let y = Math.max(0, (0.18 + (n1 + n2) * 0.38)) * cfg.und * 1.45 * flatMul;

  // Carve recessed river/pond basins so oasis water planes sit inside sculpted earth banks
  for (const wb of activeTerrainSpec.waterBodies || []) {
    let wd = 999;
    if (wb.shape === 'stream') {
      const dx = x - wb.x, dz = z - wb.z;
      const c = Math.cos(wb.yaw || 0), s = Math.sin(wb.yaw || 0);
      const lx = Math.abs(dx * c - dz * s), lz = Math.abs(dx * s + dz * c);
      wd = Math.max(lx - wb.w * 0.45, lz - wb.d * 0.45);
    } else {
      wd = Math.hypot(x - wb.x, z - wb.z) - wb.r * 0.88;
    }
    if (wd < 2.5) {
      y -= (1.0 - smoothstep(-1.2, 2.5, wd)) * 0.28;
    }
  }

  // Sculpt dramatic perimeter ridges, dunes & highland hills outside playable bounds
  const hw = activeTerrainSpec.bounds.hw || 70;
  const hd = activeTerrainSpec.bounds.hd || 70;
  const out = Math.max(0, Math.abs(x) - (hw - 4), Math.abs(z) - (hd - 4));
  if (out > 0) {
    // Allow road corridors out to exits without blocking exits behind tall hills
    let exitClear = 1.0;
    for (const ex of activeTerrainSpec.exits || []) {
      const dEx = Math.hypot(x - ex.x, z - ex.z);
      if (dEx < 18) exitClear = Math.min(exitClear, smoothstep(7, 18, dEx));
    }
    const ramp = smoothstep(0, 18, out);
    const dune = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(x * 0.075 + z * 0.065) * Math.cos(z * 0.08 - x * 0.05));
    y += ramp * cfg.hill * dune * exitClear * (0.55 + 0.45 * flatMul);
  }

  return y;
}

export function clearTerrain() {
  if (groundMesh) {
    scene.remove(groundMesh);
    // Dispose per-region geometry & material only (shared tiles live in cachedTex!)
    if (groundMesh.material) groundMesh.material.dispose();
    if (groundMesh.geometry) groundMesh.geometry.dispose();
    groundMesh = null;
  }
  if (splatTex) {
    splatTex.dispose();
    splatTex = null;
  }
  for (const w of waterMeshes) {
    scene.remove(w);
    if (w.geometry) w.geometry.dispose();
    if (w.material) w.material.dispose();
  }
  waterMeshes = [];
}

export function buildTerrain(spec) {
  clearTerrain();
  activeTerrainSpec = spec;

  // Populate height-flattening zones
  flatZones = [];
  if (spec.spawn) flatZones.push({ x: spec.spawn.x, z: spec.spawn.z, r1: 5, r2: 11 });
  for (const ex of spec.exits || []) flatZones.push({ x: ex.x, z: ex.z, r1: 6, r2: 14 });
  for (const pt of spec.portals || []) flatZones.push({ x: pt.x, z: pt.z, r1: 6, r2: 12 });
  for (const b of spec.buildings || []) flatZones.push({ x: b.x, z: b.z, r1: 11, r2: 18 });
  for (const v of spec.vehicles || []) flatZones.push({ x: v.x, z: v.z, r1: 4.5, r2: 9 });
  roadSegs = (spec.roads || []).map((rd) => ({
    x1: rd.x1, z1: rd.z1, x2: rd.x2, z2: rd.z2,
    r1: (rd.w || 6) * 0.55 + 2.5,
    r2: (rd.w || 6) * 0.55 + 8.5,
  }));

  const biome = spec.terrainBiome || 'camp';
  const cfg = BIOME_CFG[biome] || BIOME_CFG.camp;
  const isUnder = biome === 'bunker' || biome === 'mine_b1';
  const sizeM = spec.bounds.shape === 'rect' ? Math.max(spec.bounds.hw, spec.bounds.hd) * 2 + 84 : (spec.bounds.radius || 75) * 2 + 84;

  // Load 4 seamless ground textures (reused globally across region changes)
  const texBase = loadGroundTile(cfg.base);
  const texSec = loadGroundTile(cfg.sec);
  const texRoad = loadGroundTile(cfg.road);
  const texRock = loadGroundTile('rock');
  const tileMeters = biome === 'bunker' ? 5.5 : 8.5;

  // Build 512x512 regional RGBA splat map:
  // R = secondary biome (grass/meadow/rock), G = asphalt/concrete road, B = worn dirt trail / camp dust, A = road lane lines
  const SIZ = 512;
  const cv = document.createElement('canvas');
  cv.width = cv.height = SIZ;
  const ctx = cv.getContext('2d');
  const r = mulberry32(spec.seed || 101);

  ctx.clearRect(0, 0, SIZ, SIZ);
  ctx.fillStyle = 'rgba(0,0,0,1)';
  ctx.fillRect(0, 0, SIZ, SIZ);

  const toPx = (wx, wz) => [((wx / sizeM) + 0.5) * SIZ, ((wz / sizeM) + 0.5) * SIZ];
  const scPx = (m) => (m / sizeM) * SIZ;

  // Paint secondary biome clusters in Red channel via additive blending so roads/trails composite cleanly later
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const secDensity = biome === 'camp' ? 140 : biome === 'wadi' ? 190 : biome === 'forest' ? 160 : 95;
  for (let i = 0; i < secDensity; i++) {
    const px = r() * SIZ, py = r() * SIZ;
    const rad = 18 + r() * 68;
    const gr = ctx.createRadialGradient(px, py, rad * 0.12, px, py, rad);
    gr.addColorStop(0, `rgba(175, 0, ${(biome === 'camp' ? 85 : 35)}, 1)`);
    gr.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Paint explicit oasis / camp clearing patches cleanly
  for (const pt of spec.patches || []) {
    const [px, py] = toPx(pt.x, pt.z);
    const pr = scPx(pt.r);
    const gr = ctx.createRadialGradient(px, py, pr * 0.15, px, py, pr);
    const isGrass = pt.surf === 'step_grass';
    const isConc = pt.surf === 'step_concrete';
    const isDirt = pt.surf === 'step_dirt' || pt.surf === 'step_sand';
    gr.addColorStop(0, isGrass ? 'rgba(235,0,0,1)' : isConc ? 'rgba(0,220,0,1)' : isDirt ? 'rgba(0,0,185,1)' : 'rgba(130,0,120,1)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gr;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dirt roads paint smooth organic worn paths in Blue channel
  for (const rd of spec.roads || []) {
    if (rd.kind === 'asphalt') continue;
    const [x1, y1] = toPx(rd.x1, rd.z1);
    const [x2, y2] = toPx(rd.x2, rd.z2);
    const wPx = scPx(rd.w || 5);
    ctx.strokeStyle = 'rgba(0, 0, 210, 1)';
    ctx.lineWidth = wPx;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();

  // Overdraw asphalt roads crisply in Green channel + yellow road dashes via destination/source canvas ops
  // First clear underlying Red/Blue under crisp asphalt roads using dark mask
  for (const rd of spec.roads || []) {
    if (rd.kind !== 'asphalt') continue;
    const [x1, y1] = toPx(rd.x1, rd.z1);
    const [x2, y2] = toPx(rd.x2, rd.z2);
    const wPx = scPx(rd.w || 7);

    // Feathered sandy curb along road edge
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 95, 130, 1)';
    ctx.lineWidth = wPx * 1.28;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();

    // Solid asphalt strip (G = 255, alpha stays 255)
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 255, 0, 1)';
    ctx.lineWidth = wPx;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.restore();
  }

  // Stamp dashed yellow road centerline mask into Alpha channel (using destination-out trick? No, wait: keep Alpha=255 everywhere else and punch dashed alpha mask, OR encode dashes in Green+Alpha:
  //Wait: WebGL splatTex is RGBA! If alpha is normally 1.0 (not 0!), then yellow stripe where alpha is high vs low would invert!
  // Let's make sure! If we draw road stripes, let's encode road dashes safely by subtracting alpha ONLY at the stripe pixels: destination-out alpha = 0.35 (so `1.0 - splat.a` is the dash mask!).
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (const rd of spec.roads || []) {
    if (rd.kind !== 'asphalt' || isUnder) continue;
    const [x1, y1] = toPx(rd.x1, rd.z1);
    const [x2, y2] = toPx(rd.x2, rd.z2);
    const wPx = scPx(rd.w || 7);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.lineWidth = Math.max(1.5, wPx * 0.055);
    ctx.setLineDash([scPx(2.3), scPx(2.3)]);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.restore();

  splatTex = new THREE.CanvasTexture(cv);
  splatTex.colorSpace = THREE.NoColorSpace;
  splatTex.needsUpdate = true;

  // Build vertex-displaced 3D topography grid
  const segs = isUnder ? 24 : 64;
  const geo = new THREE.PlaneGeometry(sizeM, sizeM, segs, segs);
  geo.rotateX(-Math.PI / 2);
  if (!isUnder) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i);
      const vz = pos.getZ(i);
      pos.setY(i, groundY(vx, vz));
    }
    geo.computeVertexNormals();
  }

  const mat = new THREE.MeshStandardMaterial({
    map: texBase,
    roughness: biome === 'bunker' ? 0.74 : 0.94,
    metalness: biome === 'bunker' ? 0.12 : 0.02,
  });

  const uniforms = {
    uSplatMap: { value: splatTex },
    uTexSec: { value: texSec },
    uTexRoad: { value: texRoad },
    uTexRock: { value: texRock },
    uTintBase: { value: new THREE.Color(cfg.tintBase) },
    uTintSec: { value: new THREE.Color(cfg.tintSec) },
    uTintRoad: { value: new THREE.Color(cfg.tintRoad) },
    uTileMeters: { value: tileMeters },
    uIsUnder: { value: isUnder ? 1.0 : 0.0 },
  };

  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vSplatUv;
varying vec2 vWorldXZ;
varying float vTerrainY;
varying float vSlope;`
      )
      .replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
vSplatUv = uv;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vec4 wpTerr = modelMatrix * vec4(position, 1.0);
vWorldXZ = wpTerr.xz;
vTerrainY = wpTerr.y;
vSlope = 1.0 - clamp(abs(normal.y), 0.0, 1.0);`
      );

    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec2 vSplatUv;
varying vec2 vWorldXZ;
varying float vTerrainY;
varying float vSlope;
uniform sampler2D uSplatMap;
uniform sampler2D uTexSec;
uniform sampler2D uTexRoad;
uniform sampler2D uTexRock;
uniform vec3 uTintBase;
uniform vec3 uTintSec;
uniform vec3 uTintRoad;
uniform float uTileMeters;
uniform float uIsUnder;`
      )
      .replace(
        '#include <map_fragment>',
        `vec2 tileUv1 = vWorldXZ / uTileMeters;
vec3 colBase = texture2D(map, tileUv1).rgb * uTintBase;
float macroW = 0.5 + 0.5 * sin(vWorldXZ.x * 0.075 + cos(vWorldXZ.y * 0.068)) * cos(vWorldXZ.y * 0.084 - sin(vWorldXZ.x * 0.059));
vec3 surf = colBase * mix(0.87, 1.13, macroW);

vec4 splat = texture2D(uSplatMap, vSplatUv);
if (splat.r > 0.01) {
  vec3 colSec = texture2D(uTexSec, vWorldXZ / (uTileMeters * 0.9)).rgb * uTintSec;
  surf = mix(surf, colSec, clamp(splat.r, 0.0, 1.0));
}
if (splat.b > 0.01) {
  vec3 dirtWarm = surf * vec3(0.84, 0.77, 0.66);
  surf = mix(surf, dirtWarm, clamp(splat.b, 0.0, 0.85));
}

if (uIsUnder < 0.5) {
  float cliffMix = clamp(smoothstep(0.032, 0.15, vSlope) * 0.90 + smoothstep(0.65, 2.5, vTerrainY) * 0.45, 0.0, 0.90);
  if (cliffMix > 0.01) {
    vec3 colRock = texture2D(uTexRock, vWorldXZ / (uTileMeters * 1.15)).rgb;
    surf = mix(surf, colRock, cliffMix);
  }
}

if (splat.g > 0.01) {
  vec3 colRoad = texture2D(uTexRoad, vWorldXZ / (uTileMeters * 0.88)).rgb * uTintRoad;
  surf = mix(surf, colRoad, clamp(splat.g, 0.0, 1.0));
  float dashMask = clamp((1.0 - splat.a) * 1.35, 0.0, 0.65) * step(0.5, splat.g);
  surf = mix(surf, vec3(0.82, 0.72, 0.44), dashMask);
}

diffuseColor.rgb *= surf;`
      );
  };
  mat.customProgramCacheKey = () => 'gw-terrain-splat-v1';

  groundMesh = new THREE.Mesh(geo, mat);
  groundMesh.receiveShadow = true;
  groundMesh.castShadow = false;
  scene.add(groundMesh);

  // Add animated Fresnel + multi-wave ripple oasis water planes for Wadi stream & ponds
  for (const wb of spec.waterBodies || []) {
    const wGeo = wb.shape === 'stream'
      ? new THREE.PlaneGeometry(wb.w, wb.d, 16, 24)
      : new THREE.CircleGeometry(wb.r, 32);
    wGeo.rotateX(-Math.PI / 2);
    const wMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uDeep: { value: new THREE.Color(0x16445a) },
        uShallow: { value: new THREE.Color(0x3b9aa8) },
        uSky: { value: new THREE.Color(0xa6cce0) },
        uSunDir: { value: new THREE.Vector3(0.4, 0.72, 0.5).normalize() },
        uStorm: { value: 0 },
      },
      vertexShader: `
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.y += sin(p.x * 1.15 + uTime * 1.8) * 0.025 + cos(p.z * 0.95 - uTime * 1.4) * 0.02;
          vec4 wp = modelMatrix * vec4(p, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uDeep;
        uniform vec3 uShallow;
        uniform vec3 uSky;
        uniform vec3 uSunDir;
        uniform float uStorm;
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vec2 wp = vWorldPos.xz;
          float w1 = sin(wp.x * 1.7 + uTime * 2.1 + cos(wp.y * 1.3 - uTime * 1.4));
          float w2 = cos(wp.y * 2.3 - uTime * 1.7 + sin(wp.x * 1.9 + uTime * 1.2));
          float wave = (w1 + w2) * 0.5;
          vec3 N = normalize(vec3(w1 * 0.08, 1.0, w2 * 0.08));
          vec3 V = normalize(cameraPosition - vWorldPos);
          float fres = pow(1.0 - max(dot(N, V), 0.0), 2.8);
          float edge = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
          float foam = smoothstep(0.11, 0.015, edge + wave * 0.025);
          vec3 base = mix(uShallow, uDeep, smoothstep(0.0, 0.32, edge));
          vec3 col = mix(base, uSky, clamp(fres * 0.72, 0.08, 0.75));
          vec3 H = normalize(uSunDir + V);
          float spec = pow(max(dot(N, H), 0.0), 48.0) * (1.0 - uStorm * 0.65);
          col += vec3(1.0, 0.96, 0.85) * spec * 0.85;
          col = mix(col, vec3(0.86, 0.93, 0.95), foam * 0.42);
          float alpha = mix(0.62, 0.88, smoothstep(0.0, 0.14, edge));
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const m = new THREE.Mesh(wGeo, wMat);
    m.position.set(wb.x, 0.04, wb.z);
    if (wb.yaw) m.rotation.y = wb.yaw;
    m.userData.isShaderWater = true;
    scene.add(m);
    waterMeshes.push(m);
  }
}

export function updateTerrainWater(t, weatherKind) {
  if (groundMesh && groundMesh.material) {
    const wantRough = weatherKind === 'thunderstorm' ? 0.45 : (activeTerrainSpec && activeTerrainSpec.terrainBiome === 'bunker' ? 0.74 : 0.94);
    groundMesh.material.roughness += (wantRough - groundMesh.material.roughness) * 0.02;
  }
  const storm = weatherKind === 'thunderstorm' ? 1 : 0;
  for (let i = 0; i < waterMeshes.length; i++) {
    const m = waterMeshes[i];
    m.position.y = 0.04 + Math.sin(t * 2.1 + i) * 0.012;
    if (m.userData.isShaderWater && m.material.uniforms) {
      m.material.uniforms.uTime.value = t;
      m.material.uniforms.uStorm.value = storm;
    }
  }
}

export function surfaceAt(x, z, insideBuilding, buildings) {
  if (insideBuilding && activeTerrainSpec) {
    if (activeTerrainSpec.terrainBiome === 'forest') return 'step_wood';
    if (activeTerrainSpec.terrainBiome === 'najdi') return 'step_dirt';
    return 'step_concrete';
  }
  if (!activeTerrainSpec) return 'step_dirt';
  for (const wb of activeTerrainSpec.waterBodies || []) {
    if (wb.shape === 'stream') {
      const dx = x - wb.x, dz = z - wb.z;
      const c = Math.cos(wb.yaw || 0), s = Math.sin(wb.yaw || 0);
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) < wb.w * 0.48 && Math.abs(lz) < wb.d * 0.48) return 'step_water';
    } else if (Math.hypot(x - wb.x, z - wb.z) < wb.r * 0.92) {
      return 'step_water';
    }
  }
  for (const rd of activeTerrainSpec.roads || []) {
    if (rd.kind !== 'asphalt') continue;
    if (pointToSegDist(x, z, rd.x1, rd.z1, rd.x2, rd.z2) < (rd.w || 6) * 0.5) return 'step_concrete';
  }
  for (const pt of activeTerrainSpec.patches || []) {
    if (pt.surf && Math.hypot(x - pt.x, z - pt.z) < pt.r * 0.8) return pt.surf;
  }
  const b = activeTerrainSpec.terrainBiome;
  if (b === 'forest' || b === 'camp') return 'step_grass';
  if (b === 'quarry' || b === 'mine_b1') return 'step_gravel';
  if (b === 'bunker' || b === 'sector_zero') return 'step_concrete';
  return 'step_sand';
}
