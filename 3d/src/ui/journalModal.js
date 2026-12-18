// Unified Journal Modal: Tabs for Crafting, 5 Story Chapters, Levels 1-30 Blueprints & Perks, and Survivor Notes
import { S } from '../core/state.js';
import { getLang, tr } from '../core/i18n.js';
import { RECIPES, RST, itemName } from '../inventory/items.js';
import { bagCount, hasAllCost, payCost, bagAdd, smartReceiveEquipment } from '../inventory/containers.js';
import { BLUEPRINTS, PERKS, xpForLevel, unlockBlueprint, hasBlueprint } from '../progression/blueprints.js';
import { CHAPTERS, QUESTS, SURVIVOR_NOTES } from '../progression/quests.js';
import { itemIconSvg } from './icons.js';

let activeTab = 'craft'; // 'craft' | 'quests' | 'blueprints' | 'notes'

export function setJournalTab(tab) {
  activeTab = tab;
}

function stationOk(stKey) {
  const sts = S.baseGrid.stations;
  if (stKey === 'hand') return { ok: true, why: '' };
  if (S.regionId !== 'camp' || S.floorId !== 'surface') return { ok: false, why: tr('في القاعدة فقط', 'At Base only') };
  if (stKey === 'fire') {
    const f = sts.find((q) => q.kind === 'campfire');
    if (!f || !f.built) return { ok: false, why: tr('ابنِ نار المخيم', 'Build Campfire') };
    if (f.fuel <= 0) return { ok: false, why: tr('أشعل النار', 'Light Campfire') };
    return { ok: true, why: '' };
  }
  if (stKey === 'oven') {
    const ov = sts.find((q) => q.kind === 'oven');
    const f = sts.find((q) => q.kind === 'campfire');
    if (!ov || !ov.built) return { ok: false, why: tr('ابنِ الفرن الطيني', 'Build Clay Oven') };
    if (!f || f.fuel <= 0) return { ok: false, why: tr('أشعل النار', 'Light Campfire') };
    return { ok: true, why: '' };
  }
  if (stKey.startsWith('bench')) {
    const need = +stKey.slice(5);
    const b = sts.find((q) => q.kind === 'workbench');
    if (!b || (b.level || 0) < need) return { ok: false, why: tr(`الورشة م${need}`, `Workbench L${need}`) };
    return { ok: true, why: '' };
  }
  const found = sts.find((q) => q.kind === stKey && q.built);
  if (!found) return { ok: false, why: RST[stKey][getLang() === 'ar' ? 0 : 1] };
  return { ok: true, why: '' };
}

function costHtml(cost) {
  return Object.keys(cost).map((k) => {
    const h = bagCount(k);
    return `<span class="mat-chip ${h >= cost[k] ? 'ok' : 'no'}" data-src="${k}">${itemIconSvg(k, 'xs')}${itemName(k)} ${h}/${cost[k]}</span>`;
  }).join(' · ');
}

function renderCraftTab() {
  let html = '';
  let last = '';
  for (const r of RECIPES) {
    if (r.st !== last) {
      last = r.st;
      html += `<h3>${RST[r.st][getLang() === 'ar' ? 0 : 1]}</h3>`;
    }
    const bpOk = hasBlueprint(r.bp);
    const st = stationOk(r.st);
    const matOk = hasAllCost(r.cost);
    const canCraft = bpOk && st.ok && matOk;
    const outId = r.out.id;
    const warn = !bpOk ? tr('مغلق: افتح المخطط', 'Locked: Unlock blueprint') : st.why;
    html += `<div class="it" style="${!bpOk ? 'opacity:0.55;' : ''}">
      ${itemIconSvg(outId, 'md')}
      <div class="nm"><b>${r[getLang()]}</b><small>${r[getLang() === 'ar' ? 'dar' : 'den']}</small>
        <div style="font-size:11px;margin-top:3px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;">${costHtml(r.cost)}${warn ? `<span class="no">· ${warn}</span>` : ''}</div>
      </div>
      <button class="go" data-a="craftRecipe" data-i="${r.id}" ${canCraft ? '' : 'disabled'}>${tr('اصنع', 'Craft')}</button>
    </div>`;
  }
  return html;
}

function renderQuestsTab() {
  let h = '';
  for (const ch of CHAPTERS) {
    const list = QUESTS.filter((q) => q.ch === ch.id);
    const doneCnt = list.filter((q) => S.quests.completed.includes(q.id)).length;
    h += `<h3>${ch[getLang()]} (${doneCnt}/${list.length})</h3>`;
    for (const q of list) {
      const done = S.quests.completed.includes(q.id);
      h += `<div class="it" style="${done ? 'opacity:0.65;border-right:3px solid var(--good);' : ''}">
        <div class="nm">${done ? '✓ ' : '• '}${q[getLang()]}</div>
        <span class="pill-tag">+${q.xp} XP</span>
      </div>`;
    }
  }
  return h;
}

