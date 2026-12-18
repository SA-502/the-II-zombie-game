// Save system v4 (gw3dSave4) with lossless migration from gw3dSave3 & gw3dSave2
import { CFG, DAY_LEN } from './config.js';
import { round2 } from './utils.js';
import { S, phaseOf, createInitialBaseGrid, createInitialProjects, createInitialCompanion, createInitialQuests, syncBaseMirror } from './state.js';

export const SAVE_KEY = 'gw3dSave4';
export const LEGACY_KEYS = ['gw3dSave3', 'gw3dSave2'];

export function rawSave() {
  if (typeof localStorage === 'undefined') return null;
  try {
    return (
      localStorage.getItem(SAVE_KEY) ||
      localStorage.getItem('gw3dSave3') ||
      localStorage.getItem('gw3dSave2')
    );
  } catch (e) {
    return null;
  }
}

export function hasSave() {
  return !!rawSave();
}

export function clearSave() {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem('gw3dSave3');
    localStorage.removeItem('gw3dSave2');
  } catch (e) { /* blocked */ }
}

export function savedDay() {
  try {
    const sv = JSON.parse(rawSave());
    if (!sv) return 1;
    const totalH = sv.clock ? sv.clock.totalH : (sv.s && sv.s.totalH) || 0;
    const startH = sv.clock ? sv.clock.startH : (sv.s && sv.s.startH) || 7.5;
    return Math.max(1, Math.floor((startH + totalH - 5 + 24) / 24));
  } catch (e) {
    return 1;
  }
}

