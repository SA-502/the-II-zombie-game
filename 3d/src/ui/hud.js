// iPhone-first HUD rendering, minimap radar, bottom weapon/quick slots, build toolbar, and iOS-safe onTap binder
import { clamp } from '../core/utils.js';
import { getLang, tr, T } from '../core/i18n.js';
import { S } from '../core/state.js';
import { ITEM, WDEF, ADEF, TIER_COL, itemName } from '../inventory/items.js';
import { getBagCapacity, bagCount, listCount, hasAllCost } from '../inventory/containers.js';
import { getEffectiveMaxStamina } from '../combat/injuries.js';
import { BUILD_CATALOG, BUILD_INFO } from '../base/gridBuilder.js';
import { getActiveQuest } from '../progression/quests.js';
import { getRegionSpec } from '../world/regions.js';
import { itemIconSvg, buildIconHtml } from './icons.js';
import { drawMap, legendHtml } from './minimap.js';
import { bindHudStoreToDom, pushHudSnapshot } from './store.js';

export const $ = (id) => document.getElementById(id);

export function onTap(el, fn) {
  if (!el) return;
  let down = false, sx = 0, sy = 0;
  el.addEventListener('pointerdown', (e) => { down = true; sx = e.clientX; sy = e.clientY; e.stopPropagation(); });
  el.addEventListener('pointercancel', () => { down = false; });
  el.addEventListener('pointerleave', () => { down = false; });
  el.addEventListener('pointerup', (e) => {
    if (!down) return;
    down = false;
    e.stopPropagation();
    if (Math.hypot(e.clientX - sx, e.clientY - sy) > 16) return;
    e.preventDefault();
    if (!el.disabled) fn(e);
  });
  el.addEventListener('click', (e) => {
    if (e.detail === 0 && !el.disabled) fn(e);
  });
}

let bannerTimer = 0;
export function banner(txt, ms = 2000) {
  const b = $('banner');
  if (!b) return;
  b.textContent = txt;
  b.classList.add('show');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => b.classList.remove('show'), ms);
}

export function toast(txt, cls = '') {
  const f = $('feed');
  if (!f) return;
  const d = document.createElement('div');
  d.className = 'toast ' + cls;
  d.textContent = txt;
  f.appendChild(d);
  while (f.children.length > 4) f.removeChild(f.firstChild);
  setTimeout(() => d.remove(), 2800);
}

export function renderSlots(onSelectWeapon, onUseQuick) {
  const el = $('slots');
  if (!el) return;
  el.innerHTML = '';

  const defs = [
    { k: '1', slot: 'primary', item: S.equip.primary, active: S.activeHand === 'primary' && !!S.equip.primary, type: 'w' },
    { k: '2', slot: 'secondary', item: S.equip.secondary, active: S.activeHand === 'secondary' && !!S.equip.secondary, type: 'w' },
    { k: '3', slot: 'quick1', itemId: S.equip.quick1, type: 'q' },
    { k: '4', slot: 'quick2', itemId: S.equip.quick2, type: 'q' },
  ];

  defs.forEach((d) => {
    const div = document.createElement('div');
    if (d.type === 'w') {
      const w = d.item;
      const wDef = w && WDEF[w.id];
      div.className = 'slot' + (d.active ? ' on' : '') + (w ? '' : ' empty');
      const pct = w && wDef ? clamp((w.dur || wDef.dur) / (w.max || wDef.dur), 0, 1) : 0;
      const ammoBadge = wDef && (wDef.ammoType || wDef.altAmmo)
        ? (() => {
            const p = wDef.ammoType ? bagCount(wDef.ammoType) : 0;
            const a = wDef.altAmmo ? bagCount(wDef.altAmmo) : 0;
            const total = p + a;
            return `<span class="ct">${total}</span>`;
          })()
        : '';
      div.innerHTML = `<span class="k">${d.k}</span>${w ? itemIconSvg(w.id, 'sm') : '<span style="opacity:.4;font-size:10px">' + tr('فارغ', 'Empty') + '</span>'}${ammoBadge}<div class="db"><i style="transform:scaleX(${pct})"></i></div>`;
      div.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        if (onSelectWeapon) onSelectWeapon(d.slot);
      });
    } else {
      const id = d.itemId;
      const ct = id ? bagCount(id) : 0;
      div.className = 'slot' + (id && ct > 0 ? '' : ' empty');
      div.innerHTML = `<span class="k">${d.k}</span>${id ? itemIconSvg(id, 'sm') : '<span style="opacity:.35;font-size:10px">' + tr('جيب', 'Quick') + '</span>'}${id ? `<span class="ct">${ct}</span>` : ''}`;
      div.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        if (id && onUseQuick) onUseQuick(id);
      });
    }
    el.appendChild(div);
  });
}

