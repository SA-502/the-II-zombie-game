// Base Station, Tent, Campfire, Garden, Companion Dog House, Pickup & Radio Project Modals
import { S } from '../core/state.js';
import { CFG } from '../core/config.js';
import { getLang, tr } from '../core/i18n.js';
import { itemName, WDEF, ADEF, REPAIR_RATE } from '../inventory/items.js';
import { bagCount, bagTake, hasAllCost, payCost } from '../inventory/containers.js';
import { PICKUP_STAGES, RADIO_REQ, contributePickupPart, contributeRadioPart, scanRadioSignal } from '../base/projects.js';
import { BUILD_CATALOG, repairDamagedBasePieces, upgradeWallAt, BASE_RUNTIME } from '../base/gridBuilder.js';
import { setJournalTab, pJournalModal } from './journalModal.js';
import { itemIconSvg } from './icons.js';

const UPG_BENCH = [
  { wood: 10, stone: 6, rope: 2, scrap: 3 },
  { wood: 16, stone: 10, scrap: 8, nails: 8, rope: 2, cloth: 4 },
  { wood: 24, hardwood: 6, iron_ingot: 6, nails: 14, hide: 4 },
];
const UPG_TENT = [
  { cloth: 4, wood: 4, rope: 2 },
  { cloth: 6, plank: 4, nails: 4, hide: 2 },
];
const UPG_FIRE = { wood: 4, stone: 4 };

const costStr = (c) => Object.keys(c).map((k) => {
  const h = bagCount(k);
  return `<span class="mat-chip ${h >= c[k] ? 'ok' : 'no'}" data-src="${k}">${itemIconSvg(k, 'xs')}${itemName(k)} ${h}/${c[k]}</span>`;
}).join(' · ');

