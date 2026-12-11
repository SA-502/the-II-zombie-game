// Staged GLB/GLZ asset loader, vertex-color baking, and custom shader materials
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';
import { rand } from '../core/utils.js';
import { DEFLOOK, HEADS, SKINS, JACKETS, PANTS, HAIRS } from '../core/config.js';
import { look } from '../core/state.js';
import { T } from '../core/i18n.js';

export const SEE = {
  uP: { value: new THREE.Vector3() },
  uC: { value: new THREE.Vector3() },
  uOn: { value: 0 },
};

export const VISION = {
  uVisionMap: { value: null },
  uVisionOrigin: { value: new THREE.Vector2(0, 0) },
  uVisionSize: { value: 96.0 },
  uVisionOn: { value: 0 },
};

export const WIND = {
  uWindTime: { value: 0 },
  uWindAmp: { value: 0.08 },
};

export function createLitMaterial({ wind = false, windBase = 0.55, windScale = 0.35, color = 0xffffff, roughness = 0.82 } = {}) {
  const m = new THREE.MeshStandardMaterial({
    color,
    vertexColors: true,
    roughness,
    metalness: 0.06,
  });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, SEE, VISION, WIND);
    sh.vertexShader = sh.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vGwW;
uniform float uWindTime;
uniform float uWindAmp;`
      )
      .replace(
        '#include <begin_vertex>',
        wind
          ? `#include <begin_vertex>
float wH = max(0.0, position.y - ${windBase.toFixed(2)});
if (wH > 0.0) {
  vec4 wp0 = modelMatrix * vec4(position, 1.0);
  #ifdef USE_INSTANCING
    wp0 = modelMatrix * instanceMatrix * vec4(position, 1.0);
  #endif
  float phase = wp0.x * 0.45 + wp0.z * 0.35 + uWindTime * 2.2;
  transformed.x += sin(phase) * uWindAmp * min(2.2, wH * ${windScale.toFixed(2)});
  transformed.z += cos(phase * 0.85) * uWindAmp * 0.65 * min(2.2, wH * ${windScale.toFixed(2)});
}`
          : '#include <begin_vertex>'
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
vec4 gwW = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
gwW = instanceMatrix * gwW;
#endif
vGwW = (modelMatrix * gwW).xyz;`
      );

    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vGwW;
uniform vec3 uP;
uniform vec3 uC;
uniform float uOn;
uniform sampler2D uVisionMap;
uniform vec2 uVisionOrigin;
uniform float uVisionSize;
uniform float uVisionOn;`
      )
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
if (uOn > 0.5 && vGwW.y > 0.75) {
  vec3 ab = uP - uC;
  float denom = max(0.0001, dot(ab, ab));
  float t = clamp(dot(vGwW - uC, ab) / denom, 0.0, 1.0);
  if (t < 0.97) {
    float d = length(vGwW - (uC + ab * t));
    float a = 1.0 - smoothstep(1.5, 2.35, d);
    vec2 q = mod(floor(gl_FragCoord.xy), 4.0);
    int ix = int(q.x) + int(q.y) * 4;
    float bay[16] = float[16](0.0, 8.0, 2.0, 10.0, 12.0, 4.0, 14.0, 6.0, 3.0, 11.0, 1.0, 9.0, 15.0, 7.0, 13.0, 5.0);
    if (a > (bay[ix] + 0.5) / 16.0) discard;
  }
}`
      )
      .replace(
        '#include <dithering_fragment>',
        `if (uVisionOn > 0.5) {
  vec2 uvVis = (vGwW.xz - uVisionOrigin) / uVisionSize + 0.5;
  if (uvVis.x >= 0.0 && uvVis.x <= 1.0 && uvVis.y >= 0.0 && uvVis.y <= 1.0) {
    float vis = texture2D(uVisionMap, uvVis).r;
    gl_FragColor.rgb *= mix(0.03, 1.0, vis);
  }
}
#include <dithering_fragment>`
      );
  };
  m.customProgramCacheKey = () => (wind ? `gw-lit-wind-${windBase}-${windScale}-v2` : 'gw-lit-v2');
  return m;
}

export const MAT_LIT = createLitMaterial({ wind: false });
export const MAT_FOLIAGE = createLitMaterial({ wind: true, roughness: 0.88 });
export const MAT_GRASS = createLitMaterial({ wind: true, windBase: 0.03, windScale: 0.72, roughness: 0.92 });
export const MAT_LOOTED = createLitMaterial({ wind: false, color: 0x6a6a6a, roughness: 0.95 });
export const MAT_GLOW = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: true });