function renderBlueprintsTab() {
  const needXp = xpForLevel(S.level);
  let h = `<div class="it">
    <div class="nm"><b>${tr('مستوى الناجي', 'Survivor Level')} ${S.level}</b> · ${S.xp}/${needXp} XP<small>${tr('نقاط المخططات المتاحة:', 'Available Blueprint Points:')} <b>${S.skillPoints}</b></small></div>
  </div>`;
  h += `<h3>${tr('مزايا البقاء التلقائية (كل 5 مستويات)', 'Milestone Perks')}</h3>`;
  for (const pk of PERKS) {
    const got = S.perks.includes(pk.id);
    h += `<div class="it" style="${got ? 'border:1px solid var(--good);' : 'opacity:0.6;'}">
      <div class="nm"><b>${pk[getLang()]}</b> (${tr('مستوى', 'Lv')} ${pk.lvl})<small>${pk[getLang() === 'ar' ? 'descAr' : 'descEn']}</small></div>
      <span>${got ? '✓' : '🔒'}</span>
    </div>`;
  }
  h += `<h3>${tr('شجرة المخططات', 'Blueprint Tree')}</h3>`;
  for (const bp of BLUEPRINTS) {
    if (bp.free) continue;
    const unlocked = S.blueprints.includes(bp.id);
    const can = !unlocked && S.level >= bp.lvl && S.skillPoints >= bp.pts;
    h += `<div class="it">
      <div class="nm"><b>${bp[getLang()]}</b> <small>${bp[getLang() === 'ar' ? 'descAr' : 'descEn']} · ${tr('مستوى', 'Lv')} ${bp.lvl}</small></div>
      ${unlocked ? `<span class="ok">✓ ${tr('مفتوح', 'Unlocked')}</span>` : `<button class="go" data-a="unlockBp" data-i="${bp.id}" ${can ? '' : 'disabled'}>${tr(`فتح (${bp.pts} نقطة)`, `Unlock (${bp.pts} pt)`)}</button>`}
    </div>`;
  }
  return h;
}

function renderNotesTab() {
  const read = S.quests.notesRead || [];
  if (!read.length) return `<div class="sub">${tr('لم تعثر على أي مذكرات بعد. ابحث داخل المناطق والبيوت.', 'No survivor notes found yet.')}</div>`;
  return read.map((id) => {
    const n = SURVIVOR_NOTES[id];
    if (!n) return '';
    return `<div class="it"><div class="nm">${n[getLang()]}</div></div>`;
  }).join('');
}

export function pJournalModal() {
  const tabs = [
    ['craft', tr('الصناعة', 'Crafting')],
    ['quests', tr('المهام والفصول', 'Quests')],
    ['blueprints', tr(`المخططات (${S.skillPoints})`, `Blueprints (${S.skillPoints})`)],
    ['notes', tr('اليوميات', 'Notes')],
  ];
  const tabsHtml = tabs.map(([id, lbl]) => `<button class="tab${activeTab === id ? ' on' : ''}" data-a="jTab" data-i="${id}">${lbl}</button>`).join('');

  let body = '';
  if (activeTab === 'craft') body = renderCraftTab();
  else if (activeTab === 'quests') body = renderQuestsTab();
  else if (activeTab === 'blueprints') body = renderBlueprintsTab();
  else body = renderNotesTab();

  return `<h2>${tr('دفتر الناجي والصناعة', 'Survivor Journal & Craft')}</h2>
    <div class="tabs">${tabsHtml}</div>
    ${body}
    <div class="cardfoot"><button class="cbtn go" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
}

export function registerJournalActions(PA, deps) {
  const { sfx, toast, onGearChanged, onBaseChanged } = deps;

  PA.jTab = (id) => { activeTab = id; };

  PA.unlockBp = (id) => {
    unlockBlueprint(id, toast, sfx);
  };

  PA.craftRecipe = (id) => {
    const r = RECIPES.find((q) => q.id === id);
    if (!r || !hasBlueprint(r.bp) || !stationOk(r.st).ok || !hasAllCost(r.cost)) return;
    // Check space BEFORE paying cost so materials are never deleted on a full bag!
    if (r.out.t === 'item') {
      const cap = S.bagCap || 16;
      const canStack = S.bag.some((s) => s && (!s.t || s.t === 'item') && s.id === r.out.id);
      if (!canStack && S.bag.length >= cap) {
        if (toast) toast(tr('الشنطة ممتلئة — فرّغ خانة أولاً', 'Bag is full — free a slot first'), 'bad');
        return;
      }
    }
    if (r.out.t === 'item') {
      payCost(r.cost);
      const a = bagAdd(r.out.id, r.out.n || 1);
      if (a > 0 && toast) toast(`+${a} ${itemName(r.out.id)}`, 'rare');
    } else {
      const prevBag = S.bag.map((x) => ({ ...x }));
      payCost(r.cost);
      const entry = { t: r.out.t, id: r.out.id, n: 1 };
      const ok = smartReceiveEquipment(entry, toast, onGearChanged);
      if (!ok) {
        // Restore bag on unexpected overflow
        S.bag.length = 0;
        for (const p of prevBag) S.bag.push(p);
        if (toast) toast(tr('الشنطة ممتلئة — فرّغ خانة أولاً', 'Bag is full — free a slot first'), 'bad');
        return;
      }
    }
    if (r.st === 'fire' || r.st === 'oven') {
      const fire = S.baseGrid.stations.find((q) => q.kind === 'campfire');
      if (fire) fire.fuel = Math.max(0, fire.fuel - 0.5);
      if (onBaseChanged) onBaseChanged();
    }
    if (sfx && sfx.craft) sfx.craft();
    if (onGearChanged) onGearChanged();
  };
}
