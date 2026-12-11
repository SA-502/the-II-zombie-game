// Unified grid inventory (16-48 slots), auto-toolbelt, equipment, quick-stack, and container management
import { S } from '../core/state.js';
import { CFG } from '../core/config.js';
import { tr } from '../core/i18n.js';
import { ITEM, WDEF, ADEF, itemName } from './items.js';

export function getBagCapacity() {
  let cap = CFG.bagBase; // 16 base
  if (S.equip.pack && ADEF[S.equip.pack.id]) {
    cap = Math.max(cap, ADEF[S.equip.pack.id].cap);
  }
  if (S.perks.includes('perk_camel')) cap += 6;
  S.bagCap = cap;
  return cap;
}

export function getArmorDR() {
  let dr = 0;
  if (S.equip.head && ADEF[S.equip.head.id]) dr += ADEF[S.equip.head.id].dr;
  if (S.equip.armor && ADEF[S.equip.armor.id]) dr += ADEF[S.equip.armor.id].dr;
  return Math.min(0.75, dr);
}

export function hasGasImmunity() {
  return !!(S.equip.head && ADEF[S.equip.head.id] && ADEF[S.equip.head.id].gasImmune);
}

// Add an item/weapon/armor/pack entry to any grid list
export function listAddEntry(list, cap, entry) {
  if (!entry) return 0;
  if (!entry.t || entry.t === 'item') {
    const def = ITEM[entry.id];
    if (!def) return 0;
    const st = def.st || 20;
    const life = def.life;
    let left = entry.n || 1;
    const exp = entry.ex != null ? entry.ex : life ? S.totalH + life : null;
    for (const s of list) {
      if (s && (!s.t || s.t === 'item') && s.id === entry.id && s.n < st && left > 0) {
        const k = Math.min(st - s.n, left);
        if (life && exp != null) {
          s.ex = ((s.ex != null ? s.ex : exp) * s.n + exp * k) / (s.n + k);
        }
        s.n += k;
        left -= k;
      }
    }
    while (left > 0 && list.length < cap) {
      const k = Math.min(st, left);
      const ns = { t: 'item', id: entry.id, n: k };
      if (life) ns.ex = exp;
      list.push(ns);
      left -= k;
    }
    return (entry.n || 1) - left;
  } else {
    // Non-stackable (weapon / armor / pack)
    if (list.length >= cap) return 0;
    list.push({ ...entry, n: 1 });
    return 1;
  }
}

export function listCount(list, id) {
  let total = 0;
  for (const s of list) {
    if (s && s.id === id) total += s.n || 1;
  }
  return total;
}

export function listTake(list, id, n) {
  let left = n;
  for (let i = list.length - 1; i >= 0 && left > 0; i--) {
    const s = list[i];
    if (!s || s.id !== id) continue;
    const have = s.n || 1;
    const k = Math.min(have, left);
    s.n = have - k;
    left -= k;
    if (s.n <= 0) list.splice(i, 1);
  }
  return n - left;
}

export function bagCount(id) {
  let c = listCount(S.bag, id);
  // Also count tools/weapons in toolbelt or equip for crafting upgrades if needed
  return c;
}

export function bagAdd(id, n = 1, meta = {}) {
  const cap = getBagCapacity();
  const entry = WDEF[id]
    ? { t: 'weapon', id, n: 1, dur: meta.dur ?? WDEF[id].dur, max: meta.max ?? WDEF[id].dur }
    : ADEF[id]
      ? { t: ADEF[id].slot === 'pack' ? 'pack' : 'armor', id, n: 1, dur: meta.dur ?? ADEF[id].dur, max: meta.max ?? ADEF[id].dur }
      : { t: 'item', id, n, ex: meta.ex };

  const added = listAddEntry(S.bag, cap, entry);
  if (added > 0) {
    S.quests.got[id] = (S.quests.got[id] || 0) + added;
  }
  return added;
}

export function bagTake(id, n = 1) {
  return listTake(S.bag, id, n);
}

export function hasAllCost(cost) {
  return Object.keys(cost).every((k) => bagCount(k) >= cost[k]);
}

export function payCost(cost) {
  for (const k of Object.keys(cost)) bagTake(k, cost[k]);
}