export function renderBuildBar(onPlace, onRotate, onExit, onSelectPiece) {
  const bar = $('buildBar');
  if (!bar) return;
  const active = !!(S.buildMode && S.regionId === 'camp' && S.floorId === 'surface');
  document.body.classList.toggle('building', active);
  if (!active) {
    bar.classList.remove('show');
    return;
  }
  bar.classList.add('show');
  const lang = getLang();
  const pieces = [
    'wall', 'door', 'window', 'floor', 'spikes', 'chest_wood', 'locker_iron',
    'cooler', 'gunrack', 'water_barrel', 'oven', 'carpentry', 'smelter', 'chem',
    'garden', 'rain_collector', 'dog_house',
  ];
  const selDef = BUILD_CATALOG[S.buildPiece] || BUILD_CATALOG.wall;
  const selCan = hasAllCost(selDef.cost || {});
  const costChips = Object.entries(selDef.cost || {}).map(([mat, need]) => {
    const have = bagCount(mat);
    return `<span class="mat-chip ${have >= need ? 'ok' : 'no'}" data-src="${mat}">${itemIconSvg(mat, 'xs')}${itemName(mat)} ${have}/${need}</span>`;
  }).join('');

  const cards = pieces.map((id) => {
    const d = BUILD_CATALOG[id];
    const on = S.buildPiece === id ? ' on' : '';
    const aff = hasAllCost(d.cost || {}) ? ' ok' : ' lack';
    return `<button class="bb-card${on}${aff}" data-bp="${id}">
      <span class="bb-dot"></span>
      ${buildIconHtml(id, 'md')}
      <span class="bb-name">${d[lang]}</span>
    </button>`;
  }).join('');

  bar.innerHTML = `<div class="bb-head">
      <div class="bb-sel">
        ${buildIconHtml(S.buildPiece, 'sm')}
        <div class="bb-meta">
          <b>${selDef[lang]}</b>
          <div class="bb-info">${(BUILD_INFO[S.buildPiece] || [''])[lang === 'ar' ? 0 : 1] || ''}</div>
          <div class="bb-costs">${costChips}</div>
        </div>
      </div>
      <div class="bb-acts">
        <button class="cbtn" id="bbRot">${tr('تدوير 90°', 'Rotate')}</button>
        <button class="cbtn go${selCan ? '' : ' lack-btn'}" id="bbPlace">${tr('ثبّت البناء', 'Place')}</button>
        <button class="cbtn" id="bbExit">${tr('إنهاء', 'Done')}</button>
      </div>
    </div>
    <div class="bb-strip">${cards}</div>`;

  bar.querySelectorAll('[data-bp]').forEach((b) => onTap(b, () => {
    onSelectPiece(b.dataset.bp);
    renderBuildBar(onPlace, onRotate, onExit, onSelectPiece);
  }));
  onTap($('bbRot'), onRotate);
  onTap($('bbPlace'), onPlace);
  onTap($('bbExit'), onExit);
}