export const isGlow = (m) => !!(m && m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0.01);

export function paint(geom, c) {
  const n = geom.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    a[i * 3] = c.r;
    a[i * 3 + 1] = c.g;
    a[i * 3 + 2] = c.b;
  }
  geom.setAttribute('color', new THREE.BufferAttribute(a, 3));
}

export function collect(meshes, relFn, tint) {
  const lit = [];
  const glow = [];
  for (const m of meshes) {
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    let col = null;
    const ca = g.attributes.color;
    if (ca) {
      col = new Float32Array(ca.count * 3);
      for (let i = 0; i < ca.count; i++) {
        col[i * 3] = ca.getX(i);
        col[i * 3 + 1] = ca.getY(i);
        col[i * 3 + 2] = ca.getZ(i);
      }
    }
    for (const k of Object.keys(g.attributes)) {
      if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    }
    g.applyMatrix4(relFn(m));
    const mat = m.material;
    if (isGlow(mat)) {
      paint(g, mat.emissive.clone().multiplyScalar(mat.emissiveIntensity ?? 1));
      glow.push(g);
    } else if (col) {
      if (tint) {
        const c = new THREE.Color();
        for (let i = 0; i < col.length; i += 3) {
          c.setRGB(col[i], col[i + 1], col[i + 2]);
          tint(mat.name, c);
          col[i] = c.r;
          col[i + 1] = c.g;
          col[i + 2] = c.b;
        }
      }
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
      lit.push(g);
    } else {
      const c = mat.color.clone();
      if (tint) tint(mat.name, c);
      paint(g, c);
      lit.push(g);
    }
  }
  return {
    lit: lit.length ? mergeGeometries(lit, false) : null,
    glow: glow.length ? mergeGeometries(glow, false) : null,
  };
}

export function bakeRig(root, { tint = null, cast = false } = {}) {
  const byParent = new Map();
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (o.isMesh) {
      if (!byParent.has(o.parent)) byParent.set(o.parent, []);
      byParent.get(o.parent).push(o);
    }
  });
  for (const [p, ms] of byParent) {
    const { lit, glow } = collect(ms, (m) => { m.updateMatrix(); return m.matrix; }, tint);
    for (const m of ms) p.remove(m);
    if (lit) {
      const mesh = new THREE.Mesh(lit, MAT_LIT);
      mesh.castShadow = cast;
      p.add(mesh);
    }
    if (glow) {
      p.add(new THREE.Mesh(glow, MAT_GLOW));
    }
  }
  return root;
}

export const A = {
  ready: false,
  extendedReady: false,
  hero: null,
  heroParts: [],
  playerClips: [],
  playerSrc: null,
  playerProto: null,
  zombieClips: [],
  zVariants: {}, // variantName -> { name, root, kind, h, sc }
  ZV: [],
  ZPROTO: [],
  props: {},
  weaponMeta: null,
  zmeta: null,
  hmeta: null,
};

const PROP_COLLIDERS = {
  Prop_Tombstone: [[0, 0, 0.5]],
  Prop_Obelisk: [[0, 0, 0.5]],
  Prop_Urn: [[0, 0, 0.45]],
  Prop_DeadTree: [[0, 0, 0.34]],
  Prop_Crate: [[0, 0, 0.62]],
  Prop_Barrel: [[0, 0, 0.38]],
  Prop_BarrelToxic: [[0, 0, 0.38]],
  Prop_Car: [[0, -1.35, 1.05], [0, 0, 1.05], [0, 1.35, 1.05]],
  Prop_Lamp: [[0, 0, 0.2]],
  Prop_Rock1: [[0, 0, 0.8]],
  Prop_Rock2: [[0, 0, 0.5]],
  Prop_Workbench: [[-0.5, 0, 0.55], [0.5, 0, 0.55]],
  Prop_Campfire: [[0, 0, 0.55]],
  Prop_Tent: [[-0.7, 0, 0.8], [0.7, 0, 0.8], [0, 0, 0.8]],
  Prop_Chest: [[0, 0, 0.55]],
  Prop_Flame: [],
};

