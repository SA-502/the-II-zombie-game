// Complete catalog of items, weapons, tools, armor, packs, crafting recipes, and loot tables
import { getLang, tr } from '../core/i18n.js';
import { irand, pick, rand } from '../core/utils.js';

export const ITEM = {
  // Raw & refined resources (generous stacks 30-50!)
  wood: { ar: 'حطب', en: 'Wood', st: 40, col: '#b9824a', cat: 'mat' },
  hardwood: { ar: 'خشب صلب', en: 'Hardwood', st: 30, col: '#7b4f2b', cat: 'mat' },
  plank: { ar: 'ألواح خشب', en: 'Planks', st: 40, col: '#cfa36e', cat: 'mat' },
  stone: { ar: 'حجر', en: 'Stone', st: 40, col: '#9a9a96', cat: 'mat' },
  flint: { ar: 'صوّان', en: 'Flint', st: 25, col: '#6e7782', cat: 'mat' },
  fiber: { ar: 'ألياف نباتية', en: 'Plant fibre', st: 50, col: '#a9b86a', cat: 'mat' },
  rope: { ar: 'حبل', en: 'Rope', st: 20, col: '#c8a86a', cat: 'mat' },
  clay: { ar: 'طين', en: 'Clay', st: 35, col: '#b9704a', cat: 'mat' },
  hide: { ar: 'جلد', en: 'Hide', st: 20, col: '#9c6642', cat: 'mat' },
  thick_hide: { ar: 'جلد سميك', en: 'Thick hide', st: 20, col: '#6e452b', cat: 'mat' },
  feathers: { ar: 'ريش', en: 'Feathers', st: 30, col: '#e8e2d5', cat: 'mat' },
  scrap: { ar: 'خردة معدن', en: 'Scrap metal', st: 40, col: '#9aa6b3', cat: 'mat' },
  cloth: { ar: 'قماش', en: 'Cloth', st: 40, col: '#e2d6b8', cat: 'mat' },
  nails: { ar: 'مسامير', en: 'Nails', st: 50, col: '#8a929c', cat: 'mat' },
  iron_ore: { ar: 'خام حديد', en: 'Iron ore', st: 30, col: '#7d6b66', cat: 'mat' },
  copper_ore: { ar: 'خام نحاس', en: 'Copper ore', st: 30, col: '#b8764f', cat: 'mat' },
  coal: { ar: 'فحم', en: 'Coal', st: 40, col: '#3b3e42', cat: 'mat' },
  sulfur: { ar: 'كبريت', en: 'Sulfur', st: 30, col: '#d4be46', cat: 'mat' },
  iron_ingot: { ar: 'سبيكة حديد', en: 'Iron ingot', st: 25, col: '#b2bcc6', cat: 'mat' },
  copper_ingot: { ar: 'سبيكة نحاس', en: 'Copper ingot', st: 25, col: '#d6824b', cat: 'mat' },
  gunpowder: { ar: 'بارود', en: 'Gunpowder', st: 40, col: '#4e5259', cat: 'mat' },
  wire: { ar: 'أسلاك كهرباء', en: 'Copper wire', st: 25, col: '#d48c46', cat: 'mat' },

  // Project & key items
  engine_part: { ar: 'قطعة محرك', en: 'Engine part', st: 10, col: '#7f8c9a', cat: 'proj' },
  car_tire: { ar: 'إطار سيارة', en: 'Car tire', st: 4, col: '#2b2e33', cat: 'proj' },
  car_battery: { ar: 'بطارية سيارة', en: 'Car battery', st: 2, col: '#3a6ba8', cat: 'proj' },
  antenna_part: { ar: 'قطعة هوائي', en: 'Radio antenna', st: 6, col: '#adb8c4', cat: 'proj' },
  gas_can: { ar: 'جالون وقود', en: 'Fuel can', st: 4, col: '#d9483b', cat: 'proj' },
  bunker_card: { ar: 'بطاقة المخبأ العسكري', en: 'Bunker access card', st: 2, col: '#ffc24d', cat: 'key' },
  room_key: { ar: 'مفتاح غرفة', en: 'Room key', st: 5, col: '#e5c15a', cat: 'key' },

  // Ammo
  arrow: { ar: 'سهم خشبي', en: 'Wood arrow', st: 40, col: '#c9a66b', cat: 'ammo' },
  iron_arrow: { ar: 'سهم حديدي', en: 'Iron arrow', st: 40, col: '#8fa1b5', cat: 'ammo' },
  ammo_9mm: { ar: 'ذخيرة مسدس', en: '9mm ammo', st: 40, col: '#e5c15a', cat: 'ammo' },
  ammo_shell: { ar: 'طلقات شوتقن', en: 'Shotgun shells', st: 32, col: '#d95448', cat: 'ammo' },
  ammo_rifle: { ar: 'ذخيرة بندقية', en: 'Rifle ammo', st: 40, col: '#d4a64a', cat: 'ammo' },

  // Food & water
  can: { ar: 'معلّبات', en: 'Canned food', st: 10, col: '#d98b3a', cat: 'food', use: { hunger: 42, thirst: 4 } },
  dates: { ar: 'تمر', en: 'Dates', st: 15, col: '#8a5230', cat: 'food', use: { hunger: 11, thirst: 2 } },
  berries: { ar: 'توت بري', en: 'Wild berries', st: 15, col: '#b0305a', cat: 'food', use: { hunger: 7, thirst: 4 }, life: 30 },
  blueberries: { ar: 'توت أزرق', en: 'Blueberries', st: 15, col: '#4a74c9', cat: 'food', use: { hunger: 9, thirst: 6 }, life: 36 },
  mushroom: { ar: 'فطر نيء', en: 'Raw mushroom', st: 12, col: '#c9a07a', cat: 'food', use: { hunger: 4, hp: -10 }, life: 28 },
  mushroom_cooked: { ar: 'فطر مشوي', en: 'Grilled mushroom', st: 12, col: '#a8794a', cat: 'food', use: { hunger: 12 }, life: 40 },
  egg: { ar: 'بيض', en: 'Egg', st: 10, col: '#efe3c6', cat: 'food', use: { hunger: 9 }, life: 72 },
  honey: { ar: 'عسل بري', en: 'Wild honey', st: 8, col: '#e8a92a', cat: 'food', use: { hunger: 16, hp: 10 } },
  meat_raw: { ar: 'لحم نيء', en: 'Raw meat', st: 10, col: '#d86a6a', cat: 'food', use: { hunger: 12, hp: -8 }, life: 16 },
  meat_cooked: { ar: 'لحم مشوي', en: 'Grilled meat', st: 10, col: '#b5683a', cat: 'food', use: { hunger: 40, hp: 8 }, life: 42 },
  jerky: { ar: 'لحم مجفف', en: 'Dried jerky', st: 12, col: '#8c3f2e', cat: 'food', use: { hunger: 26 }, life: 240 },
  stew_bowl: { ar: 'مرقة لحم دافئة', en: 'Hearty stew', st: 6, col: '#d97a38', cat: 'food', use: { hunger: 65, thirst: 25, hp: 15, buff: 180 }, life: 48 },
  rotten: { ar: 'طعام فاسد', en: 'Spoiled food', st: 10, col: '#6b7048', cat: 'food', use: { hunger: 4, hp: -14 } },
  water_dirty: { ar: 'ماء غير نظيف', en: 'Dirty water', st: 10, col: '#8a8f55', cat: 'food', use: { thirst: 28, hp: -7 } },
  water_clean: { ar: 'ماء نظيف', en: 'Clean water', st: 10, col: '#6fc3ff', cat: 'food', use: { thirst: 50 } },

  // Medicine & traps
  herb: { ar: 'أعشاب طبية', en: 'Medicinal herb', st: 15, col: '#6fae5a', cat: 'med' },
  herbal_tea: { ar: 'شاي أعشاب وعسل', en: 'Herbal tea', st: 8, col: '#8bc34a', cat: 'med', use: { thirst: 20, hp: 15, cureInfect: true } },
  bandage: { ar: 'ضمادة', en: 'Bandage', st: 12, col: '#f1efe6', cat: 'med', use: { hp: 18, cureBleed: true, time: 0.85 } },
  splint: { ar: 'جبيرة طبية', en: 'Splint', st: 6, col: '#c9a66b', cat: 'med', use: { cureSprain: true, time: 1.0 } },
  antibiotics: { ar: 'مضاد حيوي', en: 'Antibiotics', st: 6, col: '#4fc3f7', cat: 'med', use: { hp: 25, cureInfect: true, curePoison: true } },
  medkit: { ar: 'حقيبة إسعاف', en: 'First-aid kit', st: 5, col: '#e5504a', cat: 'med', use: { hp: 55, cureBleed: true, time: 1.4 } },
  snare: { ar: 'فخ أرانب', en: 'Rabbit snare', st: 6, col: '#b79a62', cat: 'tool' },
  seed_wild: { ar: 'بذور زراعية', en: 'Wild seeds', st: 20, col: '#84b558', cat: 'mat' },
};