export function updateHudVitals() {
  bindHudStoreToDom($);
  const cap = getBagCapacity();
  const badges = [];
  badges.push(`<span class="badge good">${tr('م', 'Lv')}${S.level}</span>`);
  if (S.companion.rescued) {
    badges.push(`<span class="badge dog">${S.companion.name}: ${S.companion.mode === 'guard' ? tr('حراسة', 'Guard') : tr('معك', 'Follow')}</span>`);
  }
  const inj = S.injuries;
  if (inj.bleed > 0) badges.push(`<span class="badge inj" data-inj="bleed">${T().injuries.bleed} ⓘ</span>`);
  if (inj.infect > 0) badges.push(`<span class="badge inj" data-inj="infect">${T().injuries.infect} ⓘ</span>`);
  if (inj.sprain > 0) badges.push(`<span class="badge inj" data-inj="sprain">${T().injuries.sprain} ⓘ</span>`);
  if (inj.poison > 0) badges.push(`<span class="badge inj" data-inj="poison">${T().injuries.poison} ⓘ</span>`);
  const q = getActiveQuest();
  const objHtml = q ? `<b>${tr('ف', 'Ch')}${q.ch}:</b> ${q[getLang()]}` : tr('كل المهام مكتملة! استكشف وواجه الأحداث الطارئة', 'All chapters done! Conquer events & raids');

  pushHudSnapshot({
    hp: S.hp,
    maxHp: S.maxHp,
    stamina: S.stamina,
    maxStamina: getEffectiveMaxStamina(),
    hunger: S.hunger,
    thirst: S.thirst,
    energy: S.energy,
    bagCount: S.bag.length,
    bagCap: cap,
    level: S.level,
    lowHp: S.hp / S.maxHp < 0.3,
    tired: !!S.exhausted,
    badgesHtml: badges.join(''),
    objHtml,
    crouching: !!S.crouching,
    showBuildBtn: S.regionId === 'camp' && S.floorId === 'surface',
    buildMode: !!S.buildMode,
  });
}

const pad2 = (n) => String(n).padStart(2, '0');
let miniT = 0;

export function updateHudFrame(dt, player, input, RES, containers, zombies, wildlife, dogRuntime, NDEF) {
  bindHudStoreToDom($);
  const spec = getRegionSpec(S.regionId, S.floorId, S.events.find((e) => e.id === S.regionId));
  const h = S.clockH;
  const daysLeft = Math.max(0, S.raidNextDay - S.day);
  const boss = zombies.find((z) => z.def.boss && z.state !== 'dead' && !z.hiddenInRoom && player && Math.hypot(z.x - player.x, z.z - player.z) < 28);

  pushHudSnapshot({
    regionTitle: spec[getLang()],
    clockTime: pad2(Math.floor(h)) + ':' + pad2(Math.floor((h % 1) * 60)),
    day: S.day,
    phase: T().phase[S.phase],
    weatherTag: S.floorId !== 'surface' ? tr('تحت الأرض', 'Underground') : T().weather[S.weather.kind],
    noiseRatio: clamp(S.noiseLvl / 38, 0, 1),
    raidTag: S.raidActive ? tr(`غارة! ${S.raidWaveLeft}`, `RAID! ${S.raidWaveLeft}`) : daysLeft === 0 ? tr('غارة اليوم!', 'Raid today!') : '',
    raidState: S.raidActive ? 'active' : daysLeft === 0 ? 'today' : 'idle',
    bossVisible: !!boss,
    bossName: boss ? boss.def[getLang()] : '',
    bossRatio: boss ? clamp(boss.hp / boss.maxHp, 0, 1) : 0,
  });

  miniT -= dt;
  if (miniT <= 0 && player) {
    miniT = 0.1;
    drawMini(player, input, RES, containers, zombies, wildlife, dogRuntime, spec);
  }
}

let lastMapW = null;
function drawMini(player, input, RES, containers, zombies, wildlife, dogRuntime, spec) {
  const mini = $('mini');
  if (!mini) return;
  lastMapW = { player, input, containers, zombies, wildlife, dog: dogRuntime, spec };
  drawMap(mini, mini.clientWidth || 84, 30, lastMapW);
  const bigCv = $('bigMapCv');
  if (bigCv && $('bigMap').classList.contains('on')) drawBig(bigCv);
}
function drawBig(cv) {
  const b = lastMapW.spec && lastMapW.spec.bounds;
  const rad = b ? (b.shape === 'rect' ? Math.max(b.hw, b.hd) : b.radius || 70) + 3 : 60;
  drawMap(cv, cv.clientWidth || 300, rad, { ...lastMapW, big: true, cx: 0, cz: 0 });
}
export function openBigMap() {
  const el = $('bigMap');
  if (!el) return;
  $('bigMapLegend').innerHTML = legendHtml();
  $('bigMapTitle').textContent = tr('خريطة المنطقة', 'Area map');
  $('bigMapWorld').textContent = tr('🌍 خريطة العالم', '🌍 World map');
  $('bigMapClose').textContent = tr('إغلاق', 'Close');
  el.classList.add('on');
  if (lastMapW) drawBig($('bigMapCv'));
}
export function closeBigMap() { const el = $('bigMap'); if (el) el.classList.remove('on'); }
