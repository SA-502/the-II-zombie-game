// 22x22 free-form Camp Homestead Grid Builder (2m cells, Tier 1-3 walls, doors, windows, traps, stations, unlimited chests)
import * as THREE from 'three';
import { S } from '../core/state.js';
import { tr, getLang } from '../core/i18n.js';
import { A, MAT_LIT, MAT_GLOW, ensureProp, propMesh } from '../assets/loader.js';
import { hasAllCost, payCost, bagAdd } from '../inventory/containers.js';
import { scene } from '../render/pipeline.js';
import { setPhysicsDoorOpen } from '../physics/physicsWorld.js';

export const GRID_HALF = 11; // gx, gz in [-11..10] -> 44x44m build zone
export const CELL_SIZE = 2.0;

export const BUILD_CATALOG = {
  floor: {
    ar: 'أرضية خشبية', en: 'Wood Floor', kind: 'cell_floor',
    cost: { wood: 3, nails: 2 },
    upg: [
      null,
      { cost: { stone: 4, clay: 3 }, hp: 380 },
      { cost: { iron_ingot: 2, stone: 4 }, hp: 900 },
    ],
  },
  wall: {
    ar: 'جدار دفاعي', en: 'Defensive Wall', kind: 'cell_wall',
    cost: { wood: 4, nails: 2 },
    hp: 120,
    upg: [
      null,
      { cost: { stone: 5, clay: 4, wood: 2 }, hp: 380 },
      { cost: { iron_ingot: 3, scrap: 4, nails: 4 }, hp: 950 },
    ],
  },
  door: {
    ar: 'باب قاعدة', en: 'Base Doorway', kind: 'cell_door',
    cost: { wood: 4, nails: 3, rope: 1 },
    hp: 110,
    upg: [
      null,
      { cost: { stone: 4, clay: 3, iron_ingot: 1 }, hp: 350 },
      { cost: { iron_ingot: 4, scrap: 4 }, hp: 900 },
    ],
  },
  window: {
    ar: 'جدار بنافذة', en: 'Window Wall', kind: 'cell_window',
    cost: { wood: 4, nails: 2 },
    hp: 110,
    upg: [
      null,
      { cost: { stone: 4, clay: 3 }, hp: 340 },
      { cost: { iron_ingot: 3, scrap: 3 }, hp: 850 },
    ],
  },
  spikes: {
    ar: 'مصيدة مسامير', en: 'Spike Trap', kind: 'trap',
    cost: { wood: 4, nails: 6, scrap: 2 },
    hp: 140,
  },
  chest_wood: {
    ar: 'صندوق تخزين (20 خانة)', en: 'Wood Chest (20)', kind: 'chest',
    cost: { wood: 8, nails: 4, rope: 1 },
  },
  locker_iron: {
    ar: 'خزانة حديد (45 خانة)', en: 'Iron Locker (45)', kind: 'chest',
    cost: { iron_ingot: 4, scrap: 6, nails: 4 },
  },
  cooler: {
    ar: 'حافظة طعام مبردة', en: 'Food Cooler (24)', kind: 'chest',
    cost: { scrap: 4, cloth: 3, clay: 2 },
  },
  gunrack: {
    ar: 'حامل أسلحة (12 سلاح)', en: 'Weapon Rack (12)', kind: 'chest',
    cost: { plank: 4, iron_ingot: 2, nails: 4 },
  },
  oven: {
    ar: 'الفرن الطيني وقدر الطبخ', en: 'Clay Oven & Pot', kind: 'station',
    cost: { clay: 6, stone: 4, wood: 2 },
  },
  carpentry: {
    ar: 'طاولة النجارة', en: 'Carpentry Bench', kind: 'station',
    cost: { wood: 10, nails: 5, scrap: 2 },
  },
  smelter: {
    ar: 'فرن صهر المعادن', en: 'Ore Smelter', kind: 'station',
    cost: { stone: 12, clay: 8, iron_ore: 2 },
  },
  chem: {
    ar: 'محطة الكيمياء والذخيرة', en: 'Chem & Ammo Bench', kind: 'station',
    cost: { iron_ingot: 5, copper_ingot: 3, plank: 6, wire: 2 },
  },
  garden: {
    ar: 'حوض زراعة', en: 'Garden Bed', kind: 'garden',
    cost: { wood: 6, clay: 4, fiber: 4 },
  },
  rain_collector: {
    ar: 'جامع مياه المطر', en: 'Rain Collector', kind: 'rain',
    cost: { wood: 5, cloth: 3, scrap: 3, rope: 2 },
  },
  water_barrel: {
    ar: 'برميل ماء', en: 'Water Barrel', kind: 'station',
    cost: { wood: 4, scrap: 3, rope: 1 },
  },
  dog_house: {
    ar: 'بيت الكلب الوفي', en: 'Dog House', kind: 'dog_house',
    cost: { wood: 6, cloth: 3, nails: 3 },
  },
};