// Auto-equip tools/weapons nicely when picked up or crafted if slots are free
export function smartReceiveEquipment(entry, toastFn = null, onGearChange = null) {
  if (!entry) return false;
  const d = WDEF[entry.id];
  const ad = ADEF[entry.id];

  if (ad) {
    if (ad.slot === 'pack') {
      const cur = S.equip.pack;
      if (!cur || (ADEF[cur.id] && ad.cap > ADEF[cur.id].cap)) {
        if (cur) S.bag.push(cur);
        S.equip.pack = { t: 'pack', id: entry.id, n: 1 };
        getBagCapacity();
        if (onGearChange) onGearChange();
        if (toastFn) toastFn(tr(`جهّزت: ${itemName(entry.id)}`, `Equipped: ${itemName(entry.id)}`), 'rare');
        return true;
      }
    } else if (ad.slot === 'head' || ad.slot === 'armor') {
      if (!S.equip[ad.slot]) {
        S.equip[ad.slot] = { t: 'armor', id: entry.id, n: 1, dur: entry.dur ?? ad.dur, max: entry.max ?? ad.dur };
        if (onGearChange) onGearChange();
        return true;
      }
    }
  }

  if (d && d.tool) {
    const [cls, tier] = d.tool;
    const cur = S.toolbelt[cls];
    const curTier = cur && WDEF[cur.id] && WDEF[cur.id].tool ? WDEF[cur.id].tool[1] : 0;
    if (!cur || tier > curTier) {
      if (cur && S.bag.length < getBagCapacity()) S.bag.push(cur);
      else if (cur) return false;
      S.toolbelt[cls] = { t: 'weapon', id: entry.id, n: 1, dur: entry.dur ?? d.dur, max: entry.max ?? d.dur };
      return true;
    }
  }

  if (d) {
    if (!S.equip.primary) {
      S.equip.primary = { t: 'weapon', id: entry.id, n: 1, dur: entry.dur ?? d.dur, max: entry.max ?? d.dur };
      if (onGearChange) onGearChange();
      return true;
    }
    if (!S.equip.secondary) {
      S.equip.secondary = { t: 'weapon', id: entry.id, n: 1, dur: entry.dur ?? d.dur, max: entry.max ?? d.dur };
      if (onGearChange) onGearChange();
      return true;
    }
  }

  return listAddEntry(S.bag, getBagCapacity(), entry) > 0;
}

export function activeWeaponObj() {
  const s = S.equip[S.activeHand];
  if (s && WDEF[s.id]) return { id: s.id, def: WDEF[s.id], item: s, slot: S.activeHand };
  const other = S.activeHand === 'primary' ? 'secondary' : 'primary';
  const s2 = S.equip[other];
  if (s2 && WDEF[s2.id]) return { id: s2.id, def: WDEF[s2.id], item: s2, slot: other };
  return { id: 'fists', def: WDEF.fists, item: null, slot: null };
}

export function bestToolFor(cls) {
  let best = null;
  let bt = 0;

  const check = (item) => {
    if (!item || !WDEF[item.id] || !WDEF[item.id].tool) return;
    const [c, t] = WDEF[item.id].tool;
    if (c === cls && t > bt) {
      bt = t;
      best = item;
    }
  };

  check(S.toolbelt[cls]);
  check(S.equip.primary);
  check(S.equip.secondary);
  for (const b of S.bag) check(b);

  return best
    ? { item: best, tierNum: bt, tier: bt >= 2 ? 'metal' : 'stone' }
    : { item: null, tierNum: 0, tier: 'hands' };
}

export function wearEquipmentItem(item, n = 1, toastFn = null, onBreak = null) {
  if (!item || !item.dur) return;
  item.dur -= n;
  if (item.dur <= 0) {
    const nm = itemName(item.id);
    if (S.equip.primary === item) S.equip.primary = null;
    else if (S.equip.secondary === item) S.equip.secondary = null;
    else if (S.equip.head === item) S.equip.head = null;
    else if (S.equip.armor === item) S.equip.armor = null;
    else {
      for (const k of Object.keys(S.toolbelt)) {
        if (S.toolbelt[k] === item) S.toolbelt[k] = null;
      }
      const bi = S.bag.indexOf(item);
      if (bi >= 0) S.bag.splice(bi, 1);
    }
    if (toastFn) toastFn(tr(`انكسر: ${nm}!`, `${nm} broke!`), 'bad');
    if (onBreak) onBreak();
  }
}

export function spoilCheck(toastFn = null) {
  const lists = [S.bag];
  for (const ch of S.baseGrid.chests || []) {
    lists.push({ items: ch.items, mult: ch.kind === 'cooler' ? 0.25 : 1.0 });
  }
  for (let i = 0; i < lists.length; i++) {
    const arr = Array.isArray(lists[i]) ? lists[i] : lists[i].items;
    const isBag = Array.isArray(lists[i]);
    for (const s of arr) {
      if (s && s.ex != null && S.totalH >= s.ex) {
        const was = s.id;
        s.id = 'rotten';
        delete s.ex;
        if (isBag && toastFn) toastFn(tr(`فسد الطعام: ${itemName(was)}`, `Spoiled: ${itemName(was)}`), 'bad');
      }
    }
  }
}

export function chestCapacity(kind) {
  if (kind === 'locker_iron') return 45;
  if (kind === 'cooler') return 24;
  if (kind === 'gunrack') return 12;
  return 20; // chest_wood
}

export function quickStackToBase() {
  const chests = S.baseGrid.chests || [];
  if (!chests.length) return 0;
  let moved = 0;
  for (let i = S.bag.length - 1; i >= 0; i--) {
    const entry = S.bag[i];
    if (!entry || (entry.t && entry.t !== 'item')) continue;
    // Do not auto-deposit healing/food unless chest already holds it; materials & matching stacks go smoothly
    const def = ITEM[entry.id];
    if (!def) continue;
    for (const ch of chests) {
      const cap = chestCapacity(ch.kind);
      const hasSame = ch.items.some((q) => q && q.id === entry.id);
      if (!hasSame) continue;
      const a = listAddEntry(ch.items, cap, entry);
      if (a > 0) {
        moved += a;
        entry.n -= a;
        if (entry.n <= 0) {
          S.bag.splice(i, 1);
          break;
        }
      }
    }
  }
  return moved;
}
