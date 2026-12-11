// Sculpted procedural vertex-colored geometry builders (NO raw blocks, NO crosses)
// Registers modular enterable walls/doors/windows/roofs, base stations, projects, and articulated animal rigs.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { MAT_LIT, MAT_GLOW, paint } from './loader.js';

const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3(1, 1, 1);
const _v = new THREE.Vector3();
const _m = new THREE.Matrix4();

function bakePart(geom, hex, x, y, z, ry = 0, rz = 0, rx = 0, aoBottom = 0.72, topBoost = 1.08) {
  const g = geom.index ? geom.toNonIndexed() : geom.clone();
  if (!g.attributes.normal) g.computeVertexNormals();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  _m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s);
  g.applyMatrix4(_m);
  const pos = g.attributes.position;
  let minY = 1e9, maxY = -1e9;
  for (let i = 0; i < pos.count; i++) {
    const py = pos.getY(i);
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }
  const span = Math.max(0.05, maxY - minY);
  const base = new THREE.Color(hex);
  const cols = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const t = (pos.getY(i) - minY) / span;
    const f = aoBottom + (topBoost - aoBottom) * t;
    cols[i * 3] = Math.min(1, base.r * f);
    cols[i * 3 + 1] = Math.min(1, base.g * f);
    cols[i * 3 + 2] = Math.min(1, base.b * f);
  }
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return g;
}

// Sculpted bevel-edged prism (segmented cylinder/extruded box so edges catch directional light softly)
function bevelBlock(w, h, d) {
  const r = Math.min(w, h, d) * 0.08;
  const shape = new THREE.Shape();
  const hw = w / 2 - r, hd = d / 2 - r;
  shape.moveTo(-hw, -hd - r);
  shape.lineTo(hw, -hd - r);
  shape.quadraticCurveTo(hw + r, -hd - r, hw + r, -hd);
  shape.lineTo(hw + r, hd);
  shape.quadraticCurveTo(hw + r, hd + r, hw, hd + r);
  shape.lineTo(-hw, hd + r);
  shape.quadraticCurveTo(-hw - r, hd + r, -hw - r, hd);
  shape.lineTo(-hw - r, -hd);
  shape.quadraticCurveTo(-hw - r, -hd - r, -hw, -hd - r);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.02, h - r * 2), bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 1 });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, r - h / 2, 0);
  return geo;
}

function mergeList(parts) {
  const lit = [], glow = [];
  for (const p of parts) {
    if (p.glow) glow.push(p.g);
    else lit.push(p.g);
  }
  return {
    lit: lit.length ? mergeGeometries(lit, false) : null,
    glow: glow.length ? mergeGeometries(glow, false) : null,
  };
}

function reg(A, name, parts, colliders = [], meta = {}, tags = [], opts = {}) {
  const { lit, glow } = mergeList(parts);
  for (const p of parts) p.g.dispose();
  A.props[name] = {
    name,
    lit,
    glow,
    colliders,
    meta,
    tags,
    pack: 'proc',
    wind: !!opts.wind,
    shortGrass: !!opts.shortGrass,
  };
}

const P = (geom, hex, x = 0, y = 0, z = 0, ry = 0, rz = 0, rx = 0, ao = 0.72) => ({
  g: bakePart(geom, hex, x, y, z, ry, rz, rx, ao),
  glow: false,
});
const G = (geom, hex, x = 0, y = 0, z = 0, ry = 0) => {
  const g = bakePart(geom, hex, x, y, z, ry, 0, 0, 1.0, 1.0);
  return { g, glow: true };
};

const ARCH_THEMES = {
  najdi: { wall: '#c9ad7f', trim: '#9e7b50', plinth: '#7c6548', roof: '#b5966a', floor: '#8d7252', wood: '#5e4028', door: '#6d4727', teeth: true },
  concrete: { wall: '#9a9892', trim: '#706f6b', plinth: '#565654', roof: '#6f7275', floor: '#7c7b77', wood: '#6e5236', door: '#5a432d' },
  shop: { wall: '#c7beaa', trim: '#3b6a7a', plinth: '#4a4e54', roof: '#666b70', floor: '#9c978d', wood: '#594230', door: '#4d5d6b' },
  wood: { wall: '#8f673f', trim: '#634427', plinth: '#543c26', roof: '#5b4434', floor: '#7a5838', wood: '#573c24', door: '#6b492b' },
  iron: { wall: '#6b727a', trim: '#434950', plinth: '#33383e', roof: '#50565d', floor: '#4f555c', wood: '#43484f', door: '#3d454d' },
  bunker: { wall: '#6e7378', trim: '#3f454b', plinth: '#2f3338', roof: '#4d5359', floor: '#585d63', wood: '#b8862d', door: '#39464f' },
};

