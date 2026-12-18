// Three.js renderer, camera, true dark-night lighting, glow halos, and 60 FPS governor
import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { clamp, lerp, smooth, angDiff } from '../core/utils.js';
import { IS_TOUCH_ENV, Q, SET } from '../core/config.js';
import { S, phaseOf } from '../core/state.js';
import { SEE } from '../assets/loader.js';
import { setPostQuality, resizePost } from './post.js';

export const canvas = document.getElementById('c');
export const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: !IS_TOUCH_ENV,
  powerPreference: 'high-performance',
});

let pixelRatio = Math.min(window.devicePixelRatio || 1, IS_TOUCH_ENV ? 1.5 : 1.5);
if (Q.has('pr')) pixelRatio = parseFloat(Q.get('pr'));
renderer.setPixelRatio(pixelRatio);
renderer.shadowMap.enabled = !Q.has('noshadow');
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

export const scene = new THREE.Scene();
scene.background = new THREE.Color(0x04070e);
scene.fog = new THREE.FogExp2(0x04070e, 0.018);

export const camera = new THREE.PerspectiveCamera(47, 1, 0.5, 260);

// Procedural atmospheric sky dome & PMREM IBL reflections (baked lazily once per phase shift!)
const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();
const skyDome = new Sky();
skyDome.scale.setScalar(220);
skyDome.material.uniforms.turbidity.value = 6.5;
skyDome.material.uniforms.rayleigh.value = 1.65;
skyDome.material.uniforms.mieCoefficient.value = 0.004;
skyDome.material.uniforms.mieDirectionalG.value = 0.82;
const skySunVec = new THREE.Vector3(0.4, 0.35, 0.5);
skyDome.material.uniforms.sunPosition.value.copy(skySunVec);
scene.add(skyDome);
let lastIblKey = '';
let envRT = null;
const iblScene = new THREE.Scene();
const iblGradMat = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  depthWrite: false,
  uniforms: {
    uTop: { value: new THREE.Color(0x9fbcd4) },
    uBot: { value: new THREE.Color(0x524634) },
    uSunCol: { value: new THREE.Color(0xffeacc) },
    uSunDir: { value: new THREE.Vector3(0.4, 0.5, 0.3) },
    uGain: { value: 0.48 },
  },
  vertexShader: `
    varying vec3 vDir;
    void main() {
      vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uTop;
    uniform vec3 uBot;
    uniform vec3 uSunCol;
    uniform vec3 uSunDir;
    uniform float uGain;
    varying vec3 vDir;
    void main() {
      float h = smoothstep(-0.35, 0.55, vDir.y);
      vec3 col = mix(uBot, uTop, h);
      float sunAmt = pow(max(dot(normalize(vDir), normalize(uSunDir)), 0.0), 18.0);
      col += uSunCol * sunAmt * 0.55;
      gl_FragColor = vec4(col * uGain, 1.0);
    }
  `,
});
const iblSphere = new THREE.Mesh(new THREE.SphereGeometry(20, 16, 10), iblGradMat);
iblScene.add(iblSphere);

export const hemi = new THREE.HemisphereLight(0x283558, 0x0d1018, 0.22);
scene.add(hemi);

export const sun = new THREE.DirectionalLight(0x6e85c8, 0.35);
sun.castShadow = renderer.shadowMap.enabled;
sun.shadow.mapSize.set(IS_TOUCH_ENV ? 1024 : 2048, IS_TOUCH_ENV ? 1024 : 2048);
const SC = sun.shadow.camera;
SC.left = -36;
SC.right = 36;
SC.top = 36;
SC.bottom = -36;
SC.near = 1;
SC.far = 120;
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
export const sunOff = new THREE.Vector3(-14, 34, 12);