// Weapons & Tools definition (both melee/ranged weapons and toolbelt items)
export const WDEF = {
  fists: { kind: 'melee', dmg: 1.8, rate: 0.45, arc: 105, reach: 1.7, knock: 0.55, noise: 3, heat: 0.2, dur: 0, rank: 0, tier: 'common', ar: 'قبضتين', en: 'Fists' },
  stick: { kind: 'melee', dmg: 2.6, rate: 0.46, arc: 110, reach: 2.0, knock: 0.7, noise: 4, heat: 0.3, dur: 32, rank: 1, tier: 'common', ar: 'عصا', en: 'Stick', model: 'W_Stick' },
  club: { kind: 'melee', dmg: 3.4, rate: 0.52, arc: 115, reach: 2.05, knock: 1.0, noise: 5, heat: 0.4, dur: 45, rank: 1, tier: 'common', ar: 'هراوة خشبية', en: 'Wood club', model: 'W_Branch_Club' },
  knife: { kind: 'melee', dmg: 2.8, rate: 0.30, arc: 92, reach: 1.5, knock: 0.35, noise: 2, heat: 0.15, dur: 55, rank: 2, tier: 'common', tool: ['knife', 1], ar: 'سكين صيد', en: 'Hunting knife', model: 'W_Knife_Hunting' },
  spear: { kind: 'melee', dmg: 4.2, rate: 0.58, arc: 50, reach: 3.1, knock: 0.8, noise: 4, heat: 0.35, dur: 55, rank: 2, tier: 'uncommon', ar: 'رمح خشبي', en: 'Wood spear', model: 'W_Spear_Wood' },
  stone_spear: { kind: 'melee', dmg: 5.4, rate: 0.56, arc: 52, reach: 3.2, knock: 0.9, noise: 4, heat: 0.35, dur: 75, rank: 3, tier: 'uncommon', ar: 'رمح صوّان', en: 'Stone spear', model: 'W_Spear_Stone' },
  bat: { kind: 'melee', dmg: 5.2, rate: 0.50, arc: 130, reach: 2.15, knock: 1.65, blunt: true, noise: 6, heat: 0.5, dur: 90, rank: 3, tier: 'uncommon', ar: 'مضرب مسامير', en: 'Nail bat', model: 'W_Bat_Nails' },
  hatchet: { kind: 'melee', dmg: 4.4, rate: 0.46, arc: 120, reach: 1.95, knock: 0.85, noise: 5, heat: 0.4, dur: 85, rank: 2, tier: 'uncommon', tool: ['axe', 2], ar: 'بلطة سريعة', en: 'Hatchet', model: 'W_Hatchet' },
  machete: { kind: 'melee', dmg: 6.4, rate: 0.36, arc: 145, reach: 2.35, knock: 0.8, noise: 4, heat: 0.4, dur: 125, rank: 4, tier: 'rare', ar: 'ساطور', en: 'Machete', model: 'W_Machete' },
  katana: { kind: 'melee', dmg: 7.8, rate: 0.32, arc: 160, reach: 2.55, knock: 0.75, noise: 3, heat: 0.4, dur: 110, rank: 5, tier: 'epic', ar: 'كاتانا فولاذية', en: 'Katana', model: 'W_Machete' },
  sledgehammer: { kind: 'melee', dmg: 9.2, rate: 0.78, arc: 135, reach: 2.35, knock: 2.2, blunt: true, noise: 10, heat: 0.7, dur: 140, rank: 4, tier: 'rare', tool: ['breach', 3], ar: 'مطرقة ثقيلة', en: 'Sledgehammer', model: 'W_Sledgehammer' },

  // Dedicated Tools (work in Toolbelt OR Weapon slots)
  stone_axe: { kind: 'melee', dmg: 3.4, rate: 0.52, arc: 115, reach: 1.95, knock: 0.75, noise: 5, heat: 0.4, dur: 65, rank: 1, tier: 'common', tool: ['axe', 1], ar: 'فأس حجري', en: 'Stone axe', model: 'W_Axe_Stone' },
  axe: { kind: 'melee', dmg: 5.5, rate: 0.54, arc: 130, reach: 2.15, knock: 1.0, noise: 6, heat: 0.5, dur: 120, rank: 3, tier: 'uncommon', tool: ['axe', 2], ar: 'فأس حديد', en: 'Iron axe', model: 'W_Axe_Iron' },
  stone_pick: { kind: 'melee', dmg: 3.0, rate: 0.56, arc: 105, reach: 1.95, knock: 0.65, blunt: true, noise: 5, heat: 0.4, dur: 65, rank: 1, tier: 'common', tool: ['pick', 1], ar: 'معول حجري', en: 'Stone pick', model: 'W_Pickaxe' },
  pickaxe: { kind: 'melee', dmg: 4.8, rate: 0.58, arc: 115, reach: 2.1, knock: 1.0, blunt: true, noise: 6, heat: 0.5, dur: 120, rank: 3, tier: 'uncommon', tool: ['pick', 2], ar: 'معول حديد', en: 'Iron pickaxe', model: 'W_Pickaxe' },
  crowbar: { kind: 'melee', dmg: 4.6, rate: 0.48, arc: 115, reach: 2.0, knock: 1.1, blunt: true, noise: 5, heat: 0.4, dur: 110, rank: 2, tier: 'uncommon', tool: ['breach', 1], ar: 'عتلة فولاذية', en: 'Crowbar', model: 'W_Crowbar' },
  bolt_cutters: { kind: 'melee', dmg: 3.8, rate: 0.54, arc: 100, reach: 1.9, knock: 0.9, blunt: true, noise: 5, heat: 0.3, dur: 100, rank: 3, tier: 'rare', tool: ['breach', 2], ar: 'مقص حديد', en: 'Bolt cutters', model: 'W_Wrench_Pipe' },
  torch: { kind: 'melee', dmg: 2.5, rate: 0.48, arc: 110, reach: 1.9, knock: 0.8, fireLight: true, noise: 4, heat: 0.4, dur: 80, rank: 1, tier: 'common', ar: 'شعلة نار', en: 'Fire torch', model: 'W_Torch' },
  lantern: { kind: 'melee', dmg: 1.5, rate: 0.55, arc: 90, reach: 1.6, knock: 0.5, fireLight: true, noise: 2, heat: 0.2, dur: 120, rank: 2, tier: 'uncommon', ar: 'فانوس يدوي', en: 'Hand lantern', model: 'W_Lantern_Hand' },

  // Silent Ranged Weapons
  slingshot: { kind: 'bow', dmg: 2.6, rate: 0.55, noise: 2, heat: 0.15, ammoType: 'stone', dur: 65, spread: 0.04, life: 0.65, speed: 28, rank: 1, tier: 'common', sfx: 'slingshot', ar: 'مقلاع حجارة', en: 'Slingshot', model: 'W_Slingshot', muzzle: 0.25 },
  bow: { kind: 'bow', dmg: 6.5, rate: 0.68, noise: 2, heat: 0.2, ammoType: 'arrow', dur: 80, spread: 0.02, life: 0.85, speed: 34, rank: 3, tier: 'uncommon', sfx: 'bow', ar: 'قوس صيد', en: 'Hunting bow', model: 'W_Bow_Simple', muzzle: 0.35 },
  hunter_bow: { kind: 'bow', dmg: 9.8, rate: 0.56, noise: 2, heat: 0.2, ammoType: 'iron_arrow', altAmmo: 'arrow', dur: 115, spread: 0.012, life: 0.95, speed: 40, pierce: 1, rank: 4, tier: 'rare', sfx: 'bow', ar: 'قوس مقوّى', en: 'Composite bow', model: 'W_Bow_Simple', muzzle: 0.35 },

  // Firearms
  pistol: { kind: 'gun', dmg: 6.2, rate: 0.32, noise: 24, heat: 1.4, ammoType: 'ammo_9mm', ammo: 1, dur: 110, spread: 0.035, life: 0.8, speed: 46, rank: 3, tier: 'uncommon', sfx: 'pistol', ar: 'مسدس 9مم', en: '9mm Pistol', model: 'W_Pistol', muzzle: 0.34 },
  revolver: { kind: 'gun', dmg: 9.5, rate: 0.44, noise: 28, heat: 1.8, ammoType: 'ammo_9mm', ammo: 1, dur: 120, spread: 0.025, life: 0.85, speed: 50, rank: 4, tier: 'rare', sfx: 'pistol', ar: 'ريفولفر ثقيل', en: 'Heavy revolver', model: 'W_Revolver', muzzle: 0.38 },
  shotgun: { kind: 'gun', dmg: 3.4, pellets: 6, rate: 0.82, noise: 36, heat: 3.8, ammoType: 'ammo_shell', ammo: 1, durCost: 2, dur: 70, spread: 0.21, life: 0.36, speed: 44, rank: 4, tier: 'rare', sfx: 'shotgun', ar: 'شوتقن', en: 'Shotgun', model: 'W_Shotgun', muzzle: 0.82 },
  hunting_rifle: { kind: 'gun', dmg: 14.5, rate: 0.72, noise: 38, heat: 3.2, ammoType: 'ammo_rifle', ammo: 1, dur: 85, spread: 0.012, life: 1.0, speed: 66, pierce: 2, rank: 5, tier: 'rare', sfx: 'rifle', ar: 'بندقية قنص', en: 'Hunting rifle', model: 'W_Rifle_Hunting', muzzle: 0.84 },
  assault_rifle: { kind: 'gun', dmg: 8.8, rate: 0.17, noise: 38, heat: 2.8, ammoType: 'ammo_rifle', ammo: 1, dur: 95, spread: 0.035, life: 0.92, speed: 60, pierce: 1, rank: 5, tier: 'epic', sfx: 'rifle', ar: 'رشاش هجومي', en: 'Assault rifle', model: 'W_Rifle_Assault', muzzle: 0.78 },
};

