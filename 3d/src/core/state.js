// Centralized serializable simulation state for FR Survival 2.0
import { CFG, START_H, DEFLOOK } from './config.js';

export const phaseOf = (h) => (h >= 20 || h < 5 ? 'night' : h < 7 ? 'dawn' : h < 18 ? 'day' : 'dusk');

export function createInitialBaseGrid() {
  // Starter homestead layout on 2m grid (cell keys "gx,gz" where gx,gz in [-11..10], centered around (0,0))
  // Starter pieces: campfire ring blueprint, broken workbench, torn tent, storage spot
  return {
    cells: {}, // "gx,gz": { floor: 0..3, wallN/S/E/W: { kind: 'wall'|'door'|'window', tier: 1..3, hp, maxHp, open? } }
    stations: [
      { id: 'st_fire', kind: 'campfire', gx: 0, gz: 0, yaw: 0, built: false, fuel: 0 },
      { id: 'st_bench', kind: 'workbench', gx: 2, gz: -1, yaw: -0.25, built: true, level: 0 }, // level 0 = broken
      { id: 'st_tent', kind: 'tent', gx: -2, gz: -2, yaw: 0.35, built: true, level: 0 }, // level 0 = torn
    ],
    chests: [], // { id, kind: 'chest_wood'|'locker_iron'|'cooler'|'gunrack', label, gx, gz, yaw, items: [] }
    traps: [],  // { id, kind: 'spikes'|'wire', gx, gz, hp, maxHp }
    gardens: [], // { id, gx, gz, crop: null|'herb'|'berry'|'root', plantedH: 0, readyH: 0 }
    rainCollectors: [], // { id, gx, gz, water: 0, nextH: 0 }
    dogHouse: null, // { gx, gz }
    nextId: 1,
  };
}

export function createInitialProjects() {
  return {
    pickup: {
      stage: 0, // 0: frame, 1: tires+body (needs 4 tires, 8 scrap, 4 nails), 2: engine+battery (needs 6 engine_part, 1 car_battery, 4 wire, 6 iron_ingot), 3: drivable
      parts: { car_tire: 0, scrap: 0, nails: 0, engine_part: 0, car_battery: 0, wire: 0, iron_ingot: 0 },
      fuel: 0, // max 100
      trunk: [], // 12 slots
    },
    radio: {
      stage: 0, // 0: broken, 1: built (needs 4 antenna_part, 6 wire, 1 car_battery, 6 iron_ingot, 2 copper_ingot)
      parts: { antenna_part: 0, wire: 0, car_battery: 0, iron_ingot: 0, copper_ingot: 0 },
      sectorCode: '4829',
      lastScanDay: 0,
    },
  };
}

export function createInitialCompanion() {
  return {
    rescued: false,
    name: 'رعد',
    hp: 100,
    maxHp: 100,
    resting: false,
    restUntilH: 0,
    mode: 'follow', // 'follow' | 'guard'
    bag: [], // 4 slots
  };
}

export function createInitialQuests() {
  return {
    chapter: 1,
    activeId: 'ch1_q1',
    completed: [],
    notesRead: [],
    flags: {},
    got: {},
  };
}

export const look = { ...DEFLOOK };
if (typeof localStorage !== 'undefined') {
  try {
    Object.assign(look, JSON.parse(localStorage.getItem('gw3dLook') || '{}'));
  } catch (e) { /* blocked */ }
}
export function saveLook() {
  if (typeof localStorage === 'undefined') return;
  try { localStorage.setItem('gw3dLook', JSON.stringify(look)); } catch (e) { /* private mode */ }
}