// True pitch-dark night keyframes vs warm desert/oasis daylight
const NIGHT_KEY = [0x04070e, 0.025, 0x263254, 0x0d1018, 0.22, 0x5c75b8, 0.32, 1.10, 1.0];
const SKYK = [
  [0, ...NIGHT_KEY],
  [4.8, ...NIGHT_KEY],
  [6.0, 0x4b425d, 0.015, 0xa89bc4, 0x453936, 0.85, 0xffad7a, 1.35, 1.18, 0.55],
  [7.5, 0x90a9bc, 0.0085, 0xd8e5f2, 0x625742, 1.45, 0xffeacc, 2.35, 1.15, 0.08],
  [12.5, 0xa7bfd0, 0.0068, 0xe2eef8, 0x72644a, 1.55, 0xfff6e0, 2.55, 1.12, 0.0],
  [16.8, 0xa2b6c7, 0.0072, 0xdce8f2, 0x6b5c44, 1.45, 0xffebca, 2.35, 1.12, 0.02],
  [18.2, 0xc97b4c, 0.012, 0xdc9d78, 0x44322b, 1.15, 0xff8d48, 1.95, 1.18, 0.35],
  [19.5, 0x1d1c34, 0.018, 0x4f4978, 0x1e1928, 0.52, 0x7376ad, 0.72, 1.14, 0.80],
  [20.5, ...NIGHT_KEY],
  [24.0, ...NIGHT_KEY],
].map((k) => ({
  h: k[0],
  bg: new THREE.Color(k[1]),
  fog: k[2],
  hs: new THREE.Color(k[3]),
  hg: new THREE.Color(k[4]),
  hi: k[5],
  sc: new THREE.Color(k[6]),
  si: k[7],
  ex: k[8],
  dark: k[9],
}));

export const SKY = {
  dark: 1,
  baseFog: 0.016,
  bg: new THREE.Color(),
  hs: new THREE.Color(),
  hg: new THREE.Color(),
  sc: new THREE.Color(),
  underground: false,
};

function bakeIblForPhase(key, sunVec, gain, envInt) {
  if (lastIblKey === key) return;
  lastIblKey = key;
  try {
    iblGradMat.uniforms.uTop.value.copy(SKY.hs);
    iblGradMat.uniforms.uBot.value.copy(SKY.hg);
    iblGradMat.uniforms.uSunCol.value.copy(SKY.sc);
    iblGradMat.uniforms.uSunDir.value.copy(sunVec);
    iblGradMat.uniforms.uGain.value = gain;
    const next = pmrem.fromScene(iblScene, 0.04);
    if (envRT) envRT.dispose();
    envRT = next;
    scene.environment = envRT.texture;
    scene.environmentIntensity = envInt;
  } catch (e) { /* safe fallback if headless GPU drops PMREM */ }
}