// Armor, Headgear & Backpacks
export const ADEF = {
  // Headgear
  hardhat: { slot: 'head', dr: 0.12, dur: 70, tier: 'common', col: '#e0a828', ar: 'خوذة عامل', en: 'Hard hat' },
  helmet_moto: { slot: 'head', dr: 0.20, dur: 90, tier: 'uncommon', col: '#b83228', ar: 'خوذة دراجة', en: 'Moto helmet' },
  helmet_mil: { slot: 'head', dr: 0.32, dur: 140, tier: 'epic', col: '#384836', ar: 'خوذة عسكرية', en: 'Tactical helmet' },
  gas_mask: { slot: 'head', dr: 0.10, gasImmune: true, dur: 110, tier: 'rare', col: '#3a4246', ar: 'كمامة غاز', en: 'Gas mask' },

  // Body armor
  vest_leather: { slot: 'armor', dr: 0.15, dur: 80, tier: 'common', col: '#6e482b', ar: 'سترة جلدية', en: 'Leather vest' },
  vest_scrap: { slot: 'armor', dr: 0.28, dur: 115, tier: 'uncommon', col: '#606870', ar: 'درع صفائح حديد', en: 'Scrap armor' },
  vest_tactical: { slot: 'armor', dr: 0.45, dur: 165, tier: 'epic', col: '#28362a', ar: 'درع عسكري مصفح', en: 'Tactical armor' },

  // Backpacks (bagCap = 16 base -> 24 / 32 / 40 / 48)
  pack_canvas: { slot: 'pack', cap: 24, tier: 'common', col: '#968868', ar: 'حقيبة قماش (24 خانة)', en: 'Canvas pack (24 slots)' },
  pack_ranger: { slot: 'pack', cap: 32, tier: 'uncommon', col: '#6e492e', ar: 'حقيبة جلدية (32 خانة)', en: 'Ranger pack (32 slots)' },
  pack_expedition: { slot: 'pack', cap: 40, tier: 'rare', col: '#3d5a70', ar: 'حقيبة رحّالة (40 خانة)', en: 'Expedition pack (40 slots)' },
  pack_military: { slot: 'pack', cap: 48, tier: 'epic', col: '#384634', ar: 'حقيبة عسكرية (48 خانة)', en: 'Military pack (48 slots)' },
};

