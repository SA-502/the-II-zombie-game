// High-DPI 3D illustrated survival item icons powered by the 12x8 Nano Banana WebP sprite atlas (ZERO crosses!)
import { ITEM, WDEF, ADEF } from '../inventory/items.js';

export const ATLAS_COLS = 12;
export const ATLAS_ROWS = 8;

// Exact 0..95 index order matching 3d/icons/items_atlas.webp (12 cols x 8 rows, 128x128 per tile)
const ICON_ORDER = [
  // Sheet 1 (0..15): Materials
  'wood', 'hardwood', 'plank', 'stone',
  'flint', 'fiber', 'rope', 'clay',
  'hide', 'thick_hide', 'feathers', 'cloth',
  'scrap', 'nails', 'wire', 'seed_wild',
  // Sheet 2 (16..31): Ores, Ingots, Projects, Keys & Arrows
  'iron_ore', 'copper_ore', 'coal', 'sulfur',
  'iron_ingot', 'copper_ingot', 'gunpowder', 'engine_part',
  'car_tire', 'car_battery', 'antenna_part', 'gas_can',
  'bunker_card', 'room_key', 'arrow', 'iron_arrow',
  // Sheet 3 (32..47): Food, Water & Herbs
  'can', 'dates', 'berries', 'blueberries',
  'mushroom', 'mushroom_cooked', 'egg', 'honey',
  'meat_raw', 'meat_cooked', 'jerky', 'stew_bowl',
  'rotten', 'water_dirty', 'water_clean', 'herb',
  // Sheet 4 (48..63): Medicine, Snare, Ammo & Tools
  'herbal_tea', 'bandage', 'splint', 'antibiotics',
  'medkit', 'snare', 'ammo_9mm', 'ammo_shell',
  'ammo_rifle', 'stone_axe', 'axe', 'stone_pick',
  'pickaxe', 'crowbar', 'bolt_cutters', 'torch',
  // Sheet 5 (64..79): Melee, Lantern, Bows & Pistol
  'fists', 'stick', 'club', 'knife',
  'spear', 'stone_spear', 'bat', 'hatchet',
  'machete', 'katana', 'sledgehammer', 'lantern',
  'slingshot', 'bow', 'hunter_bow', 'pistol',
  // Sheet 6 (80..95): Firearms, Headgear, Armor, Packs & Crate
  'revolver', 'shotgun', 'hunting_rifle', 'assault_rifle',
  'hardhat', 'helmet_moto', 'helmet_mil', 'gas_mask',
  'vest_leather', 'vest_scrap', 'vest_tactical', 'pack_canvas',
  'pack_ranger', 'pack_expedition', 'pack_military', 'loot_crate',
];

export const ICON_INDEX = Object.fromEntries(ICON_ORDER.map((id, idx) => [id, idx]));

// Preload sprite atlas in browser so icons render instantaneously without flash
if (typeof Image !== 'undefined') {
  const pre = new Image();
  pre.decoding = 'async';
  pre.src = 'icons/items_atlas.webp';
}

export function itemTierClass(id) {
  const w = WDEF[id];
  if (w && w.tier) return `tier-${w.tier}`;
  const a = ADEF[id];
  if (a && a.tier) return `tier-${a.tier}`;
  const it = ITEM[id];
  if (!it) return 'tier-common';
  if (it.cat === 'key' || id === 'bunker_card') return 'tier-epic';
  if (it.cat === 'proj') return 'tier-rare';
  if (it.cat === 'med') return 'tier-med';
  if (it.cat === 'food') return 'tier-food';
  if (it.cat === 'ammo' || id === 'iron_ingot' || id === 'copper_ingot' || id === 'gunpowder') return 'tier-uncommon';
  return 'tier-common';
}

export function itemIconSvg(id, size = 'md') {
  const idx = ICON_INDEX[id];
  if (idx !== undefined) {
    const col = idx % ATLAS_COLS;
    const row = Math.floor(idx / ATLAS_COLS);
    const px = ((col / (ATLAS_COLS - 1)) * 100).toFixed(3);
    const py = ((row / (ATLAS_ROWS - 1)) * 100).toFixed(3);
    return `<span class="ico ico-${size}" style="background-position:${px}% ${py}%" aria-hidden="true"></span>`;
  }
  const it = ITEM[id];
  const col = (it && it.col) || (ADEF[id] && ADEF[id].col) || '#9aa6b3';
  return `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="4" y="4" width="16" height="16" rx="4" fill="${col}"/></svg>`;
}

export const itemIcon = itemIconSvg;