// What each piece is for (shown in the build bar)
export const BUILD_INFO = {
  floor: ['أرضية لقاعدتك: تمنع الزومبي يطلعون من تحت وتبيّن حدود البيت. ترقى لحجر ثم حديد.', 'A floor tile for your base. Upgrades to stone, then iron.'],
  wall: ['يصد الزومبي والغارات عن قاعدتك. يتكسر مع الضرب: رقّه لحجر (380) أو حديد (950).', 'Blocks zombies and raids. Upgrade to stone (380 HP) or iron (950 HP).'],
  door: ['باب تفتحه وتسكره: أنت تدخل والزومبي يضطر يكسره أول.', 'A door you open and close; zombies must break it first.'],
  window: ['جدار بنافذة: تشوف منه برا وتقدر تقفز منه وقت الحاجة.', 'A wall with a window to look out and vault through.'],
  spikes: ['فخ مسامير: يجرح أي زومبي يمشي عليه ويبطئه. يتآكل مع الوقت.', 'Spike trap: hurts and slows any zombie that walks over it.'],
  chest_wood: ['صندوق تخزين بـ 20 خانة: خزّن فيه أغراضك بدل ما تشيلها.', 'Storage chest with 20 slots.'],
  locker_iron: ['خزانة حديد بـ 45 خانة: أكبر تخزين في القاعدة.', 'Iron locker with 45 slots.'],
  cooler: ['حافظة مبردة: الأكل اللي فيها يخرب أبطأ بكثير.', 'Cooler: food inside spoils much slower.'],
  gunrack: ['حامل أسلحة: يشيل 12 سلاح مرتبين.', 'Weapon rack: holds 12 weapons.'],
  oven: ['فرن طيني وقدر: تطبخ أكل أقوى (يشبع أكثر ويعطي مكافآت).', 'Clay oven: cook stronger meals.'],
  carpentry: ['طاولة النجارة: تحوّل الحطب لألواح وتصنع أبواب وأثاث أقوى.', 'Carpentry bench: turns wood into planks and better builds.'],
  smelter: ['فرن صهر: يذوّب خام الحديد والنحاس لسبائك تحتاجها للعدة القوية.', 'Smelter: melts ore into ingots for strong gear.'],
  chem: ['محطة كيمياء: تصنع ذخيرة وأدوية ومتفجرات.', 'Chem bench: ammo, medicine and explosives.'],
  garden: ['حوض زراعة: تزرع فيه وتحصد أكل بدون ما تطلع.', 'Garden bed: grow your own food.'],
  rain_collector: ['جامع مطر: يجمع ماء نظيف لحاله، خصوصاً وقت المطر.', 'Rain collector: gathers clean water on its own.'],
  water_barrel: ['برميل ماء: يخزن ماء كثير في القاعدة.', 'Water barrel: stores lots of water.'],
  dog_house: ['بيت الكلب: كلبك يرتاح فيه ويحرس القاعدة.', 'Dog house: your dog rests here and guards the base.'],
};
// the real model each piece will be, for the placement preview
const PIECE_PROP = {
  floor: 'Base_Floor_T1', wall: 'Base_Wall_T1', door: 'Base_DoorFrame_T1', window: 'Base_Window_T1', spikes: 'Prop_Spike_Barricade',
  chest_wood: 'Prop_Storage_Chest', locker_iron: 'Prop_Cabinet_Metal', cooler: 'Prop_Cooler_Box', gunrack: 'Prop_GunRack', oven: 'Prop_Cooking_Pot',
  carpentry: 'Prop_CarpentryBench', smelter: 'Prop_Smelter', chem: 'Prop_ChemBench', garden: 'Prop_Garden_Bed', rain_collector: 'Prop_Rain_Collector',
  water_barrel: 'Prop_Water_Barrel', dog_house: 'Prop_DogHouse',
};