export function anyDef(id) {
  return ITEM[id] || WDEF[id] || ADEF[id] || null;
}

export function itemName(id) {
  const d = anyDef(id);
  return d ? d[getLang()] : id;
}

export function useHint(id) {
  const u = ITEM[id] && ITEM[id].use;
  if (!u) return '';
  const p = [];
  if (u.hunger) p.push(`${tr('جوع', 'food')} +${u.hunger}`);
  if (u.thirst) p.push(`${tr('عطش', 'water')} +${u.thirst}`);
  if (u.hp) p.push(`${tr('صحة', 'HP')} ${u.hp > 0 ? '+' : ''}${u.hp}`);
  if (u.cureBleed) p.push(tr('يوقف النزيف', 'Stops bleed'));
  if (u.cureInfect) p.push(tr('يعالج التلوث', 'Cures infect'));
  if (u.cureSprain) p.push(tr('يعالج الالتواء', 'Cures sprain'));
  if (u.buff) p.push(tr('طاقة لياقة', 'Stamina buff'));
  return p.join(' · ');
}

export const RST = {
  hand: ['صناعة يدوية', 'By hand'],
  fire: ['عند النار', 'At campfire'],
  oven: ['الفرن الطيني وقدر الطبخ', 'Clay oven & pot'],
  bench1: ['الورشة مستوى 1', 'Workbench L1'],
  bench2: ['الورشة مستوى 2', 'Workbench L2'],
  bench3: ['الورشة مستوى 3', 'Workbench L3'],
  carpentry: ['طاولة النجارة', 'Carpentry bench'],
  smelter: ['فرن الصهر', 'Smelter'],
  chem: ['محطة الكيمياء والذخيرة', 'Chem & Ammo bench'],
};