export const S = {
  running: false,
  over: false,
  paused: false,
  custom: false,
  buildMode: false,
  buildPiece: 'wall',
  buildRot: 0,

  // Player vitals
  hp: 100,
  maxHp: 100,
  stamina: 100,
  hunger: 85,
  thirst: 75,
  energy: 92,
  crouching: false,
  dodging: false,
  dodgeT: 0,
  dodgeCd: 0,
  dodgeDirX: 0,
  dodgeDirZ: 1,
  injuries: { bleed: 0, infect: 0, sprain: 0, poison: 0 },
  stewBuffT: 0,
  gasExposure: 0,

  // Progression
  xp: 0,
  level: 1,
  skillPoints: 0,
  perks: [],
  blueprints: ['bp_stone_tools', 'bp_camp_basics', 'bp_slingshot'],

  // Inventory & Equipment
  bag: [], // [{ t: 'item'|'weapon'|'armor'|'pack'|'tool', id, n, dur?, max?, ex? }]
  bagCap: CFG.bagBase,
  equip: {
    head: null,      // e.g. { id: 'helmet_moto', dur, max }
    armor: null,     // e.g. { id: 'vest_leather', dur, max }
    pack: null,      // e.g. { id: 'pack_canvas' }
    primary: null,   // e.g. { id: 'spear', dur, max }
    secondary: null, // e.g. { id: 'bow', dur, max }
    quick1: null,    // e.g. { id: 'bandage', n: 2 } or item id string reference
    quick2: null,
  },
  activeHand: 'primary', // 'primary' | 'secondary'
  toolbelt: {
    axe: null,
    pick: null,
    knife: null,
    breach: null,
  },
  tempTool: null, // temporarily shown in hand while gathering/breaching

  // World & Time
  regionId: 'camp',
  floorId: 'surface', // 'surface' | 'mine_b1' | 'bunker_f1' | 'bunker_f2'
  regionDeltas: {},   // regionId|floorId -> saved deltas
  unlockedRegions: ['camp', 'najdi_quarter', 'palm_wadi'],
  events: [],         // active timed map events [{ id, kind, regionTemplate, expiresH, x, y, seed }]

  startH: START_H,
  totalH: 0,
  clockH: START_H,
  phase: phaseOf(START_H),
  day: 1,
  play: 0,
  sleptDay: 0,

  // Threat, Raids & Weather
  heat: 0,
  noiseLvl: 0,
  hordeCd: 0,
  hordeT: 0,
  hordeDir: { x: 1, z: 0 },
  raidNextDay: CFG.raidIntervalDays,
  raidActive: false,
  raidWaveLeft: 0,
  raidKills: 0,
  weather: { kind: 'clear', nextKind: 'clear', t: 0, dur: 180, intensity: 0, lightningT: 0 },

  // Runtime stats & flags
  kills: 0,
  deaths: 0,
  looted: 0,
  gathered: 0,
  pity: 0,
  torch: true,
  jamT: 0,
  healT: 0,
  healFrom: 0,
  healTo: 0,
  healDur: 1.4,
  hurtT: 0,
  shake: 0,
  hitStop: 0,
  t: 0,
  popT: 0,
  tickT: 0,
  act: null,
  actT: 0,
  search: null,
  sleep: null,
  emerge: null,
  safeT: 0,
  saveT: 0,
  awayNote: null,
  insideBuilding: false,
  activeBuilding: null,
  bossKillIds: [],

  // Persistent sub-systems
  baseGrid: createInitialBaseGrid(),
  projects: createInitialProjects(),
  companion: createInitialCompanion(),
  quests: createInitialQuests(),

  // Legacy-compatibility mirror updated automatically for any helper checking S.base
  base: { fire: 0, fireB: false, bench: 0, tent: 0, grill: false, storage: false, water: 1, waterH: 0, store: [] },
};

export function resetStateValues() {
  Object.assign(S, {
    running: false,
    over: false,
    paused: false,
    custom: false,
    buildMode: false,
    hp: 100,
    maxHp: 100,
    stamina: 100,
    hunger: 85,
    thirst: 75,
    energy: 92,
    crouching: false,
    dodging: false,
    dodgeT: 0,
    dodgeCd: 0,
    injuries: { bleed: 0, infect: 0, sprain: 0, poison: 0 },
    stewBuffT: 0,
    gasExposure: 0,
    xp: 0,
    level: 1,
    skillPoints: 0,
    perks: [],
    blueprints: ['bp_stone_tools', 'bp_camp_basics', 'bp_slingshot'],
    bag: [],
    bagCap: CFG.bagBase,
    equip: { head: null, armor: null, pack: null, primary: null, secondary: null, quick1: null, quick2: null },
    activeHand: 'primary',
    toolbelt: { axe: null, pick: null, knife: null, breach: null },
    tempTool: null,
    regionId: 'camp',
    floorId: 'surface',
    regionDeltas: {},
    unlockedRegions: ['camp', 'najdi_quarter', 'palm_wadi'],
    events: [],
    startH: START_H,
    totalH: 0,
    clockH: START_H,
    phase: phaseOf(START_H),
    day: 1,
    play: 0,
    sleptDay: 0,
    heat: 0,
    noiseLvl: 0,
    hordeCd: 0,
    hordeT: 0,
    raidNextDay: CFG.raidIntervalDays,
    raidActive: false,
    raidWaveLeft: 0,
    raidKills: 0,
    weather: { kind: 'clear', nextKind: 'clear', t: 0, dur: 180, intensity: 0, lightningT: 0 },
    kills: 0,
    deaths: 0,
    looted: 0,
    gathered: 0,
    pity: 0,
    torch: true,
    jamT: 0,
    healT: 0,
    hurtT: 0,
    shake: 0,
    hitStop: 0,
    search: null,
    sleep: null,
    act: null,
    emerge: null,
    safeT: 0,
    saveT: CFG.autosave,
    awayNote: null,
    insideBuilding: false,
    activeBuilding: null,
    bossKillIds: [],
    baseGrid: createInitialBaseGrid(),
    projects: createInitialProjects(),
    companion: createInitialCompanion(),
    quests: createInitialQuests(),
    base: { fire: 0, fireB: false, bench: 0, tent: 0, grill: false, storage: false, water: 1, waterH: 0, store: [] },
  });
}

export function syncBaseMirror() {
  const g = S.baseGrid;
  const fire = g.stations.find((q) => q.kind === 'campfire');
  const bench = g.stations.find((q) => q.kind === 'workbench');
  const tent = g.stations.find((q) => q.kind === 'tent');
  const grill = g.stations.find((q) => q.kind === 'oven' || q.kind === 'grill');
  const barrel = g.stations.find((q) => q.kind === 'water_barrel');
  S.base.fireB = !!(fire && fire.built);
  S.base.fire = fire ? fire.fuel || 0 : 0;
  S.base.bench = bench && bench.built ? bench.level || 0 : 0;
  S.base.tent = tent && tent.built ? tent.level || 0 : 0;
  S.base.grill = !!(grill && grill.built);
  S.base.storage = g.chests.length > 0;
  S.base.water = barrel ? barrel.water || 0 : 0;
  S.base.waterH = barrel ? barrel.waterH || 0 : 0;
  S.base.store = g.chests[0] ? g.chests[0].items : [];
}