export function pFireSite() {
  const f = S.baseGrid.stations.find((q) => q.kind === 'campfire');
  if (!f) return '';
  if (!f.built) {
    const ok = hasAllCost(UPG_FIRE);
    return `<h2>${tr('نار المخيم', 'Campfire')}</h2>
      <div class="sub">${tr('تضيء الليل الدامس وتخيف الصياد الليلي وتعالجك وتغلي الماء', 'Lights dark nights, repels Stalkers, heals & boils water')}</div>
      <div class="it">${itemIconSvg('torch', 'md')}<div class="nm">${tr('بناء حلقة النار', 'Build Campfire')}<small>${costStr(UPG_FIRE)}</small></div><button class="go" data-a="buildFire" ${ok ? '' : 'disabled'}>${tr('ابنِ', 'Build')}</button></div>
      <div class="cardfoot"><button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
  }
  const lit = f.fuel > 0;
  const lightCost = { wood: 1, flint: 1 };
  return `<h2>${tr('نار المخيم', 'Campfire')}</h2>
    <div class="sub">${lit ? tr(`مشتعلة · باقي ${f.fuel.toFixed(1)} ساعة`, `Lit · ${f.fuel.toFixed(1)}h fuel left`) : tr('مطفأة · تحتاج حطب وصوّان للإشعال', 'Out · needs wood & flint to light')}</div>
    ${!lit ? `<div class="it">${itemIconSvg('flint', 'md')}<div class="nm">${tr('أشعل النار', 'Light Fire')}<small>${costStr(lightCost)}</small></div><button class="go" data-a="lightFire" ${hasAllCost(lightCost) ? '' : 'disabled'}>${tr('أشعل', 'Light')}</button></div>` : `<div class="it">${itemIconSvg('wood', 'md')}<div class="nm">${tr('أضف حطباً (+3 ساعات)', 'Add Wood (+3h)')}<small>${costStr({ wood: 1 })}</small></div><button class="go" data-a="addFireWood" ${bagCount('wood') >= 1 && f.fuel < CFG.fuelMax ? '' : 'disabled'}>${tr('أضف', 'Add')}</button></div>`}
    <div class="cardfoot"><button class="cbtn go" data-a="openCraftFire">${tr('غلي الماء والشاي', 'Boil Water & Tea')}</button><button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
}

export function pBenchSite() {
  const b = S.baseGrid.stations.find((q) => q.kind === 'workbench');
  const L = b ? b.level || 0 : 0;
  let h = `<h2>${tr('الورشة الرئيسية', 'Main Workbench')} · ${L === 0 ? tr('مكسورة', 'Broken') : tr(`مستوى ${L}`, `Level ${L}`)}</h2>`;
  if (L < 3) {
    const c = UPG_BENCH[L];
    h += `<div class="it">${itemIconSvg('scrap', 'md')}<div class="nm"><b>${L === 0 ? tr('إصلاح الورشة (مستوى 1)', 'Repair Workbench (L1)') : tr(`ترقية إلى مستوى ${L + 1}`, `Upgrade to L${L + 1}`)}</b><small>${costStr(c)}</small></div>
      <button class="go" data-a="upBench" ${hasAllCost(c) ? '' : 'disabled'}>${L === 0 ? tr('أصلح', 'Repair') : tr('طوّر', 'Upgrade')}</button></div>`;
  }
  if (L >= 1) {
    const gear = [S.equip.primary, S.equip.secondary, S.equip.head, S.equip.armor, S.toolbelt.axe, S.toolbelt.pick, S.toolbelt.knife, S.toolbelt.breach].filter(Boolean);
    const repRows = gear.map((g, idx) => {
      const def = WDEF[g.id] || ADEF[g.id];
      const maxD = g.max || def.dur;
      const miss = maxD - (g.dur ?? maxD);
      if (miss < 1) return '';
      const needScrap = Math.max(1, Math.ceil(miss / REPAIR_RATE[L - 1]));
      return `<div class="it">${itemIconSvg(g.id, 'md')}<div class="nm">${itemName(g.id)} <small>${Math.round(((g.dur ?? maxD) / maxD) * 100)}%</small></div>
        <button class="go" data-a="repairGear" data-i="${idx}" ${bagCount('scrap') >= 1 ? '' : 'disabled'}>${tr(`صلّح (${needScrap} خردة)`, `Repair (${needScrap} scrap)`)}</button></div>`;
    }).join('');
    if (repRows) h += `<h3>${tr('تصليح الأسلحة والدروع', 'Repair Gear')}</h3>${repRows}`;
  }
  const dmgWalls = BASE_RUNTIME.walls.filter((w) => w.w.hp < w.w.maxHp).length + (S.baseGrid.traps || []).filter((t) => t.hp < t.maxHp).length;
  if (dmgWalls > 0) {
    h += `<div class="it"><div class="nm">${tr(`ترميم ${dmgWalls} جدار ومصيدة متضررة`, `Repair ${dmgWalls} damaged walls/traps`)}</div><button class="go" data-a="repairBaseWalls">${tr('ترميم مجاني/سريع', 'Repair All')}</button></div>`;
  }
  return h + `<div class="cardfoot"><button class="cbtn go" data-a="openJournal">${tr('فتح وصفات الصناعة', 'Open Crafting')}</button><button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
}

export function pTentSite() {
  const t = S.baseGrid.stations.find((q) => q.kind === 'tent');
  const L = t ? t.level || 0 : 0;
  let h = `<h2>${tr('الخيمة والمأوى', 'Tent & Shelter')}</h2>`;
  if (L === 0) {
    const c = UPG_TENT[0];
    return h + `<div class="it">${itemIconSvg('cloth', 'md')}<div class="nm">${tr('أصلح الخيمة للنوم والحفظ', 'Repair tent to sleep & save')}<small>${costStr(c)}</small></div><button class="go" data-a="upTent" ${hasAllCost(c) ? '' : 'disabled'}>${tr('أصلح', 'Repair')}</button></div>
      <div class="cardfoot"><button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
  }
  h += `<div class="it"><div class="nm"><b>${tr('نوم واستعادة الطاقة', 'Sleep & Recover')}</b><small>${tr('يتقدم الليل وتتعافى صحتك وطاقتك مع حفظ التقدم', 'Advances night, restores energy & saves')}</small></div><button class="go" data-a="doSleep">${tr('نام الآن', 'Sleep')}</button></div>`;
  h += `<div class="it"><div class="nm"><b>${tr('حفظ يدوي الآن', 'Save Game Now')}</b></div><button class="cbtn" data-a="saveNow">${tr('احفظ', 'Save')}</button></div>`;
  if (L < 2) {
    const c = UPG_TENT[1];
    h += `<div class="it">${itemIconSvg('plank', 'md')}<div class="nm">${tr('ترقية الخيمة لسرير مريح', 'Upgrade Tent to Bed')}<small>${costStr(c)}</small></div><button class="go" data-a="upTent" ${hasAllCost(c) ? '' : 'disabled'}>${tr('طوّر', 'Upgrade')}</button></div>`;
  }
  return h + `<div class="cardfoot"><button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
}

export function pPickupProject() {
  const pk = S.projects.pickup;
  let h = `<h2>${tr('مشروع سيارة البيك أب', 'Pickup Truck Project')}</h2>`;
  if (pk.stage >= 2) {
    h += `<div class="sub">${tr(`السيارة جاهزة! الوقود الحالي: ${pk.fuel}% · تفتح المحجر والقطاع صفر وتقلل زمن السفر`, `Ready! Fuel: ${pk.fuel}% · Unlocks Quarry & faster travel`)}</div>
      <div class="it">${itemIconSvg('gas_can', 'md')}<div class="nm">${tr('تعبئة وقود (+50%)', 'Refuel (+50%)')}<small>${costStr({ gas_can: 1 })}</small></div><button class="go" data-a="fuelPickup" ${bagCount('gas_can') > 0 && pk.fuel < 100 ? '' : 'disabled'}>${tr('عبّئ', 'Refuel')}</button></div>
      <div class="it">${itemIconSvg('loot_crate', 'md')}<div class="nm">${tr(`حوض الشاحنة (${pk.trunk.length}/12 خانة)`, `Truck Bed Trunk (${pk.trunk.length}/12)`)}</div><button class="go" data-a="openPickupTrunk">${tr('افتح الحوض', 'Open Trunk')}</button></div>
      <div class="cardfoot"><button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
    return h;
  }
  const st = PICKUP_STAGES[pk.stage];
  h += `<div class="sub">${tr(`المرحلة ${pk.stage + 1}/2: ${st.ar}`, `Stage ${pk.stage + 1}/2: ${st.en}`)}</div>`;
  for (const [id, need] of Object.entries(st.req)) {
    const have = pk.parts[id] || 0;
    const bagH = bagCount(id);
    h += `<div class="it"><span data-src="${id}">${itemIconSvg(id, 'md')}</span><div class="nm"><b data-src="${id}">${itemName(id)}</b> (${have}/${need})<small>${tr('معك بالشنطة:', 'In bag:')} ${bagH}</small></div>
      <button class="go" data-a="addPickupPart" data-i="${id}" ${have < need && bagH > 0 ? '' : 'disabled'}>${have >= need ? '✓' : tr('ركّب', 'Install')}</button></div>`;
  }
  return h + `<div class="cardfoot"><button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
}

export function pRadioProject() {
  const rd = S.projects.radio;
  let h = `<h2>${tr('برج اللاسلكي الاستراتيجي', 'Radio Tower Console')}</h2>`;
  if (rd.stage >= 1) {
    h += `<div class="sub">${tr(`البرج نشط! شفرة القطاع صفر اليوم: ${rd.sectorCode}`, `Active! Today's Sector Zero code: ${rd.sectorCode}`)}</div>
      <div class="it">${itemIconSvg('antenna_part', 'md')}<div class="nm"><b>${tr('مسح الترددات الطارئة', 'Scan Emergency Frequencies')}</b><small>${tr('يكشف مواقع الإمداد الجوي والقوافل على خريطة العالم', 'Reveals timed Airdrops & Convoys on World Map')}</small></div><button class="go" data-a="scanRadio">${tr('مسح الإشارة', 'Scan')}</button></div>
      <div class="cardfoot"><button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
    return h;
  }
  h += `<div class="sub">${tr('أصلح البرج لالتقاط شفرة المخبأ العسكري وأحداث الخريطة', 'Rebuild tower to receive Bunker codes & World events')}</div>`;
  for (const [id, need] of Object.entries(RADIO_REQ)) {
    const have = rd.parts[id] || 0;
    const bagH = bagCount(id);
    h += `<div class="it"><span data-src="${id}">${itemIconSvg(id, 'md')}</span><div class="nm"><b data-src="${id}">${itemName(id)}</b> (${have}/${need})<small>${tr('معك بالشنطة:', 'In bag:')} ${bagH}</small></div>
      <button class="go" data-a="addRadioPart" data-i="${id}" ${have < need && bagH > 0 ? '' : 'disabled'}>${have >= need ? '✓' : tr('ركّب', 'Install')}</button></div>`;
  }
  return h + `<div class="cardfoot"><button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
}

export function pDogHouse() {
  const c = S.companion;
  return `<h2>${tr('بيت الكلب الوفي', 'Companion Dog House')} (${c.name})</h2>
    <div class="sub">${c.rescued ? tr('يمكنك إبقاء كلبك معك في الرحلات أو تركه يحرس القاعدة', 'Have your dog follow you or guard the camp') : tr('أنقذ رعد أولاً من وادي النخيل (1 ضمادة + 1 لحم)', 'Rescue Raad in Palm Wadi first (1 bandage + 1 meat)')}</div>
    ${c.rescued ? `<div class="it"><div class="nm">${tr('الوضع الحالي:', 'Current mode:')} <b>${c.mode === 'follow' ? tr('مرافقة في الرحلات', 'Following you') : tr('حراسة القاعدة', 'Guarding camp')}</b></div>
      <button class="go" data-a="toggleDogMode">${tr('تبديل الوضع', 'Toggle Mode')}</button></div>
      <div class="it"><div class="nm">${tr(`حقيبة السرج (${c.bag.length}/4 خانات)`, `Saddlebag (${c.bag.length}/4)`)}</div><button class="go" data-a="openDogBag">${tr('افتح السرج', 'Open Bag')}</button></div>` : ''}
    <div class="cardfoot"><button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
}

