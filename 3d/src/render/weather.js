// Dynamic weather system (clear, mist, sandstorm, thunderstorm) + ambient dust/embers
import * as THREE from 'three';
import { clamp, lerp, rand } from '../core/utils.js';
import { S } from '../core/state.js';
import { WIND } from '../assets/loader.js';
import { scene, SKY, sun } from './pipeline.js';
import { groundY } from './terrain.js';
import { tr } from '../core/i18n.js';

const MAX_RAIN = 360;
const rainGeo = new THREE.BoxGeometry(0.025, 0.95, 0.025);
const rainMat = new THREE.MeshBasicMaterial({ color: 0xb8d4f0, transparent: true, opacity: 0.45, depthWrite: false });
const rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, MAX_RAIN);
rainMesh.frustumCulled = false;
rainMesh.visible = false;
scene.add(rainMesh);

const MAX_SAND = 180;
const sandGeo = new THREE.BoxGeometry(0.14, 0.08, 0.14);
const sandMat = new THREE.MeshBasicMaterial({ color: 0xd9b07a, transparent: true, opacity: 0.42, depthWrite: false });
const sandMesh = new THREE.InstancedMesh(sandGeo, sandMat, MAX_SAND);
sandMesh.frustumCulled = false;
sandMesh.visible = false;
scene.add(sandMesh);

const drops = Array.from({ length: MAX_RAIN }, () => ({ x: rand(-22, 22), y: rand(0, 18), z: rand(-22, 22) }));
const grains = Array.from({ length: MAX_SAND }, () => ({ x: rand(-24, 24), y: rand(0.2, 5.5), z: rand(-24, 24), s: rand(0.6, 1.8) }));

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.18, 0, 0.12));
const _v = new THREE.Vector3();
const _s = new THREE.Vector3(1, 1, 1);
const _sandCol = new THREE.Color();

let lightningFlash = 0;
let pendingThunderT = 0;

export function resetWeatherTimers() {
  lightningFlash = 0;
  pendingThunderT = 0;
}

export function setWeather(kind, onToast = null, dur = 160) {
  S.weather.kind = kind;
  S.weather.t = 0;
  S.weather.dur = dur;
  if (onToast) {
    if (kind === 'sandstorm') onToast(tr('هبت عاصفة رملية! تقل الرؤية والخطوات تختفي', 'A sandstorm rolls in! Visibility drops'), 'bad');
    else if (kind === 'thunderstorm') onToast(tr('بدأت عاصفة رعدية! تمتلئ خزانات المطر', 'Thunderstorm! Rain collectors are filling'), 'rare');
    else if (kind === 'mist') onToast(tr('انتشر ضباب خفيف في الأفق', 'A light mist settles over the land'));
  }
}

export function getWeatherSightMultiplier() {
  if (S.weather.kind === 'sandstorm') return 0.55;
  if (S.weather.kind === 'mist') return 0.78;
  if (S.weather.kind === 'thunderstorm') return 0.72;
  return 1.0;
}

