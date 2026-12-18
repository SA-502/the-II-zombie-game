// GPU-instanced VFX powered by three.quarks (campfire embers/smoke/flames, explosions, muzzle sparks, impact puffs)
import * as THREE from 'three';
import {
  BatchedParticleRenderer,
  ParticleSystem,
  PointEmitter,
  SphereEmitter,
  ConeEmitter,
  ConstantValue,
  IntervalValue,
  ConstantColor,
  ColorOverLife,
  SizeOverLife,
  ColorRange,
  PiecewiseBezier,
  Bezier,
  RenderMode,
} from 'three.quarks';
import { scene, radialTexture } from './pipeline.js';

const softDotTex = radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)', 'rgba(255,220,160,0.45)');
const softSmokeTex = radialTexture('rgba(210,205,195,0.6)', 'rgba(90,85,80,0)', 'rgba(150,145,135,0.28)');

let batch = null;
let campFireGroup = null;
let fireSystems = [];
let tempSystems = [];

export function initVfx() {
  if (batch) return batch;
  try {
    batch = new BatchedParticleRenderer();
    scene.add(batch);
    buildCampfireVfx();
    return batch;
  } catch (err) {
    console.warn('three.quarks VFX fallback:', err && err.message ? err.message : err);
    batch = null;
    return null;
  }
}

function buildCampfireVfx() {
  if (!batch || campFireGroup) return;
  campFireGroup = new THREE.Group();
  campFireGroup.visible = false;
  scene.add(campFireGroup);

  const flameMat = new THREE.MeshBasicMaterial({
    map: softDotTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });

  const flameSys = new ParticleSystem({
    duration: 2,
    looping: true,
    startLife: new IntervalValue(0.32, 0.58),
    startSpeed: new IntervalValue(0.8, 1.8),
    startSize: new IntervalValue(0.45, 0.82),
    startColor: new ConstantColor(new THREE.Vector4(1.0, 0.65, 0.18, 0.95)),
    worldSpace: true,
    maxParticle: 40,
    emissionOverTime: new ConstantValue(28),
    shape: new SphereEmitter({ radius: 0.24, thickness: 0.6 }),
    material: flameMat,
    renderMode: RenderMode.BillBoard,
  });
  flameSys.addBehavior(new ColorOverLife(new ColorRange(new THREE.Vector4(1.3, 0.95, 0.35, 1.0), new THREE.Vector4(1.0, 0.18, 0.04, 0.0))));
  flameSys.addBehavior(new SizeOverLife(new PiecewiseBezier([[new Bezier(0.65, 1.05, 0.72, 0.15), 0]])));
  flameSys.emitter.position.set(0, 0.28, 0);
  flameSys.emitter.rotation.x = -Math.PI / 2;

  const emberSys = new ParticleSystem({
    duration: 2,
    looping: true,
    startLife: new IntervalValue(0.8, 1.7),
    startSpeed: new IntervalValue(1.4, 2.9),
    startSize: new IntervalValue(0.06, 0.12),
    startColor: new ConstantColor(new THREE.Vector4(1.8, 0.85, 0.25, 1.0)),
    worldSpace: true,
    maxParticle: 24,
    emissionOverTime: new ConstantValue(10),
    shape: new ConeEmitter({ radius: 0.18, angle: 0.38 }),
    material: flameMat,
    renderMode: RenderMode.BillBoard,
  });
  emberSys.addBehavior(new ColorOverLife(new ColorRange(new THREE.Vector4(1.8, 1.0, 0.35, 1), new THREE.Vector4(1.0, 0.25, 0.05, 0))));
  emberSys.emitter.position.set(0, 0.38, 0);
  emberSys.emitter.rotation.x = -Math.PI / 2;

  const smokeMat = new THREE.MeshBasicMaterial({
    map: softSmokeTex,
    transparent: true,
    depthWrite: false,
  });
  const smokeSys = new ParticleSystem({
    duration: 3,
    looping: true,
    startLife: new IntervalValue(1.6, 2.6),
    startSpeed: new IntervalValue(0.9, 1.5),
    startSize: new IntervalValue(0.42, 0.75),
    startColor: new ConstantColor(new THREE.Vector4(0.65, 0.62, 0.58, 0.35)),
    worldSpace: true,
    maxParticle: 20,
    emissionOverTime: new ConstantValue(5),
    shape: new SphereEmitter({ radius: 0.22, thickness: 0.5 }),
    material: smokeMat,
    renderMode: RenderMode.BillBoard,
  });
  smokeSys.addBehavior(new SizeOverLife(new PiecewiseBezier([[new Bezier(0.6, 1.25, 1.7, 2.2), 0]])));
  smokeSys.addBehavior(new ColorOverLife(new ColorRange(new THREE.Vector4(0.6, 0.58, 0.55, 0.28), new THREE.Vector4(0.35, 0.34, 0.33, 0.0))));
  smokeSys.emitter.position.set(0, 0.9, 0);
  smokeSys.emitter.rotation.x = -Math.PI / 2;

  for (const s of [flameSys, emberSys, smokeSys]) {
    campFireGroup.add(s.emitter);
    fireSystems.push(s);
  }
}

