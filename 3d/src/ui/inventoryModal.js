// Split-Pane Visual Grid Inventory (16-48 slots), Equipment, Toolbelt, Base Chests, Quick-Stack, & Looting
import { S } from '../core/state.js';
import { getLang, tr } from '../core/i18n.js';
import { ITEM, WDEF, ADEF, itemName, useHint } from '../inventory/items.js';
import {
  getBagCapacity, getArmorDR, listAddEntry, bagAdd, chestCapacity, quickStackToBase,
} from '../inventory/containers.js';
import { itemIconSvg, itemTierClass } from './icons.js';

let selectedIdx = -1;

export function resetBagSelection() {
  selectedIdx = -1;
}

function slotTileHtml(entry, idx, attrName) {
  const nm = itemName(entry.id);
  const cnt = entry.n > 1 ? `<span class="gc">×${entry.n}</span>` : '';
  const dur = entry.dur != null && entry.max ? `<small style="font-size:9px;color:#7ee08a">${Math.round((entry.dur / entry.max) * 100)}%</small>` : '';
  const sel = attrName === 'bg' && selectedIdx === idx ? ' sel' : '';
  const tier = itemTierClass(entry.id);
  return `<div class="gcell ${tier}${sel}" data-a="${attrName}" data-i="${idx}">
    ${cnt}${itemIconSvg(entry.id, 'lg')}<span class="gn">${nm}</span>${dur}
  </div>`;
}

function renderEquipBar() {
  const eq = S.equip;
  const tb = S.toolbelt;
  const box = (slot, label, item, isId = false) => {
    const id = isId ? item : item && item.id;
    const nm = id ? itemName(id) : tr('فارغ', 'Empty');
    return `<div class="eq-box" data-a="unequip" data-i="${slot}">
      <small>${label}</small>
      <div style="min-height:34px;display:flex;align-items:center;justify-content:center;">${id ? itemIconSvg(id, 'sm') : '<span style="opacity:.35">—</span>'}</div>
      <div style="font-size:10px;max-width:86px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${nm}</div>
    </div>`;
  };
  return `<div class="equip-bar">
    ${box('primary', tr('سلاح 1', 'Weapon 1'), eq.primary)}
    ${box('secondary', tr('سلاح 2', 'Weapon 2'), eq.secondary)}
    ${box('head', tr('رأس/كمامة', 'Head'), eq.head)}
    ${box('armor', tr('درع', 'Armor'), eq.armor)}
    ${box('pack', tr('حقيبة', 'Pack'), eq.pack)}
    ${box('quick1', tr('جيب 3', 'Quick 3'), eq.quick1, true)}
    ${box('quick2', tr('جيب 4', 'Quick 4'), eq.quick2, true)}
  </div>
  <div class="sub">${tr('حزام الأدوات التلقائي:', 'Auto-Toolbelt:')}
    ${['axe', 'pick', 'knife', 'breach'].map((k) => {
      const t = tb[k];
      const lbl = k === 'axe' ? tr('فأس', 'Axe') : k === 'pick' ? tr('معول', 'Pick') : k === 'knife' ? tr('سكين', 'Knife') : tr('اقتحام', 'Breach');
      return `<span class="pill-tag">${lbl}: ${t ? `${itemIconSvg(t.id, 'xs')}<b>${itemName(t.id)}</b>` : '<b>—</b>'}</span>`;
    }).join(' ')}
    · ${tr('الحماية', 'Armor')}: <b>${Math.round(getArmorDR() * 100)}%</b>
  </div>`;
}