// Fix cooler cost so it has zero unknown keys!
BUILD_CATALOG.cooler.cost = { scrap: 5, cloth: 3, clay: 2, nails: 2 };

export const BASE_RUNTIME = {
  group: null,
  ghost: null,
  ghostMat: null,
  cols: [],
  doors: [],    // runtime base door objects
  walls: [],    // runtime base wall objects for raids & upgrades
  traps: [],    // runtime traps
  sites: [],    // interaction targets
  fireMesh: null,
};

export function worldToGrid(x, z) {
  return [Math.round(x / CELL_SIZE), Math.round(z / CELL_SIZE)];
}

export function gridToWorld(gx, gz) {
  return [gx * CELL_SIZE, gz * CELL_SIZE];
}

export function clearBaseVisuals() {
  if (BASE_RUNTIME.group) {
    scene.remove(BASE_RUNTIME.group);
    BASE_RUNTIME.group = null;
  }
  for (const c of BASE_RUNTIME.cols) c.dead = true;
  BASE_RUNTIME.cols = [];
  BASE_RUNTIME.doors = [];
  BASE_RUNTIME.walls = [];
  BASE_RUNTIME.traps = [];
  BASE_RUNTIME.sites = [];
  BASE_RUNTIME.fireMesh = null;
}

function addBaseMesh(propName, wx, wz, yaw, addColliderFn, scale = 1, tintBroken = false) {
  const grp = propMesh(propName);
  grp.position.set(wx, 0, wz);
  grp.rotation.y = yaw;
  grp.scale.setScalar(scale);
  if (tintBroken) {
    grp.position.y = -0.04;
    grp.rotation.z = 0.08;
  }
  BASE_RUNTIME.group.add(grp);

  const t = A.props[propName];
  const cols = [];
  if (t && t.colliders && !tintBroken) {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const [lx, lz, lr] of t.colliders) {
      const col = { x: wx + (lx * c + lz * s) * scale, z: wz + (-lx * s + lz * c) * scale, r: lr * scale, kind: 'base', dead: false };
      addColliderFn(col);
      cols.push(col);
      BASE_RUNTIME.cols.push(col);
    }
  }
  return { grp, cols };
}

