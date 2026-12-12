// Interactive World Map modal powered by Nano Banana illustrated tactical map, SVG travel routes, and loot previews
import { S } from '../core/state.js';
import { getLang, tr } from '../core/i18n.js';
import { itemName } from '../inventory/items.js';
import { REGIONS, EVENT_TEMPLATES } from '../world/regions.js';
import { itemIconSvg } from './icons.js';

let selectedRegionKey = null;

// Tactical route edges between connected zones (coordinates match REGIONS[id].pos)
const ROUTE_LINKS = [
  ['camp', 'najdi_quarter'],
  ['camp', 'palm_wadi'],
  ['camp', 'highway_rest'],
  ['palm_wadi', 'highland_woods'],
  ['highway_rest', 'highland_woods'],
  ['highway_rest', 'quarry_mine'],
  ['highway_rest', 'sector_zero'],
  ['quarry_mine', 'sector_zero'],
];

// Iconic featured resources/loot per region shown in briefing strip
const REGION_LOOT_PREVIEW = {
  camp: ['wood', 'stone', 'fiber', 'clay'],
  najdi_quarter: ['crowbar', 'bandage', 'dates', 'wire'],
  palm_wadi: ['water_clean', 'herb', 'meat_raw', 'feathers'],
  highway_rest: ['car_tire', 'engine_part', 'gas_can', 'bolt_cutters'],
  highland_woods: ['hardwood', 'axe', 'blueberries', 'hide'],
  quarry_mine: ['iron_ore', 'copper_ore', 'coal', 'sulfur'],
  sector_zero: ['assault_rifle', 'bunker_card', 'ammo_rifle', 'vest_tactical'],
  event_airdrop: ['medkit', 'ammo_rifle', 'shotgun', 'gas_can'],
  event_convoy: ['engine_part', 'ammo_9mm', 'gas_can', 'revolver'],
};

export function canAccessRegion(reg) {
  if (!reg) return { ok: false, why: '' };
  if (!reg.req) return { ok: true, why: '' };
  if (reg.req.pickup && S.projects.pickup.stage < 2) {
    return { ok: false, why: reg.req[getLang()] };
  }
  if (reg.req.radio && S.projects.radio.stage < 1) {
    return { ok: false, why: reg.req[getLang()] };
  }
  if (reg.req.level && S.level < reg.req.level) {
    return { ok: false, why: reg.req[getLang()] };
  }
  return { ok: true, why: '' };
}