export const RECIPES = [
  // Hand crafts
  { id: 'rope', st: 'hand', ar: 'حبل', en: 'Rope', dar: 'من 3 ألياف نباتية', den: 'Twisted from 3 fibre', cost: { fiber: 3 }, out: { t: 'item', id: 'rope', n: 1 } },
  { id: 'stone_axe', st: 'hand', ar: 'فأس حجري', en: 'Stone axe', dar: 'يقطع الأشجار ويدخل حزام الأدوات', den: 'Fells trees (auto toolbelt)', cost: { wood: 2, stone: 2, fiber: 1 }, out: { t: 'weapon', id: 'stone_axe' } },
  { id: 'stone_pick', st: 'hand', ar: 'معول حجري', en: 'Stone pick', dar: 'يكسر الصخور ويحفر الطين', den: 'Mines rock & clay', cost: { wood: 2, stone: 3, fiber: 1 }, out: { t: 'weapon', id: 'stone_pick' } },
  { id: 'knife', st: 'hand', ar: 'سكين صيد', en: 'Hunting knife', dar: 'سريع وضربة التسلل الخلفية ×3.5', den: 'Fast, 3.5x stealth backstab', cost: { wood: 1, flint: 1, fiber: 1 }, out: { t: 'weapon', id: 'knife' } },
  { id: 'torch', st: 'hand', ar: 'شعلة نار', en: 'Fire torch', dar: 'تضيء الليل وتخيف الصياد الليلي', den: 'Lights the dark, repels stalkers', cost: { wood: 2, cloth: 1, fiber: 1 }, out: { t: 'weapon', id: 'torch' } },
  { id: 'stick', st: 'hand', ar: 'عصا', en: 'Stick', dar: 'سلاح خفيف متوفر', den: 'Light starter weapon', cost: { wood: 2 }, out: { t: 'weapon', id: 'stick' } },
  { id: 'spear', st: 'hand', ar: 'رمح خشبي', en: 'Wood spear', dar: 'مدى طويل آمن ضد الزومبي', den: 'Safe long reach', cost: { wood: 3, flint: 1, fiber: 1 }, out: { t: 'weapon', id: 'spear' } },
  { id: 'slingshot', st: 'hand', ar: 'مقلاع حجارة', en: 'Slingshot', dar: 'يطلق الحجارة بصمت لإسكات الصارخ', den: 'Silent ranged stone shot', cost: { wood: 2, rope: 1, fiber: 2 }, out: { t: 'weapon', id: 'slingshot' } },
  { id: 'bandage', st: 'hand', ar: 'ضمادة', en: 'Bandage', dar: 'توقف النزيف وتعالج 18 صحة', den: 'Stops bleed, +18 HP', cost: { cloth: 2 }, out: { t: 'item', id: 'bandage', n: 1 } },
  { id: 'bandage_herb', st: 'hand', ar: 'ضمادة أعشاب', en: 'Herbal bandage', dar: 'من أعشاب وألياف', den: 'From herbs and fibre', cost: { herb: 2, fiber: 2 }, out: { t: 'item', id: 'bandage', n: 1 } },
  { id: 'splint', st: 'hand', ar: 'جبيرة طبية', en: 'Splint', dar: 'تعالج التواء القدم من ضربات الكاسر', den: 'Cures sprain penalty', cost: { wood: 2, cloth: 2 }, out: { t: 'item', id: 'splint', n: 1 } },
  { id: 'snare', st: 'hand', ar: 'فخ أرانب', en: 'Rabbit snare', dar: 'انصبه قرب جحور الأرانب', den: 'Set near hare tracks', cost: { rope: 1, wood: 2, stone: 1 }, out: { t: 'item', id: 'snare', n: 1 } },
  { id: 'nails_hand', st: 'hand', ar: 'مسامير (باليد)', en: 'Nails (by hand)', dar: 'تعديل خردة بحجر', den: 'Straighten scrap with stone', cost: { scrap: 2, stone: 1 }, out: { t: 'item', id: 'nails', n: 3 } },
  { id: 'pack_canvas', st: 'hand', ar: 'حقيبة قماش (24 خانة)', en: 'Canvas pack (24)', dar: 'ترفع سعة الشنطة من 16 إلى 24 خانة', den: 'Expands bag to 24 slots', cost: { cloth: 6, rope: 2, fiber: 3 }, out: { t: 'pack', id: 'pack_canvas' } },

  // Fire & Oven / Cooking
  { id: 'boil', st: 'fire', ar: 'غلي الماء', en: 'Boil water', dar: 'يحوّل الماء المتسخ إلى ماء نظيف', den: 'Purifies dirty water', cost: { water_dirty: 1 }, out: { t: 'item', id: 'water_clean', n: 1 } },
  { id: 'herbal_tea', st: 'fire', ar: 'شاي أعشاب وعسل', en: 'Herbal tea', dar: 'يعالج التلوث + يروي العطش', den: 'Cures infection + thirst', cost: { water_clean: 1, herb: 2, honey: 1 }, out: { t: 'item', id: 'herbal_tea', n: 1 } },
  { id: 'grill', st: 'oven', ar: 'شوي اللحم', en: 'Grill meat', dar: 'طعام مشبع يعيد 40 جوع و8 صحة', den: 'Restores 40 hunger, +8 HP', cost: { meat_raw: 1 }, out: { t: 'item', id: 'meat_cooked', n: 1 } },
  { id: 'grill_mushroom', st: 'oven', ar: 'شوي الفطر', en: 'Grill mushroom', dar: 'يزيل سمية الفطر النيء', den: 'Makes mushrooms safe', cost: { mushroom: 1 }, out: { t: 'item', id: 'mushroom_cooked', n: 1 } },
  { id: 'stew_bowl', st: 'oven', ar: 'مرقة لحم دافئة', en: 'Hearty stew', dar: '+65 جوع +25 عطش + تعزيز لياقة', den: '+65 food, +25 water, stamina buff', cost: { meat_raw: 2, water_clean: 1, herb: 1 }, out: { t: 'item', id: 'stew_bowl', n: 1 } },

  // Workbench L1
  { id: 'nails', st: 'bench1', ar: 'مسامير (بالورشة)', en: 'Nails (bench)', dar: 'إنتاج أوفر للمسامير', den: 'Better scrap yield', cost: { scrap: 2 }, out: { t: 'item', id: 'nails', n: 6 } },
  { id: 'stone_spear', st: 'bench1', ar: 'رمح صوّان', en: 'Stone spear', dar: 'مدى طويل وضرر أعلى', den: 'Long reach & strong thrust', cost: { wood: 3, flint: 3, rope: 1 }, out: { t: 'weapon', id: 'stone_spear' } },
  { id: 'bat', st: 'bench1', ar: 'مضرب مسامير', en: 'Nail bat', dar: 'سلاح غير حاد ممتاز لكسر درع العمال', den: 'Blunt + high knockback vs armor', cost: { wood: 4, nails: 6, cloth: 1 }, out: { t: 'weapon', id: 'bat' } },
  { id: 'bow', st: 'bench1', bp: 'bp_bow', ar: 'قوس صيد', en: 'Hunting bow', dar: 'قتل صامت للصارخ والغزلان', den: 'Silent kills & hunting', cost: { wood: 4, rope: 2, hide: 2 }, out: { t: 'weapon', id: 'bow' } },
  { id: 'arrow', st: 'bench1', ar: 'سهام خشبية (×8)', en: 'Wood arrows (×8)', dar: 'ذخيرة القوس', den: 'Bow ammo', cost: { wood: 2, flint: 1, feathers: 2 }, out: { t: 'item', id: 'arrow', n: 8 } },
  { id: 'vest_leather', st: 'bench1', bp: 'bp_leather_armor', ar: 'سترة جلدية', en: 'Leather vest', dar: 'تقلل ضرر الضربات بنسبة 15%', den: '15% damage reduction', cost: { hide: 5, cloth: 3, rope: 2 }, out: { t: 'armor', id: 'vest_leather' } },
  { id: 'crowbar', st: 'bench1', bp: 'bp_breach', ar: 'عتلة فولاذية', en: 'Crowbar', dar: 'تفتح الأبواب المقفلة وصناديق السيارات بصمت', den: 'Pries locked doors & trunks', cost: { scrap: 6, nails: 4 }, out: { t: 'weapon', id: 'crowbar' } },

  // Workbench L2
  { id: 'axe', st: 'bench2', ar: 'فأس حديد', en: 'Iron axe', dar: 'يقطع الأشجار والخشب الصلب بسرعة', den: 'Fast tree & hardwood felling', cost: { iron_ingot: 2, scrap: 4, wood: 3, rope: 1 }, out: { t: 'weapon', id: 'axe' } },
  { id: 'pickaxe', st: 'bench2', ar: 'معول حديد', en: 'Iron pickaxe', dar: 'يكسر خام الحديد والنحاس والفحم', den: 'Mines iron, copper & coal', cost: { iron_ingot: 2, scrap: 4, wood: 3, rope: 1 }, out: { t: 'weapon', id: 'pickaxe' } },
  { id: 'pack_ranger', st: 'bench2', bp: 'bp_packs', ar: 'حقيبة جلدية (32 خانة)', en: 'Ranger pack (32)', dar: 'سعة كبيرة 32 خانة للرحلات الطويلة', den: '32-slot expedition bag', cost: { hide: 6, thick_hide: 2, cloth: 4, rope: 3 }, out: { t: 'pack', id: 'pack_ranger' } },
  { id: 'medkit', st: 'bench2', ar: 'حقيبة إسعاف', en: 'First-aid kit', dar: 'تعالج 55 صحة وتوقف النزيف', den: 'Heals 55 HP & stops bleed', cost: { bandage: 3, herb: 3, cloth: 2 }, out: { t: 'item', id: 'medkit', n: 1 } },
  { id: 'vest_scrap', st: 'bench2', bp: 'bp_scrap_armor', ar: 'درع صفائح حديد', en: 'Scrap armor', dar: 'حماية 28% ضد العضات', den: '28% armor protection', cost: { scrap: 8, iron_ingot: 3, hide: 4, rope: 2 }, out: { t: 'armor', id: 'vest_scrap' } },
  { id: 'bolt_cutters', st: 'bench2', bp: 'bp_breach', ar: 'مقص حديد', en: 'Bolt cutters', dar: 'يفتح الأسوار الشائكة والسلاسل', den: 'Cuts chain-link gates', cost: { iron_ingot: 3, scrap: 5 }, out: { t: 'weapon', id: 'bolt_cutters' } },

  // Workbench L3
  { id: 'machete', st: 'bench3', ar: 'ساطور فولاذي', en: 'Machete', dar: 'سريع وفتاك ويتحمل كثيراً', den: 'Fast, high-DPS blade', cost: { iron_ingot: 4, scrap: 6, rope: 1 }, out: { t: 'weapon', id: 'machete' } },
  { id: 'sledgehammer', st: 'bench3', bp: 'bp_heavy', ar: 'مطرقة ثقيلة', en: 'Sledgehammer', dar: 'تهدم الجدران المتصدعة وتحطم الدروع', den: 'Smashes cracked walls & armor', cost: { iron_ingot: 6, hardwood: 4, rope: 2 }, out: { t: 'weapon', id: 'sledgehammer' } },
  { id: 'hunter_bow', st: 'bench3', bp: 'bp_hunter_bow', ar: 'قوس مقوّى', en: 'Composite bow', dar: 'يخترق الأهداف بصمت تام', den: 'Silent piercing bow', cost: { hardwood: 4, thick_hide: 3, rope: 3, iron_ingot: 2 }, out: { t: 'weapon', id: 'hunter_bow' } },
  { id: 'pack_expedition', st: 'bench3', bp: 'bp_packs2', ar: 'حقيبة رحّالة (40 خانة)', en: 'Expedition pack (40)', dar: 'أوسع حقيبة قبل القطاع صفر (40 خانة)', den: '40-slot pack', cost: { thick_hide: 6, cloth: 6, iron_ingot: 3, rope: 3 }, out: { t: 'pack', id: 'pack_expedition' } },
  { id: 'gas_mask', st: 'bench3', bp: 'bp_gasmask', ar: 'كمامة غاز تكتيكية', en: 'Gas mask', dar: 'تحمي من سحب الغاز والمخبأ السفلي', den: '100% toxic gas immunity', cost: { cloth: 4, scrap: 4, coal: 4, thick_hide: 2 }, out: { t: 'armor', id: 'gas_mask' } },
  { id: 'vest_tactical', st: 'bench3', bp: 'bp_tac_armor', ar: 'درع عسكري مصفح', en: 'Tactical armor', dar: 'أقوى حماية بنسبة 45%', den: '45% damage reduction', cost: { iron_ingot: 8, thick_hide: 6, cloth: 4 }, out: { t: 'armor', id: 'vest_tactical' } },

  // Carpentry
  { id: 'plank_wood', st: 'carpentry', ar: 'ألواح خشب (×4)', en: 'Planks (×4)', dar: 'لبناء القاعدة وتحصين النوافذ', den: 'For building & barricades', cost: { wood: 3 }, out: { t: 'item', id: 'plank', n: 4 } },
  { id: 'plank_hard', st: 'carpentry', ar: 'ألواح صلبة (×6)', en: 'Planks from hardwood (×6)', dar: 'إنتاج سريع من الخشب الصلب', den: 'High yield from hardwood', cost: { hardwood: 2 }, out: { t: 'item', id: 'plank', n: 6 } },
  { id: 'iron_arrow', st: 'carpentry', ar: 'سهام حديدية (×10)', en: 'Iron arrows (×10)', dar: 'ضرر مضاعف للقوس المقوى', den: 'High-damage arrows', cost: { plank: 2, iron_ingot: 1, feathers: 3 }, out: { t: 'item', id: 'iron_arrow', n: 10 } },

  // Smelter
  { id: 'smelt_iron', st: 'smelter', ar: 'صهر سبيكة حديد', en: 'Smelt iron ingot', dar: 'خام حديد + فحم -> سبيكة حديد', den: 'Ore + coal -> iron ingot', cost: { iron_ore: 2, coal: 1 }, out: { t: 'item', id: 'iron_ingot', n: 1 } },
  { id: 'smelt_copper', st: 'smelter', ar: 'صهر سبيكة نحاس', en: 'Smelt copper ingot', dar: 'خام نحاس + فحم -> سبيكة نحاس', den: 'Ore + coal -> copper ingot', cost: { copper_ore: 2, coal: 1 }, out: { t: 'item', id: 'copper_ingot', n: 1 } },
  { id: 'wire_craft', st: 'smelter', ar: 'أسلاك كهرباء (×2)', en: 'Copper wire (×2)', dar: 'لمشروع برج اللاسلكي والبيك أب', den: 'For radio & truck repairs', cost: { copper_ingot: 1 }, out: { t: 'item', id: 'wire', n: 2 } },

  // Chem & Ammo Bench
  { id: 'gunpowder_c', st: 'chem', ar: 'بارود (×5)', en: 'Gunpowder (×5)', dar: 'كبريت + فحم لصناعة الذخيرة', den: 'Sulfur + coal for ammo', cost: { sulfur: 2, coal: 2 }, out: { t: 'item', id: 'gunpowder', n: 5 } },
  { id: 'antibiotics_c', st: 'chem', ar: 'مضاد حيوي', en: 'Antibiotics', dar: 'يعالج التلوث والتسمم فوراً', den: 'Cures infection & poison', cost: { herb: 3, honey: 2, water_clean: 1 }, out: { t: 'item', id: 'antibiotics', n: 1 } },
  { id: 'ammo_9mm_c', st: 'chem', bp: 'bp_ammo', ar: 'ذخيرة مسدس (×10)', en: '9mm ammo (×10)', dar: 'بارود ونحاس وحديد', den: 'Craft pistol/revolver rounds', cost: { gunpowder: 2, copper_ingot: 1, iron_ingot: 1 }, out: { t: 'item', id: 'ammo_9mm', n: 10 } },
  { id: 'ammo_shell_c', st: 'chem', bp: 'bp_ammo', ar: 'طلقات شوتقن (×6)', en: 'Shotgun shells (×6)', dar: 'بارود وبلاستيك/قماش وحديد', den: 'Craft 12-gauge shells', cost: { gunpowder: 3, iron_ingot: 1, cloth: 1 }, out: { t: 'item', id: 'ammo_shell', n: 6 } },
  { id: 'ammo_rifle_c', st: 'chem', bp: 'bp_ammo', ar: 'ذخيرة بندقية (×10)', en: 'Rifle ammo (×10)', dar: 'للبندقية والرشاش الهجومي', den: 'Craft rifle rounds', cost: { gunpowder: 3, copper_ingot: 1, iron_ingot: 1 }, out: { t: 'item', id: 'ammo_rifle', n: 10 } },
];