export function registerProceduralModels(A) {
  const H = 3.05; // wall height

  // 1. Modular enterable building pieces per theme
  for (const [key, th] of Object.entries(ARCH_THEMES)) {
    const capKey = key[0].toUpperCase() + key.slice(1);

    // 2m Solid Wall
    {
      const parts = [
        P(bevelBlock(2.04, 0.36, 0.34), th.plinth, 0, 0.18, 0),
        P(bevelBlock(2.02, H - 0.56, 0.28), th.wall, 0, 0.36 + (H - 0.56) / 2, 0),
        P(bevelBlock(2.06, 0.22, 0.34), th.trim, 0, H - 0.11, 0),
      ];
      if (th.teeth) {
        // Najdi stepped parapet accents & wooden drainage beams (marazim)
        for (let sx = -0.65; sx <= 0.66; sx += 0.65) {
          parts.push(P(new THREE.ConeGeometry(0.18, 0.28, 4), th.trim, sx, H + 0.14, 0, Math.PI / 4));
        }
        parts.push(P(new THREE.CylinderGeometry(0.045, 0.045, 0.52, 7), th.wood, 0.55, H - 0.45, 0, 0, 0, Math.PI / 2));
      }
      reg(A, `Mod_${capKey}_Wall2`, parts, [[-0.55, 0, 0.28], [0.55, 0, 0.28]], { w: 2 }, ['building', 'wall']);
    }

    // 4m Solid Wall
    {
      const parts = [
        P(bevelBlock(4.04, 0.36, 0.34), th.plinth, 0, 0.18, 0),
        P(bevelBlock(4.02, H - 0.56, 0.28), th.wall, 0, 0.36 + (H - 0.56) / 2, 0),
        P(bevelBlock(4.06, 0.22, 0.34), th.trim, 0, H - 0.11, 0),
      ];
      if (th.teeth) {
        for (let sx = -1.5; sx <= 1.51; sx += 0.75) {
          parts.push(P(new THREE.ConeGeometry(0.18, 0.28, 4), th.trim, sx, H + 0.14, 0, Math.PI / 4));
        }
        parts.push(P(new THREE.CylinderGeometry(0.05, 0.05, 0.54, 7), th.wood, -0.9, H - 0.45, 0, 0, 0, Math.PI / 2));
        parts.push(P(new THREE.CylinderGeometry(0.05, 0.05, 0.54, 7), th.wood, 0.9, H - 0.45, 0, 0, 0, Math.PI / 2));
      }
      reg(A, `Mod_${capKey}_Wall4`, parts, [[-1.5, 0, 0.28], [-0.5, 0, 0.28], [0.5, 0, 0.28], [1.5, 0, 0.28]], { w: 4 }, ['building', 'wall']);
    }

    // 2m DoorFrame (gap 1.1m in center)
    {
      const parts = [
        P(bevelBlock(0.48, H, 0.30), th.wall, -0.78, H / 2, 0),
        P(bevelBlock(0.48, H, 0.30), th.wall, 0.78, H / 2, 0),
        P(bevelBlock(1.16, 0.85, 0.30), th.wall, 0, H - 0.425, 0),
        P(bevelBlock(0.1, 2.22, 0.34), th.wood, -0.51, 1.11, 0),
        P(bevelBlock(0.1, 2.22, 0.34), th.wood, 0.51, 1.11, 0),
        P(bevelBlock(1.16, 0.12, 0.36), th.wood, 0, 2.22, 0),
      ];
      reg(A, `Mod_${capKey}_DoorFrame`, parts, [[-0.8, 0, 0.26], [0.8, 0, 0.26]], { w: 2 }, ['building', 'doorframe']);
    }

    // Hinged Door Leaf (pivot at x = -0.46 so local mesh runs 0..0.92 along +X)
    {
      const parts = [
        P(bevelBlock(0.92, 2.12, 0.08), th.door, 0.46, 1.06, 0),
        P(bevelBlock(0.84, 0.14, 0.11), th.trim, 0.46, 0.55, 0),
        P(bevelBlock(0.84, 0.14, 0.11), th.trim, 0.46, 1.55, 0),
        P(new THREE.SphereGeometry(0.055, 8, 6), '#d9b44a', 0.84, 1.02, 0.07),
        P(new THREE.SphereGeometry(0.055, 8, 6), '#d9b44a', 0.84, 1.02, -0.07),
      ];
      reg(A, `Mod_${capKey}_DoorLeaf`, parts, [], {}, ['door']);
    }

    // 2m Window Wall (sill at 0.88m, opening 1.05m wide × 1.15m tall)
    {
      const parts = [
        P(bevelBlock(2.04, 0.90, 0.30), th.wall, 0, 0.45, 0),
        P(bevelBlock(0.50, H - 0.90, 0.30), th.wall, -0.76, 0.90 + (H - 0.90) / 2, 0),
        P(bevelBlock(0.50, H - 0.90, 0.30), th.wall, 0.76, 0.90 + (H - 0.90) / 2, 0),
        P(bevelBlock(1.12, 0.95, 0.30), th.wall, 0, H - 0.475, 0),
        P(bevelBlock(1.14, 0.10, 0.38), th.wood, 0, 0.92, 0), // sill
        P(bevelBlock(1.14, 0.10, 0.36), th.wood, 0, 2.08, 0), // lintel
        P(new THREE.CylinderGeometry(0.03, 0.03, 1.14, 6), th.wood, -0.22, 1.5, 0), // lattice bar
        P(new THREE.CylinderGeometry(0.03, 0.03, 1.14, 6), th.wood, 0.22, 1.5, 0),
      ];
      reg(A, `Mod_${capKey}_WindowWall`, parts, [[-0.65, 0, 0.28], [0, 0, 0.28], [0.65, 0, 0.28]], {}, ['building', 'window']);
    }

    // 2m Cracked Destructible Wall (Sledgehammer target)
    {
      const parts = [
        P(bevelBlock(0.75, H, 0.28), th.wall, -0.62, H / 2, 0),
        P(bevelBlock(0.75, H, 0.28), th.wall, 0.62, H / 2, 0),
        P(bevelBlock(0.70, 0.85, 0.26), '#4a4038', 0, 0.42, 0, 0.08),
        P(bevelBlock(0.72, 0.80, 0.26), th.wall, 0, 2.6, 0, -0.05),
        P(bevelBlock(0.52, 1.35, 0.22), '#2b2520', 0, 1.52, 0, 0.12), // dark crack core
      ];
      reg(A, `Mod_${capKey}_CrackedWall`, parts, [[-0.55, 0, 0.28], [0, 0, 0.28], [0.55, 0, 0.28]], {}, ['building', 'cracked']);
    }

    // 2x2m Floor & Roof
    reg(A, `Mod_${capKey}_Floor`, [
      P(bevelBlock(2.02, 0.08, 2.02), th.floor, 0, 0.02, 0),
    ], [], {}, ['floor']);
    reg(A, `Mod_${capKey}_Roof`, [
      P(bevelBlock(2.10, 0.16, 2.10), th.roof, 0, 0.08, 0),
      P(bevelBlock(2.14, 0.07, 0.14), th.trim, 0, 0.18, 1.0),
      P(bevelBlock(2.14, 0.07, 0.14), th.trim, 0, 0.18, -1.0),
    ], [], {}, ['roof']);
  }

  // Window barricade planks
  reg(A, 'Mod_WindowPlanks', [
    P(bevelBlock(1.16, 0.15, 0.06), '#8f673f', 0, 1.15, 0.18, 0, 0.06),
    P(bevelBlock(1.16, 0.15, 0.06), '#7a5532', 0, 1.48, 0.18, 0, -0.04),
    P(bevelBlock(1.16, 0.15, 0.06), '#9a7449', 0, 1.82, 0.18, 0, 0.05),
  ], [], {}, ['barricade']);

  // 2. Player Base Tiers (1 = Wood, 2 = Najdi Mud-Stone, 3 = Iron)
  const BASE_TIERS = [
    [1, '#8f673f', '#5d4228'],
    [2, '#c8ac7d', '#8c6e49'],
    [3, '#636c75', '#394048'],
  ];
  for (const [tier, col, trim] of BASE_TIERS) {
    reg(A, `Base_Floor_T${tier}`, [P(bevelBlock(2.0, 0.10, 2.0), col, 0, 0.03, 0)], [], {}, ['base']);
    reg(A, `Base_Wall_T${tier}`, [
      P(bevelBlock(2.0, 0.30, 0.26), trim, 0, 0.15, 0),
      P(bevelBlock(1.98, 2.45, 0.22), col, 0, 1.52, 0),
      P(bevelBlock(2.02, 0.16, 0.28), trim, 0, 2.82, 0),
    ], [[-0.55, 0, 0.26], [0.55, 0, 0.26]], {}, ['base']);
    reg(A, `Base_DoorFrame_T${tier}`, [
      P(bevelBlock(0.48, 2.85, 0.24), col, -0.76, 1.425, 0),
      P(bevelBlock(0.48, 2.85, 0.24), col, 0.76, 1.425, 0),
      P(bevelBlock(1.12, 0.72, 0.24), col, 0, 2.49, 0),
      P(bevelBlock(1.16, 0.12, 0.30), trim, 0, 2.15, 0),
    ], [[-0.78, 0, 0.25], [0.78, 0, 0.25]], {}, ['base']);
    reg(A, `Base_DoorLeaf_T${tier}`, [
      P(bevelBlock(0.92, 2.08, 0.08), trim, 0.46, 1.04, 0),
      P(new THREE.SphereGeometry(0.05, 8, 6), '#d9b44a', 0.84, 1.0, 0.07),
      P(new THREE.SphereGeometry(0.05, 8, 6), '#d9b44a', 0.84, 1.0, -0.07),
    ], [], {}, ['base']);
    reg(A, `Base_Window_T${tier}`, [
      P(bevelBlock(2.0, 0.92, 0.24), col, 0, 0.46, 0),
      P(bevelBlock(0.50, 1.93, 0.24), col, -0.75, 1.88, 0),
      P(bevelBlock(0.50, 1.93, 0.24), col, 0.75, 1.88, 0),
      P(bevelBlock(1.06, 0.75, 0.24), col, 0, 2.47, 0),
      P(bevelBlock(1.12, 0.1, 0.32), trim, 0, 0.94, 0),
    ], [[-0.65, 0, 0.26], [0, 0, 0.26], [0.65, 0, 0.26]], {}, ['base']);
  }

  // 3. New Sculpted Base Stations & Strategic Projects
  // Smelter
  reg(A, 'Prop_Smelter', [
    P(new THREE.CylinderGeometry(0.75, 0.86, 0.45, 12), '#6b5344', 0, 0.22, 0),
    P(new THREE.SphereGeometry(0.68, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), '#9c5b45', 0, 0.44, 0),
    P(new THREE.CylinderGeometry(0.20, 0.25, 0.85, 10), '#5e4638', 0, 1.25, -0.15),
    P(bevelBlock(0.46, 0.44, 0.24), '#3b322d', 0, 0.44, 0.58),
    G(new THREE.SphereGeometry(0.18, 8, 6), '#ff6a1a', 0, 0.42, 0.56),
  ], [[0, 0, 0.8]], {}, ['station']);

  // Carpentry Bench
  reg(A, 'Prop_CarpentryBench', [
    P(bevelBlock(1.75, 0.10, 0.82), '#a88455', 0, 0.88, 0),
    P(bevelBlock(0.12, 0.84, 0.12), '#5a4230', -0.74, 0.42, -0.30),
    P(bevelBlock(0.12, 0.84, 0.12), '#5a4230', 0.74, 0.42, -0.30),
    P(bevelBlock(0.12, 0.84, 0.12), '#5a4230', -0.74, 0.42, 0.30),
    P(bevelBlock(0.12, 0.84, 0.12), '#5a4230', 0.74, 0.42, 0.30),
    P(bevelBlock(0.75, 0.14, 0.22), '#c09a63', -0.25, 0.99, 0.08, 0.14),
    P(bevelBlock(0.55, 0.18, 0.04), '#8a929c', 0.45, 0.98, -0.05, -0.3), // saw blade
  ], [[-0.45, 0, 0.5], [0.45, 0, 0.5]], {}, ['station']);

  // Chemistry / Ammo Station
  reg(A, 'Prop_ChemBench', [
    P(bevelBlock(1.65, 0.09, 0.80), '#6b737c', 0, 0.86, 0),
    P(new THREE.CylinderGeometry(0.05, 0.05, 0.84, 8), '#3b3f44', -0.72, 0.42, -0.30),
    P(new THREE.CylinderGeometry(0.05, 0.05, 0.84, 8), '#3b3f44', 0.72, 0.42, -0.30),
    P(new THREE.CylinderGeometry(0.05, 0.05, 0.84, 8), '#3b3f44', -0.72, 0.42, 0.30),
    P(new THREE.CylinderGeometry(0.05, 0.05, 0.84, 8), '#3b3f44', 0.72, 0.42, 0.30),
    P(new THREE.CylinderGeometry(0.11, 0.16, 0.28, 10), '#7ebad2', -0.35, 1.05, 0.05),
    P(new THREE.CylinderGeometry(0.09, 0.13, 0.24, 10), '#6fae5a', 0.0, 1.03, -0.08),
    P(bevelBlock(0.38, 0.22, 0.28), '#a67b38', 0.44, 1.01, 0.05), // brass press
  ], [[-0.45, 0, 0.5], [0.45, 0, 0.5]], {}, ['station']);

  // Gun Rack (for base display/storage)
  reg(A, 'Prop_GunRack', [
    P(bevelBlock(1.4, 0.12, 0.46), '#6b4a2b', 0, 0.06, 0),
    P(bevelBlock(0.10, 1.35, 0.14), '#5a3d24', -0.60, 0.72, -0.10),
    P(bevelBlock(0.10, 1.35, 0.14), '#5a3d24', 0.60, 0.72, -0.10),
    P(bevelBlock(1.36, 0.10, 0.16), '#7a5532', 0, 1.25, -0.10),
    P(bevelBlock(1.36, 0.08, 0.18), '#7a5532', 0, 0.65, -0.02),
  ], [[0, 0, 0.65]], {}, ['container', 'base']);

  // Dog House
  reg(A, 'Prop_DogHouse', [
    P(bevelBlock(1.05, 0.72, 1.15), '#8c6239', 0, 0.36, 0),
    P(bevelBlock(1.22, 0.12, 0.78), '#5a3d24', -0.36, 0.86, 0, 0, 0.45),
    P(bevelBlock(1.22, 0.12, 0.78), '#5a3d24', 0.36, 0.86, 0, 0, -0.45),
    P(bevelBlock(0.46, 0.50, 0.12), '#261b12', 0, 0.28, 0.54), // dark opening
    P(bevelBlock(0.58, 0.08, 0.68), '#c86a3a', 0, 0.08, 0.15), // warm cushion inside
  ], [[0, 0, 0.65]], {}, ['camp', 'dog']);

  // Radio Tower (Broken & Built)
  reg(A, 'Prop_RadioTower_Broken', [
    P(bevelBlock(1.8, 0.30, 1.8), '#706e6a', 0, 0.15, 0),
    P(new THREE.CylinderGeometry(0.12, 0.22, 1.9, 6), '#6b5344', -0.35, 1.0, 0.2, 0, 0.18),
    P(new THREE.CylinderGeometry(0.10, 0.18, 1.5, 6), '#6b5344', 0.35, 0.8, -0.2, 0, -0.25),
    P(bevelBlock(0.9, 0.45, 0.55), '#4a4e54', 0, 0.42, 0.55),
  ], [[0, 0, 1.0]], {}, ['project']);

  reg(A, 'Prop_RadioTower_Built', [
    P(bevelBlock(1.8, 0.32, 1.8), '#6c7075', 0, 0.16, 0),
    P(new THREE.CylinderGeometry(0.18, 0.48, 4.4, 4), '#7a838c', 0, 2.35, 0, Math.PI / 4),
    P(new THREE.CylinderGeometry(0.05, 0.08, 1.4, 8), '#adb5bd', 0, 4.9, 0),
    P(new THREE.CylinderGeometry(0.38, 0.12, 0.28, 12), '#c8cfd6', 0.34, 3.6, 0.2, 0, -0.9), // dish
    P(bevelBlock(0.95, 0.55, 0.55), '#3c454e', 0, 0.48, 0.58),
    G(new THREE.SphereGeometry(0.14, 10, 8), '#ff3b30', 0, 5.62, 0), // red aircraft beacon
  ], [[0, 0, 1.0]], {}, ['project']);

  // Pickup Project Stage 0 (Detailed weathered frame on cinder blocks with open engine bay & cab) & Stage 1 (With tires)
  const pickupBaseParts = (hOff = 0) => [
    P(bevelBlock(1.74, 0.24, 3.85), '#554942', 0, 0.36 + hOff, 0), // chassis rails
    P(bevelBlock(1.80, 0.14, 0.22), '#686e75', 0, 0.34 + hOff, 1.92), // front bumper
    P(bevelBlock(1.80, 0.14, 0.20), '#686e75', 0, 0.34 + hOff, -1.94), // rear bumper
    P(bevelBlock(1.66, 0.42, 0.95), '#8c5a3c', 0, 0.68 + hOff, 1.32), // front fenders & engine bay walls
    P(bevelBlock(0.65, 0.32, 0.65), '#4e545c', 0, 0.72 + hOff, 1.32), // engine block inside open bay
    P(bevelBlock(1.64, 0.48, 1.25), '#9e6844', 0, 0.72 + hOff, 0.18), // cab body
    P(bevelBlock(1.52, 0.56, 1.05), '#9e6844', 0, 1.24 + hOff, 0.10), // cab roof/pillars
    P(bevelBlock(1.36, 0.36, 0.08), '#26343e', 0, 1.22 + hOff, 0.65, 0, 0, -0.22), // sloped windshield glass
    P(bevelBlock(1.68, 0.46, 1.48), '#7a4d34', 0, 0.72 + hOff, -1.16), // pickup cargo bed outer
    P(bevelBlock(1.42, 0.10, 1.32), '#4d3a2c', 0, 0.92 + hOff, -1.16), // truck bed floor inset
  ];
  reg(A, 'Prop_Pickup_Stage0', [
    ...pickupBaseParts(0.14),
    P(bevelBlock(0.32, 0.28, 0.32), '#7a7d80', -0.72, 0.14, 1.15),
    P(bevelBlock(0.32, 0.28, 0.32), '#7a7d80', 0.72, 0.14, 1.15),
    P(bevelBlock(0.32, 0.28, 0.32), '#7a7d80', -0.72, 0.14, -1.15),
    P(bevelBlock(0.32, 0.28, 0.32), '#7a7d80', 0.72, 0.14, -1.15),
  ], [[0, -1.0, 1.0], [0, 0, 1.0], [0, 1.0, 1.0]], {}, ['project']);

  const tireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 14).rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.20, 0.20, 0.28, 10).rotateZ(Math.PI / 2);
  reg(A, 'Prop_Pickup_Stage1', [
    ...pickupBaseParts(0.16),
    P(tireGeo, '#1f2125', -0.88, 0.38, 1.22), P(rimGeo, '#9aa4b0', -0.88, 0.38, 1.22),
    P(tireGeo, '#1f2125', 0.88, 0.38, 1.22), P(rimGeo, '#9aa4b0', 0.88, 0.38, 1.22),
    P(tireGeo, '#1f2125', -0.88, 0.38, -1.15), P(rimGeo, '#9aa4b0', -0.88, 0.38, -1.15),
    P(tireGeo, '#1f2125', 0.88, 0.38, -1.15), P(rimGeo, '#9aa4b0', 0.88, 0.38, -1.15),
  ], [[0, -1.0, 1.0], [0, 0, 1.0], [0, 1.0, 1.0]], {}, ['project']);

  // Travel Border Signpost & Underground Portals
  reg(A, 'Prop_TravelSign', [
    P(new THREE.CylinderGeometry(0.08, 0.10, 2.2, 8), '#5a4230', 0, 1.1, 0),
    P(bevelBlock(1.05, 0.26, 0.08), '#9a7449', 0.18, 1.9, 0, 0.08),
    P(bevelBlock(0.95, 0.24, 0.08), '#7a5a38', -0.15, 1.55, 0, -0.12),
    G(new THREE.SphereGeometry(0.11, 8, 6), '#5fe08a', 0, 2.28, 0),
  ], [[0, 0, 0.35]], {}, ['sign']);

  reg(A, 'Prop_MineLift', [
    P(bevelBlock(3.2, 0.18, 3.2), '#4e4842', 0, 0.09, 0),
    P(bevelBlock(0.24, 2.6, 0.24), '#6b4a2b', -1.35, 1.3, -1.35),
    P(bevelBlock(0.24, 2.6, 0.24), '#6b4a2b', 1.35, 1.3, -1.35),
    P(bevelBlock(0.24, 2.6, 0.24), '#6b4a2b', -1.35, 1.3, 1.35),
    P(bevelBlock(0.24, 2.6, 0.24), '#6b4a2b', 1.35, 1.3, 1.35),
    P(bevelBlock(3.0, 0.22, 3.0), '#543c26', 0, 2.65, 0),
    G(new THREE.SphereGeometry(0.16, 8, 6), '#ffb347', 0, 2.45, 1.3),
  ], [[-1.35, -1.35, 0.4], [1.35, -1.35, 0.4]], {}, ['portal']);

  reg(A, 'Prop_BunkerHatch', [
    P(bevelBlock(3.4, 0.35, 3.4), '#555c62', 0, 0.17, 0),
    P(bevelBlock(2.4, 0.16, 2.4), '#d9b44a', 0, 0.38, 0),
    P(bevelBlock(2.1, 0.18, 2.1), '#282c30', 0, 0.43, 0),
    G(new THREE.SphereGeometry(0.15, 8, 6), '#5fe08a', 1.25, 0.55, 1.25),
  ], [[0, 0, 0.9]], {}, ['portal']);

  // Sculpted lightweight swaying desert grass tufts & desert scrub shrubs (zero colliders, high FPS instancing)
  const grassColsDry = ['#6f7d42', '#87844a', '#998b51', '#7b8749'];
  const dryParts = [];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + (i % 2) * 0.22;
    const rad = i === 0 ? 0.02 : 0.11 + (i % 3) * 0.04;
    const h = i === 0 ? 0.42 : 0.28 + (i % 3) * 0.06;
    const tilt = i === 0 ? 0.06 : 0.26 + (i % 2) * 0.14;
    dryParts.push(P(
      new THREE.ConeGeometry(0.048, h, 3),
      grassColsDry[i % grassColsDry.length],
      Math.cos(a) * rad, h * 0.46, Math.sin(a) * rad,
      a, Math.cos(a) * tilt, Math.sin(a) * tilt,
      0.52
    ));
  }
  reg(A, 'Proc_Grass_Dry', dryParts, [], {}, ['grass', 'plant'], { wind: true, shortGrass: true });

  const grassColsLush = ['#3d7a36', '#4c8c41', '#63a64b', '#447e39'];
  const lushParts = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const rad = i < 2 ? 0.04 : 0.13 + (i % 2) * 0.05;
    const h = i < 2 ? 0.52 : 0.34 + (i % 3) * 0.07;
    const tilt = i < 2 ? 0.1 : 0.28 + (i % 2) * 0.16;
    lushParts.push(P(
      new THREE.ConeGeometry(0.052, h, 3),
      grassColsLush[i % grassColsLush.length],
      Math.cos(a) * rad, h * 0.46, Math.sin(a) * rad,
      a, Math.cos(a) * tilt, Math.sin(a) * tilt,
      0.50
    ));
  }
  reg(A, 'Proc_Grass_Lush', lushParts, [], {}, ['grass', 'plant'], { wind: true, shortGrass: true });

  reg(A, 'Proc_Shrub_Desert', [
    P(new THREE.CylinderGeometry(0.04, 0.065, 0.46, 5), '#5b432c', -0.06, 0.21, 0.04, 0, 0.24, 0.15, 0.6),
    P(new THREE.CylinderGeometry(0.035, 0.055, 0.42, 5), '#5b432c', 0.08, 0.19, -0.05, 0, -0.28, -0.14, 0.6),
    P(new THREE.IcosahedronGeometry(0.26, 0), '#667444', 0, 0.44, 0, 0.3, 0.2, 0.1, 0.65),
    P(new THREE.IcosahedronGeometry(0.21, 0), '#798852', -0.22, 0.34, 0.12, 0.8, 0.1, 0.2, 0.65),
    P(new THREE.IcosahedronGeometry(0.20, 0), '#5d6b3d', 0.22, 0.33, -0.10, 1.4, -0.1, 0, 0.65),
    P(new THREE.IcosahedronGeometry(0.17, 0), '#89965d', 0.05, 0.48, -0.16, 2.0, 0.2, -0.2, 0.68),
  ], [], {}, ['bush', 'plant'], { wind: true, shortGrass: true });

  reg(A, 'Proc_Pebble_Cluster', [
    P(new THREE.IcosahedronGeometry(0.14, 0), '#8d7b63', -0.12, 0.05, 0.06, 0.4, 0.18, 0.22, 0.72),
    P(new THREE.IcosahedronGeometry(0.11, 0), '#a18e73', 0.14, 0.04, -0.05, 1.1, -0.25, 0.12, 0.75),
    P(new THREE.IcosahedronGeometry(0.085, 0), '#6f6250', 0.03, 0.035, 0.16, 2.2, 0.14, -0.28, 0.7),
  ], [], {}, ['rock', 'pebble']);
}