export function bakeProps(scene3, meta, tag) {
  scene3.updateMatrixWorld(true);
  let n = 0;
  for (const node of scene3.children) {
    if (!/^(Prop_|W_)/.test(node.name)) continue;
    const inv = new THREE.Matrix4().copy(node.matrixWorld).invert();
    const meshes = [];
    node.traverse((o) => { if (o.isMesh) meshes.push(o); });
    const { lit, glow } = collect(meshes, (m) => new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    const mm = meta && meta.models && meta.models[node.name];
    const cols = mm ? (mm.collider || []).map(([x, y, r]) => [x, -y, r]) : (PROP_COLLIDERS[node.name] || []);
    const tags = (mm && mm.tags) || [];
    const isWind = tag === 'nature' && tags.some((tg) => tg === 'tree' || tg === 'grass' || tg === 'bush' || tg === 'plant');
    const isShort = tag === 'nature' && !tags.includes('tree') && tags.some((tg) => tg === 'grass' || tg === 'bush' || tg === 'plant');
    const t = {
      name: node.name,
      lit,
      glow,
      colliders: cols,
      meta: mm || {},
      tags,
      pack: tag,
      wind: isWind,
      shortGrass: isShort,
    };
    const lamp = node.getObjectByName('Lamp_Light');
    if (lamp) t.lamp = lamp.position.clone();
    A.props[node.name] = t;
    n++;
  }
  return n;
}

export function charMat(m, hasCol) {
  if (isGlow(m)) {
    const g = new THREE.MeshBasicMaterial({
      color: m.emissive.clone().multiplyScalar(m.emissiveIntensity || 1),
      toneMapped: false,
      fog: true,
    });
    g.name = m.name;
    return g;
  }
  const l = new THREE.MeshStandardMaterial({
    color: m.color.clone(),
    vertexColors: hasCol,
    roughness: 0.82,
    metalness: 0.05,
  });
  l.name = m.name;
  return l;
}

function variantOf(o, names) {
  for (let q = o; q; q = q.parent) {
    const n = q.name.replace(/_\d+$/, '');
    if (names.includes(q.name)) return q.name;
    if (names.includes(n)) return n;
  }
  return null;
}

export function prepChar(root, keep, names) {
  const drop = [];
  root.traverse((o) => {
    if (!(o.isMesh || o.isSkinnedMesh)) return;
    const v = variantOf(o, names);
    if (v && !keep(v)) {
      drop.push(o);
      return;
    }
    const arr = Array.isArray(o.material) ? o.material : [o.material];
    const hasCol = !!o.geometry.attributes.color;
    const nm = arr.map((m) => charMat(m, hasCol));
    o.material = Array.isArray(o.material) ? nm : nm[0];
    o.castShadow = true;
    o.receiveShadow = false;
    o.frustumCulled = false;
    o.userData.part = v;
  });
  for (const o of drop) if (o.parent) o.parent.remove(o);
  return root;
}

const HEAD_PART = {
  helmet: 'H_Helmet',
  cap: 'H_Cap',
  beanie: 'H_Beanie',
  shemagh: 'H_Shemagh',
  ghutra: 'H_Ghutra',
  bandana: 'H_Bandana',
  hair: 'H_Hair_Short',
  hairlong: 'H_Hair_Long',
  curly: 'H_Hair_Curly',
  none: null,
};
const BEARD_PART = { none: null, stubble: 'B_Stubble', beard: 'B_Beard' };

export function initHeroSkinned(g) {
  A.hero = g;
  A.playerClips = g.animations;
  const names = [];
  g.scene.traverse((o) => {
    if (/^(P_|H_|B_)/.test(o.name)) {
      const n = o.name.replace(/_\d+$/, '');
      if (!names.includes(n)) names.push(n);
    }
  });
  A.heroParts = names;
  A.playerProto = buildPlayerProto();
}

export function buildPlayerProto(equipState = null) {
  if (!A.hero) return A.playerSrc ? bakeRig(A.playerSrc.clone(true), { cast: true }) : new THREE.Group();
  const want = new Set(['P_Body', 'P_Jacket', 'P_Pants', 'P_Boots']);

  // Reflect equipped gear directly on the 3D survivor!
  const hasArmor = equipState && equipState.armor;
  const hasPack = equipState && equipState.pack;
  const hasHead = equipState && equipState.head;

  if (look.vest || hasArmor) want.add('P_Vest');
  if (look.pack || hasPack) want.add('P_Pack');
  if (look.goggles || (hasHead && hasHead.id === 'gas_mask')) want.add('H_Goggles');

  let headChoice = look.head;
  if (hasHead) {
    if (hasHead.id === 'hardhat' || hasHead.id === 'helmet_moto' || hasHead.id === 'helmet_mil') headChoice = 'helmet';
    else if (hasHead.id === 'gas_mask') headChoice = 'bandana';
  }
  const hp = HEAD_PART[headChoice];
  if (hp) want.add(hp);
  const bp = BEARD_PART[look.beard || 'none'];
  if (bp) want.add(bp);

  const root = prepChar(SkeletonUtils.clone(A.hero.scene), (v) => want.has(v) || !/^(P_|H_|B_)/.test(v), A.heroParts);
  const sk = SKINS[look.skin];
  const jk = JACKETS[look.jacket];
  const pn = PANTS[look.pants];
  const hc = HAIRS[look.hair || 0];

  root.traverse((o) => {
    if (!o.isMesh && !o.isSkinnedMesh) return;
    const arr = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of arr) {
      if (!m.color || isGlow(m)) continue;
      const n = m.name;
      if (n === 'skin' && sk) m.color.set(sk);
      else if ((n === 'jacket' || n === 'shirt') && jk) m.color.set(jk);
      else if (n === 'pants' && pn) m.color.set(pn);
      else if (n === 'hair' && hc) m.color.set(hc);
      else if (n === 'vest' && hasArmor) {
        if (hasArmor.id === 'vest_leather') m.color.set('#6e482b');
        else if (hasArmor.id === 'vest_scrap') m.color.set('#606870');
        else if (hasArmor.id === 'vest_tactical') m.color.set('#28362a');
      } else if (n === 'helmet' && hasHead) {
        if (hasHead.id === 'hardhat') m.color.set('#e0a828');
        else if (hasHead.id === 'helmet_moto') m.color.set('#b83228');
        else if (hasHead.id === 'helmet_mil') m.color.set('#384836');
      } else if (n === 'pack' && hasPack) {
        if (hasPack.id === 'pack_canvas') m.color.set('#968868');
        else if (hasPack.id === 'pack_ranger') m.color.set('#6e492e');
        else if (hasPack.id === 'pack_expedition') m.color.set('#3d5a70');
        else if (hasPack.id === 'pack_military') m.color.set('#384634');
      }
    }
  });
  return root;
}