export const REPAIR_RATE = [14, 22, 34];

// Container metadata & loot pools
export const TIER_COL = { common: 0xcfd6dd, uncommon: 0x7be08a, rare: 0x6fb4ff, epic: 0xffc24d };

export const CKIND = {
  crate: { need: 1.0, prop: ['Prop_Crate_Wood_A', 'Prop_Crate_Wood_B', 'Prop_Crate_Wood_C'], cr: 0.6, tier: 'common', ring: 1.0, ar: 'صندوق خشبي', en: 'Wood crate', resp: 72 },
  bag: { need: 0.8, prop: ['Prop_Duffel_Bag', 'Prop_Suitcase_A', 'Prop_Backpack_Ground', 'Prop_Toolbox_Red'], cr: 0.45, tier: 'uncommon', ring: 0.85, ar: 'حقيبة سفر', en: 'Duffel bag', resp: 84 },
  cabinet: { need: 1.1, prop: ['Prop_Cabinet_Metal', 'Prop_Wardrobe_Wood', 'Prop_Dresser', 'Prop_Locker'], cr: 0.58, tier: 'common', ring: 1.0, ar: 'خزانة منزلية', en: 'Cabinet', resp: 96 },
  fridge: { need: 1.0, prop: ['Prop_Fridge_Old', 'Prop_Cooler_Box'], cr: 0.58, tier: 'common', ring: 1.0, ar: 'ثلاجة', en: 'Fridge', resp: 96 },
  medcab: { need: 1.2, prop: ['Prop_Medical_Cabinet', 'Prop_First_Aid_Box'], cr: 0.55, tier: 'uncommon', ring: 1.0, ar: 'خزانة طبية', en: 'Medical cabinet', resp: 120 },
  supply: { need: 1.4, prop: ['Prop_Crate_Supply', 'Prop_Cardboard_Boxes'], cr: 0.6, tier: 'rare', ring: 1.05, ar: 'صندوق إمداد', en: 'Supply box', resp: 144 },
  safe: { need: 1.8, prop: ['Prop_Safe', 'Prop_Chest'], cr: 0.58, tier: 'epic', ring: 1.05, ar: 'خزنة محصنة', en: 'Locked safe', resp: 200 },
  police: { need: 1.8, prop: ['Prop_Crate_Military', 'Prop_Ammo_Box'], cr: 0.62, tier: 'epic', ring: 1.1, ar: 'صندوق تكتيكي', en: 'Tactical crate', resp: 144 },
  car: { need: 1.4, prop: null, cr: 1.4, tier: 'uncommon', ring: 1.85, ar: 'صندوق سيارة', en: 'Car trunk', resp: 120 },
  remains: { need: 0.7, prop: ['Prop_Backpack_Ground', 'Prop_Skeleton_Remains'], cr: 0.5, tier: 'uncommon', ring: 0.9, ar: 'أمتعة ناجٍ', en: 'Survivor pack', resp: null },
  start: { need: 0.4, prop: ['Prop_Crate_Wood_B'], cr: 0.6, tier: 'epic', ring: 1.0, ar: 'صندوق البداية', en: 'Starter crate', resp: null },
  airdrop: { need: 1.8, prop: ['Prop_Crate_Supply'], cr: 0.7, tier: 'epic', ring: 1.2, ar: 'إمداد جوي', en: 'Airdrop crate', resp: null },
  raidcache: { need: 0.8, prop: ['Prop_Crate_Military'], cr: 0.6, tier: 'epic', ring: 1.1, ar: 'غنائم الغارة', en: 'Raid cache', resp: null },
  corpse: { need: 0.4, prop: ['Prop_Duffel_Bag'], cr: 0.45, tier: 'epic', ring: 1.0, ar: 'شنطتك المفقودة', en: 'Your dropped gear', resp: null },
};