// Articulated animated wildlife & companion dog rigs
export function createAnimalRig(type) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const addM = (parent, geom, hex, x, y, z, rx = 0, ry = 0, rz = 0, glow = false) => {
    const g = bakePart(geom, hex, 0, 0, 0, 0, 0, 0, glow ? 1 : 0.78, glow ? 1 : 1.05);
    const mat = glow ? MAT_GLOW : MAT_LIT;
    const m = new THREE.Mesh(g, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.castShadow = !glow;
    parent.add(m);
    return m;
  };

  const makeLeg = (lx, ly, lz, r, len, col) => {
    const p = new THREE.Group();
    p.position.set(lx, ly, lz);
    addM(p, new THREE.CylinderGeometry(r, r * 0.78, len, 7), col, 0, -len / 2, 0);
    body.add(p);
    return p;
  };

  let head = new THREE.Group();
  let tail = new THREE.Group();
  let legs = [];

  if (type === 'hare') {
    addM(body, new THREE.SphereGeometry(0.18, 10, 8), '#9c7e5e', 0, 0.22, 0, 0, 0, 0);
    body.children[0].scale.set(0.85, 0.8, 1.35);
    head.position.set(0, 0.32, 0.20);
    addM(head, new THREE.SphereGeometry(0.10, 8, 6), '#a88a68', 0, 0, 0.04);
    addM(head, new THREE.CapsuleGeometry(0.025, 0.14, 4, 6), '#9c7e5e', -0.05, 0.14, -0.02, -0.25, 0, 0.15);
    addM(head, new THREE.CapsuleGeometry(0.025, 0.14, 4, 6), '#9c7e5e', 0.05, 0.14, -0.02, -0.25, 0, -0.15);
    addM(head, new THREE.SphereGeometry(0.02, 6, 4), '#1a1a1a', -0.06, 0.02, 0.10);
    addM(head, new THREE.SphereGeometry(0.02, 6, 4), '#1a1a1a', 0.06, 0.02, 0.10);
    tail.position.set(0, 0.24, -0.22);
    addM(tail, new THREE.SphereGeometry(0.06, 6, 5), '#e8dfd0', 0, 0, 0);
    legs = [makeLeg(-0.09, 0.16, 0.12, 0.03, 0.16, '#876b4e'), makeLeg(0.09, 0.16, 0.12, 0.03, 0.16, '#876b4e'), makeLeg(-0.10, 0.18, -0.14, 0.04, 0.18, '#876b4e'), makeLeg(0.10, 0.18, -0.14, 0.04, 0.18, '#876b4e')];
  } else if (type === 'gazelle') {
    addM(body, new THREE.CapsuleGeometry(0.24, 0.65, 6, 10), '#c89b66', 0, 0.72, 0, Math.PI / 2);
    addM(body, new THREE.SphereGeometry(0.22, 8, 6), '#e6d8c0', 0, 0.65, 0.04); // pale belly
    head.position.set(0, 0.96, 0.42);
    addM(head, new THREE.CylinderGeometry(0.075, 0.11, 0.38, 8), '#c89b66', 0, 0.04, -0.04, 0.35);
    addM(head, new THREE.SphereGeometry(0.11, 8, 6), '#c89b66', 0, 0.22, 0.08);
    addM(head, new THREE.CylinderGeometry(0.04, 0.08, 0.18, 8), '#b58854', 0, 0.19, 0.20, Math.PI / 2);
    addM(head, new THREE.CapsuleGeometry(0.022, 0.28, 4, 6), '#3a2c20', -0.06, 0.38, 0.0, -0.45, 0, 0.18);
    addM(head, new THREE.CapsuleGeometry(0.022, 0.28, 4, 6), '#3a2c20', 0.06, 0.38, 0.0, -0.45, 0, -0.18);
    tail.position.set(0, 0.78, -0.42);
    addM(tail, new THREE.CylinderGeometry(0.03, 0.02, 0.22, 6), '#2a221c', 0, -0.08, -0.05, 0.4);
    legs = [
      makeLeg(-0.14, 0.60, 0.28, 0.04, 0.60, '#b58854'),
      makeLeg(0.14, 0.60, 0.28, 0.04, 0.60, '#b58854'),
      makeLeg(-0.14, 0.60, -0.30, 0.045, 0.60, '#b58854'),
      makeLeg(0.14, 0.60, -0.30, 0.045, 0.60, '#b58854'),
    ];
  } else {
    // wolf or companion dog
    const isDog = type === 'dog';
    const coat = isDog ? '#b8864e' : '#565a60';
    const chest = isDog ? '#e4cfa8' : '#7b8088';
    addM(body, new THREE.CapsuleGeometry(0.22, 0.62, 6, 10), coat, 0, 0.52, 0, Math.PI / 2);
    addM(body, new THREE.SphereGeometry(0.21, 8, 6), chest, 0, 0.50, 0.22);
    if (isDog) {
      addM(body, new THREE.TorusGeometry(0.16, 0.035, 6, 12), '#d9532f', 0, 0.59, 0.35, Math.PI / 2.4); // red collar
      // Saddlebag pouches
      addM(body, bevelBlock(0.12, 0.22, 0.30), '#7a4f2b', -0.22, 0.56, -0.05);
      addM(body, bevelBlock(0.12, 0.22, 0.30), '#7a4f2b', 0.22, 0.56, -0.05);
    }
    head.position.set(0, 0.68, 0.42);
    addM(head, new THREE.SphereGeometry(0.14, 8, 6), coat, 0, 0, 0.02);
    addM(head, new THREE.CylinderGeometry(0.055, 0.09, 0.22, 8), coat, 0, -0.03, 0.16, Math.PI / 2);
    addM(head, new THREE.ConeGeometry(0.05, 0.14, 4), coat, -0.09, 0.14, -0.02);
    addM(head, new THREE.ConeGeometry(0.05, 0.14, 4), coat, 0.09, 0.14, -0.02);
    addM(head, new THREE.SphereGeometry(0.026, 6, 5), isDog ? '#1f1a16' : '#ffe066', -0.06, 0.04, 0.13, 0, 0, 0, !isDog);
    addM(head, new THREE.SphereGeometry(0.026, 6, 5), isDog ? '#1f1a16' : '#ffe066', 0.06, 0.04, 0.13, 0, 0, 0, !isDog);
    tail.position.set(0, 0.58, -0.42);
    addM(tail, new THREE.CapsuleGeometry(0.04, 0.28, 4, 6), coat, 0, 0.06, -0.14, -0.7);
    legs = [
      makeLeg(-0.13, 0.42, 0.24, 0.045, 0.42, coat),
      makeLeg(0.13, 0.42, 0.24, 0.045, 0.42, coat),
      makeLeg(-0.13, 0.42, -0.26, 0.045, 0.42, coat),
      makeLeg(0.13, 0.42, -0.26, 0.045, 0.42, coat),
    ];
  }

  body.add(head, tail);
  return { root, body, head, tail, legs };
}