export function rebuildBaseVisuals(addColliderFn) {
  clearBaseVisuals();
  if (S.regionId !== 'camp' || S.floorId !== 'surface') return;

  BASE_RUNTIME.group = new THREE.Group();
  scene.add(BASE_RUNTIME.group);

  const bg = S.baseGrid;

  // 1. Render Floors & Walls on grid
  for (const [key, cell] of Object.entries(bg.cells || {})) {
    const [gx, gz] = key.split(',').map(Number);
    const [wx, wz] = gridToWorld(gx, gz);
    if (cell.floor > 0) {
      addBaseMesh(`Base_Floor_T${cell.floor}`, wx, wz, 0, () => {});
    }
    for (const edge of ['N', 'S', 'E', 'W']) {
      const w = cell['wall' + edge];
      if (!w) continue;
      const ox = edge === 'E' ? 1 : edge === 'W' ? -1 : 0;
      const oz = edge === 'S' ? 1 : edge === 'N' ? -1 : 0;
      const yaw = edge === 'E' || edge === 'W' ? Math.PI / 2 : 0;
      const pwx = wx + ox, pwz = wz + oz;
      const broken = w.hp <= 0;

      if (w.kind === 'wall') {
        const res = addBaseMesh(`Base_Wall_T${w.tier}`, pwx, pwz, yaw, addColliderFn, 1, broken);
        BASE_RUNTIME.walls.push({ key, edge, w, wx: pwx, wz: pwz, yaw, grp: res.grp, cols: res.cols });
      } else if (w.kind === 'window') {
        const res = addBaseMesh(`Base_Window_T${w.tier}`, pwx, pwz, yaw, addColliderFn, 1, broken);
        BASE_RUNTIME.walls.push({ key, edge, w, wx: pwx, wz: pwz, yaw, grp: res.grp, cols: res.cols });
      } else if (w.kind === 'door') {
        const res = addBaseMesh(`Base_DoorFrame_T${w.tier}`, pwx, pwz, yaw, addColliderFn, 1, broken);
        const hinge = new THREE.Group();
        const hx = pwx + (yaw === 0 ? -0.46 : 0);
        const hz = pwz + (yaw !== 0 ? 0.46 : 0);
        hinge.position.set(hx, 0, hz);
        hinge.rotation.y = yaw + (w.open ? 1.65 : 0);
        const leafT = A.props[`Base_DoorLeaf_T${w.tier}`];
        if (leafT && leafT.lit && !broken) {
          const lm = new THREE.Mesh(leafT.lit, MAT_LIT);
          lm.castShadow = true;
          hinge.add(lm);
        }
        BASE_RUNTIME.group.add(hinge);

        const dCol = { x: pwx, z: pwz, r: 0.45, kind: 'base_door', dead: !!w.open || broken };
        addColliderFn(dCol);
        BASE_RUNTIME.cols.push(dCol);
        const dObj = { key, edge, w, wx: pwx, wz: pwz, yaw, hinge, col: dCol };
        BASE_RUNTIME.doors.push(dObj);
        BASE_RUNTIME.walls.push({ key, edge, w, wx: pwx, wz: pwz, yaw, grp: res.grp, cols: [...res.cols, dCol] });
        BASE_RUNTIME.sites.push({ kind: 'base_door', x: pwx, z: pwz, r: 2.0, door: dObj });
      }
    }
  }

  // 2. Render Stations
  for (const st of bg.stations || []) {
    const [wx, wz] = gridToWorld(st.gx, st.gz);
    let propName = 'Prop_Crate_Wood_A';
    if (st.kind === 'campfire') {
      propName = st.built ? 'Prop_Campfire' : 'Prop_Stone_Pile';
      const { grp } = addBaseMesh(propName, wx, wz, st.yaw || 0, addColliderFn);
      if (st.built) {
        grp.traverse((o) => {
          if (o.isMesh && o.material === MAT_GLOW) {
            o.visible = st.fuel > 0;
            BASE_RUNTIME.fireMesh = o;
          }
        });
      }
      BASE_RUNTIME.sites.push({ kind: 'fire', x: wx, z: wz, r: 2.7, st });
    } else if (st.kind === 'workbench') {
      const lv = Math.max(1, st.level || 1);
      propName = `Prop_Workbench_L${lv}`;
      ensureProp(propName);
      addBaseMesh(propName, wx, wz, st.yaw || 0, addColliderFn, 1, st.level === 0);
      BASE_RUNTIME.sites.push({ kind: 'bench', x: wx, z: wz, r: 2.9, st });
    } else if (st.kind === 'tent') {
      propName = st.level === 0 ? 'Prop_Tent_Torn' : st.level === 1 ? 'Prop_Tent_Small' : 'Prop_Tent_Large';
      ensureProp(propName);
      addBaseMesh(propName, wx, wz, st.yaw || 0, addColliderFn);
      BASE_RUNTIME.sites.push({ kind: 'tent', x: wx, z: wz, r: 3.0, st });
    } else if (st.kind === 'oven') {
      addBaseMesh('Prop_Cooking_Pot', wx, wz, st.yaw || 0, addColliderFn);
      BASE_RUNTIME.sites.push({ kind: 'oven', x: wx, z: wz, r: 2.4, st });
    } else if (st.kind === 'carpentry') {
      addBaseMesh('Prop_CarpentryBench', wx, wz, st.yaw || 0, addColliderFn);
      BASE_RUNTIME.sites.push({ kind: 'carpentry', x: wx, z: wz, r: 2.5, st });
    } else if (st.kind === 'smelter') {
      addBaseMesh('Prop_Smelter', wx, wz, st.yaw || 0, addColliderFn);
      BASE_RUNTIME.sites.push({ kind: 'smelter', x: wx, z: wz, r: 2.5, st });
    } else if (st.kind === 'chem') {
      addBaseMesh('Prop_ChemBench', wx, wz, st.yaw || 0, addColliderFn);
      BASE_RUNTIME.sites.push({ kind: 'chem', x: wx, z: wz, r: 2.5, st });
    } else if (st.kind === 'water_barrel') {
      ensureProp('Prop_Water_Barrel');
      addBaseMesh('Prop_Water_Barrel', wx, wz, st.yaw || 0, addColliderFn);
      BASE_RUNTIME.sites.push({ kind: 'barrel', x: wx, z: wz, r: 2.2, st });
    }
  }

  // 3. Render Player-Built Chests (Unlimited!)
  for (const ch of bg.chests || []) {
    const [wx, wz] = gridToWorld(ch.gx, ch.gz);
    const pName = ch.kind === 'locker_iron' ? 'Prop_Cabinet_Metal' : ch.kind === 'cooler' ? 'Prop_Cooler_Box' : ch.kind === 'gunrack' ? 'Prop_GunRack' : 'Prop_Storage_Chest';
    ensureProp(pName);
    addBaseMesh(pName, wx, wz, ch.yaw || 0, addColliderFn);
    BASE_RUNTIME.sites.push({ kind: 'base_chest', x: wx, z: wz, r: 2.3, chest: ch });
  }

  // 4. Traps, Gardens, Rain Collectors, Dog House
  for (const trp of bg.traps || []) {
    const [wx, wz] = gridToWorld(trp.gx, trp.gz);
    const pName = 'Prop_Spike_Barricade';
    addBaseMesh(pName, wx, wz, trp.yaw || 0, () => {}, 1, trp.hp <= 0);
    BASE_RUNTIME.traps.push({ ref: trp, ...trp, wx, wz });
  }
  for (const g of bg.gardens || []) {
    const [wx, wz] = gridToWorld(g.gx, g.gz);
    addBaseMesh('Prop_Garden_Bed', wx, wz, 0, addColliderFn);
    BASE_RUNTIME.sites.push({ kind: 'garden', x: wx, z: wz, r: 2.2, garden: g });
  }
  for (const rc of bg.rainCollectors || []) {
    const [wx, wz] = gridToWorld(rc.gx, rc.gz);
    addBaseMesh('Prop_Rain_Collector', wx, wz, 0, addColliderFn);
    BASE_RUNTIME.sites.push({ kind: 'rain', x: wx, z: wz, r: 2.2, rc });
  }
  if (bg.dogHouse) {
    const [wx, wz] = gridToWorld(bg.dogHouse.gx, bg.dogHouse.gz);
    addBaseMesh('Prop_DogHouse', wx, wz, 0, addColliderFn);
    BASE_RUNTIME.sites.push({ kind: 'dog_house', x: wx, z: wz, r: 2.3 });
  }
}

