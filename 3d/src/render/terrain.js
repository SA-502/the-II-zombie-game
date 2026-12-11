// Multi-biome terrain splat generator & terrain surface queries for footsteps
import * as THREE from 'three';
import { mulberry32, clamp } from '../core/utils.js';
import { scene } from './pipeline.js';

let groundMesh = null;
let waterMeshes = [];
let activeTerrainSpec = null;

const BIOME_PALETTES = {
  camp: { base: '#5f523d', sec: '#4a5a38', road: '#484846', patch: '#7b684c' },
  najdi: { base: '#a98d62', sec: '#7b6547', road: '#3a3c40', patch: '#c2a67a' },
  wadi: { base: '#b09464', sec: '#4f7a3d', road: '#6d5b42', patch: '#3e5e2e' },
  highway: { base: '#9e845c', sec: '#6a5b46', road: '#35383d', patch: '#7d684a' },
  forest: { base: '#3d4f32', sec: '#574632', road: '#4b3f30', patch: '#2f4026' },
  quarry: { base: '#6e6a64', sec: '#4e4b47', road: '#59534b', patch: '#8a8278' },
  mine_b1: { base: '#302c29', sec: '#23201e', road: '#3b3733', patch: '#423a32' },
  sector_zero: { base: '#7c7668', sec: '#4b4d4f', road: '#32353b', patch: '#5f5d55' },
  bunker: { base: '#3b4046', sec: '#2d3238', road: '#495057', patch: '#2b3036' },
};

export function clearTerrain() {
  if (groundMesh) {
    scene.remove(groundMesh);
    if (groundMesh.material && groundMesh.material.map) groundMesh.material.map.dispose();
    if (groundMesh.material) groundMesh.material.dispose();
    if (groundMesh.geometry) groundMesh.geometry.dispose();
    groundMesh = null;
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
  const sizeM = spec.bounds.shape === 'rect' ? Math.max(spec.bounds.hw, spec.bounds.hd) * 2 + 80 : (spec.bounds.radius || 75) * 2 + 80;
  const cv = document.createElement('canvas');
  const SIZ = 512;
  cv.width = cv.height = SIZ;
  const g = cv.getContext('2d');
  const pal = BIOME_PALETTES[spec.terrainBiome || 'camp'] || BIOME_PALETTES.camp;
  const r = mulberry32(spec.seed || 101);

  g.fillStyle = pal.base;
  g.fillRect(0, 0, SIZ, SIZ);

  const toPx = (wx, wz) => [((wx / sizeM) + 0.5) * SIZ, ((wz / sizeM) + 0.5) * SIZ];
  const scPx = (m) => (m / sizeM) * SIZ;

  // Organic ground variation patches
  for (let i = 0; i < 420; i++) {
    const x = r() * SIZ;
    const y = r() * SIZ;
    const rad = 6 + r() * 26;
    g.fillStyle = r() < 0.5 ? pal.sec : pal.patch;
    g.globalAlpha = 0.08 + r() * 0.14;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
  }
  g.globalAlpha = 1;

  // Roads / Asphalt Strips / Dirt Trails
  for (const rd of spec.roads || []) {
    const [x1, y1] = toPx(rd.x1, rd.z1);
    const [x2, y2] = toPx(rd.x2, rd.z2);
    const wPx = scPx(rd.w || 6);
    g.strokeStyle = rd.kind === 'asphalt' ? pal.road : pal.sec;
    g.lineWidth = wPx;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();

    if (rd.kind === 'asphalt') {
      g.save();
      g.strokeStyle = 'rgba(220, 200, 140, 0.45)';
      g.lineWidth = Math.max(1.5, wPx * 0.07);
      g.setLineDash([scPx(2.4), scPx(2.4)]);
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
      g.restore();
    }
  }

  // Oases / Camp Clearing / Water Basins
  for (const pt of spec.patches || []) {
    const [px, py] = toPx(pt.x, pt.z);
    const pr = scPx(pt.r);
    const gr = g.createRadialGradient(px, py, pr * 0.15, px, py, pr);
    gr.addColorStop(0, pt.color);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.arc(px, py, pr, 0, Math.PI * 2);
    g.fill();
  }

  // Bunker concrete tile grid
  if (spec.terrainBiome === 'bunker') {
    g.strokeStyle = 'rgba(15, 18, 22, 0.35)';
    g.lineWidth = 1;
    const step = scPx(4);
    for (let v = 0; v < SIZ; v += step) {
      g.beginPath(); g.moveTo(v, 0); g.lineTo(v, SIZ); g.stroke();
      g.beginPath(); g.moveTo(0, v); g.lineTo(SIZ, v); g.stroke();
    }
  }

  // Fine sand / stone grain speckle
  for (let i = 0; i < 6500; i++) {
    const x = r() * SIZ;
    const y = r() * SIZ;
    g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.08)';
    g.fillRect(x, y, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: spec.terrainBiome === 'bunker' ? 0.72 : 0.94,
    metalness: spec.terrainBiome === 'bunker' ? 0.15 : 0.02,
  });
  groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(sizeM, sizeM), mat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  // Add animated reflective shallow water planes for Wadi stream & oasis ponds
  for (const wb of spec.waterBodies || []) {
    const geo = wb.shape === 'stream'
      ? new THREE.PlaneGeometry(wb.w, wb.d)
      : new THREE.CircleGeometry(wb.r, 24);
    geo.rotateX(-Math.PI / 2);
    const wMat = new THREE.MeshStandardMaterial({
      color: 0x2f6c88,
      roughness: 0.18,
      metalness: 0.45,
      transparent: true,
      opacity: 0.84,
    });
    const m = new THREE.Mesh(geo, wMat);
    m.position.set(wb.x, 0.04, wb.z);
    if (wb.yaw) m.rotation.y = wb.yaw;
    m.receiveShadow = true;
    scene.add(m);
    waterMeshes.push(m);
  }
}

export function updateTerrainWater(t, weatherKind) {
  if (groundMesh && groundMesh.material) {
    const wantRough = weatherKind === 'thunderstorm' ? 0.45 : (activeTerrainSpec && activeTerrainSpec.terrainBiome === 'bunker' ? 0.72 : 0.94);
    groundMesh.material.roughness += (wantRough - groundMesh.material.roughness) * 0.02;
  }
  for (let i = 0; i < waterMeshes.length; i++) {
    waterMeshes[i].position.y = 0.04 + Math.sin(t * 2.1 + i) * 0.012;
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
      const c = Math.cos(-(wb.yaw || 0)), s = Math.sin(-(wb.yaw || 0));
      const lx = dx * c - dz * s, lz = dx * s + dz * c;
      if (Math.abs(lx) < wb.w * 0.48 && Math.abs(lz) < wb.d * 0.48) return 'step_water';
    } else if (Math.hypot(x - wb.x, z - wb.z) < wb.r * 0.92) {
      return 'step_water';
    }
  }
  for (const rd of activeTerrainSpec.roads || []) {
    if (rd.kind !== 'asphalt') continue;
    const vx = rd.x2 - rd.x1, vz = rd.z2 - rd.z1;
    const l2 = vx * vx + vz * vz;
    const t = l2 > 0 ? clamp(((x - rd.x1) * vx + (z - rd.z1) * vz) / l2, 0, 1) : 0;
    const px = rd.x1 + vx * t, pz = rd.z1 + vz * t;
    if (Math.hypot(x - px, z - pz) < (rd.w || 6) * 0.5) return 'step_concrete';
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