export function animateAnimalRig(rig, mode, phase, dt) {
  if (!rig) return;
  const [fl, fr, bl, br] = rig.legs;
  if (mode === 'rest') {
    rig.body.position.y = -0.18;
    rig.head.rotation.x = 0.25;
    for (const l of rig.legs) l.rotation.x = -0.7;
    return;
  }
  rig.body.position.y = 0;
  if (mode === 'idle' || mode === 'graze') {
    const s = Math.sin(phase * 2.2);
    rig.head.rotation.x = mode === 'graze' ? 0.42 + s * 0.12 : s * 0.06;
    rig.tail.rotation.y = Math.sin(phase * 4.5) * 0.28;
    for (const l of rig.legs) l.rotation.x *= Math.max(0, 1 - dt * 8);
  } else {
    const amp = mode === 'run' ? 0.85 : 0.48;
    const f = mode === 'run' ? phase * 13 : phase * 7;
    fl.rotation.x = Math.sin(f) * amp;
    br.rotation.x = Math.sin(f) * amp;
    fr.rotation.x = -Math.sin(f) * amp;
    bl.rotation.x = -Math.sin(f) * amp;
    rig.body.position.y = Math.abs(Math.sin(f)) * (mode === 'run' ? 0.07 : 0.03);
    rig.head.rotation.x = mode === 'run' ? -0.1 : 0.05;
    rig.tail.rotation.y = Math.sin(f * 0.8) * 0.35;
  }
}
