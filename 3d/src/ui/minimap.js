// Radar minimap + full-screen local map. Readable at phone size: buildings are drawn as solid shapes,
// every kind of thing has its own icon and colour, and the big map carries a legend.
import { S } from '../core/state.js';
import { tr } from '../core/i18n.js';
import { TIER_COL } from '../inventory/items.js';
import { nearColliders } from '../world/worldBuilder.js';
import { BASE_RUNTIME } from '../base/gridBuilder.js';

const BASE_GLYPH = { fire: '🔥', tent: '⛺', bench: '🛠️', oven: '🧱', base_chest: '📦', garden: '🌱', rain: '💧', dog_house: '🐕', smelter: '⚒️', chem: '⚗️', carpentry: '🪚', barrel: '🛢️' };

const STRUCT = /House|Najdi|Villa|Cabin|Shelter|Shop|Station|Ruin|Mosque|Garage|Shed|Tower|Mausoleum|Crypt|Wall|Fence|Gate|Barricade|Building|Hut|Kiosk|Market|Store|Clinic|School|Bunker|Warehouse|Hangar|Bridge|Well|Pump|Tank_Water|Container_Ship/;
const VEH = /Car|Truck|Bus|Van|Pickup|Jeep|Vehicle|Heli|Boat|Tractor|Ambulance|Police/;
const TREE = /Tree|Palm|Acacia|Pine|Oak/;
const COL = {
  bg: 'rgba(10,16,26,0.9)', grid: 'rgba(255,255,255,0.05)', wall: '#c9cfd8', door: '#c58b4c', struct: '#8e98a6', veh: '#5a7391', tree: 'rgba(90,150,80,0.55)',
  zombie: '#ff4d4d', zombieCalm: '#c96a6a', boss: '#ff3df2', prey: '#7fe39a', predator: '#ffcc33', dog: '#ff9a3c', exit: '#45e08a', portal: '#ffb347', note: '#9fd3ff', crate: '#d8b46a',
};
const kindStyle = (k) => {
  if (k === 'wall' || k === 'window' || k === 'base' || k === 'base_door') return 'wall';
  if (k === 'door') return 'door';
  if (typeof k !== 'string') return null;
  if (VEH.test(k)) return 'veh';
  if (STRUCT.test(k)) return 'struct';
  if (TREE.test(k)) return 'tree';
  return null;
};

function prep(cv, css) {
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const px = Math.round(css * dpr);
  if (cv.width !== px) { cv.width = px; cv.height = px; }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  return g;
}

function tri(g, x, y, s, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.beginPath(); g.moveTo(0, -s); g.lineTo(s * 0.9, s * 0.75); g.lineTo(-s * 0.9, s * 0.75); g.closePath();
  g.restore();
}
function dot(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); }

