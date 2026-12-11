// Interactive World Map modal for traveling between all 7 regions and active timed events
import { S } from '../core/state.js';
import { getLang, tr } from '../core/i18n.js';
import { REGIONS, EVENT_TEMPLATES } from '../world/regions.js';

let selectedRegionKey = null;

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

  const nodesHtml = regList.map((r) => {
    const acc = canAccessRegion(r);
    const here = S.regionId === r.id ? ' here' : '';
    const lck = acc.ok ? '' : ' locked';
    const skulls = r.skulls > 0 ? ` 💀${r.skulls}` : '';
    return `<button class="wmap-node${here}${lck}" style="left:${r.pos.x}%;top:${r.pos.y}%" data-a="selMapNode" data-i="${r.id}">${r[getLang()]}${skulls}</button>`;
  }).join('') + activeEvs.map((ev) => {
    const tpl = EVENT_TEMPLATES[ev.templateId];
    const left = Math.max(0, ev.expiresH - S.totalH).toFixed(1);
    const here = S.regionId === ev.id ? ' here' : '';
    return `<button class="wmap-node ev${here}" style="left:${ev.x}%;top:${ev.y}%" data-a="selMapNode" data-i="${ev.id}">⚡ ${tpl[getLang()]} (${left}h)</button>`;
  }).join('');

  const evObj = activeEvs.find((e) => e.id === selectedRegionKey);
  const sel = evObj ? EVENT_TEMPLATES[evObj.templateId] : REGIONS[selectedRegionKey] || REGIONS.camp;
  const acc = evObj ? { ok: true, why: '' } : canAccessRegion(sel);
  const hasPickup = S.projects.pickup.stage >= 2 && S.projects.pickup.fuel >= 15;
  const canWalk = sel.travelHoursWalk < 24;
  const isHere = S.regionId === selectedRegionKey;

  let actionHtml = '';
  if (isHere) {
    actionHtml = `<div class="sub">${tr('أنت حالياً في هذه المنطقة', 'You are currently here')}</div>`;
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

  return `<h2>${tr('خريطة الإقليم والعالم', 'World & Region Map')}</h2>
    <div class="sub">${tr('اختر منطقة لاستكشافها، أو عد إلى قاعدتك الرئيسية لتخزين الغنائم', 'Select a region to explore or return to base')}</div>
    <div class="wmap">${nodesHtml}</div>
    <div class="it" style="flex-direction:column;align-items:stretch;">
      <div><b>${sel[getLang()]}</b> ${sel.skulls ? `· 💀 ${sel.skulls}/5` : `· ${tr('آمنة نسبياً', 'Homestead')}`}</div>
      <div class="sub" style="margin:4px 0 8px;">${sel.id === 'camp' ? tr('ساحة البناء الحر، المشاريع، والتخزين الدائم.', 'Free grid building, Pickup/Radio projects & safe storage.') : tr('استكشف المباني غرفة بغرفة واجمع الغنائم والموارد النادرة.', 'Breach buildings room by room & scavenge rare resources.')}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">${actionHtml}</div>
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