export function updateWeather(dt, player, regionSpec, sfx, toast) {
  WIND.uWindTime.value += dt;

  if (pendingThunderT > 0) {
    pendingThunderT -= dt;
    if (pendingThunderT <= 0 && S.running && !S.paused && S.floorId === 'surface' && sfx && sfx.thunder) {
      sfx.thunder();
    }
  }

  if (S.floorId !== 'surface') {
    rainMesh.visible = false;
    sandMesh.visible = false;
    pendingThunderT = 0;
    WIND.uWindAmp.value = 0;
    scene.fog.density = SKY.baseFog;
    return;
  }

  const w = S.weather;
  w.t += dt;
  if (w.t >= w.dur && !S.sleep) {
    const biome = regionSpec ? regionSpec.terrainBiome : 'camp';
    const roll = Math.random();
    let next = 'clear';
    if (biome === 'forest') next = roll < 0.35 ? 'mist' : roll < 0.58 ? 'thunderstorm' : 'clear';
    else if (biome === 'najdi' || biome === 'highway' || biome === 'wadi') next = roll < 0.25 ? 'sandstorm' : roll < 0.40 ? 'thunderstorm' : 'clear';
    else next = roll < 0.20 ? 'sandstorm' : roll < 0.35 ? 'thunderstorm' : roll < 0.45 ? 'mist' : 'clear';
    setWeather(next, toast, rand(110, 210));
  }

  const targetInt = w.kind === 'clear' ? 0 : 1;
  w.intensity = lerp(w.intensity || 0, targetInt, Math.min(1, dt * 0.45));

  // Wind intensity
  const wantWind = w.kind === 'sandstorm' ? 0.28 : w.kind === 'thunderstorm' ? 0.22 : w.kind === 'mist' ? 0.06 : 0.08;
  WIND.uWindAmp.value = lerp(WIND.uWindAmp.value, wantWind, Math.min(1, dt * 1.5));

  // Fog & sky tint modulation
  if (w.kind === 'sandstorm') {
    _sandCol.setHex(SKY.dark > 0.6 ? 0x261d14 : 0xc49562);
    scene.fog.color.lerp(_sandCol, 0.55 * w.intensity);
    scene.background.lerp(_sandCol, 0.5 * w.intensity);
    scene.fog.density = SKY.baseFog + 0.032 * w.intensity;
  } else if (w.kind === 'mist') {
    scene.fog.density = SKY.baseFog + 0.022 * w.intensity;
  } else if (w.kind === 'thunderstorm') {
    scene.fog.density = SKY.baseFog + 0.014 * w.intensity;
  } else {
    scene.fog.density = SKY.baseFog;
  }

  const pGy = player ? groundY(player.x, player.z) : 0;

  // Rain streaks & lightning
  const showRain = w.kind === 'thunderstorm' && w.intensity > 0.15 && !!player;
  rainMesh.visible = showRain;
  if (showRain) {
    rainMat.opacity = (S.insideBuilding ? 0.14 : 0.45) * w.intensity;
    for (let i = 0; i < MAX_RAIN; i++) {
      const d = drops[i];
      d.y -= 26 * dt;
      d.x -= 4 * dt;
      if (d.y < 0) { d.y = 17; d.x = rand(-22, 22); d.z = rand(-22, 22); }
      _m.compose(_v.set(player.x + d.x, pGy + d.y, player.z + d.z), _q, _s);
      rainMesh.setMatrixAt(i, _m);
    }
    rainMesh.instanceMatrix.needsUpdate = true;

    w.lightningT -= dt;
    if (w.lightningT <= 0) {
      w.lightningT = rand(9, 22);
      lightningFlash = 1.0;
      if (sfx && sfx.thunder) pendingThunderT = rand(0.35, 0.95);
    }

    // Refill camp rain collectors automatically during rain
    for (const rc of S.baseGrid.rainCollectors || []) {
      rc.nextH = (rc.nextH || 0) + dt * 0.25;
      if (rc.nextH >= 1 && (rc.water || 0) < 6) {
        rc.nextH = 0;
        rc.water = (rc.water || 0) + 1;
      }
    }
  }

  if (lightningFlash > 0) {
    lightningFlash = Math.max(0, lightningFlash - dt * 5.2);
    sun.intensity += lightningFlash * 4.5;
  }

  // Sandstorm grains
  const showSand = w.kind === 'sandstorm' && w.intensity > 0.15 && !!player;
  sandMesh.visible = showSand;
  if (showSand) {
    sandMat.opacity = (S.insideBuilding ? 0.12 : 0.42) * w.intensity;
    for (let i = 0; i < MAX_SAND; i++) {
      const g = grains[i];
      g.x += 18 * dt;
      g.z += 5 * dt;
      if (g.x > 24) { g.x = -24; g.z = rand(-24, 24); }
      _m.compose(_v.set(player.x + g.x, pGy + g.y, player.z + g.z), _q, _s.setScalar(g.s));
      sandMesh.setMatrixAt(i, _m);
    }
    sandMesh.instanceMatrix.needsUpdate = true;
  }
}