export function initZombieSkinned(g) {
  A.zombieClips = g.animations;
  const meta = (A.zmeta && A.zmeta.variants) || {};
  const names = Object.keys(meta);
  if (!names.length) {
    g.scene.traverse((o) => {
      if (/^Z_/.test(o.name)) {
        const n = o.name.replace(/_\d+$/, '');
        if (!names.includes(n)) names.push(n);
      }
    });
  }
  A.ZV = [];
  A.zVariants = {};
  for (const nm of names) {
    const root = prepChar(SkeletonUtils.clone(g.scene), (v) => v === nm, names);
    const kind =
      /Runner/i.test(nm) ? 'runner' :
      /Brute/i.test(nm) ? 'brute' :
      /Bloat/i.test(nm) ? 'bloater' :
      /Soldier/i.test(nm) ? 'soldier' :
      /Worker/i.test(nm) ? 'worker' :
      /Patient/i.test(nm) ? 'screamer' : 'walker';
    const entry = {
      name: nm,
      root,
      kind,
      h: (meta[nm] && meta[nm].h) || 1.9,
      sc: (meta[nm] && meta[nm].scale) || 1.0,
    };
    A.zVariants[nm] = entry;
    A.ZV.push(entry);
  }
}

let _extendedPromise = null;
export function awaitExtendedAssets() {
  return _extendedPromise || Promise.resolve();
}