export function migrateLegacySave(sv) {
  if (!sv) return null;
  if (sv.v === 4) return sv;
  if (sv.v !== 3 && sv.v !== 2) return null;

  const oldS = sv.s || {};
  const oldBase = sv.base || {};
  const baseGrid = createInitialBaseGrid();

  // Map old stations into baseGrid
  const fireSt = baseGrid.stations.find((q) => q.kind === 'campfire');
  if (fireSt) {
    fireSt.built = !!oldBase.fireB;
    fireSt.fuel = oldBase.fire || 0;
  }
  const benchSt = baseGrid.stations.find((q) => q.kind === 'workbench');
  if (benchSt) {
    benchSt.built = true;
    benchSt.level = oldBase.bench || 0;
  }
  const tentSt = baseGrid.stations.find((q) => q.kind === 'tent');
  if (tentSt) {
    tentSt.built = true;
    tentSt.level = oldBase.tent || 0;
  }
  if (oldBase.grill) {
    baseGrid.stations.push({ id: 'st_oven', kind: 'oven', gx: -1, gz: -1, yaw: 0.2, built: true, level: 1 });
  }
  if (oldBase.water != null) {
    baseGrid.stations.push({ id: 'st_barrel', kind: 'water_barrel', gx: -2, gz: 0, yaw: 0, built: true, water: oldBase.water || 1, waterH: oldBase.waterH || 0 });
  }
  if (oldBase.storage || (oldBase.store && oldBase.store.length)) {
    baseGrid.chests.push({
      id: 'ch_legacy',
      kind: 'chest_wood',
      label: 'صندوق القاعدة',
      gx: 2,
      gz: -2,
      yaw: -0.4,
      items: (oldBase.store || []).map((it) => ({
        t: 'item',
        id: it.id === 'ammo' ? 'ammo_9mm' : it.id,
        n: it.n,
        ex: it.ex,
      })),
    });
  }

  // Convert legacy bag and 4 weapon slots
  const bag = [];
  for (const it of sv.bag || []) {
    if (!it || !it.id) continue;
    bag.push({
      t: 'item',
      id: it.id === 'ammo' ? 'ammo_9mm' : it.id,
      n: it.n || 1,
      ex: it.ex,
    });
  }

  const equip = { head: null, armor: null, pack: null, primary: null, secondary: null, quick1: null, quick2: null };
  const toolbelt = { axe: null, pick: null, knife: null, breach: null };
  const TOOL_MAP = { stone_axe: 'axe', axe: 'axe', stone_pick: 'pick', pickaxe: 'pick', knife: 'knife' };

  for (const sl of sv.slots || []) {
    if (!sl || !sl.id) continue;
    const wObj = { t: 'weapon', id: sl.id === 'rifle' ? 'hunting_rifle' : sl.id, n: 1, dur: sl.dur || 30, max: sl.max || 40 };
    const tbSlot = TOOL_MAP[sl.id];
    if (tbSlot && !toolbelt[tbSlot]) {
      toolbelt[tbSlot] = wObj;
    } else if (!equip.primary) {
      equip.primary = wObj;
    } else if (!equip.secondary) {
      equip.secondary = wObj;
    } else {
      bag.push(wObj);
    }
  }

  if (oldBase.bagUp) {
    equip.pack = { t: 'pack', id: 'pack_canvas', n: 1 };
  }

  const migrated = {
    v: 4,
    savedAt: sv.t || Date.now(),
    activeRegion: 'camp',
    activeFloor: 'surface',
    unlockedRegions: ['camp', 'najdi_quarter', 'palm_wadi'],
    player: {
      x: (sv.p && sv.p.x) || 0,
      z: (sv.p && sv.p.z) || 2,
      yaw: (sv.p && sv.p.yaw) || 0,
      hp: oldS.hp ?? 100,
      stamina: 100,
      hunger: oldS.hunger ?? 80,
      thirst: oldS.thirst ?? 70,
      energy: oldS.energy ?? 90,
      injuries: { bleed: 0, infect: 0, sprain: 0, poison: 0 },
      xp: Math.min(200, (oldS.kills || 0) * 12 + (oldS.gathered || 0) * 4),
      level: 1,
      skillPoints: 0,
      perks: [],
      blueprints: ['bp_stone_tools', 'bp_camp_basics', 'bp_slingshot'],
      bagCap: oldBase.bagUp ? 24 : CFG.bagBase,
      bag,
      equip,
      toolbelt,
    },
    clock: {
      totalH: oldS.totalH || 0,
      startH: oldS.startH ?? 7.5,
      play: oldS.play || 0,
      sleptDay: oldS.sleptDay || 0,
      raidNextDay: CFG.raidIntervalDays,
    },
    stats: {
      kills: oldS.kills || 0,
      deaths: oldS.deaths || 0,
      looted: oldS.looted || 0,
      gathered: oldS.gathered || 0,
      pity: oldS.pity || 0,
      torch: oldS.torch !== false,
      bossKillIds: [],
    },
    baseGrid,
    projects: createInitialProjects(),
    companion: createInitialCompanion(),
    quests: {
      ...createInitialQuests(),
      flags: sv.flags || {},
      got: sv.got || {},
    },
    regionDeltas: {},
    worldEvents: [],
  };

  return migrated;
}

export function normalizeSaveData(sv) {
  if (!sv) return null;
  const baseGrid = { ...createInitialBaseGrid(), ...(sv.baseGrid || {}) };
  if (!Array.isArray(baseGrid.stations)) baseGrid.stations = createInitialBaseGrid().stations;
  if (!Array.isArray(baseGrid.chests)) baseGrid.chests = [];
  if (!Array.isArray(baseGrid.traps)) baseGrid.traps = [];
  if (!Array.isArray(baseGrid.gardens)) baseGrid.gardens = [];
  if (!Array.isArray(baseGrid.rainCollectors)) baseGrid.rainCollectors = [];
  const defProj = createInitialProjects();
  const projects = {
    pickup: { ...defProj.pickup, ...((sv.projects && sv.projects.pickup) || {}), parts: { ...defProj.pickup.parts, ...((sv.projects && sv.projects.pickup && sv.projects.pickup.parts) || {}) } },
    radio: { ...defProj.radio, ...((sv.projects && sv.projects.radio) || {}), parts: { ...defProj.radio.parts, ...((sv.projects && sv.projects.radio && sv.projects.radio.parts) || {}) } },
  };
  const companion = { ...createInitialCompanion(), ...(sv.companion || {}) };
  const quests = { ...createInitialQuests(), ...(sv.quests || {}) };
  quests.flags = quests.flags || {};
  quests.got = quests.got || {};
  quests.completed = Array.isArray(quests.completed) ? quests.completed : [];
  quests.notesRead = Array.isArray(quests.notesRead) ? quests.notesRead : [];
  return { ...sv, baseGrid, projects, companion, quests };
}

