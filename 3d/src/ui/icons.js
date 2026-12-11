// Crisp colored SVG icons for every item, weapon, armor, tool, pack, and HUD badge (ZERO crosses!)
import { ITEM, WDEF, ADEF } from '../inventory/items.js';

const PATHS = {
  // Weapons
  fists: '<rect x="10" y="5" width="16" height="12" rx="4" fill="#d9a47a" stroke="#fff" stroke-width="1.4"/>',
  stick: '<path d="M6 18L30 4" stroke="#b9824a" stroke-width="3.2"/>',
  club: '<path d="M6 18L26 5" stroke="#8c5a32" stroke-width="4.2"/><circle cx="26" cy="5" r="3" fill="#6b4222"/>',
  knife: '<path d="M7 17L16 11" stroke="#6b4a2b" stroke-width="3"/><path d="M16 11L30 3L23 13Z" fill="#cfd8e3" stroke="#fff" stroke-width="1"/>',
  spear: '<path d="M4 18L26 6" stroke="#b9824a" stroke-width="2.5"/><path d="M25 3l8 2-6 5z" fill="#cfd8e3"/>',
  stone_spear: '<path d="M4 18L25 6" stroke="#9a7248" stroke-width="2.6"/><path d="M24 2l9 2-7 6z" fill="#9aa2ab"/>',
  bat: '<path d="M5 18L27 5" stroke="#b9824a" stroke-width="4"/><path d="M20 4l2 6M25 2l2 6" stroke="#d8e0e8" stroke-width="1.5"/>',
  hatchet: '<path d="M7 18L25 4" stroke="#8a5a32" stroke-width="2.8"/><path d="M22 3h7l-2 7-6-3z" fill="#b2bcc6"/>',
  machete: '<path d="M6 17L16 11" stroke="#4a3828" stroke-width="3"/><path d="M15 11C21 6 28 3 31 5C28 10 22 13 17 14Z" fill="#dce5ef"/>',
  katana: '<path d="M5 18L32 3" stroke="#e8f0f8" stroke-width="2.4"/><circle cx="10" cy="15" r="2.5" fill="#d9b44a"/>',
  sledgehammer: '<path d="M6 18L25 6" stroke="#7a5230" stroke-width="3.2"/><rect x="21" y="1" width="9" height="7" rx="1.5" transform="rotate(-30 25 5)" fill="#707882"/>',
  stone_axe: '<path d="M7 18L25 4" stroke="#9a7248" stroke-width="2.6"/><path d="M21 2l8 3-3 6-6-4z" fill="#9a9a96"/>',
  axe: '<path d="M7 18L26 3" stroke="#8c5c34" stroke-width="2.8"/><path d="M21 2c6 1 9 4 9 9-5-1-8-4-9-9z" fill="#b8c4d0"/>',
  stone_pick: '<path d="M7 18L24 6" stroke="#9a7248" stroke-width="2.6"/><path d="M13 4c7-1 14 1 18 6-7-2-12-2-18-6z" fill="#9a9a96"/>',
  pickaxe: '<path d="M7 18L24 6" stroke="#7a5230" stroke-width="2.8"/><path d="M12 3c8-1 16 1 20 7-8-3-14-3-20-7z" fill="#b2bcc6"/>',
  crowbar: '<path d="M7 17L24 6C27 4 30 5 29 9" stroke="#c94638" stroke-width="3.2" fill="none"/>',
  bolt_cutters: '<path d="M6 16L22 8M8 19L24 10" stroke="#4f82c4" stroke-width="2.8"/><path d="M22 6l7-2-4 7z" fill="#9aa4b0"/>',
  torch: '<path d="M8 18L22 8" stroke="#7a5230" stroke-width="3.2"/><path d="M22 8c0-5 7-7 6-1 3 0 2 5-3 5z" fill="#ff9a3c"/>',
  lantern: '<rect x="13" y="5" width="10" height="12" rx="2" fill="#ff9a3c" stroke="#9aa4b0" stroke-width="2"/>',
  slingshot: '<path d="M18 19V11M18 11L12 4M18 11L24 4" stroke="#9a6e42" stroke-width="2.8" fill="none"/><path d="M12 4Q18 12 24 4" stroke="#c8a86a" stroke-width="1.4" fill="none"/>',
  bow: '<path d="M12 2C22 5 22 15 12 18" stroke="#b9824a" stroke-width="2.6" fill="none"/><line x1="12" y1="2" x2="12" y2="18" stroke="#ddd" stroke-width="1.2"/><path d="M8 10h19" stroke="#e2c890" stroke-width="1.6"/>',
  hunter_bow: '<path d="M11 2C24 5 24 15 11 18" stroke="#7a4c28" stroke-width="3" fill="none"/><line x1="11" y1="2" x2="11" y2="18" stroke="#fff" stroke-width="1.2"/><path d="M7 10h21" stroke="#8fa1b5" stroke-width="1.8"/>',
  pistol: '<path d="M8 5h19v5H16l-2 7H9l2-7H8z" fill="#707882"/>',
  revolver: '<path d="M7 6h21v4H17l-2 7H10l2-7H7z" fill="#b8c2cc"/><circle cx="17" cy="9" r="3" fill="#4f565e"/>',
  shotgun: '<path d="M3 8h29v4H13l-3 5H6l2-5H3z" fill="#8f5a38"/>',
  hunting_rifle: '<path d="M2 9h31v3H14l-2 5H8l2-5H2z" fill="#7a4f2b"/>',
  assault_rifle: '<path d="M2 8h31v4H18l1 6h-4l-1-6H2z" fill="#4b535c"/>',

  // Armor & Packs
  hardhat: '<path d="M8 14c0-6 4-10 10-10s10 4 10 10z" fill="#e0a828"/><rect x="6" y="13" width="24" height="3" rx="1" fill="#c99018"/>',
  helmet_moto: '<path d="M9 15c0-7 4-11 9-11s9 4 9 11l-3 2H12z" fill="#c9382e"/><rect x="17" y="7" width="9" height="5" rx="2" fill="#2b3036"/>',
  helmet_mil: '<path d="M8 14c0-7 4-10 10-10s10 3 10 10l2 2H6z" fill="#4d6348"/>',
  gas_mask: '<circle cx="18" cy="10" r="7" fill="#3a4246"/><circle cx="15" cy="9" r="2.2" fill="#9fc5d6"/><circle cx="21" cy="9" r="2.2" fill="#9fc5d6"/><circle cx="18" cy="14" r="2.5" fill="#555c62"/>',
  vest_leather: '<path d="M10 3h5l3 3 3-3h5l2 14H8z" fill="#7a5030"/>',
  vest_scrap: '<path d="M10 3h5l3 3 3-3h5l2 14H8z" fill="#707882"/><line x1="10" y1="10" x2="26" y2="10" stroke="#3a3f44" stroke-width="1.5"/>',
  vest_tactical: '<path d="M10 3h5l3 3 3-3h5l2 14H8z" fill="#3b4d38"/><rect x="12" y="10" width="4" height="5" fill="#28362a"/><rect x="20" y="10" width="4" height="5" fill="#28362a"/>',
  pack_canvas: '<rect x="11" y="4" width="14" height="13" rx="3" fill="#968868"/><rect x="13" y="9" width="10" height="5" rx="1" fill="#786b50"/>',
  pack_ranger: '<rect x="10" y="3" width="16" height="14" rx="3" fill="#6e492e"/><rect x="13" y="9" width="10" height="5" rx="1" fill="#4f331e"/>',
  pack_expedition: '<rect x="10" y="3" width="16" height="14" rx="3" fill="#3d5a70"/><rect x="12" y="8" width="12" height="6" rx="1" fill="#2a4052"/>',
  pack_military: '<rect x="9" y="2" width="18" height="15" rx="3" fill="#384634"/><rect x="11" y="7" width="14" height="7" rx="1" fill="#263022"/>',
};