const _forestTint = new THREE.Color(0x5b6e66);
export function applySky(h, regionSpec = null, floorId = 'surface') {
  if (floorId !== 'surface') {
    SKY.underground = true;
    SKY.dark = 1.0;
    skyDome.visible = false;
    const isBunker = floorId.startsWith('bunker');
    SKY.bg.setHex(isBunker ? 0x05090c : 0x060506);
    scene.background.copy(SKY.bg);
    SKY.baseFog = 0.036;
    scene.fog.color.copy(SKY.bg);
    hemi.color.setHex(isBunker ? 0x20323c : 0x282018);
    hemi.groundColor.setHex(0x0a0b0e);
    hemi.intensity = 0.24;
    sun.intensity = 0.14;
    scene.environment = null;
    lastIblKey = 'under';
    renderer.toneMappingExposure = 1.1;
    return;
  }

  SKY.underground = false;
  let i = 0;
  while (i < SKYK.length - 2 && h >= SKYK[i + 1].h) i++;
  const a = SKYK[i];
  const b = SKYK[i + 1];
  const t = clamp((h - a.h) / (b.h - a.h), 0, 1);
  const s = t * t * (3 - 2 * t);

  SKY.bg.copy(a.bg).lerp(b.bg, s);
  SKY.hs.copy(a.hs).lerp(b.hs, s);
  SKY.hg.copy(a.hg).lerp(b.hg, s);
  SKY.sc.copy(a.sc).lerp(b.sc, s);

  let fogMul = 1.0;
  const rBiome = regionSpec ? (regionSpec.terrainBiome || regionSpec.biome) : '';
  if (rBiome === 'forest') {
    SKY.bg.lerp(_forestTint, 0.22 * (1 - a.dark));
    fogMul = 1.45;
  } else if (rBiome === 'quarry') {
    fogMul = 1.15;
  }

  SKY.baseFog = lerp(a.fog, b.fog, s) * fogMul;
  scene.background.copy(SKY.bg);
  scene.fog.color.copy(SKY.bg);
  hemi.color.copy(SKY.hs);
  hemi.groundColor.copy(SKY.hg);
  hemi.intensity = lerp(a.hi, b.hi, s);
  sun.color.copy(SKY.sc);
  sun.intensity = lerp(a.si, b.si, s);
  renderer.toneMappingExposure = lerp(a.ex, b.ex, s);
  SKY.dark = lerp(a.dark, b.dark, s);

  const ang = h >= 6 && h < 18 ? ((h - 6) / 12) * Math.PI : (((h + 6) % 24) / 12) * Math.PI;
  sunOff.set(-Math.cos(ang) * 26, 14 + Math.sin(ang) * 22, 12);

  // Sync Sky dome & bake IBL once per sky phase bucket
  const isNight = SKY.dark > 0.72;
  skyDome.visible = !isNight;
  const elev = isNight ? -0.18 : Math.max(0.06, Math.sin(ang) * 0.65);
  const phi = THREE.MathUtils.degToRad(90 - elev * 90);
  const theta = THREE.MathUtils.degToRad(-90 + (h / 24) * 360);
  skySunVec.setFromSphericalCoords(1, phi, theta);
  const turb = rBiome === 'forest' ? 4.5 : 8.0;
  const rayleigh = SKY.dark > 0.3 ? 2.4 : 1.4;
  skyDome.material.uniforms.sunPosition.value.copy(skySunVec);
  skyDome.material.uniforms.turbidity.value = turb;
  skyDome.material.uniforms.rayleigh.value = rayleigh;
  const gain = isNight ? 0.14 : SKY.dark > 0.3 ? 0.36 : 0.48;
  const envInt = isNight ? 0.08 : SKY.dark > 0.3 ? 0.18 : 0.24;
  const bucket = `${Math.floor(h / 2)}_${rBiome || 'std'}_${isNight ? 'n' : 'd'}`;
  bakeIblForPhase(bucket, skySunVec, gain, envInt);
}

// Radial & glow textures
export function radialTexture(inner, outer, mid = null) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 128;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  gr.addColorStop(0, inner);
  if (mid) gr.addColorStop(0.42, mid);
  gr.addColorStop(1, outer);
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export const blobTex = radialTexture('rgba(0,0,0,.58)', 'rgba(0,0,0,0)');
export const blobMat = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: false });
export const blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);

const glowTex = radialTexture('rgba(255,255,255,.95)', 'rgba(255,255,255,0)', 'rgba(255,210,140,.35)');
export function createGlowSprite(hex = 0xff9a3c, size = 2.8, opacity = 0.65) {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: hex,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
      toneMapped: false,
    })
  );
  sp.scale.set(size, size, 1);
  return sp;
}

// Pool of 6 warm point lights for street lamps, oil lanterns, bunker emergency bulbs
export const lampLights = [];
export const lampPos = []; // [{ pos: Vector3, color, intensity, dist, blink }]
for (let i = 0; i < 6; i++) {
  const l = new THREE.PointLight(0xffc678, 0, 16, 1.55);
  scene.add(l);
  lampLights.push(l);
}

export const fireLight = new THREE.PointLight(0xff8a3c, 0, 19, 1.55);
fireLight.position.set(0, 1.3, 0);
scene.add(fireLight);

export const torchLight = new THREE.PointLight(0xffa44c, 0, 14, 1.6);
scene.add(torchLight);

// Subtle flashlight lens glow paired with real SpotLight pool
export function createFlashlightBeam() {
  const sp = createGlowSprite(0xffe8b5, 0.72, 0.36);
  sp.position.set(0, 1.42, 0.34);
  return sp;
}