export function getBuildPreviewPose(player, input) {
  // on phones the piece follows a cursor you steer with the right side of the screen; otherwise it sits in front of you
  const cur = S.buildCur;
  const tx = cur ? cur.x : player.x + input.ax * 2.2;
  const tz = cur ? cur.z : player.z + input.az * 2.2;
  const [gx, gz] = worldToGrid(tx, tz);
  const clampedGx = Math.max(-GRID_HALF, Math.min(GRID_HALF - 1, gx));
  const clampedGz = Math.max(-GRID_HALF, Math.min(GRID_HALF - 1, gz));
  const [wx, wz] = gridToWorld(clampedGx, clampedGz);
  const edges = ['N', 'E', 'S', 'W'];
  const edge = edges[(S.buildRot % 4 + 4) % 4];
  return { gx: clampedGx, gz: clampedGz, wx, wz, edge, yaw: (S.buildRot * Math.PI) / 2 };
}

export function updateBuildGhost(player, input) {
  if (!S.buildMode || S.regionId !== 'camp' || !player) {
    if (BASE_RUNTIME.ghost) BASE_RUNTIME.ghost.visible = false;
    if (BASE_RUNTIME.ghostModel) BASE_RUNTIME.ghostModel.visible = false;
    return;
  }
  if (!BASE_RUNTIME.ghost) {
    BASE_RUNTIME.ghostMat = new THREE.MeshBasicMaterial({ color: 0x5fe08a, transparent: true, opacity: 0.45, wireframe: false });
    BASE_RUNTIME.ghost = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.25, 1.9), BASE_RUNTIME.ghostMat);
    scene.add(BASE_RUNTIME.ghost);
  }
  const pose = getBuildPreviewPose(player, input);
  const def = BUILD_CATALOG[S.buildPiece];
  const ok = def && hasAllCost(def.cost);
  BASE_RUNTIME.ghost.visible = true;
  BASE_RUNTIME.ghostMat.color.setHex(ok ? 0x5fe08a : 0xff5a5a);
  BASE_RUNTIME.ghostMat.opacity = 0.28;
  // see-through copy of the real model
  if (BASE_RUNTIME.ghostModelId !== S.buildPiece) {
    if (BASE_RUNTIME.ghostModel) scene.remove(BASE_RUNTIME.ghostModel);
    BASE_RUNTIME.ghostModel = null;
    BASE_RUNTIME.ghostModelId = S.buildPiece;
    const pn = PIECE_PROP[S.buildPiece];
    if (pn && (A.props[pn] || ensureProp(pn))) {
      if (!BASE_RUNTIME.ghostModelMat) BASE_RUNTIME.ghostModelMat = new THREE.MeshBasicMaterial({ color: 0x9fffc0, transparent: true, opacity: 0.55, depthWrite: false });
      const gm = propMesh(pn);
      gm.traverse((o) => { if (o.isMesh) { o.material = BASE_RUNTIME.ghostModelMat; o.castShadow = false; o.receiveShadow = false; o.renderOrder = 5; } });
      BASE_RUNTIME.ghostModel = gm;
      scene.add(gm);
    }
  }
  const gmod = BASE_RUNTIME.ghostModel;
  if (gmod) {
    gmod.visible = true;
    BASE_RUNTIME.ghostModelMat.color.setHex(ok ? 0x9fffc0 : 0xff8a80);
    BASE_RUNTIME.ghostModelMat.opacity = 0.45 + Math.sin(S.t * 5) * 0.12;
  }

  if (def && (def.kind === 'cell_wall' || def.kind === 'cell_door' || def.kind === 'cell_window')) {
    const ox = pose.edge === 'E' ? 1 : pose.edge === 'W' ? -1 : 0;
    const oz = pose.edge === 'S' ? 1 : pose.edge === 'N' ? -1 : 0;
    BASE_RUNTIME.ghost.scale.set(pose.edge === 'E' || pose.edge === 'W' ? 0.18 : 1.0, 0.3, pose.edge === 'N' || pose.edge === 'S' ? 0.18 : 1.0);
    BASE_RUNTIME.ghost.position.set(pose.wx + ox, 0.05, pose.wz + oz);
    if (gmod) { gmod.position.set(pose.wx + ox, 0, pose.wz + oz); gmod.rotation.y = pose.edge === 'E' || pose.edge === 'W' ? Math.PI / 2 : 0; }
  } else {
    BASE_RUNTIME.ghost.scale.set(0.95, 0.4, 0.95);
    BASE_RUNTIME.ghost.position.set(pose.wx, 0.05, pose.wz);
    if (gmod) { gmod.position.set(pose.wx, 0, pose.wz); gmod.rotation.y = pose.yaw; }
  }
}

