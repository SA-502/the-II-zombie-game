// Central game balance & settings configuration (Browser & Node safe)
const Q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams('');
export { Q };

export const IS_TOUCH_ENV =
  typeof window !== 'undefined' &&
  typeof matchMedia !== 'undefined' &&
  (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window || Q.has('touch'));

export const DAY_LEN = Math.max(60, parseFloat(Q.get('daylen')) || 600); // real seconds per 24 in-game hours
const parsedH = Q.has('hour') ? parseFloat(Q.get('hour')) : NaN;
export const START_H = Number.isFinite(parsedH) ? ((parsedH % 24) + 24) % 24 : 7.5;
export const SD = 24 / DAY_LEN; // in-game hours per real second

export const DEFSET = {
  zoom: 1.0,
  pitch: 50,
  vol: 0.85,
  aim: false,
  lefty: false,
  quality: 'auto',
  fpsCap: 'auto', // auto = 30 on phones (cool and long battery), 60 on computers
  fps: false,
  hints: true,
  lang: 'ar',
};

export const SET = { ...DEFSET };

export function loadSettingsFromStorage() {
  if (typeof localStorage === 'undefined') return;
  try {
    Object.assign(SET, JSON.parse(localStorage.getItem('gw3dSet') || '{}'));
    const ol = localStorage.getItem('gw3dLang');
    if (ol && !localStorage.getItem('gw3dSet')) SET.lang = ol;
  } catch (e) { /* storage blocked */ }
  if (Q.get('lang')) SET.lang = Q.get('lang');
}

export function saveSet() {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem('gw3dSet', JSON.stringify(SET));
  } catch (e) { /* private mode */ }
}

export const CFG = {
  // Movement & Stamina
  swingStamina: 5, // each melee swing
  shoveCost: 14,
  shoveCd: 1.1,
  staminaRegenDelay: 0.7, // stamina waits this long after a swing/shove before refilling
  walkSlow: 1.3, // gentle stick push
  walkMax: 2.7, // just below the run threshold
  walkSpeed: 4.4, // run (firm push / WASD)
  sprintSpeed: 6.4,
  crouchSpeed: 2.6,
  crouchSightMult: 0.45, // -55% enemy sight range when crouching
  crouchNoise: 1.5,
  walkNoise: 4.8,
  sprintNoise: 13.0,
  backstabMult: 3.0,
  knifeBackstabMult: 3.5,
  dodgeDist: 3.2,
  dodgeDur: 0.32,
  dodgeIframes: 0.26,
  dodgeCost: 22,
  sprintStaminaDrain: 14,
  staminaRegen: 18,
  staminaMax: 100,

  // Survival Needs
  hungerH: 1.65,
  thirstH: 3.0,
  energyH: 1.15,
  sleepGain: 14,
  sleepHp: 4.5,
  sleepSpeed: 1.5,
  sleepDrain: 0.5,
  starve: 0.25,
  dehydrate: 0.35,
  exhaust: 0.1,

  // Injuries
  bleedDps: 1.2,
  bleedDur: 25,
  infectMaxCapDrop: 35, // reduces max stamina up to 35%
  sprainSprintDrop: 0.25,
  sprainDur: 120,
  gasDps: 3.0,

  // Base & Economy
  fuelPerWood: 3,
  fuelMax: 14,
  fireHeal: 0.85,
  respawnH: 28,
  nodeRespawnH: 42,
  corpseH: 36,
  repairLoss: 0.05,
  repairFloor: 0.45,
  bagBase: 16,
  waterRefillH: 6,
  waterMax: 4,
  autosave: 10,

  // Raids
  raidIntervalDays: 4,
  raidHour: 21,
  raidWarnHours: 12,
};

export const SKINS = [null, '#f1c9a5', '#d9a47a', '#b97c52', '#8a5636', '#5b3a24'];
export const JACKETS = [null, '#3f6b4a', '#3a4f7a', '#7a3a3a', '#4a4a4f', '#c9b787'];
export const PANTS = [null, '#2f3a2c', '#2b3446', '#5a4a36', '#1e1e22', '#6b6e57'];
export const HAIRS = [null, '#1b1713', '#4a3222', '#8a6a3a', '#b8b0a0', '#8a2a20'];
export const HEADS = ['helmet', 'cap', 'beanie', 'shemagh', 'ghutra', 'bandana', 'hair', 'hairlong', 'curly', 'none'];
export const DEFLOOK = {
  skin: 0,
  jacket: 0,
  pants: 0,
  hair: 0,
  head: 'shemagh',
  beard: 'stubble',
  vest: false,
  pack: false,
  goggles: false,
  name: '',
};