export const LOOT = {
  crate: {
    e: [['scrap', 0.45, 2, 4], ['cloth', 0.4, 2, 4], ['nails', 0.45, 3, 7], ['rope', 0.25, 1, 2], ['plank', 0.25, 1, 3], ['can', 0.15, 1, 1], ['water_clean', 0.12, 1, 1]],
    fb: ['scrap', 'nails'],
  },
  bag: {
    e: [['cloth', 0.6, 2, 4], ['dates', 0.35, 2, 4], ['bandage', 0.3, 1, 2], ['can', 0.25, 1, 2], ['rope', 0.2, 1, 2], ['wire', 0.18, 1, 2], ['feathers', 0.25, 2, 4]],
    w: [0.12, [['knife', 3], ['hatchet', 2], ['crowbar', 2]]],
    fb: ['cloth'],
  },
  cabinet: {
    e: [['cloth', 0.5, 2, 4], ['can', 0.35, 1, 2], ['dates', 0.4, 2, 5], ['nails', 0.35, 3, 6], ['wire', 0.22, 1, 2], ['bandage', 0.25, 1, 2], ['splint', 0.12, 1, 1]],
    w: [0.08, [['bat', 2], ['crowbar', 3], ['club', 2]]],
    fb: ['cloth'],
  },
  fridge: {
    e: [['can', 0.55, 1, 3], ['water_clean', 0.45, 1, 2], ['dates', 0.3, 2, 4], ['honey', 0.15, 1, 1], ['rotten', 0.25, 1, 2]],
    fb: ['can'],
  },
  medcab: {
    e: [['bandage', 0.75, 2, 3], ['medkit', 0.35, 1, 1], ['antibiotics', 0.28, 1, 1], ['herb', 0.45, 2, 4], ['splint', 0.25, 1, 1], ['water_clean', 0.25, 1, 1]],
    fb: ['bandage'],
  },
  car: {
    e: [['scrap', 0.75, 2, 5], ['nails', 0.45, 3, 6], ['car_tire', 0.42, 1, 1], ['wire', 0.35, 1, 2], ['engine_part', 0.35, 1, 2], ['gas_can', 0.32, 1, 1], ['car_battery', 0.15, 1, 1]],
    w: [0.16, [['crowbar', 3], ['bat', 2]]],
    fb: ['scrap'],
  },
  supply: {
    e: [['can', 0.65, 2, 3], ['water_clean', 0.55, 1, 2], ['bandage', 0.5, 2, 3], ['scrap', 0.5, 3, 6], ['nails', 0.45, 4, 8], ['engine_part', 0.28, 1, 2], ['antenna_part', 0.25, 1, 2], ['ammo_9mm', 0.25, 4, 8]],
    w: [0.22, [['axe', 3], ['machete', 2], ['bow', 2], ['crowbar', 2]]],
    fb: ['scrap'],
  },
  safe: {
    e: [['iron_ingot', 0.65, 2, 4], ['gunpowder', 0.45, 3, 6], ['ammo_9mm', 0.5, 6, 12], ['ammo_shell', 0.35, 4, 8], ['medkit', 0.45, 1, 2], ['antibiotics', 0.35, 1, 2]],
    w: [0.45, [['revolver', 3], ['pistol', 3], ['machete', 3], ['sledgehammer', 2], ['vest_scrap', 2]]],
    fb: ['iron_ingot'],
  },
  police: {
    e: [['ammo_9mm', 0.7, 6, 14], ['ammo_shell', 0.5, 4, 9], ['ammo_rifle', 0.45, 5, 12], ['medkit', 0.45, 1, 2], ['gunpowder', 0.4, 3, 6], ['iron_ingot', 0.4, 2, 4]],
    w: [0.55, [['pistol', 4], ['shotgun', 3], ['revolver', 3], ['hunting_rifle', 2], ['assault_rifle', 2], ['helmet_mil', 2], ['vest_tactical', 2]]],
    fb: ['ammo_9mm'],
  },
  remains: {
    e: [['cloth', 0.55, 2, 4], ['bandage', 0.45, 1, 2], ['jerky', 0.4, 1, 3], ['rope', 0.3, 1, 2], ['arrow', 0.35, 4, 8]],
    w: [0.25, [['bow', 3], ['knife', 3], ['vest_leather', 2]]],
    fb: ['cloth'],
  },
  airdrop: {
    e: [['medkit', 0.85, 2, 3], ['ammo_9mm', 0.7, 8, 16], ['ammo_rifle', 0.65, 8, 16], ['iron_ingot', 0.7, 3, 6], ['engine_part', 0.5, 1, 2], ['gas_can', 0.6, 1, 2], ['stew_bowl', 0.6, 1, 2]],
    w: [0.85, [['shotgun', 3], ['hunting_rifle', 2], ['machete', 3], ['vest_tactical', 2], ['helmet_mil', 2]]],
    fb: ['medkit'],
  },
  raidcache: {
    e: [['iron_ingot', 0.8, 3, 5], ['nails', 0.8, 6, 12], ['ammo_9mm', 0.7, 6, 12], ['medkit', 0.7, 1, 2], ['stew_bowl', 0.6, 1, 2]],
    w: [0.65, [['machete', 3], ['sledgehammer', 2], ['revolver', 2], ['vest_scrap', 2]]],
    fb: ['iron_ingot'],
  },
};