const camFocus = new THREE.Vector3();
const camTarget = new THREE.Vector3();
const camLook = new THREE.Vector3();
const tmpS = new THREE.Vector3();
const tmpV = new THREE.Vector3();
let camFov = 46;

export function resetCamFocus(x, z) {
  camLook.set(0, 0, 0);
  camFocus.set(x, 0.8, z);
}

export function updateCamera(dt, player, input) {
  const aspect = innerWidth / innerHeight;
  camera.aspect = aspect;
  const kk = 1 - Math.exp(-dt * 3.5);

  if (S.custom && player) {
    const land = aspect > 1.15;
    camTarget.set(player.x, 0.92, player.z);
    camFocus.lerp(camTarget, 1 - Math.exp(-dt * 6));
    camera.position.lerp(tmpS.set(player.x + 0.4, 1.25, player.z + (land ? 4.4 : 5.4)), 1 - Math.exp(-dt * 5));
    camFov = lerp(camFov, 34, 1 - Math.exp(-dt * 5));
    camera.setViewOffset(innerWidth, innerHeight, land ? innerWidth * 0.16 : 0, land ? 0 : innerHeight * 0.2, innerWidth, innerHeight);
  } else if (player) {
    if (camera.view && camera.view.enabled) camera.clearViewOffset();
    const zoomDist = (aspect < 1 ? 20.5 : 16.0) * SET.zoom;
    const pr = (SET.pitch * Math.PI) / 180;
    const lookBias = S.insideBuilding ? 0.65 : 1.3;
    camLook.x = lerp(camLook.x, input.ax * lookBias, kk);
    camLook.z = lerp(camLook.z, input.az * lookBias, kk);
    camTarget.set(player.x + camLook.x, 0.85, player.z + 0.4 + camLook.z);
    camFocus.lerp(camTarget, 1 - Math.exp(-dt * 9));
    const goal = tmpS.set(camFocus.x, Math.sin(pr) * zoomDist, camFocus.z + Math.cos(pr) * zoomDist);
    camera.position.lerp(goal, 1 - Math.exp(-dt * 7.5));
    camFov = lerp(camFov, S.insideBuilding ? 43 : 46, 1 - Math.exp(-dt * 5));
    S.shake = Math.max(0, S.shake - dt * 2.0);
    if (S.shake > 0) {
      camera.position.add(
        tmpV.set((Math.random() - 0.5) * S.shake, (Math.random() - 0.5) * S.shake * 0.55, (Math.random() - 0.5) * S.shake)
      );
    }
  } else {
    camera.position.set(0, 18, 14);
    camera.lookAt(0, 0, 0);
  }

  camera.fov = camFov;
  camera.lookAt(camFocus);
  camera.updateProjectionMatrix();

  if (player) {
    SEE.uP.value.set(player.x, 1.0, player.z);
    SEE.uC.value.copy(camera.position);
    SEE.uOn.value = S.running && !S.custom ? 1 : 0;
  }
  sun.position.copy(camFocus).add(sunOff);
  sun.target.position.copy(camFocus);
}

