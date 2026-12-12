// "Where do I get this?" - built from the game's own data tables, so it stays true when recipes, loot or regions change.
// Tap any material chip (data-src="<id>") anywhere in the UI to open the sheet.
import { NDEF, REGIONS } from '../world/regions.js';
import { ITEM, RECIPES, RST, LOOT, CKIND, itemName, WDEF, ADEF } from '../inventory/items.js';
import { BUILDING_PREFABS } from '../buildings/prefabs.js';
import { WDEF_ANIMAL } from '../ai/wildlife.js';
import { bagCount } from '../inventory/containers.js';
import { tr, getLang } from '../core/i18n.js';
import { itemIconSvg } from './icons.js';

const TOOL = { axe: ['فأس', 'an axe'], pick: ['معول', 'a pickaxe'], knife: ['سكين', 'a knife'] };
const ANIMAL = { hare: ['أرنب بري', 'Hare'], gazelle: ['غزال', 'Gazelle'], wolf: ['ذئب', 'Wolf'] };
const L = (pair) => (getLang() === 'ar' ? pair[0] : pair[1]);
const regName = (id) => (REGIONS[id] ? REGIONS[id][getLang()] || REGIONS[id].ar : id);

function prefabLootKinds(obj, out = new Set()) {
  if (!obj || typeof obj !== 'object') return out;
  if (Array.isArray(obj)) { for (const o of obj) prefabLootKinds(o, out); return out; }
  if (typeof obj.loot === 'string') out.add(obj.loot);
  for (const k in obj) if (k !== 'loot') prefabLootKinds(obj[k], out);
  return out;
}

let cache = null;
function index() {
  if (cache) return cache;
  const nodeRegions = {}, lootRegions = {}, animalRegions = {};
  const add = (map, key, reg) => { (map[key] = map[key] || new Set()).add(reg); };
  const prefabKinds = {};
  for (const [pid, p] of Object.entries(BUILDING_PREFABS)) prefabKinds[pid] = prefabLootKinds(p);
  for (const [rid, R] of Object.entries(REGIONS)) {
    for (const n of R.nodes || []) add(nodeRegions, n[0], rid);
    for (const c of R.containers || []) if (c.kind && !c.fixed) add(lootRegions, c.kind, rid);
    for (const v of R.vehicles || []) if (v.loot) add(lootRegions, v.loot, rid);
    for (const b of R.buildings || []) for (const k of prefabKinds[b.prefab] || []) add(lootRegions, k, rid);
    for (const w of R.wildlife || []) add(animalRegions, w[0], rid);
    for (const f of R.floors || []) for (const c of (f && f.containers) || []) if (c.kind) add(lootRegions, c.kind, rid);
  }
  cache = { nodeRegions, lootRegions, animalRegions };
  return cache;
}

export function itemSources(id) {
  const { nodeRegions, lootRegions, animalRegions } = index();
  const gather = [], loot = [], craft = [], hunt = [];
  for (const [nid, n] of Object.entries(NDEF)) {
    let tier = null;
    for (const t of ['flat', 'hands', 'stone', 'metal']) {
      if (n[t] && n[t].y.some((y) => y[0] === id)) { tier = t; break; }
    }
    if (!tier) continue;
    const tool = tier === 'flat' || tier === 'hands' ? tr('باليد', 'by hand')
      : tier === 'stone' ? tr(`يحتاج ${L(TOOL[n.cls] || ['أداة', 'a tool'])} حجري أو أفضل`, `needs a stone ${L(TOOL[n.cls] || ['', 'tool'])} or better`)
        : tr(`يحتاج ${L(TOOL[n.cls] || ['أداة', 'a tool'])} حديد`, `needs an iron ${L(TOOL[n.cls] || ['', 'tool'])}`);
    const regs = [...(nodeRegions[nid] || [])].map(regName);
    gather.push({ name: n[getLang()] || n.ar, verb: n.vb ? L(n.vb) : '', tool, regs });
  }
  for (const [kind, T] of Object.entries(LOOT)) {
    const inE = T.e.find((e) => e[0] === id);
    const inW = T.w && T.w[1].some((q) => q[0] === id);
    if (!inE && !inW) continue;
    const ck = CKIND[kind];
    const name = ck ? ck[getLang()] || ck.ar : kind;
    const p = inE ? inE[1] : T.w[0] * 0.4;
    loot.push({ name, odds: p >= 0.5 ? tr('كثير', 'common') : p >= 0.25 ? tr('أحياناً', 'sometimes') : tr('نادر', 'rare'), regs: [...(lootRegions[kind] || [])].map(regName) });
  }
  for (const r of RECIPES) {
    if (!r.out || r.out.id !== id) continue;
    craft.push({ name: r[getLang()] || r.ar, st: RST[r.st] ? L(RST[r.st]) : r.st, cost: r.cost, n: r.out.n || 1, bp: r.bp });
  }
  for (const [aid, a] of Object.entries(WDEF_ANIMAL)) {
    if ((a.drops || []).some((d) => d[0] === id)) hunt.push({ name: L(ANIMAL[aid] || [aid, aid]), regs: [...(animalRegions[aid] || [])].map(regName) });
  }
  return { gather, loot, craft, hunt };
}