export function itemIconSvg(id) {
  if (PATHS[id]) return `<svg viewBox="0 0 36 20" width="32" height="20">${PATHS[id]}</svg>`;

  const it = ITEM[id];
  const col = (it && it.col) || (WDEF[id] && '#cbd5e1') || (ADEF[id] && ADEF[id].col) || '#9aa6b3';

  if (!it) {
    return `<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="8" fill="${col}"/></svg>`;
  }

  // Distinct category icons (never crosses!)
  if (id === 'wood' || id === 'hardwood' || id === 'plank') {
    return `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="3" y="7" width="18" height="10" rx="3" fill="${col}"/><circle cx="6" cy="12" r="3" fill="#e2be8a"/></svg>`;
  }
  if (id === 'stone' || id === 'flint' || id === 'iron_ore' || id === 'copper_ore' || id === 'coal' || id === 'sulfur') {
    return `<svg viewBox="0 0 24 24" width="24" height="24"><path d="M5 17L3 10L9 4L18 5L21 13L15 19Z" fill="${col}" stroke="rgba(255,255,255,.25)" stroke-width="1"/></svg>`;
  }
  if (id === 'iron_ingot' || id === 'copper_ingot') {
    return `<svg viewBox="0 0 24 24" width="24" height="24"><path d="M4 16L8 7H18L20 16Z" fill="${col}" stroke="#fff" stroke-width="1"/></svg>`;
  }
  if (id === 'water_clean' || id === 'water_dirty') {
    return `<svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 3C12 3 6 10 6 15a6 6 0 0 0 12 0C18 10 12 3 12 3Z" fill="${col}"/></svg>`;
  }
  if (id === 'meat_raw' || id === 'meat_cooked' || id === 'jerky' || id === 'stew_bowl') {
    return `<svg viewBox="0 0 24 24" width="24" height="24"><ellipse cx="12" cy="13" rx="8" ry="6" fill="${col}"/><circle cx="16" cy="11" r="2.2" fill="#f1e6d2"/></svg>`;
  }
  if (id === 'bandage' || id === 'medkit' || id === 'antibiotics' || id === 'splint' || id === 'herbal_tea') {
    // Heart + pulse line / briefcase (NO crosses!)
    return `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="4" y="6" width="16" height="13" rx="3" fill="${col}"/><path d="M7 13h3l1.5-4 2 7 1.5-3h3" stroke="#18202c" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>`;
  }
  if (id.startsWith('ammo_') || id === 'arrow' || id === 'iron_arrow' || id === 'gunpowder') {
    return `<svg viewBox="0 0 24 24" width="24" height="24"><path d="M7 18V9l2.5-5L12 9v9zM14 18V9l2.5-5L19 9v9z" fill="${col}"/></svg>`;
  }
  if (it.cat === 'proj' || it.cat === 'key') {
    return `<svg viewBox="0 0 24 24" width="24" height="24"><polygon points="12,3 20,8 20,16 12,21 4,16 4,8" fill="${col}" stroke="#fff" stroke-width="1.2"/></svg>`;
  }
  if (it.cat === 'food') {
    return `<svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="13" r="7" fill="${col}"/><path d="M12 6c1-2 3-3 5-2" stroke="#6fae5a" stroke-width="2" fill="none"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" width="24" height="24"><rect x="5" y="5" width="14" height="14" rx="4" fill="${col}"/></svg>`;
}