const OPP_EDGE = { N: ['S', 0, -1], S: ['N', 0, 1], E: ['W', 1, 0], W: ['E', -1, 0] };

export function cellHasObject(gx, gz) {
  const bg = S.baseGrid;
  if (bg.chests.some((q) => q.gx === gx && q.gz === gz)) return true;
  if (bg.stations.some((q) => q.gx === gx && q.gz === gz)) return true;
  if (bg.gardens.some((q) => q.gx === gx && q.gz === gz)) return true;
  if (bg.rainCollectors.some((q) => q.gx === gx && q.gz === gz)) return true;
  if (bg.traps.some((q) => q.gx === gx && q.gz === gz)) return true;
  if (bg.dogHouse && bg.dogHouse.gx === gx && bg.dogHouse.gz === gz) return true;
  return false;
}

export function placeBuildPiece(player, input, addColliderFn, toastFn, sfx) {
  const piece = S.buildPiece;
  const def = BUILD_CATALOG[piece];
  if (!def || S.regionId !== 'camp') return false;
  if (!hasAllCost(def.cost)) {
    if (toastFn) toastFn(tr('تنقصك المواد اللازمة للبناء', 'Missing required materials'), 'bad');
    return false;
  }

  const pose = getBuildPreviewPose(player, input);
  const bg = S.baseGrid;
  const key = `${pose.gx},${pose.gz}`;

  if (def.kind === 'cell_floor') {
    const c = bg.cells[key] || (bg.cells[key] = { floor: 0 });
    if (c.floor >= 1) {
      if (toastFn) toastFn(tr('الأرضية مبنية هنا بالفعل', 'Floor already built here'), 'bad');
      return false;
    }
    payCost(def.cost);
    c.floor = 1;
  } else if (def.kind === 'cell_wall' || def.kind === 'cell_door' || def.kind === 'cell_window') {
    const c = bg.cells[key] || (bg.cells[key] = { floor: 0 });
    const [oe, dx, dz] = OPP_EDGE[pose.edge];
    const adj = bg.cells[`${pose.gx + dx},${pose.gz + dz}`];
    if (c['wall' + pose.edge] || (adj && adj['wall' + oe])) {
      if (toastFn) toastFn(tr('يوجد جدار هنا بالفعل (قم بترقيته أو هدمه)', 'Wall already exists here'), 'bad');
      return false;
    }
    payCost(def.cost);
    const kind = def.kind === 'cell_wall' ? 'wall' : def.kind === 'cell_door' ? 'door' : 'window';
    c['wall' + pose.edge] = { kind, tier: 1, hp: def.hp, maxHp: def.hp, open: false };
  } else {
    if (cellHasObject(pose.gx, pose.gz)) {
      if (toastFn) toastFn(tr('هذه الخانة مشغولة بقطعة أخرى', 'Cell already occupied'), 'bad');
      return false;
    }
    if (def.kind === 'chest') {
      payCost(def.cost);
      const idx = bg.nextId++;
      bg.chests.push({
        id: `ch_${idx}`,
        kind: piece,
        label: `${def[getLang()]} #${idx}`,
        gx: pose.gx,
        gz: pose.gz,
        yaw: pose.yaw,
        items: [],
      });
    } else if (def.kind === 'station') {
      if (bg.stations.some((q) => q.kind === piece && piece !== 'water_barrel')) {
        if (toastFn) toastFn(tr('هذه المحطة مبنية بالفعل في قاعدتك', 'Station already built in camp'), 'bad');
        return false;
      }
      payCost(def.cost);
      bg.stations.push({ id: `st_${bg.nextId++}`, kind: piece, gx: pose.gx, gz: pose.gz, yaw: pose.yaw, built: true, level: 1, water: 0, waterH: 0 });
    } else if (def.kind === 'trap') {
      payCost(def.cost);
      bg.traps.push({ id: `tr_${bg.nextId++}`, kind: 'spikes', gx: pose.gx, gz: pose.gz, yaw: pose.yaw, hp: def.hp, maxHp: def.hp });
    } else if (def.kind === 'garden') {
      payCost(def.cost);
      bg.gardens.push({ id: `gd_${bg.nextId++}`, gx: pose.gx, gz: pose.gz, crop: null, plantedH: 0, readyH: 0 });
    } else if (def.kind === 'rain') {
      payCost(def.cost);
      bg.rainCollectors.push({ id: `rc_${bg.nextId++}`, gx: pose.gx, gz: pose.gz, water: 0, nextH: 0 });
    } else if (def.kind === 'dog_house') {
      if (bg.dogHouse) {
        if (toastFn) toastFn(tr('بيت الكلب مبني بالفعل', 'Dog house already exists'), 'bad');
        return false;
      }
      payCost(def.cost);
      bg.dogHouse = { gx: pose.gx, gz: pose.gz };
    }
  }

  if (sfx && sfx.build) sfx.build();
  rebuildBaseVisuals(addColliderFn);
  if (toastFn) toastFn(tr(`تم بناء ${def.ar}`, `Built ${def.en}`), 'rare');
  return true;
}