const regLine = (regs) => (regs && regs.length ? `<span class="src-reg">📍 ${regs.join('، ')}</span>` : '');

export function itemSourceHtml(id) {
  const s = itemSources(id);
  const def = ITEM[id] || WDEF[id] || ADEF[id] || {};
  let h = `<div class="src-head">${itemIconSvg(id, 'lg')}<div><b>${itemName(id)}</b><small>${tr('معك', 'You have')}: ${bagCount(id)}</small>${def.dar ? `<small>${tr(def.dar, def.den || def.dar)}</small>` : ''}</div></div>`;
  const sec = (title, rows) => (rows.length ? `<div class="src-sec"><h4>${title}</h4>${rows.join('')}</div>` : '');
  h += sec(tr('🌿 اجمعه من الطبيعة', '🌿 Gather it'), s.gather.map((g) => `<div class="src-row"><b>${g.verb} ${g.name}</b> · ${g.tool}${regLine(g.regs)}</div>`));
  h += sec(tr('🔨 اصنعه', '🔨 Craft it'), s.craft.map((c) => `<div class="src-row"><b>${c.name}${c.n > 1 ? ` ×${c.n}` : ''}</b> · ${c.st}${c.bp ? ` · ${tr('يحتاج مخطط', 'needs a blueprint')}` : ''}<div class="src-cost">${Object.entries(c.cost).map(([k, n]) => `<span class="mat-chip ${bagCount(k) >= n ? 'ok' : 'no'}" data-src="${k}">${itemIconSvg(k, 'xs')}${itemName(k)} ${bagCount(k)}/${n}</span>`).join(' ')}</div></div>`));
  h += sec(tr('📦 تلقاه في', '📦 Find it in'), s.loot.map((l) => `<div class="src-row"><b>${l.name}</b> · ${l.odds}${regLine(l.regs)}</div>`));
  h += sec(tr('🏹 اصطده', '🏹 Hunt'), s.hunt.map((a) => `<div class="src-row"><b>${a.name}</b>${regLine(a.regs)}</div>`));
  if (!s.gather.length && !s.craft.length && !s.loot.length && !s.hunt.length) h += `<div class="src-row">${tr('يجيك من المهام والأحداث الخاصة.', 'Comes from quests and special events.')}</div>`;
  return h;
}

let bound = false;
export function bindItemSources(onTap) {
  if (bound) return;
  bound = true;
  const sheet = document.createElement('div');
  sheet.id = 'srcInfo';
  sheet.innerHTML = '<div class="src-card"><div class="src-body"></div><button class="cbtn go" data-close="1"></button></div>';
  document.body.appendChild(sheet);
  const open = (id) => {
    sheet.querySelector('.src-body').innerHTML = itemSourceHtml(id);
    sheet.querySelector('[data-close]').textContent = tr('تمام', 'Got it');
    sheet.classList.add('on');
  };
  // a finger that scrolled is not a tap
  let dx0 = 0, dy0 = 0;
  document.addEventListener('pointerdown', (e) => { dx0 = e.clientX; dy0 = e.clientY; }, true);
  const moved = (e) => Math.hypot(e.clientX - dx0, e.clientY - dy0) > 12;
  sheet.addEventListener('pointerup', (e) => {
    if (moved(e)) return;
    const chip = e.target.closest('[data-src]');
    if (chip) { open(chip.dataset.src); return; }
    if (e.target === sheet || e.target.closest('[data-close]')) sheet.classList.remove('on');
  });
  // any chip anywhere (panels, build bar): capture so the panel's own buttons don't also fire
  document.addEventListener('pointerup', (e) => {
    if (sheet.contains(e.target)) return;
    const chip = e.target.closest && e.target.closest('[data-src]');
    if (!chip || moved(e)) return;
    e.stopPropagation(); e.preventDefault();
    if (onTap) onTap();
    open(chip.dataset.src);
  }, true);
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-src]')) { e.stopPropagation(); e.preventDefault(); } }, true);
}
