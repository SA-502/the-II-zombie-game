// iPhone-first HUD rendering, minimap radar, bottom weapon/quick slots, build toolbar, and iOS-safe onTap binder
import { clamp } from '../core/utils.js';
import { getLang, tr, T } from '../core/i18n.js';
import { S } from '../core/state.js';
import { ITEM, WDEF, ADEF, TIER_COL, itemName } from '../inventory/items.js';
import { getBagCapacity, bagCount, listCount, hasAllCost } from '../inventory/containers.js';
import { getEffectiveMaxStamina } from '../combat/injuries.js';
import { BUILD_CATALOG } from '../base/gridBuilder.js';
import { getActiveQuest } from '../progression/quests.js';
import { getRegionSpec } from '../world/regions.js';
import { itemIconSvg, buildIconHtml } from './icons.js';

export const $ = (id) => document.getElementById(id);

export function onTap(el, fn) {
  if (!el) return;
  let down = false;
  el.addEventListener('pointerdown', (e) => { down = true; e.stopPropagation(); });
  el.addEventListener('pointerleave', () => { down = false; });
  el.addEventListener('pointerup', (e) => {
    if (!down) return;
    down = false;
    e.stopPropagation();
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
        ? `<span class="ct">${bagCount(wDef.ammoType || wDef.altAmmo)}</span>`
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
    'oven', 'carpentry', 'smelter', 'chem', 'garden', 'rain_collector', 'dog_house',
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
  const hpEl = $('hpNum'), hpFill = $('hpFill');
  if (hpEl) hpEl.textContent = Math.ceil(S.hp);
  if (hpFill) hpFill.style.transform = `scaleX(${clamp(S.hp / S.maxHp, 0, 1)})`;

  const maxSt = getEffectiveMaxStamina();
  const stEl = $('stamNum'), stFill = $('stamFill');
  if (stEl) stEl.textContent = Math.ceil(S.stamina);
  if (stFill) stFill.style.transform = `scaleX(${clamp(S.stamina / maxSt, 0, 1)})`;

  const cap = getBagCapacity();
  const bagEl = $('nBag');
  if (bagEl) { bagEl.textContent = `${S.bag.length}/${cap}`; const bb = $('btnBag'); if (bb) bb.classList.toggle('full', S.bag.length >= cap); }
  const vit = $('vit'); if (vit) vit.classList.toggle('low', S.hp / S.maxHp < 0.3);

  for (const [id, v] of [['nHunger', S.hunger], ['nThirst', S.thirst], ['nEnergy', S.energy]]) {
    const el = $(id);
    if (!el) continue;
    el.querySelector('i').style.transform = `scaleY(${clamp(v / 100, 0, 1)})`;
    el.classList.toggle('low', v < 22);
  }

  // Injury & Companion & Level badges
  const bEl = $('statusBadges');
  if (bEl) {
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
    const html = badges.join('');
    if (bEl._h !== html) { bEl._h = html; bEl.innerHTML = html; } // only touch the DOM when it changes, so taps land
  }

  // Objective Pill
  const objEl = $('obj'), objS = $('objS');
  if (objEl && objS) {
    const q = getActiveQuest();
    objS.innerHTML = q ? `<b>${tr('ف', 'Ch')}${q.ch}:</b> ${q[getLang()]}` : tr('كل المهام مكتملة! استكشف وواجه الأحداث الطارئة', 'All chapters done! Conquer events & raids');
  }

  // Crouch & Build buttons
  const crBtn = $('btnCrouch');
  if (crBtn) crBtn.classList.toggle('on', !!S.crouching);
  const bBtn = $('btnBuild');
  if (bBtn) {
    bBtn.style.display = S.regionId === 'camp' && S.floorId === 'surface' ? '' : 'none';
    bBtn.classList.toggle('on', !!S.buildMode);
  }
}

const pad2 = (n) => String(n).padStart(2, '0');
let miniT = 0;

export function updateHudFrame(dt, player, input, RES, containers, zombies, wildlife, dogRuntime, NDEF) {
  const spec = getRegionSpec(S.regionId, S.floorId, S.events.find((e) => e.id === S.regionId));
  if ($('regTitle')) $('regTitle').textContent = spec[getLang()];

  const h = S.clockH;
  if ($('clockTime')) $('clockTime').textContent = pad2(Math.floor(h)) + ':' + pad2(Math.floor((h % 1) * 60));
  if ($('dayNo')) $('dayNo').textContent = S.day;
  if ($('phase')) $('phase').textContent = T().phase[S.phase];
  if ($('weatherTag')) $('weatherTag').textContent = S.floorId !== 'surface' ? tr('تحت الأرض', 'Underground') : T().weather[S.weather.kind];
  if ($('noiseFill')) $('noiseFill').style.transform = `scaleX(${clamp(S.noiseLvl / 38, 0, 1)})`;

  const rt = $('raidTag');
  if (rt) {
    if (S.raidActive) {
      rt.textContent = tr(`غارة! ${S.raidWaveLeft}`, `RAID! ${S.raidWaveLeft}`);
      rt.style.background = 'rgba(255,60,60,0.5)';
    } else {
      const daysLeft = Math.max(0, S.raidNextDay - S.day);
      rt.textContent = tr(`غارة: ${daysLeft}ي`, `Raid: ${daysLeft}d`);
      rt.style.background = daysLeft === 0 ? 'rgba(255,130,30,0.4)' : 'rgba(255,255,255,0.08)';
    }
  }

  // Boss HP Bar
  const boss = zombies.find((z) => z.def.boss && z.state !== 'dead' && !z.hiddenInRoom && player && Math.hypot(z.x - player.x, z.z - player.z) < 28);
  const bb = $('bossBar');
  if (bb) {
    if (boss) {
      bb.style.display = 'block';
      $('bossName').textContent = boss.def[getLang()];
      $('bossFill').style.transform = `scaleX(${clamp(boss.hp / boss.maxHp, 0, 1)})`;
    } else {
      bb.style.display = 'none';
    }
  }

  miniT -= dt;
  if (miniT <= 0 && player) {
    miniT = 0.1;
    drawMini(player, input, RES, containers, zombies, wildlife, dogRuntime, spec);
  }
}

function drawMini(player, input, RES, containers, zombies, wildlife, dogRuntime, spec) {
  const mini = $('mini');
  if (!mini) return;
  const mctx = mini.getContext('2d');
  const W = mini.width, R = W / 2, k = R / 42;
  mctx.clearRect(0, 0, W, W);
  mctx.save();
  mctx.beginPath();
  mctx.arc(R, R, R - 1, 0, Math.PI * 2);
  mctx.clip();
  mctx.fillStyle = 'rgba(8,14,24,0.88)';
  mctx.fillRect(0, 0, W, W);

  const X = (x) => R + (x - player.x) * k;
  const Z = (z) => R + (z - player.z) * k;

  // Exits & portals
  for (const ex of spec.exits || []) {
    mctx.fillStyle = '#5fe08a';
    mctx.beginPath();
    mctx.arc(X(ex.x), Z(ex.z), 4.5, 0, Math.PI * 2);
    mctx.fill();
  }
  for (const pt of spec.portals || []) {
    mctx.fillStyle = '#ffb347';
    mctx.beginPath();
    mctx.arc(X(pt.x), Z(pt.z), 4.5, 0, Math.PI * 2);
    mctx.fill();
  }

  // Resources
  for (const n of RES) {
    if (n.st !== 'full' || n.parentGone) continue;
    const x = X(n.x), y = Z(n.z);
    if (x < -4 || y < -4 || x > W + 4 || y > W + 4) continue;
    mctx.fillStyle = n.type.includes('iron') ? '#c49078' : n.type.includes('copper') ? '#e08b4a' : n.nd.uses ? '#52b3f0' : n.nd.big ? '#5d8a48' : '#8fa07a';
    mctx.fillRect(x - 1.5, y - 1.5, 3, 3);
  }

  // Containers (hidden if inside unrevealed room!)
  for (const c of containers) {
    if (c.looted || (c.obj && !c.obj.visible)) continue;
    if (c.kind === 'corpse') {
      mctx.fillStyle = '#fff';
      mctx.fillRect(X(c.x) - 3.5, Z(c.z) - 3.5, 7, 7);
      continue;
    }
    mctx.fillStyle = '#' + (TIER_COL[c.K.tier] || 0xcfd6dd).toString(16).padStart(6, '0');
    mctx.fillRect(X(c.x) - 2.5, Z(c.z) - 2.5, 5, 5);
  }

  // Companion dog & wildlife
  if (dogRuntime && dogRuntime.active) {
    mctx.fillStyle = '#ff9a3c';
    mctx.beginPath();
    mctx.arc(X(dogRuntime.x), Z(dogRuntime.z), 3.4, 0, Math.PI * 2);
    mctx.fill();
  }
  for (const w of wildlife || []) {
    if (w.dead) continue;
    mctx.fillStyle = w.def.predator ? '#f2d06b' : '#9ee8a8';
    mctx.fillRect(X(w.x) - 2, Z(w.z) - 2, 4, 4);
  }

  // Zombies (hidden zombies inside closed rooms do NOT appear on radar!)
  for (const z of zombies) {
    if (z.state === 'dead' || z.state === 'rising' || z.hiddenInRoom) continue;
    const hot = z.state === 'chase' || z.state === 'attack';
    mctx.fillStyle = z.def.boss ? '#ff00ff' : hot ? '#ff3b3b' : 'rgba(220,120,120,0.65)';
    mctx.beginPath();
    mctx.arc(X(z.x), Z(z.z), z.def.boss ? 4.5 : hot ? 3.2 : 2.2, 0, Math.PI * 2);
    mctx.fill();
  }

  mctx.restore();
  mctx.save();
  mctx.translate(R, R);
  mctx.rotate(Math.atan2(input.ax, -input.az));
  mctx.fillStyle = '#fff';
  mctx.beginPath();
  mctx.moveTo(0, -6);
  mctx.lineTo(4.5, 5);
  mctx.lineTo(-4.5, 5);
  mctx.closePath();
  mctx.fill();
  mctx.restore();
}