export function pWorldMap() {
  if (!selectedRegionKey) selectedRegionKey = S.regionId;
  const regList = Object.values(REGIONS);
  const activeEvs = S.events.filter((e) => e.expiresH > S.totalH);

  const curReg = REGIONS[S.regionId] || activeEvs.find((e) => e.id === S.regionId) || REGIONS.camp;
  const curPos = curReg.pos || { x: curReg.x ?? 50, y: curReg.y ?? 50 };

  // Build base trail network + active glowing route SVG
  const basePaths = ROUTE_LINKS.map(([aId, bId]) => {
    const a = REGIONS[aId], b = REGIONS[bId];
    if (!a || !b) return '';
    return `<line x1="${a.pos.x}" y1="${a.pos.y}" x2="${b.pos.x}" y2="${b.pos.y}" class="wmap-trail"/>`;
  }).join('');

  const evObj = activeEvs.find((e) => e.id === selectedRegionKey);
  const sel = evObj ? EVENT_TEMPLATES[evObj.templateId] : REGIONS[selectedRegionKey] || REGIONS.camp;
  const selPos = evObj ? { x: evObj.x, y: evObj.y } : (sel.pos || { x: 50, y: 50 });

  const activeRoute = selectedRegionKey !== S.regionId
    ? `<line x1="${curPos.x}" y1="${curPos.y}" x2="${selPos.x}" y2="${selPos.y}" class="wmap-route-active"/>`
    : '';

  const nodesHtml = regList.map((r) => {
    const acc = canAccessRegion(r);
    const here = S.regionId === r.id ? ' here' : '';
    const selCls = selectedRegionKey === r.id ? ' sel' : '';
    const lck = acc.ok ? '' : ' locked';
    const edgeCls = r.pos.x >= 72 ? ' align-r' : (r.pos.x <= 24 ? ' align-l' : '');
    const skulls = r.skulls > 0 ? `<span class="wmap-skull">💀${r.skulls}</span>` : '';
    return `<button class="wmap-node${here}${selCls}${lck}${edgeCls}" style="left:${r.pos.x}%;top:${r.pos.y}%" data-a="selMapNode" data-i="${r.id}">
      <i class="wmap-pin"></i>
      <span class="wmap-lbl">${r[getLang()]}</span>${skulls}
    </button>`;
  }).join('') + activeEvs.map((ev) => {
    const tpl = EVENT_TEMPLATES[ev.templateId];
    const left = Math.max(0, ev.expiresH - S.totalH).toFixed(1);
    const here = S.regionId === ev.id ? ' here' : '';
    const selCls = selectedRegionKey === ev.id ? ' sel' : '';
    const edgeCls = ev.x >= 72 ? ' align-r' : (ev.x <= 24 ? ' align-l' : '');
    return `<button class="wmap-node ev${here}${selCls}${edgeCls}" style="left:${ev.x}%;top:${ev.y}%" data-a="selMapNode" data-i="${ev.id}">
      <i class="wmap-pin"></i>
      <span class="wmap-lbl">⚡ ${tpl[getLang()]} (${left}h)</span>
    </button>`;
  }).join('');

  const acc = evObj ? { ok: true, why: '' } : canAccessRegion(sel);
  const hasPickup = S.projects.pickup.stage >= 2 && S.projects.pickup.fuel >= 15;
  const canWalk = sel.travelHoursWalk < 24;
  const isHere = S.regionId === selectedRegionKey;

  let actionHtml = '';
  if (isHere) {
    actionHtml = `<div class="sub" style="margin:0;">${tr('أنت حالياً في هذه المنطقة', 'You are currently here')}</div>`;
  } else if (!acc.ok) {
    actionHtml = `<div class="no" style="font-size:13px;font-weight:700;">🔒 ${acc.why}</div>`;
  } else {
    if (canWalk) {
      actionHtml += `<button class="cbtn go" data-a="travelTo" data-i="${selectedRegionKey}" data-j="walk">${tr(`سفر مشياً (${sel.travelHoursWalk} ساعة)`, `Travel on Foot (${sel.travelHoursWalk}h)`)}</button>`;
    }
    if (hasPickup) {
      actionHtml += `<button class="cbtn go" data-a="travelTo" data-i="${selectedRegionKey}" data-j="drive">${tr(`سفر بالبيك أب (${sel.travelHoursDrive} ساعة · وقود -15%)`, `Drive Pickup (${sel.travelHoursDrive}h · -15% Fuel)`)}</button>`;
    } else if (!canWalk) {
      actionHtml = `<div class="no">${tr('بعيدة جداً عن المشي — تحتاج سيارة البيك أب بالوقود!', 'Too far on foot — requires fueled Pickup Truck!')}</div>`;
    }
  }

  const lootKey = evObj ? evObj.templateId : sel.id;
  const previewIds = REGION_LOOT_PREVIEW[lootKey] || [];
  const lootChips = previewIds.map((id) => `<span class="mat-chip pill-tag" data-src="${id}">${itemIconSvg(id, 'xs')}${itemName(id)}</span>`).join('');

  return `<h2>${tr('خريطة الإقليم والعالم', 'World & Region Map')}</h2>
    <div class="sub">${tr('اختر منطقة من التضاريس للاستكشاف أو العودة إلى مخيم القاعدة', 'Select a landmark on the tactical map to deploy or return home')}</div>
    <div class="wmap">
      <svg class="wmap-routes" viewBox="0 0 100 100" preserveAspectRatio="none">${basePaths}${activeRoute}</svg>
      ${nodesHtml}
    </div>
    <div class="it" style="flex-direction:column;align-items:stretch;gap:6px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <div><b>${sel[getLang()]}</b> ${sel.skulls ? `· 💀 ${sel.skulls}/5` : `· ${tr('منطقة آمنة نسبياً', 'Homestead')}`}</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">${lootChips}</div>
      </div>
      <div class="sub" style="margin:0;">${sel.id === 'camp' ? tr('ساحة البناء الحر، المشاريع، والتخزين الدائم.', 'Free grid building, Pickup/Radio projects & safe storage.') : tr('استكشف المباني غرفة بغرفة واجمع الغنائم والموارد النادرة.', 'Breach buildings room by room & scavenge rare resources.')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:2px;">${actionHtml}</div>
    </div>
    <div class="cardfoot"><button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
}

export function registerWorldMapActions(PA, deps) {
  const { onTravel, closePanelFn, toast } = deps;
  PA.selMapNode = (id) => {
    selectedRegionKey = id;
  };
  PA.travelTo = (id, mode) => {
    if (id === S.regionId) return;
    if (mode === 'drive') {
      if (S.projects.pickup.stage < 2 || S.projects.pickup.fuel < 15) {
        if (toast) toast(tr('البيك أب يحتاج وقوداً أو إكمالاً', 'Pickup needs fuel or repair'), 'bad');
        return;
      }
      S.projects.pickup.fuel -= 15;
    }
    closePanelFn();
    onTravel(id, mode);
  };
}
