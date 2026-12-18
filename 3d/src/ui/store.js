// Vanilla Zustand HUD store: decouples 60 Hz Three.js simulation from DOM writes so elements update ONLY on real changes
import { createStore } from 'zustand/vanilla';

export const hudStore = createStore(() => ({
  hp: 100,
  maxHp: 100,
  stamina: 100,
  maxStamina: 100,
  hunger: 85,
  thirst: 75,
  energy: 92,
  bagCount: 0,
  bagCap: 16,
  level: 1,
  regionTitle: '',
  clockTime: '07:30',
  day: 1,
  phase: '',
  weatherTag: '',
  raidTag: '',
  raidState: 'idle',
  noiseRatio: 0,
  objHtml: '',
  badgesHtml: '',
  crouching: false,
  buildMode: false,
  showBuildBtn: false,
  bossName: '',
  bossRatio: 0,
  bossVisible: false,
  tired: false,
  lowHp: false,
}));

export function pushHudSnapshot(next) {
  const cur = hudStore.getState();
  let changed = false;
  for (const k in next) {
    if (cur[k] !== next[k]) {
      changed = true;
      break;
    }
  }
  if (changed) hudStore.setState(next);
}

// Subscribe once to sync dirty fields directly into DOM nodes
let bound = false;
export function bindHudStoreToDom($) {
  if (bound) return;
  bound = true;

  hudStore.subscribe((st, prev) => {
    if (st.hp !== prev.hp || st.maxHp !== prev.maxHp) {
      const hpEl = $('hpNum'), hpFill = $('hpFill');
      if (hpEl) hpEl.textContent = String(Math.ceil(st.hp));
      if (hpFill) hpFill.style.transform = `scaleX(${Math.max(0, Math.min(1, st.hp / Math.max(1, st.maxHp)))})`;
    }
    if (st.stamina !== prev.stamina || st.maxStamina !== prev.maxStamina) {
      const stEl = $('stamNum'), stFill = $('stamFill');
      if (stEl) stEl.textContent = String(Math.ceil(st.stamina));
      if (stFill) stFill.style.transform = `scaleX(${Math.max(0, Math.min(1, st.stamina / Math.max(1, st.maxStamina)))})`;
    }
    if (st.lowHp !== prev.lowHp) {
      const vit = $('vit');
      if (vit) vit.classList.toggle('low', st.lowHp);
    }
    if (st.tired !== prev.tired) {
      const vit = $('vit');
      if (vit) vit.classList.toggle('tired', st.tired);
    }
    if (st.bagCount !== prev.bagCount || st.bagCap !== prev.bagCap) {
      const bagEl = $('nBag'), bb = $('btnBag');
      if (bagEl) bagEl.textContent = `${st.bagCount}/${st.bagCap}`;
      if (bb) bb.classList.toggle('full', st.bagCount >= st.bagCap);
    }
    if (st.hunger !== prev.hunger) {
      const el = $('nHunger');
      if (el) { el.querySelector('i').style.transform = `scaleY(${Math.max(0, Math.min(1, st.hunger / 100))})`; el.classList.toggle('low', st.hunger < 22); }
    }
    if (st.thirst !== prev.thirst) {
      const el = $('nThirst');
      if (el) { el.querySelector('i').style.transform = `scaleY(${Math.max(0, Math.min(1, st.thirst / 100))})`; el.classList.toggle('low', st.thirst < 22); }
    }
    if (st.energy !== prev.energy) {
      const el = $('nEnergy');
      if (el) { el.querySelector('i').style.transform = `scaleY(${Math.max(0, Math.min(1, st.energy / 100))})`; el.classList.toggle('low', st.energy < 22); }
    }
    if (st.badgesHtml !== prev.badgesHtml) {
      const bEl = $('statusBadges');
      if (bEl) bEl.innerHTML = st.badgesHtml;
    }
    if (st.objHtml !== prev.objHtml) {
      const oEl = $('objS');
      if (oEl) oEl.innerHTML = st.objHtml;
    }
    if (st.crouching !== prev.crouching) {
      const crBtn = $('btnCrouch');
      if (crBtn) crBtn.classList.toggle('on', st.crouching);
    }
    if (st.showBuildBtn !== prev.showBuildBtn || st.buildMode !== prev.buildMode) {
      const bBtn = $('btnBuild');
      if (bBtn) {
        bBtn.style.display = st.showBuildBtn ? '' : 'none';
        bBtn.classList.toggle('on', st.buildMode);
      }
    }
    if (st.regionTitle !== prev.regionTitle && $('regTitle')) $('regTitle').textContent = st.regionTitle;
    if (st.clockTime !== prev.clockTime && $('clockTime')) $('clockTime').textContent = st.clockTime;
    if (st.day !== prev.day && $('dayNo')) $('dayNo').textContent = String(st.day);
    if (st.phase !== prev.phase && $('phase')) $('phase').textContent = st.phase;
    if (st.weatherTag !== prev.weatherTag && $('weatherTag')) $('weatherTag').textContent = st.weatherTag;
    if (st.noiseRatio !== prev.noiseRatio) {
      if ($('noiseFill')) $('noiseFill').style.transform = `scaleX(${st.noiseRatio.toFixed(3)})`;
      if ($('noiseWrap')) $('noiseWrap').classList.toggle('show', st.noiseRatio > 0.08);
    }
    if (st.raidTag !== prev.raidTag || st.raidState !== prev.raidState) {
      const rt = $('raidTag');
      if (rt) {
        rt.textContent = st.raidTag;
        rt.style.display = st.raidTag ? '' : 'none';
        rt.style.background = st.raidState === 'active' ? 'rgba(255,60,60,0.55)' : st.raidState === 'today' ? 'rgba(255,130,30,0.48)' : 'rgba(255,255,255,0.08)';
      }
    }
    if (st.bossVisible !== prev.bossVisible || st.bossName !== prev.bossName || st.bossRatio !== prev.bossRatio) {
      const bb = $('bossBar');
      if (bb) {
        bb.style.display = st.bossVisible ? 'block' : 'none';
        if (st.bossVisible) {
          if ($('bossName')) $('bossName').textContent = st.bossName;
          if ($('bossFill')) $('bossFill').style.transform = `scaleX(${st.bossRatio.toFixed(3)})`;
        }
      }
    }
  });
}