export async function loadAssets(onProgress) {
  const loader = new GLTFLoader();
  let b64 = null;
  const isGlb = (buf) => buf && buf.byteLength > 12 && new Uint8Array(buf, 0, 4).join() === '103,108,84,70';
  const unz = (buf) => {
    if (!buf || buf.byteLength < 4) return buf;
    const h = new Uint8Array(buf, 0, 2);
    if (h[0] !== 0x1f || h[1] !== 0x8b) return buf;
    const u = gunzipSync(new Uint8Array(buf));
    return u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength);
  };
  const packed = async () => {
    if (!b64) {
      try { b64 = await (await fetch('models/models.json')).json(); } catch (e) { b64 = {}; }
    }
    return b64;
  };

  let done = 0;
  const TOTAL = 6; // fast core packs
  const prog = () => {
    done++;
    if (onProgress) onProgress(Math.min(99, Math.round((done / TOTAL) * 100)));
  };

  const loadGLB = async (name, optional = false, track = true) => {
    let buf = null;
    if (track) setTimeout(prog, 0);
    try { const r = await fetch(`models/${name}.glz`); if (r.ok) buf = unz(await r.arrayBuffer()); } catch (e) { /* next */ }
    if (!isGlb(buf)) try { const r = await fetch(`models/${name}.glb`); if (r.ok) buf = await r.arrayBuffer(); } catch (e) { /* next */ }
    if (!isGlb(buf)) {
      const pk = await packed();
      if (!pk[name]) { if (optional) return null; throw new Error('missing model ' + name); }
      const bin = atob(pk[name]);
      const u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      buf = unz(u8.buffer);
    }
    return new Promise((res, rej) => loader.parse(buf, '', res, rej));
  };

  const loadMeta = async (name) => {
    try { const r = await fetch(`models/${name}.json`); if (r.ok) return await r.json(); } catch (e) { /* next */ }
    const pk = await packed();
    return (pk._meta && pk._meta[name]) || null;
  };

  // Stage 1: Core gameplay packs (fast start on iPhone!)
  const [natureG, objectsG, weaponsG, zombiesG, heroG] = await Promise.all([
    loadGLB('nature', true),
    loadGLB('objects', true),
    loadGLB('weapons', true),
    loadGLB('zombies', true),
    loadGLB('hero', true),
  ]);

  if (natureG) bakeProps(natureG.scene, await loadMeta('nature'), 'nature');
  if (objectsG) bakeProps(objectsG.scene, await loadMeta('objects'), 'objects');
  if (weaponsG) {
    A.weaponMeta = await loadMeta('weapons');
    bakeProps(weaponsG.scene, A.weaponMeta, 'weapons');
  }
  A.zmeta = zombiesG ? await loadMeta('zombies') : null;
  A.hmeta = heroG ? await loadMeta('hero') : null;
  if (zombiesG) initZombieSkinned(zombiesG);
  if (heroG) initHeroSkinned(heroG);

  // Fallback legacy check only if skinned packs failed
  if (!zombiesG || !heroG) {
    const [zg, pg, rg] = await Promise.all([loadGLB('zombie', true, false), loadGLB('player', true, false), loadGLB('props', true, false)]);
    if (rg) bakeProps(rg.scene, null, 'legacy');
    if (zg && !zombiesG) A.zombieClips = zg.animations;
    if (pg && !heroG) { A.playerClips = pg.animations; A.playerSrc = pg.scene; A.playerProto = buildPlayerProto(); }
  }

  A.ready = true;
  if (onProgress) onProgress(100);

  // Stage 2: Background stream heavy exterior packs (buildings + vehicles)
  _extendedPromise = (async () => {
    const bldgG = await loadGLB('buildings', true, false);
    if (bldgG) bakeProps(bldgG.scene, await loadMeta('buildings'), 'buildings');
    await new Promise((r) => setTimeout(r, 40));
    const vehG = await loadGLB('vehicles', true, false);
    if (vehG) bakeProps(vehG.scene, await loadMeta('vehicles'), 'vehicles');
    A.extendedReady = true;
  })();

  // Start background streaming right away without blocking menu start
  return true;
}

export function ensureProp(name) {
  if (A.props[name]) return true;
  const STAND_IN = {
    Prop_Workbench_L1: 'Prop_Workbench',
    Prop_Workbench_L2: 'Prop_Workbench',
    Prop_Workbench_L3: 'Prop_Workbench',
    Prop_Tent_Torn: 'Prop_Tent',
    Prop_Tent_Small: 'Prop_Tent',
    Prop_Tent_Large: 'Prop_Tent',
    Prop_Storage_Chest: 'Prop_Chest',
    Prop_Water_Barrel: 'Prop_Barrel',
    Prop_Barrel_Toxic: 'Prop_BarrelToxic',
  };
  if (STAND_IN[name] && ensureProp(STAND_IN[name])) {
    A.props[name] = A.props[STAND_IN[name]];
    return true;
  }
  return false;
}

export const firstProp = (list) => list.find((n) => ensureProp(n)) || null;

export function propMesh(type, wind = false) {
  const t = A.props[type];
  const g = new THREE.Group();
  if (!t) return g;
  const matLit = (wind || t.wind) ? MAT_FOLIAGE : MAT_LIT;
  if (t.lit) {
    const m = new THREE.Mesh(t.lit, matLit);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  if (t.glow) g.add(new THREE.Mesh(t.glow, MAT_GLOW));
  return g;
}