// world (x,z) -> map; north (-z) is up, like the camera
export function drawMap(cv, css, radius, w) {
  const { player, input, containers, zombies, wildlife, dog, spec, big } = w;
  if (!cv || !player) return;
  const g = prep(cv, css);
  const R = css / 2, k = (R - 2) / radius;
  const cx = w.cx ?? player.x, cz = w.cz ?? player.z; // the big map shows the whole region, the radar follows you
  const X = (x) => R + (x - cx) * k, Y = (z) => R + (z - cz) * k;
  const on = (x, y, m = 4) => x > -m && y > -m && x < css + m && y < css + m;
  const u = big ? 1.6 : 1; // icon scale

  g.clearRect(0, 0, css, css);
  g.save();
  g.beginPath();
  if (big) g.rect(0, 0, css, css); else g.arc(R, R, R - 1, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = COL.bg; g.fillRect(0, 0, css, css);
  // 10 m grid so distance reads at a glance
  g.strokeStyle = COL.grid; g.lineWidth = 1;
  const step = 10 * k, ox = (((R - cx * k) % step) + step) % step, oy = (((R - cz * k) % step) + step) % step;
  g.beginPath();
  for (let x = ox; x < css; x += step) { g.moveTo(x, 0); g.lineTo(x, css); }
  for (let y = oy; y < css; y += step) { g.moveTo(0, y); g.lineTo(css, y); }
  g.stroke();
  // region edge
  const b = spec && spec.bounds;
  if (b) {
    g.strokeStyle = 'rgba(255,90,90,.45)'; g.lineWidth = 2; g.setLineDash([5, 4]);
    if (b.shape === 'rect') { g.beginPath(); g.rect(X(-b.hw), Y(-b.hd), b.hw * 2 * k, b.hd * 2 * k); }
    else dot(g, X(0), Y(0), (b.radius || 70) * k);
    g.stroke(); g.setLineDash([]);
  }

  // terrain layer: buildings, walls, vehicles, trees from the collision shapes
  const layers = { tree: [], struct: [], veh: [], wall: [], door: [] };
  nearColliders(cx, cz, radius * 1.45, (c) => {
    if (c.dead && c.kind !== 'door') return;
    const st = kindStyle(c.kind);
    if (st) layers[st].push(c);
  });
  for (const st of ['tree', 'veh', 'struct', 'wall', 'door']) {
    g.fillStyle = COL[st];
    for (const c of layers[st]) {
      const x = X(c.x), y = Y(c.z);
      if (!on(x, y, 10)) continue;
      const r = Math.max(st === 'tree' ? 0.9 : 1.3, c.r * k * (st === 'wall' ? 1.15 : 1));
      dot(g, x, y, r); g.fill();
    }
  }

  // places: exits, portals, notes
  const pin = (x, y, col, glyph) => {
    g.fillStyle = col; dot(g, x, y, 5.5 * u); g.fill();
    g.lineWidth = 1.5; g.strokeStyle = '#08101a'; g.stroke();
    g.fillStyle = '#08101a'; g.font = `bold ${8 * u}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(glyph, x, y + 0.5);
  };
  for (const ex of (spec && spec.exits) || []) { const x = X(ex.x), y = Y(ex.z); if (on(x, y, 8)) pin(x, y, COL.exit, '➜'); }
  for (const pt of (spec && spec.portals) || []) { const x = X(pt.x), y = Y(pt.z); if (on(x, y, 8)) pin(x, y, COL.portal, '▼'); }

  // your camp: tent, fire, workbench...
  if (S.regionId === 'camp' && S.floorId === 'surface') {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${(big ? 15 : 9)}px sans-serif`;
    for (const st of BASE_RUNTIME.sites || []) {
      const gl = BASE_GLYPH[st.kind];
      if (!gl) continue;
      const x = X(st.x), y = Y(st.z);
      if (!on(x, y, 8)) continue;
      g.fillStyle = 'rgba(255,200,120,.22)'; dot(g, x, y, (big ? 9 : 5.5)); g.fill();
      g.fillText(gl, x, y + 0.5);
    }
  }

  // loot
  for (const c of containers) {
    if (c.looted || (c.obj && !c.obj.visible)) continue;
    const x = X(c.x), y = Y(c.z);
    if (!on(x, y)) continue;
    const s = (c.kind === 'corpse' ? 3 : 2.6) * u;
    g.fillStyle = c.kind === 'corpse' ? '#ffffff' : '#' + (TIER_COL[c.K.tier] || 0xd8b46a).toString(16).padStart(6, '0');
    g.fillRect(x - s, y - s, s * 2, s * 2);
    g.strokeStyle = '#08101a'; g.lineWidth = 1; g.strokeRect(x - s, y - s, s * 2, s * 2);
  }

  // animals: green circle = prey to hunt, yellow triangle = predator
  for (const a of wildlife || []) {
    if (a.dead) continue;
    const x = X(a.x), y = Y(a.z);
    if (!on(x, y)) continue;
    g.lineWidth = 1.2; g.strokeStyle = '#08101a';
    if (a.def.predator) { g.fillStyle = COL.predator; tri(g, x, y, 4.2 * u); g.fill(); g.stroke(); }
    else { g.fillStyle = COL.prey; dot(g, x, y, 3 * u); g.fill(); g.stroke(); }
  }
  if (dog && dog.active) {
    const x = X(dog.x), y = Y(dog.z);
    g.fillStyle = COL.dog; dot(g, x, y, 3.4 * u); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.2; g.stroke();
  }

  // zombies: calm = dark red, hunting you = bright red with a pulsing ring, boss = magenta
  const pulse = 0.5 + 0.5 * Math.sin(S.t * 8);
  for (const z of zombies) {
    if (z.state === 'dead' || z.state === 'rising' || z.hiddenInRoom) continue;
    let x = X(z.x), y = Y(z.z);
    const hot = z.state === 'chase' || z.state === 'attack' || z.state === 'grab' || z.state === 'lunge' || z.state === 'lunge_windup' || z.state === 'charge';
    if (!on(x, y)) {
      if (!hot || big) continue;
      // hunting you from off the map: red pip on the rim, pointing at it
      const a = Math.atan2(y - R, x - R);
      x = R + Math.cos(a) * (R - 5); y = R + Math.sin(a) * (R - 5);
      g.fillStyle = COL.zombie; tri(g, x, y, 4, a + Math.PI / 2); g.fill();
      continue;
    }
    const big2 = z.def.boss || z.def.charger;
    const r = (z.def.boss ? 4.6 : big2 ? 4 : 2.9) * u;
    if (hot) { g.strokeStyle = `rgba(255,70,70,${0.35 + 0.5 * pulse})`; g.lineWidth = 1.5; dot(g, x, y, r + 2 + 2 * pulse); g.stroke(); }
    g.fillStyle = z.def.boss ? COL.boss : hot ? COL.zombie : COL.zombieCalm;
    dot(g, x, y, r); g.fill();
    g.strokeStyle = '#08101a'; g.lineWidth = 1; g.stroke();
    if (z.state === 'investigate') { g.fillStyle = '#f2b81d'; g.font = `bold ${8 * u}px sans-serif`; g.textAlign = 'center'; g.fillText('?', x, y - r - 3); }
  }
  g.restore();

  // you: white arrow with a soft view cone
  const yaw = Math.atan2(input.ax, -input.az);
  g.save(); g.translate(X(player.x), Y(player.z)); g.rotate(yaw);
  const grd = g.createRadialGradient(0, 0, 2, 0, 0, 20 * u);
  grd.addColorStop(0, 'rgba(255,255,255,.28)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 20 * u, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55); g.closePath(); g.fill();
  g.fillStyle = '#fff'; g.strokeStyle = '#08101a'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(0, -6.5 * u); g.lineTo(4.8 * u, 5 * u); g.lineTo(0, 2.6 * u); g.lineTo(-4.8 * u, 5 * u); g.closePath(); g.fill(); g.stroke();
  g.restore();

  // rim + north
  if (!big) {
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.5; dot(g, R, R, R - 1); g.stroke();
    g.fillStyle = '#fff'; g.font = 'bold 9px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(tr('ش', 'N'), R, 7);
  }
}

export function legendHtml() {
  const sw = (svg, label) => `<div class="lg-it">${svg}<span>${label}</span></div>`;
  const c = (col, r = 5, ring = '') => `<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="${r}" fill="${col}" stroke="#08101a" stroke-width="1.2"/>${ring}</svg>`;
  const sq = (col) => `<svg viewBox="0 0 16 16"><rect x="3.5" y="3.5" width="9" height="9" fill="${col}" stroke="#08101a"/></svg>`;
  const tri2 = (col) => `<svg viewBox="0 0 16 16"><path d="M8 2 14 13H2z" fill="${col}" stroke="#08101a"/></svg>`;
  return [
    sw(c(COL.zombieCalm, 4), tr('زومبي ما انتبه لك', 'Zombie (unaware)')),
    sw(c(COL.zombie, 4, '<circle cx="8" cy="8" r="7" fill="none" stroke="#ff4d4d"/>'), tr('زومبي يلاحقك', 'Zombie hunting you')),
    sw(c(COL.boss, 6), tr('زعيم', 'Boss')),
    sw(tri2(COL.predator), tr('حيوان مفترس (ذئب)', 'Predator (wolf)')),
    sw(c(COL.prey, 4), tr('حيوان للصيد', 'Animal to hunt')),
    sw(c(COL.dog, 4), tr('كلبك', 'Your dog')),
    sw(sq(COL.crate), tr('صندوق / غنائم', 'Crate / loot')),
    sw(`<svg viewBox="0 0 16 16"><rect x="2" y="4" width="12" height="8" fill="${COL.struct}"/><rect x="2" y="4" width="12" height="8" fill="none" stroke="${COL.wall}" stroke-width="2"/></svg>`, tr('مبنى / جدار', 'Building / wall')),
    sw(c(COL.veh, 5), tr('سيارة', 'Vehicle')),
    sw('<svg viewBox="0 0 16 16"><text x="8" y="12" font-size="12" text-anchor="middle">⛺</text></svg>', tr('مخيمك: خيمة 🔥 نار 🛠️ ورشة', 'Your camp: tent, fire, bench')),
    sw(c(COL.exit, 6), tr('مخرج لمنطقة ثانية', 'Exit to another region')),
    sw(c(COL.portal, 6), tr('مدخل قبو / طابق', 'Cellar / floor entrance')),
  ].join('');
}