let fireActive = false;
export function setCampfireVfx(active, x = 0, y = 0, z = 0) {
  if (!campFireGroup || !batch) return;
  const want = !!active;
  if (want) campFireGroup.position.set(x, y, z);
  if (want === fireActive) return;
  fireActive = want;
  campFireGroup.visible = want;
  for (const s of fireSystems) {
    try {
      if (want) {
        if (s.particles) s.particles.length = 0;
        s.play();
        batch.addSystem(s);
      } else {
        s.pause();
        if (s.particles) s.particles.length = 0;
        batch.deleteSystem(s);
      }
    } catch (e) { /* safe fallback */ }
  }
}

export function spawnExplosionVfx(x, y, z, isAcid = false) {
  if (!batch) return;
  try {
    const mat = new THREE.MeshBasicMaterial({
      map: softDotTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const sys = new ParticleSystem({
      duration: 0.75,
      looping: false,
      startLife: new IntervalValue(0.35, 0.85),
      startSpeed: new IntervalValue(2.5, 8.5),
      startSize: new IntervalValue(0.55, 1.4),
      startColor: new ConstantColor(isAcid ? new THREE.Vector4(0.45, 1.5, 0.25, 1) : new THREE.Vector4(1.9, 0.95, 0.22, 1)),
      worldSpace: true,
      maxParticle: 36,
      emissionOverTime: new ConstantValue(0),
      emissionBursts: [{ time: 0, count: new ConstantValue(28), cycle: 1, interval: 0.01, probability: 1 }],
      shape: new SphereEmitter({ radius: 0.35, thickness: 1 }),
      material: mat,
      renderMode: RenderMode.BillBoard,
    });
    sys.addBehavior(new ColorOverLife(new ColorRange(
      isAcid ? new THREE.Vector4(0.6, 1.6, 0.3, 1.0) : new THREE.Vector4(2.0, 1.15, 0.35, 1.0),
      isAcid ? new THREE.Vector4(0.2, 0.65, 0.1, 0.0) : new THREE.Vector4(0.7, 0.15, 0.04, 0.0)
    )));
    sys.addBehavior(new SizeOverLife(new PiecewiseBezier([[new Bezier(0.5, 1.4, 1.8, 0.2), 0]])));
    sys.emitter.position.set(x, y + 0.5, z);
    scene.add(sys.emitter);
    batch.addSystem(sys);
    tempSystems.push({ sys, mat, ttl: 1.4 });
  } catch (e) { /* safe fallback */ }
}

export function spawnMuzzleVfx(x, y, z) {
  if (!batch) return;
  try {
    const mat = new THREE.MeshBasicMaterial({
      map: softDotTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const sys = new ParticleSystem({
      duration: 0.16,
      looping: false,
      startLife: new IntervalValue(0.06, 0.14),
      startSpeed: new IntervalValue(1.5, 4.5),
      startSize: new IntervalValue(0.28, 0.55),
      startColor: new ConstantColor(new THREE.Vector4(2.2, 1.45, 0.55, 1)),
      worldSpace: true,
      maxParticle: 8,
      emissionOverTime: new ConstantValue(0),
      emissionBursts: [{ time: 0, count: new ConstantValue(6), cycle: 1, interval: 0.01, probability: 1 }],
      shape: new PointEmitter(),
      material: mat,
      renderMode: RenderMode.BillBoard,
    });
    sys.addBehavior(new ColorOverLife(new ColorRange(new THREE.Vector4(2.2, 1.6, 0.7, 1), new THREE.Vector4(1.0, 0.35, 0.05, 0))));
    sys.emitter.position.set(x, y, z);
    scene.add(sys.emitter);
    batch.addSystem(sys);
    tempSystems.push({ sys, mat, ttl: 0.35 });
  } catch (e) { /* safe fallback */ }
}

export function updateVfx(dt) {
  if (!batch) return;
  try {
    batch.update(dt);
    for (let i = tempSystems.length - 1; i >= 0; i--) {
      const t = tempSystems[i];
      t.ttl -= dt;
      if (t.ttl <= 0) {
        batch.deleteSystem(t.sys);
        scene.remove(t.sys.emitter);
        t.mat.dispose();
        tempSystems.splice(i, 1);
      }
    }
  } catch (e) { /* safe */ }
}

export function clearTempVfx() {
  if (!batch) return;
  for (const t of tempSystems) {
    try { batch.deleteSystem(t.sys); } catch (e) { /* safe */ }
    scene.remove(t.sys.emitter);
    t.mat.dispose();
  }
  tempSystems = [];
  setCampfireVfx(false);
}