export function pBagModal() {
  const cap = getBagCapacity();
  let h = `<h2>${tr('الشنطة والتجهيزات', 'Bag & Gear')} <small style="opacity:.7;font-size:13px">${S.bag.length}/${cap}</small></h2>`;
  h += renderEquipBar();

  // Selected item inspector bar
  if (selectedIdx >= 0 && S.bag[selectedIdx]) {
    const entry = S.bag[selectedIdx];
    const id = entry.id;
    const it = ITEM[id];
    const w = WDEF[id];
    const a = ADEF[id];
    const btns = [];
    if (it && it.use) {
      btns.push(`<button class="go" data-a="useBag" data-i="${selectedIdx}">${tr('استخدم', 'Use')}</button>`);
      btns.push(`<button data-a="bindQuick" data-i="${selectedIdx}" data-j="quick1">${tr('ضع بجيب 3', 'Set Quick 3')}</button>`);
      btns.push(`<button data-a="bindQuick" data-i="${selectedIdx}" data-j="quick2">${tr('ضع بجيب 4', 'Set Quick 4')}</button>`);
    }
    if (w || a) {
      btns.push(`<button class="go" data-a="equipBag" data-i="${selectedIdx}">${tr('تجهيز / لبس', 'Equip')}</button>`);
    }
    btns.push(`<button data-a="dropBag" data-i="${selectedIdx}">${tr('رمي', 'Drop')}</button>`);
    btns.push(`<button data-src="${id}">${tr('من وين أجيبه؟', 'Where to get it?')}</button>`);

    h += `<div class="it" style="border:1px solid var(--accent);background:rgba(255,154,60,0.08);flex-wrap:wrap;">
      ${itemIconSvg(id, 'lg')}
      <div class="nm" style="min-width:150px;"><b>${itemName(id)}</b>${entry.n > 1 ? ` ×${entry.n}` : ''}<small>${useHint(id) || (w ? `${tr('ضرر', 'DMG')} ${w.dmg}` : a && a.dr ? `${tr('حماية', 'Armor')} ${Math.round(a.dr * 100)}%` : a && a.cap ? `${a.cap} ${tr('خانة', 'slots')}` : '')}</small></div>
      <div style="display:flex;gap:5px;flex-wrap:wrap;">${btns.join('')}</div>
    </div>`;
  }

  h += `<div class="inv-grid">${S.bag.map((s, i) => slotTileHtml(s, i, 'bg')).join('') || `<div class="sub">${tr('الشنطة فارغة', 'Bag is empty')}</div>`}</div>`;
  const qs = S.regionId === 'camp' && S.baseGrid.chests.length > 0 ? `<button class="cbtn" data-a="quickStack">${tr('تكديس ذكي للصناديق', 'Quick-Stack to Chests')}</button>` : '';
  return h + `<div class="cardfoot">${qs}<button class="cbtn" data-a="openJournal">${tr('الصناعة والمهام', 'Craft & Goals')}</button><button class="cbtn go" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
}

// Split-Pane Loot / Chest / Pickup Trunk / Dog Saddlebag modal
export function pSplitContainer(title, itemsList, cap, targetKind, targetRef) {
  const bCap = getBagCapacity();
  const bagGrid = S.bag.map((s, i) => slotTileHtml(s, i, 'putItem')).join('') || `<div class="sub">${tr('فارغة', 'Empty')}</div>`;
  const contGrid = itemsList.map((s, i) => slotTileHtml(s, i, 'takeItem')).join('') || `<div class="sub">${tr('فارغ', 'Empty')}</div>`;

  const canDeposit = targetKind !== 'loot'; // Loot crates allow taking; base chests / trunk / dog allow two-way!
  const quickStackBtn = targetKind === 'base_chest' ? `<button class="cbtn" data-a="quickStack">${tr('تكديس ذكي', 'Quick-Stack')}</button>` : '';

  return `<h2 style="display:flex;align-items:center;gap:8px;">${itemIconSvg('loot_crate', 'sm')}<span>${title}</span></h2>
    <div class="split">
      <div>
        <h3>${title} (${itemsList.length}/${cap}) — <small>${tr('اضغط للأخذ', 'Tap to take')}</small></h3>
        <div class="inv-grid">${contGrid}</div>
      </div>
      <div>
        <h3>${tr('شنطتك', 'Your Bag')} (${S.bag.length}/${bCap}) — <small>${canDeposit ? tr('اضغط للتخزين', 'Tap to store') : tr('الشنطة', 'Bag')}</small></h3>
        <div class="inv-grid">${bagGrid}</div>
      </div>
    </div>
    <div class="cardfoot">
      <button class="cbtn go" data-a="takeAllCont" ${itemsList.length ? '' : 'disabled'}>${tr('خذ الكل', 'Take All')}</button>
      ${quickStackBtn}
      <button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button>
    </div>`;
}

export function registerInventoryActions(PA, deps) {
  const { useItemFn, onGearChanged, sfx, toast, closePanelFn, P } = deps;

  PA.bg = (i) => {
    const idx = +i;
    selectedIdx = selectedIdx === idx ? -1 : idx;
  };

  PA.useBag = (i) => {
    const entry = S.bag[+i];
    if (!entry) return;
    if (useItemFn(entry.id)) selectedIdx = -1;
  };

  PA.bindQuick = (i, slotName) => {
    const entry = S.bag[+i];
    if (!entry || !ITEM[entry.id] || !ITEM[entry.id].use) return;
    S.equip[slotName] = entry.id;
    if (sfx && sfx.click) sfx.click();
    if (toast) toast(tr(`ثبّت ${itemName(entry.id)} في الجيب السريع`, `Bound ${itemName(entry.id)} to quick slot`));
    if (onGearChanged) onGearChanged();
  };

  PA.equipBag = (i) => {
    const idx = +i;
    const entry = S.bag[idx];
    if (!entry) return;
    const w = WDEF[entry.id];
    const a = ADEF[entry.id];
    if (a) {
      if (a.slot === 'pack') {
        const nextCap = Math.max(16, a.cap || 16) + (S.perks.includes('perk_camel') ? 6 : 0);
        if (S.bag.length > nextCap) {
          if (toast) toast(tr('فرّغ بعض الخانات قبل تبديل الحقيبة بأصغر', 'Free slots before equipping a smaller pack'), 'bad');
          return;
        }
        const old = S.equip.pack;
        S.bag.splice(idx, 1);
        S.equip.pack = entry;
        if (old) S.bag.push(old);
        getBagCapacity();
      } else {
        const old = S.equip[a.slot];
        S.bag.splice(idx, 1);
        S.equip[a.slot] = entry;
        if (old) S.bag.push(old);
      }
    } else if (w) {
      if (w.tool) {
        const cls = w.tool[0];
        const old = S.toolbelt[cls];
        S.bag.splice(idx, 1);
        S.toolbelt[cls] = entry;
        if (old) S.bag.push(old);
      } else {
        const slot = !S.equip.primary ? 'primary' : !S.equip.secondary ? 'secondary' : S.activeHand;
        const old = S.equip[slot];
        S.bag.splice(idx, 1);
        S.equip[slot] = entry;
        S.activeHand = slot;
        if (old) S.bag.push(old);
      }
    }
    selectedIdx = -1;
    if (sfx && sfx.pick) sfx.pick();
    if (onGearChanged) onGearChanged();
  };

  PA.dropBag = (i) => {
    const entry = S.bag[+i];
    if (!entry) return;
    S.bag.splice(+i, 1);
    selectedIdx = -1;
    if (toast) toast(tr(`رميت ${itemName(entry.id)}`, `Dropped ${itemName(entry.id)}`));
    if (onGearChanged) onGearChanged();
  };

  PA.unequip = (slotName) => {
    if (slotName === 'quick1' || slotName === 'quick2') {
      S.equip[slotName] = null;
      if (onGearChanged) onGearChanged();
      return;
    }
    const item = S.equip[slotName];
    if (!item) return;
    if (slotName === 'pack') {
      const baseCap = 16 + (S.perks.includes('perk_camel') ? 6 : 0);
      if (S.bag.length >= baseCap) {
        if (toast) toast(tr('فرّغ بعض الخانات قبل خلع الحقيبة', 'Free some bag slots before unequipping pack'), 'bad');
        return;
      }
    }
    if (S.bag.length >= getBagCapacity()) {
      if (toast) toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad');
      return;
    }
    S.equip[slotName] = null;
    S.bag.push(item);
    getBagCapacity();
    if (onGearChanged) onGearChanged();
  };

  PA.quickStack = () => {
    const n = quickStackToBase();
    if (n > 0) {
      if (sfx && sfx.pick) sfx.pick();
      if (toast) toast(tr(`تم تكديس ${n} غرض بالصناديق`, `Quick-stacked ${n} items`), 'rare');
    } else if (toast) {
      toast(tr('لا توجد أغراض متطابقة للتكديس', 'No matching stacks to deposit'));
    }
    if (onGearChanged) onGearChanged();
  };

  PA.takeItem = (i) => {
    const ctx = P.target;
    if (!ctx || !ctx.items) return;
    const it = ctx.items[+i];
    if (!it) return;
    const cap = getBagCapacity();
    const added = listAddEntry(S.bag, cap, it);
    if (added > 0) {
      S.quests.got[it.id] = (S.quests.got[it.id] || 0) + added;
      if (it.t && it.t !== 'item') ctx.items.splice(+i, 1);
      else {
        it.n -= added;
        if (it.n <= 0) ctx.items.splice(+i, 1);
      }
      if (sfx && sfx.pick) sfx.pick();
      if (ctx.onAfter && !ctx.items.length) {
        ctx.onAfter();
        closePanelFn();
      }
      if (onGearChanged) onGearChanged();
    } else if (toast) {
      toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad');
    }
  };

  PA.putItem = (i) => {
    const ctx = P.target;
    if (!ctx || ctx.kind === 'loot') return;
    const entry = S.bag[+i];
    if (!entry) return;
    const added = listAddEntry(ctx.items, ctx.cap, entry);
    if (added > 0) {
      if (entry.t && entry.t !== 'item') S.bag.splice(+i, 1);
      else {
        entry.n -= added;
        if (entry.n <= 0) S.bag.splice(+i, 1);
      }
      if (sfx && sfx.pick) sfx.pick();
      if (onGearChanged) onGearChanged();
    } else if (toast) {
      toast(tr('الصندوق ممتلئ', 'Container is full'), 'bad');
    }
  };

  PA.takeAllCont = () => {
    const ctx = P.target;
    if (!ctx || !ctx.items) return;
    const cap = getBagCapacity();
    for (let i = ctx.items.length - 1; i >= 0; i--) {
      const it = ctx.items[i];
      const added = listAddEntry(S.bag, cap, it);
      if (added > 0) {
        S.quests.got[it.id] = (S.quests.got[it.id] || 0) + added;
        if (it.t && it.t !== 'item') ctx.items.splice(i, 1);
        else {
          it.n -= added;
          if (it.n <= 0) ctx.items.splice(i, 1);
        }
      }
    }
    if (ctx.items.length && toast) toast(tr('بقي أغراض لم تتسع لها الشنطة', 'Some items did not fit'), 'bad');
    else {
      if (sfx && sfx.pick) sfx.pick();
      if (ctx.onAfter) ctx.onAfter();
      closePanelFn();
    }
    if (onGearChanged) onGearChanged();
  };
}