export function registerBaseActions(PA, deps) {
  const { onBaseChanged, onGearChanged, sfx, toast, openPanelFn, closePanelFn, sleepFn, saveFn, spawnEventFn, openTrunkFn, openDogBagFn } = deps;

  PA.buildFire = () => {
    const f = S.baseGrid.stations.find((q) => q.kind === 'campfire');
    if (!f || f.built || !hasAllCost(UPG_FIRE)) return;
    payCost(UPG_FIRE);
    f.built = true;
    if (sfx && sfx.build) sfx.build();
    onBaseChanged();
    if (toast) toast(tr('بنيت حلقة النار!', 'Campfire built!'), 'rare');
  };
  PA.lightFire = () => {
    const f = S.baseGrid.stations.find((q) => q.kind === 'campfire');
    const c = { wood: 1, flint: 1 };
    if (!f || !f.built || (f.fuel || 0) > 0 || !hasAllCost(c)) return;
    payCost(c);
    f.fuel = CFG.fuelPerWood;
    if (sfx && sfx.ignite) sfx.ignite();
    onBaseChanged();
  };
  PA.addFireWood = () => {
    const f = S.baseGrid.stations.find((q) => q.kind === 'campfire');
    if (!f || bagCount('wood') < 1) return;
    bagTake('wood', 1);
    f.fuel = Math.min(CFG.fuelMax, (f.fuel || 0) + CFG.fuelPerWood);
    if (sfx && sfx.craft) sfx.craft();
    onBaseChanged();
  };
  PA.openCraftFire = () => {
    setJournalTab('craft');
    openPanelFn(pJournalModal);
  };
  PA.upBench = () => {
    const b = S.baseGrid.stations.find((q) => q.kind === 'workbench');
    if (!b || (b.level || 0) >= 3) return;
    const c = UPG_BENCH[b.level || 0];
    if (!hasAllCost(c)) return;
    payCost(c);
    b.level = (b.level || 0) + 1;
    if (sfx && sfx.build) sfx.build();
    onBaseChanged();
    if (toast) toast(tr(`الورشة مستوى ${b.level}!`, `Workbench Level ${b.level}!`), 'rare');
  };
  PA.repairGear = (i) => {
    const gear = [S.equip.primary, S.equip.secondary, S.equip.head, S.equip.armor, S.toolbelt.axe, S.toolbelt.pick, S.toolbelt.knife, S.toolbelt.breach].filter(Boolean);
    const g = gear[+i];
    const b = S.baseGrid.stations.find((q) => q.kind === 'workbench');
    const L = b ? b.level || 1 : 1;
    if (!g || bagCount('scrap') < 1) return;
    const def = WDEF[g.id] || ADEF[g.id];
    const maxD = g.max || def.dur;
    const miss = maxD - (g.dur ?? maxD);
    const rate = REPAIR_RATE[L - 1];
    const use = Math.min(Math.max(1, Math.ceil(miss / rate)), bagCount('scrap'));
    bagTake('scrap', use);
    g.dur = Math.min(maxD, (g.dur ?? maxD) + use * rate);
    if (sfx && sfx.craft) sfx.craft();
    onGearChanged();
  };
  PA.repairBaseWalls = () => {
    const fixed = repairDamagedBasePieces(deps.addColliderFn, toast, sfx);
    if (!fixed) onBaseChanged();
  };
  PA.upTent = () => {
    const t = S.baseGrid.stations.find((q) => q.kind === 'tent');
    if (!t || (t.level || 0) >= 2) return;
    const c = UPG_TENT[t.level || 0];
    if (!hasAllCost(c)) return;
    payCost(c);
    t.level = (t.level || 0) + 1;
    if (sfx && sfx.build) sfx.build();
    onBaseChanged();
  };
  PA.doSleep = () => sleepFn();
  PA.saveNow = () => saveFn(true);
  PA.addPickupPart = (id) => {
    if (contributePickupPart(id)) {
      if (sfx && sfx.build) sfx.build();
      if (S.projects.pickup.stage >= 2 && sfx && sfx.engineStart) sfx.engineStart();
      onBaseChanged();
      onGearChanged();
    }
  };
  PA.fuelPickup = () => {
    if (contributePickupPart('gas_can')) {
      if (sfx && sfx.pour) sfx.pour();
      onGearChanged();
    }
  };
  PA.openPickupTrunk = () => openTrunkFn();
  PA.addRadioPart = (id) => {
    if (contributeRadioPart(id)) {
      if (sfx && sfx.build) sfx.build();
      onBaseChanged();
      onGearChanged();
    }
  };
  PA.scanRadio = () => {
    scanRadioSignal(spawnEventFn, toast);
  };
  PA.toggleDogMode = () => {
    S.companion.mode = S.companion.mode === 'follow' ? 'guard' : 'follow';
    if (sfx && sfx.click) sfx.click();
    if (deps.onHudChange) deps.onHudChange();
  };
  PA.openDogBag = () => openDogBagFn();
}