export function toggleBaseDoor(door) {
  if (!door || door.w.hp <= 0) return;
  door.w.open = !door.w.open;
  door.hinge.rotation.y = door.yaw + (door.w.open ? 1.65 : 0);
  door.col.dead = door.w.open;
  setPhysicsDoorOpen(door.w, door.w.open);
}

export function upgradeWallAt(wallObj, addColliderFn, toastFn, sfx) {
  const w = wallObj.w;
  if (w.tier >= 3) return false;
  const cat = BUILD_CATALOG[w.kind];
  const next = cat && cat.upg && cat.upg[w.tier];
  if (!next || !hasAllCost(next.cost)) return false;
  payCost(next.cost);
  w.tier += 1;
  w.maxHp = next.hp;
  w.hp = next.hp;
  if (sfx && sfx.build) sfx.build();
  rebuildBaseVisuals(addColliderFn);
  if (toastFn) toastFn(tr(`تمت الترقية إلى المستوى ${w.tier}`, `Upgraded wall to Tier ${w.tier}`), 'rare');
  return true;
}

export function repairDamagedBasePieces(addColliderFn, toastFn, sfx) {
  let fixed = 0;
  for (const wObj of BASE_RUNTIME.walls) {
    if (wObj.w.hp < wObj.w.maxHp) {
      wObj.w.hp = wObj.w.maxHp;
      fixed++;
    }
  }
  for (const trp of S.baseGrid.traps || []) {
    if (trp.hp < trp.maxHp) {
      trp.hp = trp.maxHp;
      fixed++;
    }
  }
  if (fixed > 0) {
    if (sfx && sfx.craft) sfx.craft();
    rebuildBaseVisuals(addColliderFn);
    if (toastFn) toastFn(tr(`تم ترميم ${fixed} قطعة دفاعية`, `Repaired ${fixed} defenses`), 'rare');
  }
  return fixed;
}

export function demolishWallAt(wallObj, addColliderFn, toastFn, sfx) {
  if (!wallObj || !wallObj.key || !wallObj.edge) return false;
  const cell = S.baseGrid.cells && S.baseGrid.cells[wallObj.key];
  const w = cell && cell['wall' + wallObj.edge];
  if (!w) return false;
  const cat = BUILD_CATALOG[w.kind];
  delete cell['wall' + wallObj.edge];
  // Refund 50% of base tier cost so players can remodel freely
  if (cat && cat.cost) {
    for (const [id, n] of Object.entries(cat.cost)) {
      const ref = Math.max(1, Math.floor(n * 0.5));
      if (ref > 0) bagAdd(id, ref);
    }
  }
  if (sfx && sfx.build) sfx.build();
  rebuildBaseVisuals(addColliderFn);
  if (toastFn) toastFn(tr('تم هدم الجدار واسترجاع نصف المواد', 'Demolished wall (50% refunded)'), 'rare');
  return true;
}