export function createSaveSnapshot(playerObj, captureActiveRegionDelta) {
  if (captureActiveRegionDelta) captureActiveRegionDelta();
  return {
    v: 4,
    savedAt: Date.now(),
    activeRegion: S.regionId,
    activeFloor: S.floorId,
    unlockedRegions: [...S.unlockedRegions],
    player: {
      x: playerObj ? round2(playerObj.x) : 0,
      z: playerObj ? round2(playerObj.z) : 2,
      yaw: playerObj ? round2(playerObj.yaw) : 0,
      hp: round2(S.hp),
      maxHp: round2(S.maxHp),
      stamina: round2(S.stamina),
      hunger: round2(S.hunger),
      thirst: round2(S.thirst),
      energy: round2(S.energy),
      stewBuffT: round2(S.stewBuffT || 0),
      injuries: { ...S.injuries },
      xp: S.xp,
      level: S.level,
      skillPoints: S.skillPoints,
      perks: [...S.perks],
      blueprints: [...S.blueprints],
      bagCap: S.bagCap,
      bag: S.bag,
      equip: S.equip,
      activeHand: S.activeHand,
      toolbelt: S.toolbelt,
    },
    clock: {
      totalH: round2(S.totalH),
      startH: S.startH,
      play: Math.round(S.play),
      sleptDay: S.sleptDay,
      raidNextDay: S.raidNextDay,
      raidActive: !!S.raidActive,
      raidWaveLeft: S.raidWaveLeft || 0,
      raidKills: S.raidKills || 0,
    },
    weather: { ...S.weather },
    stats: {
      kills: S.kills,
      deaths: S.deaths,
      looted: S.looted,
      gathered: S.gathered,
      pity: S.pity,
      torch: S.torch,
      bossKillIds: [...S.bossKillIds],
    },
    baseGrid: S.baseGrid,
    projects: S.projects,
    companion: S.companion,
    quests: S.quests,
    regionDeltas: S.regionDeltas,
    worldEvents: S.events,
  };
}

export function applyAwayCredit(h) {
  const before = S.startH + S.totalH;
  S.hunger = Math.max(Math.min(S.hunger, 25), S.hunger - CFG.hungerH * h * 0.4);
  S.thirst = Math.max(Math.min(S.thirst, 25), S.thirst - CFG.thirstH * h * 0.4);

  for (const st of S.baseGrid.stations) {
    if (st.kind === 'campfire' && st.fuel > 0) st.fuel = Math.max(0, st.fuel - h);
    if (st.kind === 'water_barrel') {
      st.waterH = (st.waterH || 0) + h;
      while (st.waterH >= CFG.waterRefillH && (st.water || 0) < CFG.waterMax) {
        st.waterH -= CFG.waterRefillH;
        st.water = (st.water || 0) + 1;
      }
    }
  }
  for (const rc of S.baseGrid.rainCollectors || []) {
    rc.nextH = (rc.nextH || 0) + h;
    while (rc.nextH >= 5 && (rc.water || 0) < 6) {
      rc.nextH -= 5;
      rc.water = (rc.water || 0) + 1;
    }
  }

  let add = h;
  const cl = (S.startH + S.totalH + h) % 24;
  if (cl >= 22 || cl < 4) add += (5 - cl + 24) % 24;
  S.totalH += add;
  S.play += add * (DAY_LEN / 24);
  S.clockH = (S.startH + S.totalH) % 24;
  S.phase = phaseOf(S.clockH);
  S.day = Math.max(1, Math.floor((S.startH + S.totalH - 5 + 24) / 24));
  syncBaseMirror();
  return Math.floor((S.startH + S.totalH - 5) / 24) > Math.floor((before - 5) / 24) || add > h;
}