const MAX_ACTIVE_LAMPS = IS_TOUCH_ENV ? 2 : 4;
let lampT = 0;
export function updateLights(dt, player, fireMesh, heldId) {
  lampT -= dt;
  if (lampT <= 0 && player) {
    lampT = 0.35;
    const sorted = lampPos
      .map((l) => ({ l, d: (l.pos.x - player.x) ** 2 + (l.pos.z - player.z) ** 2 }))
      .sort((a, b) => a.d - b.d);
    for (let i = 0; i < lampLights.length; i++) {
      const s = i < MAX_ACTIVE_LAMPS ? sorted[i] : null;
      if (s && s.d < 34 * 34) {
        lampLights[i].position.copy(s.l.pos);
        lampLights[i].color.setHex(s.l.color || 0xffc678);
        lampLights[i].distance = s.l.dist || 16;
        lampLights[i].userData = { on: true, base: s.l.intensity || 48, blink: s.l.blink || false };
      } else {
        lampLights[i].userData = { on: false };
      }
    }
  }

  const dk = SKY.dark;
  for (let i = 0; i < lampLights.length; i++) {
    const l = lampLights[i];
    if (!l.userData.on) {
      l.intensity = 0;
      continue;
    }
    const pulse = l.userData.blink ? (Math.sin(S.t * 4.5 + i) > 0.2 ? 1.0 : 0.15) : 1.0;
    l.intensity = (l.userData.base || 48) * (SKY.underground ? 1.0 : Math.max(0.05, dk)) * pulse;
  }

  const fireObj = S.baseGrid.stations.find((q) => q.kind === 'campfire');
  const fireLit = S.regionId === 'camp' && S.floorId === 'surface' && fireObj && fireObj.built && fireObj.fuel > 0;
  const fl = 0.85 + 0.15 * Math.sin(S.t * 13.4) * Math.sin(S.t * 7.1);
  fireLight.intensity = fireLit ? (18 + 34 * dk) * fl * smooth(0, 0.5, fireObj.fuel) : 0;
  if (fireMesh) {
    fireMesh.visible = fireLit;
    if (fireLit) {
      fireMesh.scale.set(1 + 0.07 * Math.sin(S.t * 9), 0.88 + 0.26 * Math.abs(Math.sin(S.t * 11)), 1 + 0.07 * Math.cos(S.t * 8));
    }
  }

  if (player) {
    const hasTorch = heldId === 'torch' || heldId === 'lantern';
    const wantSpot = S.torch && !S.custom && (dk > 0.20 || SKY.underground);
    const spotGain = SKY.underground ? 1.15 : smooth(0.18, 0.72, dk);
    player.spot.intensity = wantSpot ? 175 * spotGain : 0;
    if (player.spotCone) {
      player.spotCone.visible = wantSpot;
      player.spotCone.material.opacity = (SKY.underground ? 0.09 : 0.08 * spotGain) * (0.94 + 0.06 * Math.sin(S.t * 22));
    }

    if (hasTorch) {
      torchLight.position.set(player.x, 1.45, player.z);
      torchLight.intensity = 28 * fl;
    } else {
      torchLight.intensity = 0;
    }
  }

  const tintEl = document.getElementById('darkTint');
  if (tintEl) {
    const vignette = SKY.underground ? 0.82 : dk * 0.72;
    tintEl.style.opacity = vignette.toFixed(2);
  }
}

export function setShadows(on) {
  if (renderer.shadowMap.enabled === on) return;
  renderer.shadowMap.enabled = on;
  sun.castShadow = on;
  scene.traverse((o) => {
    if (!o.material) return;
    if (Array.isArray(o.material)) o.material.forEach((m) => { if (m) m.needsUpdate = true; });
    else o.material.needsUpdate = true;
  });
}

let qLevel = 0;
export function applyQuality() {
  const q = SET.quality;
  const dpr = window.devicePixelRatio || 1;
  if (q === 'low') {
    pixelRatio = 1;
    setShadows(false);
    qLevel = 2;
  } else if (q === 'high') {
    pixelRatio = Math.min(dpr, 2);
    setShadows(!Q.has('noshadow'));
    qLevel = 0;
  } else {
    pixelRatio = Q.has('pr') ? parseFloat(Q.get('pr')) : Math.min(dpr, 1.5); // 1.5 looks sharp on a phone and costs ~45% fewer pixels than 2
    setShadows(!Q.has('noshadow'));
    qLevel = 0;
  }
  renderer.setPixelRatio(pixelRatio);
  setPostQuality(SET.quality, renderer);
  resizeRenderer();
}

export function resizeRenderer() {
  renderer.setSize(innerWidth, innerHeight, false);
  resizePost(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}

export function stepQualityGovernor(fps, cap = 60) {
  if (!S.running || S.paused || SET.quality !== 'auto' || qLevel >= 2) return;
  if (fps < cap * 0.8) {
    qLevel++;
    if (qLevel === 1) {
      pixelRatio = Math.max(1.15, pixelRatio * 0.8);
      renderer.setPixelRatio(pixelRatio);
      resizeRenderer();
    } else {
      setShadows(false);
    }
  }
}