export function rollLoot(c, dangerMult = 1) {
  if (c.fixed) return c.fixed.map((x) => ({ ...x }));
  const L = LOOT[c.kind];
  const out = [];
  if (!L) return out;
  for (const [id, p, a, b] of L.e) {
    if (Math.random() < Math.min(0.95, p * dangerMult)) {
      out.push({ t: 'item', id, n: irand(a, b) });
    }
  }
  if (L.w && Math.random() < Math.min(0.9, L.w[0] * dangerMult)) {
    const pool = L.w[1];
    let tot = pool.reduce((s, q) => s + q[1], 0);
    let r = Math.random() * tot;
    let id = pool[0][0];
    for (const q of pool) {
      r -= q[1];
      if (r <= 0) { id = q[0]; break; }
    }
    if (WDEF[id]) {
      out.push({ t: 'weapon', id, dur: Math.max(8, Math.round(WDEF[id].dur * rand(0.55, 0.95))), max: WDEF[id].dur });
    } else if (ADEF[id]) {
      out.push({ t: ADEF[id].slot === 'pack' ? 'pack' : 'armor', id, dur: ADEF[id].dur, max: ADEF[id].dur });
    }
  }
  if (!out.length && L.fb) {
    out.push({ t: 'item', id: pick(L.fb), n: 2 });
  }
  return out;
}
