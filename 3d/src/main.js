// FR Survival 2.0 — Main Game Loop & Orchestrator
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import nipplejs from 'nipplejs';
import { clamp, lerp, angDiff, pick, rand, irand, clampWorldPos } from './core/utils.js';
import {
  Q, IS_TOUCH_ENV, DAY_LEN, START_H, SD, SET, DEFSET, CFG,
  SKINS, JACKETS, PANTS, HAIRS, HEADS, DEFLOOK, loadSettingsFromStorage, saveSet,
} from './core/config.js';
import { getLang, tr, T, HEAD_NAMES } from './core/i18n.js';
import { S, look, saveLook, resetStateValues, phaseOf, syncBaseMirror } from './core/state.js';
import {
  SAVE_KEY, rawSave, hasSave, clearSave, savedDay, migrateLegacySave, normalizeSaveData, createSaveSnapshot, applyAwayCredit,
} from './core/save.js';
import { A, MAT_LIT, MAT_GLOW, loadAssets, awaitExtendedAssets, buildPlayerProto, propMesh, ensureProp } from './assets/loader.js';
import { registerProceduralModels } from './assets/procModels.js';
import {
  renderer, scene, camera, applySky, SKY, blobGeo, blobMat, createFlashlightBeam,
  updateCamera, resetCamFocus, updateLights, applyQuality, resizeRenderer, stepQualityGovernor,
} from './render/pipeline.js';
import { updateTerrainWater, groundY } from './render/terrain.js';
import { initPostProcessing, renderFrame, postStats } from './render/post.js';
import { initVfx, setCampfireVfx, updateVfx, clearTempVfx } from './render/vfx.js';
import { updateVision, enterableBuildings, isPointInRoom, invalidateVision, setExternalLosFn } from './render/vision.js';
import { setWeather, updateWeather, resetWeatherTimers } from './render/weather.js';
import { unlockAudio, setMasterVolume, bindAudioRefs, sfx, updateAudio, audioStats } from './audio/soundscape.js';
import { ITEM, WDEF, ADEF, RECIPES, CKIND, rollLoot, itemName } from './inventory/items.js';
import {
  getBagCapacity, bagCount, bagAdd, bagTake, hasAllCost, payCost, smartReceiveEquipment,
  activeWeaponObj, bestToolFor, wearEquipmentItem, spoilCheck, resetSpoilClock, chestCapacity,
} from './inventory/containers.js';
import { toggleDoor, breakDoor, breachCrackedWall, vaultWindow } from './buildings/interiors.js';
import {
  BASE_RUNTIME, rebuildBaseVisuals, updateBuildGhost, placeBuildPiece, toggleBaseDoor, upgradeWallAt, demolishWallAt,
} from './base/gridBuilder.js';
import { scanRadioSignal } from './base/projects.js';
import { updateSiegeRaids, startSiegeRaid, resetRaidState } from './base/raids.js';
import { applyIncomingPlayerDamage, updateInjuries, getEffectiveMaxStamina, getSprintMultiplier } from './combat/injuries.js';
import {
  burst, updateParts, addDecal, updateDecals, updateGasClouds, updateSlash,
  updateProjectiles, triggerDodge, useActiveWeapon, shove, cancelCombatTimers, setExternalProjectileRayFn,
} from './combat/combat.js';
import { bindItemSources } from './ui/itemSources.js';
import { zombies, createZombie, removeZombie, damageZombie, makeNoise, updateZombies, updateAlerts, newGroupId, setTakedownMark, resetZombieState, setExternalNavStepFn } from './ai/zombies.js';
import { wildlife, damageAnimal, updateWildlife } from './ai/wildlife.js';
import { dogRuntime, rescueCompanionDog, updateCompanion, spawnCompanionForRegion } from './ai/companion.js';
import { initPhysics, rebuildPhysicsRegion, raycastPhysics, physicsStats } from './physics/physicsWorld.js';
import { initNavMesh, rebuildNavMeshForRegion, getNavStep, resetNavBudget, navMeshStats } from './ai/navMesh.js';
import { ecsStats } from './core/ecs.js';
import { NDEF, REGIONS, EVENT_TEMPLATES, getRegionSpec } from './world/regions.js';
import {
  activeSpec, colliders, addCollider, nearColliders, pushOut, RES, containers, barrels,
  WORLD_SITES, setRes, flushRes, setLooted, removeContainer, addContainer,
  captureRegionDelta, buildRegionWorld,
} from './world/worldBuilder.js';
import { addXp, unlockBlueprint } from './progression/blueprints.js';
import { updateQuests, SURVIVOR_NOTES } from './progression/quests.js';
import {
  $, onTap, banner, toast, renderSlots, renderBuildBar, updateHudVitals, updateHudFrame, openBigMap, closeBigMap,
} from './ui/hud.js';
import {
  pBagModal, pSplitContainer, registerInventoryActions, resetBagSelection,
} from './ui/inventoryModal.js';
import { pWorldMap, registerWorldMapActions, canAccessRegion } from './ui/worldMapModal.js';
import { pJournalModal, setJournalTab, registerJournalActions } from './ui/journalModal.js';
import {
  pFireSite, pBenchSite, pTentSite, pPickupProject, pRadioProject, pDogHouse, registerBaseActions,
} from './ui/baseModal.js';

loadSettingsFromStorage();
if (IS_TOUCH_ENV) document.body.classList.add('touch');

let player = null;
const keys = new Set();
const input = { mx: 0, mz: 0, ax: 0, az: 1, firing: false, sprint: false, manualAimT: 0, aimAt: -99, assist: false };
const P = { fn: null, target: null };
const PA = {};

bindAudioRefs(() => player, () => activeWeaponObj().id);

// ---- Noise ring visuals
const ringGeo = new THREE.RingGeometry(0.76, 1.0, 28).rotateX(-Math.PI / 2);
const noiseRings = Array.from({ length: 5 }, () => {
  const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xffe9b0, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, fog: false }));
  m.visible = false;
  m.position.y = 0.09;
  scene.add(m);
  return { m, t: 0, r: 1 };
});
function spawnNoiseRing(x, z, r) {
  const q = noiseRings.find((n) => n.t <= 0);
  if (!q) return;
  q.t = 0.7;
  q.r = r;
  q.m.position.x = x;
  q.m.position.z = z;
  q.m.visible = true;
}
function updateNoiseRings(dt) {
  for (const q of noiseRings) {
    if (q.t <= 0) continue;
    q.t -= dt;
    const k = 1 - Math.max(0, q.t) / 0.7;
    q.m.scale.setScalar(Math.max(0.5, q.r * (0.15 + 0.85 * k)));
    q.m.material.opacity = 0.38 * (1 - k);
    if (q.t <= 0) q.m.visible = false;
  }
}

// ---- Player Character Construction & Held Weapons
const HAND_OFF = [0, 0.05, 0];
function wMesh(name) {
  const t = A.props[name];
  if (!t) return null;
  const g = new THREE.Group();
  if (t.lit) {
    const m = new THREE.Mesh(t.lit, MAT_LIT);
    m.castShadow = true;
    g.add(m);
  }
  if (t.glow) g.add(new THREE.Mesh(t.glow, MAT_GLOW));
  g.userData.len = (t.meta && t.meta.len) || 0.75;
  return g;
}

function makePlayer() {
  A.playerProto = buildPlayerProto(S.equip);
  const obj = A.hero ? SkeletonUtils.clone(A.playerProto) : A.playerProto.clone(true);
  const mixer = new THREE.AnimationMixer(obj);
  const acts = {};
  for (const c of A.playerClips || []) acts[c.name] = mixer.clipAction(c);
  if (acts.Idle) acts.Idle.play();
  if (acts.Run) acts.Run.setEffectiveWeight(0).play();
  if (acts.Walk) acts.Walk.setEffectiveWeight(0).play();

  const hand = obj.getObjectByName('Hand_R');
  const rifle = new THREE.Group();
  const muzzle = new THREE.Object3D();
  rifle.add(muzzle);
  if (hand) {
    obj.updateMatrixWorld(true);
    const q = new THREE.Quaternion();
    hand.getWorldQuaternion(q);
    rifle.quaternion.copy(q.invert());
    rifle.position.set(...HAND_OFF);
    hand.add(rifle);
  } else {
    obj.add(rifle);
  }
  const held = {};
  for (const [id, wd] of Object.entries(WDEF)) {
    if (wd.model && A.props[wd.model]) {
      const g = wMesh(wd.model);
      if (g) { held[id] = g; rifle.add(g); }
    }
  }
  rifle.userData.base = rifle.position.clone();
  muzzle.userData.base = muzzle.position.clone();

  const spot = new THREE.SpotLight(0xfff0cc, 175, 28, 0.54, 0.65, 1.35);
  spot.position.set(0, 1.45, 0.25);
  const tgt = new THREE.Object3D();
  tgt.position.set(0, 0.2, 11);
  obj.add(spot, tgt);
  spot.target = tgt;

  const spotCone = createFlashlightBeam();
  obj.add(spotCone);

  const flash = new THREE.PointLight(0xffb347, 0, 10, 2);
  flash.position.set(0, 1.3, 0.9);
  obj.add(flash);

  scene.add(obj);
  const blob = new THREE.Mesh(blobGeo, blobMat);
  blob.scale.set(1.5, 1, 1.5);
  blob.position.y = 0.03;
  scene.add(blob);

  return {
    obj, mixer, acts, rifle, held, muzzle, spot, spotCone, flash, blob, hand,
    skinned: !!A.hero, w: { Idle: 1, Walk: 0, Run: 0 }, act: null,
    x: 0, z: 3, yaw: 0, speed: 0, cd: 0, recoil: 0, flashT: 0, swingT: 1, r: 0.44, anim: 'Idle',
  };
}

function rebuildPlayer() {
  const st = player ? { x: player.x, z: player.z, yaw: player.yaw } : null;
  if (player) {
    if (player.mixer) player.mixer.uncacheRoot(player.obj);
    const seenSkel = new Set();
    player.obj.traverse((o) => {
      if (o.isSkinnedMesh && o.skeleton && !seenSkel.has(o.skeleton)) {
        seenSkel.add(o.skeleton);
        o.skeleton.dispose();
      }
    });
    scene.remove(player.obj);
    scene.remove(player.blob);
  }
  player = makePlayer();
  if (st) Object.assign(player, st);
  player.obj.position.set(player.x, 0, player.z);
  player.obj.rotation.y = player.yaw;
  player.blob.position.set(player.x, 0.03, player.z);
  setHeld();
}

function setHeld() {
  if (!player) return;
  const wId = S.tempTool || activeWeaponObj().id;
  for (const k of Object.keys(player.held)) player.held[k].visible = k === wId;
  const hm = player.held[wId];
  const wd = WDEF[wId] || WDEF.fists;
  const z = (hm && hm.userData.len) ? Math.max(0.32, hm.userData.len) : (wd.muzzle || 0.5);
  player.muzzle.position.set(0, 0.03, z);
}

function setPlayerAnim(p, name, ts = 1) {
  p.anim = name;
  if (p.acts[name]) p.acts[name].timeScale = ts;
}

function pAction(p, name, loop = false, ts = 1) {
  const a = p.acts[name];
  if (!p.skinned || !a) return;
  if (p.act && p.act.a === a && loop) return;
  if (p.act) p.act.a.stop();
  a.reset();
  a.enabled = true;
  a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
  a.clampWhenFinished = true;
  a.timeScale = ts;
  a.setEffectiveWeight(0);
  a.play();
  p.act = { name, a, t: 0, dur: a.getClip().duration / ts, loop };
}

function pActionEnd(p, name) {
  if (p.act && (!name || p.act.name === name) && p.act.loop) {
    p.act.loop = false;
    p.act.t = Math.max(p.act.t, p.act.dur - 0.14);
  }
}

function updatePlayerAnim(p, dt) {
  if (!p.skinned) return;
  let aw = 0;
  if (p.act) {
    p.act.t += dt;
    const { dur } = p.act;
    if (p.act.loop && p.act.t > dur) p.act.t -= dur;
    aw = Math.min(1, p.act.t / 0.07) * (p.act.loop ? 1 : Math.min(1, Math.max(0, (dur - p.act.t) / 0.14)));
    p.act.a.setEffectiveWeight(aw);
    if (!p.act.loop && p.act.t >= dur) {
      p.act.a.stop();
      p.act = null;
      aw = 0;
    }
  }
  for (const k of ['Idle', 'Walk', 'Run']) {
    if (!p.acts[k]) continue;
    const tgt = k === p.anim ? 1 : 0;
    p.w[k] += (tgt - p.w[k]) * Math.min(1, dt * 11);
    p.acts[k].setEffectiveWeight(p.w[k] * (1 - aw));
  }
}

// ---- Panels
function openPanel(fn, target = null) {
  P.fn = fn;
  P.target = target;
  S.search = null;
  $('panel').classList.add('show');
  renderPanel();
  sfx.uiOpen();
}
function closePanel() {
  P.fn = null;
  P.target = null;
  $('panel').classList.remove('show');
}
function renderPanel() {
  if (P.fn) $('pCard').innerHTML = P.fn();
}
function bindDelegatedTap(el, selector, handler) {
  let downEl = null, dx = 0, dy = 0, lastTouch = 0;
  el.addEventListener('pointerdown', (e) => {
    downEl = e.target.closest(selector);
    dx = e.clientX; dy = e.clientY;
  });
  el.addEventListener('pointerup', (e) => {
    const b = e.target.closest(selector);
    if (b && downEl === b && Math.hypot(e.clientX - dx, e.clientY - dy) < 16) {
      lastTouch = Date.now();
      downEl = null;
      e.preventDefault();
      handler(b, e);
    } else downEl = null;
  });
  el.addEventListener('click', (e) => {
    if (Date.now() - lastTouch < 400) return;
    const b = e.target.closest(selector);
    if (b) handler(b, e);
  });
}

$('panel').addEventListener('pointerdown', (e) => { if (e.target === $('panel')) closePanel(); });
bindDelegatedTap($('pCard'), '[data-a]', (b) => {
  if (b.disabled) return;
  unlockAudio();
  const f = PA[b.dataset.a];
  if (f) f(b.dataset.i, b.dataset.j);
  if (P.fn) renderPanel();
});
PA.close = () => closePanel();
PA.openJournal = () => openPanel(pJournalModal);

function onGearChanged() {
  rebuildPlayer();
  setHeld();
  renderSlots(selectWeaponSlot, useItem);
  updateHudVitals();
}

function onBaseChanged() {
  syncBaseMirror();
  rebuildBaseVisuals(addCollider);
  if (S.regionId === 'camp' && S.floorId === 'surface' && activeSpec) {
    rebuildPhysicsRegion(activeSpec, colliders, enterableBuildings, BASE_RUNTIME.walls);
    rebuildNavMeshForRegion(activeSpec, colliders, enterableBuildings, BASE_RUNTIME.walls);
  }
  updateHudVitals();
}

function spawnTimedWorldEvent() {
  const active = S.events.filter((e) => e.expiresH > S.totalH);
  if (active.length >= 2) return;
  const isConvoy = Math.random() < 0.45 && S.level >= 4;
  S.events.push({
    id: `ev_${Date.now()}`,
    templateId: isConvoy ? 'event_convoy' : 'event_airdrop',
    x: 46,
    y: isConvoy ? 62 : 28,
    seed: Math.floor(Math.random() * 90000),
    expiresH: S.totalH + 14,
  });
}

function setTravelLoading(on, label = '') {
  const el = $('travelLoad');
  if (!el) return;
  el.classList.toggle('show', on);
  const t = $('travelLoadText');
  if (t && label) t.textContent = label;
}

// ---- Travel & Floor Transitions
async function travelToRegion(regionId, mode = 'walk') {
  if (!S.running || S.sleep) return;
  captureRegionDelta();
  setTravelLoading(true, tr('جارٍ الانتقال للمنطقة...', 'Traveling...'));
  try {
    await new Promise((r) => setTimeout(r, 16));
    await awaitExtendedAssets();
    const ev = S.events.find((e) => e.id === regionId);
    const spec = getRegionSpec(regionId, 'surface', ev);
    const hours = mode === 'drive' ? (spec.travelHoursDrive || 0.5) : (spec.travelHoursWalk || 1.5);
    if (hours > 0) {
      advanceClock(hours);
      S.hunger = Math.max(15, S.hunger - CFG.hungerH * hours * 0.45);
      S.thirst = Math.max(15, S.thirst - CFG.thirstH * hours * 0.45);
    }
    S.buildMode = false;
    if (regionId !== 'camp') {
      S.raidActive = false;
      S.raidWaveLeft = 0;
    }
    cancelCombatTimers();
    clearTempVfx();
    invalidateVision();
    buildRegionWorld(regionId, 'surface', ev, player, sfx);
    applySky(S.clockH, spec, 'surface');
    resetCamFocus(player.x, player.z);
    const py = groundY(player.x, player.z);
    player.obj.position.set(player.x, py, player.z);
    player.blob.position.set(player.x, py + 0.03, player.z);
    renderBuildBar(onPlaceBuild, onRotateBuild, toggleBuildMode, selectBuildPiece);
    updateHudVitals();
    banner(spec[getLang()], 2200);
    saveGame(false, true);
  } finally {
    setTravelLoading(false);
  }
}

async function enterFloor(floorId) {
  const prevFloor = S.floorId;
  captureRegionDelta();
  setTravelLoading(true, tr('جارٍ الانتقال للطابق...', 'Entering floor...'));
  try {
    await new Promise((r) => setTimeout(r, 16));
    await awaitExtendedAssets();
    const spec = getRegionSpec(S.regionId, floorId);
    cancelCombatTimers();
    clearTempVfx();
    invalidateVision();
    buildRegionWorld(S.regionId, floorId, null, player, sfx);
    // When returning up to a parent floor/surface, spawn beside the portal we came from instead of the far region entrance!
    if (prevFloor !== 'surface' && spec.portals) {
      const retPortal = spec.portals.find((pt) => pt.targetFloor === prevFloor);
      if (retPortal && player) {
        player.x = retPortal.x;
        player.z = retPortal.z + 3.2;
        pushOut(player, player.r);
      }
    }
    applySky(S.clockH, spec, floorId);
    resetCamFocus(player.x, player.z);
    const py = groundY(player.x, player.z);
    player.obj.position.set(player.x, py, player.z);
    player.blob.position.set(player.x, py + 0.03, player.z);
    updateHudVitals();
    banner(spec[getLang()], 2200);
    saveGame(false, true);
  } finally {
    setTravelLoading(false);
  }
}

// ---- Consumables
function useItem(id) {
  const u = ITEM[id] && ITEM[id].use;
  if (!u || !S.running || S.sleep) return false;
  if (S.healT > 0) return false;
  if (!bagTake(id, 1)) {
    toast(tr(`نفد: ${itemName(id)}`, `Out of ${itemName(id)}`), 'bad');
    return false;
  }
  if (u.hunger) S.hunger = clamp(S.hunger + u.hunger, 0, 100);
  if (u.thirst) S.thirst = clamp(S.thirst + u.thirst, 0, 100);
  if (u.cureBleed) S.injuries.bleed = 0;
  if (u.cureInfect) S.injuries.infect = 0;
  if (u.cureSprain) S.injuries.sprain = 0;
  if (u.curePoison) S.injuries.poison = 0;
  if (u.buff) S.stewBuffT = u.buff;

  if (u.hp > 0) {
    S.healT = u.time || 0.7;
    S.healDur = S.healT;
    S.healAmt = u.hp;
    $('healBar').style.display = 'block';
    sfx.heal();
  } else if (u.hp < 0) {
    S.hp = Math.max(1, S.hp + u.hp);
    S.hurtT = 0.3;
    $('hurt').style.opacity = '1';
    sfx.hurt();
    toast(tr('طعام غير صالح! تضررت معدتك', 'Sickening food!'), 'bad');
  }
  if (u.hunger || u.thirst) sfx.eat();
  toast(itemName(id));
  renderSlots(selectWeaponSlot, useItem);
  updateHudVitals();
  return true;
}

// ---- Combat callbacks
const combatDeps = {
  damageZombieFn: (z, dmg, dx, dz, opts) => damageZombie(z, dmg, dx, dz, opts, {
    sfx,
    toast,
    addXpFn: (xp) => addXp(xp, toast, sfx),
    addDropFn: (id, n) => { const a = bagAdd(id, n); if (a > 0) toast(`+${a} ${itemName(id)}`); },
    onBossKill: (bz) => {
      if (!S.bossKillIds.includes(bz.type)) S.bossKillIds.push(bz.type);
      addContainer('police', bz.x, bz.z, 0.2, {
        dyn: true, respawn: false,
        fixed: bz.type === 'garage_boss'
          ? [{ t: 'item', id: 'bunker_card', n: 1 }, { t: 'item', id: 'engine_part', n: 3 }, { t: 'weapon', id: 'sledgehammer', dur: 140, max: 140 }]
          : [{ t: 'weapon', id: 'assault_rifle', dur: 95, max: 95 }, { t: 'item', id: 'ammo_rifle', n: 24 }, { t: 'item', id: 'medkit', n: 2 }],
      });
      toast(tr(`هزمت ${bz.def.ar}! سقطت غنيمة نادرة`, `Defeated ${bz.def.en}! Epic cache dropped`), 'rare');
    },
  }),
  damageAnimalFn: (w, dmg, dx, dz) => {
    S.quests.flags.hunted_game = 1;
    damageAnimal(w, dmg, dx, dz, { sfx, toast, addXpFn: (xp) => addXp(xp, toast, sfx) });
  },
  hurtPlayerFn: (dmg, kind) => applyIncomingPlayerDamage(dmg, kind, {
    addDecal, player, toast, sfx,
    onHurt: () => { $('hurt').style.opacity = '1'; if (P.fn) closePanel(); S.search = null; updateHudVitals(); },
    onDie: die,
  }),
  makeNoiseFn: (x, z, r, ring = true) => makeNoise(x, z, r, ring, spawnNoiseRing, sfx),
  pActionFn: pAction,
  sfx,
  toastFn: toast,
  onGearChanged,
};

// ---- Interaction & Gather Engine
function gatherPlan(n) {
  const nd = n.nd;
  if (nd.uses && n.uses <= 0) return { ok: false, why: tr('جاف حالياً. ارجع لاحقاً', 'Dry right now') };
  if (nd.needRope && !bagCount('rope')) return { ok: false, why: tr('تحتاج حبل بالشنطة', 'Needs Rope in bag') };
  if (nd.flat) return { ok: true, s: nd.flat.s, y: nd.flat.y, tool: null, tier: 'hands', sting: nd.flat.sting };
  const bt = bestToolFor(nd.cls);
  const sp = nd[bt.tier];
  if (!sp) {
    const nm = nd.cls === 'axe' ? tr('فأس', 'an Axe') : nd.cls === 'pick' ? tr('معول', 'a Pickaxe') : tr('سكين', 'a Knife');
    return { ok: false, why: tr(`تحتاج ${nm}`, `Needs ${nm}`) };
  }
  return { ok: true, s: sp.s, y: sp.y, tool: bt.item, tier: bt.tier };
}

function finishGather(q) {
  S.tempTool = null;
  setHeld();
  const n = q.n, g = q.plan, nd = n.nd;
  let any = false, full = false;
  for (const [id, lo, hi, ch] of g.y) {
    if (ch !== undefined && Math.random() >= ch) continue;
    const k = irand(lo, hi);
    const a = bagAdd(id, k);
    if (a > 0) { any = true; toast(`+${a} ${itemName(id)}`); }
    if (a < k) full = true;
  }
  if (!any && full) { toast(tr('الشنطة ممتلئة!', 'Bag is full!'), 'bad'); sfx.click(); return; }
  if (full) toast(tr('بقي جزء من الموارد لامتلاء الشنطة', 'Bag nearly full'), 'bad');
  sfx.pick();
  S.gathered++;
  addXp(5, toast, sfx);
  if (g.tool) wearEquipmentItem(g.tool, 1, toast, onGearChanged);
  if (g.sting && Math.random() < g.sting[0]) combatDeps.hurtPlayerFn(g.sting[1], 'bee');

  const ph = S.totalH;
  if (nd.uses) {
    n.uses--;
    if (n.nextH <= ph || n.nextH === 0) n.nextH = ph + nd.every;
    return;
  }
  if (nd.stages && n.st === 'full' && n.names.s2) {
    n.respH = ph + nd.resp * rand(0.9, 1.15);
    setRes(n, 's2'); flushRes(); burst(n.x, 0.8, n.z, 10, 0x9a9a96, 3, 3); return;
  }
  n.respH = ph + nd.resp * rand(0.9, 1.15);
  setRes(n, nd.tree && n.names.down ? 'down' : 'gone');
  for (const k of n.kids) { k.parentGone = true; setRes(k, 'gone'); }
  flushRes();
  if (nd.tree) { burst(n.x, 1.2, n.z, 14, 0x6b4a2b, 4, 3); sfx.crash(n.x, n.z); }
}

function openLootContext(title, items, cap, kind, ref, onAfter = null) {
  const ctx = { title, items, cap, kind, ref, onAfter };
  openPanel(() => pSplitContainer(ctx.title, ctx.items, ctx.cap, ctx.kind, ctx.ref), ctx);
}

function revealContainer(c) {
  c.revealed = true;
  if (!c.items) c.items = rollLoot(c, activeSpec ? 1 + (activeSpec.skulls || 0) * 0.12 : 1);
  sfx.open();
  if (c.kind !== 'corpse' && c.kind !== 'start') {
    S.looted++;
    addXp(14, toast, sfx);
    combatDeps.makeNoiseFn(c.x, c.z, 6, false);
  }
  const title = c.K[getLang()];
  openLootContext(title, c.items, Math.max(12, c.items.length), 'loot', c, () => {
    if (c.kind === 'corpse') removeContainer(c);
    else setLooted(c, true);
  });
}

function nearestAct() {
  if (!player) return null;
  let best = null, bd = 1e9;
  const test = (kind, ref, x, z, r) => {
    const d = Math.hypot(x - player.x, z - player.z);
    if (d < r) {
      const sc = d - Math.min(r, 1.4);
      if (sc < bd) { bd = sc; best = { kind, ref }; }
    }
  };

  if (S.regionId === 'palm_wadi' && !S.companion.rescued && dogRuntime.active) {
    test('rescue_dog', dogRuntime, dogRuntime.x, dogRuntime.z, 2.8);
  }

  for (const s of WORLD_SITES) test(s.kind, s, s.x, s.z, s.r);
  if (S.regionId === 'camp' && S.floorId === 'surface') {
    for (const s of BASE_RUNTIME.sites) test(s.kind, s, s.x, s.z, s.r);
    if (S.buildMode) {
      for (const wObj of BASE_RUNTIME.walls) test('base_wall', wObj, wObj.wx, wObj.wz, 2.2);
    }
  }

  for (const b of enterableBuildings) {
    for (const d of b.doors || []) {
      if (!d.broken) test('door', d, d.wx, d.wz, 2.0);
    }
    for (const w of b.windows || []) {
      test('window', w, w.wx, w.wz, 1.9);
    }
    for (const cw of b.crackedWalls || []) {
      if (!cw.broken) test('cracked', cw, cw.wx, cw.wz, 2.2);
    }
  }

  for (const c of containers) {
    if (!c.looted && !c.locked && (!c.obj || c.obj.visible)) test('cont', c, c.x, c.z, c.sr);
  }
  for (const n of RES) {
    if ((n.st === 'full' || n.st === 's2') && !n.parentGone) test('res', n, n.x, n.z, n.rr);
  }

  return best;
}

function actLabel(a) {
  switch (a.kind) {
    case 'rescue_dog': return [tr('إنقاذ الكلب الجريح', 'Rescue Injured Dog'), tr('1 ضمادة + 1 لحم/معلبات', '1 Bandage + 1 Meat')];
    case 'exit': return [tr('خروج لخريطة العالم', 'Open World Map'), a.ref.exit[getLang() === 'ar' ? 'labelAr' : 'labelEn']];
    case 'portal': return [a.ref.portal[getLang() === 'ar' ? 'labelAr' : 'labelEn'], tr('انتقال لطابق جديد', 'Floor transition')];
    case 'note': return [tr('اقرأ المذكرة', 'Read Note'), tr('معلومات ناجٍ', 'Survivor Intel')];
    case 'door': {
      const d = a.ref;
      if (d.lock === 'bunker_card') return [tr('فتح ببطاقة المخبأ', 'Unlock with Card'), bagCount('bunker_card') ? tr('جاهز ✓', 'Card ready ✓') : tr('تحتاج بطاقة المخبأ', 'Needs Bunker Card')];
      if (d.lock) {
        const hasBreach = !!bestToolFor('breach').item;
        return [hasBreach ? tr('خلع صامت بالعتلة', 'Pry quietly (Crowbar)') : tr(`كسر الباب صاخباً (${d.hp}/4)`, `Bash Door (${d.hp}/4)`), hasBreach ? tr('صامت (2ث)', 'Quiet pry') : tr('يجلب الزومبي!', 'Loud!')];
      }
      return [d.open ? tr('أغلق الباب', 'Close Door') : tr('افتح الباب', 'Open Door'), tr('تحكم فوري', 'Toggle')];
    }
    case 'window': {
      const w = a.ref;
      return w.barricaded ? [tr('نافذة محصنة', 'Barricaded Window'), ''] : [tr('اقفز عبر النافذة', 'Vault Window'), tr('عبور سريع', 'Quick hop')];
    }
    case 'cracked': {
      const tool = bestToolFor('breach');
      const hasSledge = tool.item && tool.item.id === 'sledgehammer';
      return [tr('اهدم الجدار المتصدع', 'Smash Cracked Wall'), hasSledge ? tr('بالمطرقة الثقيلة ✓', 'With Sledgehammer ✓') : tr('تحتاج مطرقة ثقيلة', 'Needs Sledgehammer')];
    }
    case 'cont': {
      const c = a.ref;
      return [c.revealed ? tr(`افتح ${c.K[getLang()]}`, `Open ${c.K.en}`) : tr(`فتّش ${c.K[getLang()]}`, `Search ${c.K.en}`), ''];
    }
    case 'res': {
      const n = a.ref, g = gatherPlan(n);
      const vb = n.nd.vb[getLang() === 'ar' ? 0 : 1];
      return [`${vb} ${n.nd[getLang()]}`, g.ok ? `${g.s.toFixed(1)}${tr('ث', 's')}` : g.why];
    }
    case 'base_door': return [a.ref.door.w.open ? tr('أغلق باب القاعدة', 'Close Gate') : tr('افتح باب القاعدة', 'Open Gate'), ''];
    case 'base_wall': return [tr(`إدارة الجدار (م${a.ref.w.tier})`, `Manage Wall (T${a.ref.w.tier})`), tr('ترقية أو هدم 50%', 'Upgrade / Demolish')];
    case 'base_chest': return [a.ref.chest.label || tr('صندوق التخزين', 'Chest'), `${a.ref.chest.items.length}/${chestCapacity(a.ref.chest.kind)}`];
    case 'fire': return [tr('نار المخيم', 'Campfire'), ''];
    case 'bench': return [tr('الورشة الرئيسية', 'Workbench'), ''];
    case 'tent': return [tr('الخيمة', 'Tent'), ''];
    case 'oven': case 'carpentry': case 'smelter': case 'chem': return [tr('افتح الصناعة', 'Open Craft Bench'), ''];
    case 'barrel': case 'rain': {
      const obj = a.ref.st || a.ref.rc;
      return [tr('اسحب ماء نظيف/مطر', 'Collect Water'), `${obj.water || 0}`];
    }
    case 'garden': {
      const gd = a.ref.garden;
      if (!gd.crop) return [tr('ازرع بذوراً', 'Plant Wild Seeds'), bagCount('seed_wild') ? tr('جاهز ✓', 'Ready ✓') : tr('تحتاج بذور زراعية', 'Needs Wild Seeds')];
      return S.totalH >= gd.readyH ? [tr('احصد المحصول', 'Harvest Crops'), tr('جاهز ✓', 'Ready ✓')] : [tr('حوض زراعة', 'Growing...'), `${Math.ceil(gd.readyH - S.totalH)}h`];
    }
    case 'dog_house': return [tr('بيت الكلب', 'Dog House'), S.companion.name];
    case 'project_pickup': return [tr('مشروع البيك أب', 'Pickup Project'), `${S.projects.pickup.stage}/2`];
    case 'project_radio': return [tr('برج اللاسلكي', 'Radio Tower'), S.projects.radio.stage ? tr('نشط', 'Active') : tr('معطل', 'Broken')];
  }
  return ['', ''];
}

function openBaseWallModal(wObj) {
  P.target = wObj;
  openPanel(() => {
    const w = wObj.w;
    const canUpg = w.tier < 3;
    return `<h2>${tr(`جدار دفاعي — المستوى ${w.tier}`, `Defensive Wall — Tier ${w.tier}`)}</h2>
      <div class="sub">${tr(`المتانة: ${Math.ceil(w.hp)}/${w.maxHp}`, `Integrity: ${Math.ceil(w.hp)}/${w.maxHp}`)}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
        ${canUpg ? `<button class="cbtn go" data-a="upgWall">${tr(`ترقية للمستوى ${w.tier + 1}`, `Upgrade to Tier ${w.tier + 1}`)}</button>` : ''}
        <button class="cbtn" data-a="demoWall" style="color:#ff8a7a;">${tr('هدم (استرجاع 50%)', 'Demolish (50% refund)')}</button>
      </div>
      <div class="cardfoot"><button class="cbtn" data-a="close">${tr('إغلاق', 'Close')}</button></div>`;
  }, wObj);
}
PA.upgWall = () => {
  if (P.target && upgradeWallAt(P.target, addCollider, toast, sfx)) {
    if (activeSpec) { rebuildPhysicsRegion(activeSpec, colliders, enterableBuildings, BASE_RUNTIME.walls); rebuildNavMeshForRegion(activeSpec, colliders, enterableBuildings, BASE_RUNTIME.walls); }
    closePanel();
  } else toast(tr('المواد غير كافية للترقية', 'Not enough materials'), 'bad');
};
PA.demoWall = () => {
  if (P.target && demolishWallAt(P.target, addCollider, toast, sfx)) {
    if (activeSpec) { rebuildPhysicsRegion(activeSpec, colliders, enterableBuildings, BASE_RUNTIME.walls); rebuildNavMeshForRegion(activeSpec, colliders, enterableBuildings, BASE_RUNTIME.walls); }
    closePanel();
  }
};

function doAct() {
  if (!S.running || S.over || S.sleep || P.fn || !S.act) return;
  const a = S.act;
  unlockAudio();

  switch (a.kind) {
    case 'rescue_dog':
      if (rescueCompanionDog(toast, sfx, (xp) => addXp(xp, toast, sfx), player)) updateHudVitals();
      break;
    case 'exit':
      openPanel(pWorldMap);
      break;
    case 'portal': {
      const pt = a.ref.portal;
      if (pt.targetFloor === 'bunker_f2' && bagCount('bunker_card') <= 0) {
        toast(tr('تحتاج بطاقة المخبأ العسكري للنزول للطابق الثاني', 'Needs Bunker Access Card'), 'bad');
        break;
      }
      enterFloor(pt.targetFloor);
      break;
    }
    case 'note': {
      const nId = a.ref.note.id;
      if (!S.quests.notesRead.includes(nId)) S.quests.notesRead.push(nId);
      if (a.ref.mesh) a.ref.mesh.visible = false;
      const idx = WORLD_SITES.indexOf(a.ref);
      if (idx >= 0) WORLD_SITES.splice(idx, 1);
      sfx.pick();
      setJournalTab('notes');
      openPanel(pJournalModal);
      break;
    }
    case 'door': {
      const d = a.ref;
      if (!d.lock) {
        toggleDoor(d);
        if (d.open) { sfx.door(); S.quests.flags.opened_interior_room = 1; }
        else sfx.doorClose();
      } else if (d.lock === 'bunker_card') {
        if (bagCount('bunker_card') > 0) {
          d.lock = null;
          toggleDoor(d, true);
          sfx.door();
          S.quests.flags.opened_interior_room = 1;
          toast(tr('انفتح الباب ببطاقة المخبأ!', 'Bunker door unlocked!'), 'rare');
        } else {
          toast(tr('مقفل ببطاقة المخبأ العسكري', 'Locked: Needs Bunker Card'), 'bad');
        }
      } else {
        const br = bestToolFor('breach');
        if (br.item) {
          S.tempTool = br.item.id;
          setHeld();
          S.search = { door: d, tool: br.item, prog: 0, need: 1.8 };
        } else {
          d.hp--;
          sfx.bashDoor();
          combatDeps.makeNoiseFn(d.wx, d.wz, 28, true);
          if (d.hp <= 0) {
            breakDoor(d);
            S.quests.flags.opened_interior_room = 1;
            toast(tr('كسرت الباب عنوة! انتبه من الضجيج', 'Bashed door open! Watch out for noise'), 'bad');
          }
        }
      }
      break;
    }
    case 'window':
      if (!a.ref.barricaded) {
        vaultWindow(a.ref, player);
        sfx.dodge();
        S.quests.flags.opened_interior_room = 1;
      }
      break;
    case 'cracked': {
      const br = bestToolFor('breach');
      if (br.item && br.item.id === 'sledgehammer') {
        breachCrackedWall(a.ref);
        wearEquipmentItem(br.item, 3, toast, onGearChanged);
        burst(a.ref.wx, 1.2, a.ref.wz, 24, 0x8f7a5e, 5, 4);
        sfx.boom(a.ref.wx, a.ref.wz);
        S.quests.flags.opened_interior_room = 1;
        toast(tr('هدمت الجدار وكشفت الغرفة السرية!', 'Breached cracked wall!'), 'rare');
      } else {
        toast(tr('تحتاج مطرقة ثقيلة لهدم هذا الجدار', 'Requires a Sledgehammer'), 'bad');
      }
      break;
    }
    case 'cont': {
      const c = a.ref;
      if (c.revealed) revealContainer(c);
      else S.search = { c, prog: 0 };
      break;
    }
    case 'res': {
      const n = a.ref, g = gatherPlan(n);
      if (!g.ok) { toast(g.why, 'bad'); sfx.click(); break; }
      if (g.tool) { S.tempTool = g.tool.id; setHeld(); }
      S.search = { n, prog: 0, need: g.s, plan: g, hitT: 0.12 };
      break;
    }
    case 'base_door':
      toggleBaseDoor(a.ref.door);
      sfx.door();
      break;
    case 'base_wall':
      openBaseWallModal(a.ref);
      break;
    case 'base_chest': {
      const ch = a.ref.chest;
      openLootContext(ch.label || tr('صندوق القاعدة', 'Chest'), ch.items, chestCapacity(ch.kind), 'base_chest', ch);
      break;
    }
    case 'fire': openPanel(pFireSite); break;
    case 'bench': openPanel(pBenchSite); break;
    case 'tent': openPanel(pTentSite); break;
    case 'oven': case 'carpentry': case 'smelter': case 'chem':
      setJournalTab('craft');
      openPanel(pJournalModal);
      break;
    case 'barrel': case 'rain': {
      const obj = a.ref.st || a.ref.rc;
      if ((obj.water || 0) <= 0) { toast(tr('فارغ حالياً', 'Empty right now'), 'bad'); break; }
      const waterId = a.kind === 'rain' ? 'water_clean' : 'water_dirty';
      if (bagAdd(waterId, 1) > 0) {
        obj.water--;
        sfx.pick();
        toast(`+1 ${itemName(waterId)}`);
        updateHudVitals();
      } else toast(tr('الشنطة ممتلئة', 'Bag is full'), 'bad');
      break;
    }
    case 'garden': {
      const gd = a.ref.garden;
      if (!gd.crop) {
        if (bagTake('seed_wild', 1) > 0) {
          gd.crop = Math.random() < 0.5 ? 'herb' : 'berries';
          gd.plantedH = S.totalH;
          gd.readyH = S.totalH + 12;
          sfx.dig(player.x, player.z);
          toast(tr('زرعت الحوض! ينضج خلال 12 ساعة', 'Planted! Ready in 12h'), 'rare');
        } else toast(tr('تحتاج بذور زراعية من الأعشاب والتوت', 'Needs Wild Seeds'), 'bad');
      } else if (S.totalH >= gd.readyH) {
        bagAdd(gd.crop, 3);
        bagAdd('seed_wild', 1);
        gd.crop = null;
        sfx.pick();
        toast(tr('حصدت المحصول!', 'Harvested crops!'), 'rare');
      }
      break;
    }
    case 'dog_house': openPanel(pDogHouse); break;
    case 'project_pickup': openPanel(pPickupProject); break;
    case 'project_radio': openPanel(pRadioProject); break;
  }
}

function updateSearch(dt) {
  const q = S.search, bar = $('search');
  if (!q) { bar.style.display = 'none'; return; }
  const tx = q.c ? q.c.x : q.n ? q.n.x : q.door.wx;
  const tz = q.c ? q.c.z : q.n ? q.n.z : q.door.wz;
  if (player.speed > 0.35 || Math.hypot(tx - player.x, tz - player.z) > 4.6) {
    S.search = null;
    S.tempTool = null;
    setHeld();
    bar.style.display = 'none';
    return;
  }
  q.prog += dt;
  if (q.n) {
    q.hitT -= dt;
    if (q.hitT <= 0) {
      q.hitT = 0.55;
      const f = sfx[q.n.nd.snd];
      if (f) f(q.n.x, q.n.z);
      burst(q.n.x, 0.8, q.n.z, 4, 0x9a8868, 2.2, 2);
      if (q.n.nd.noise) combatDeps.makeNoiseFn(q.n.x, q.n.z, q.n.nd.noise, false);
    }
  } else if (q.door) {
    S.tickT -= dt;
    if (S.tickT <= 0) { S.tickT = 0.45; sfx.pry(); }
  } else {
    S.tickT -= dt;
    if (S.tickT <= 0) { S.tickT = 0.28; sfx.tick(); }
  }
  const need = q.c ? q.c.K.need : q.need;
  bar.style.display = 'block';
  $('searchLabel').textContent = q.door ? tr('خلع الباب بالعتلة...', 'Prying door...') : q.n ? `${q.n.nd[getLang()]}...` : tr('تفتيش...', 'Searching...');
  $('searchFill').style.transform = `scaleX(${clamp(q.prog / need, 0, 1)})`;

  if (q.prog >= need) {
    S.search = null;
    S.tempTool = null;
    setHeld();
    bar.style.display = 'none';
    if (q.door) {
      q.door.lock = null;
      toggleDoor(q.door, true);
      wearEquipmentItem(q.tool, 1, toast, onGearChanged);
      sfx.door();
      S.quests.flags.opened_interior_room = 1;
      toast(tr('فتحت الباب بالعتلة بصمت!', 'Pried door open silently!'), 'rare');
    } else if (q.c) {
      revealContainer(q.c);
    } else {
      finishGather(q);
    }
  }
}

// ---- Clock, Needs, Sleep, Death, Respawn
function advanceClock(hours, syncPlay = true) {
  S.totalH += hours;
  if (syncPlay) S.play += hours * (DAY_LEN / 24);
  S.clockH = (S.startH + S.totalH) % 24;
  const ph = phaseOf(S.clockH);
  if (ph !== S.phase) {
    S.phase = ph;
    if (!S.sleep) {
      banner(T().phaseMsg[ph], 2600);
      if (ph === 'dawn') { sfx.dawn(); saveGame(); }
      else if (ph === 'dusk' || ph === 'night') sfx.dusk();
    }
  }
  S.day = Math.max(1, Math.floor((S.startH + S.totalH - 5 + 24) / 24));
  applySky(S.clockH, activeSpec, S.floorId);
}

function updateNeeds(dt, hours) {
  const sl = S.sleep ? CFG.sleepDrain : 1;
  S.hunger = clamp(S.hunger - CFG.hungerH * hours * sl, 0, 100);
  S.thirst = clamp(S.thirst - CFG.thirstH * hours * sl, 0, 100);
  const tent = S.baseGrid.stations.find((q) => q.kind === 'tent');
  S.energy = S.sleep
    ? clamp(S.energy + CFG.sleepGain * (tent && tent.level >= 2 ? 1.3 : 1) * hours, 0, 100)
    : clamp(S.energy - CFG.energyH * hours, 0, 100);

  let d = 0;
  if (S.hunger <= 0) d += CFG.starve;
  if (S.thirst <= 0) d += CFG.dehydrate;
  if (S.energy <= 0) d += CFG.exhaust;
  if (S.sleep) { S.hp = Math.min(S.maxHp, S.hp + CFG.sleepHp * hours); d = 0; }
  if (d > 0 && !S.over) {
    S.hp = Math.max(0, S.hp - d * dt);
    S.lastHurt = S.thirst <= 0 && S.hunger <= 0 ? 'starve_thirst' : S.thirst <= 0 ? 'thirst' : S.hunger <= 0 ? 'starve' : 'exhaust';
    // loud, repeating warning: an empty stomach or bottle is draining your life right now
    S.needWarnT = (S.needWarnT || 0) - dt;
    if (S.needWarnT <= 0) {
      S.needWarnT = S.hp < 30 ? 12 : 25;
      const what = S.thirst <= 0 && S.hunger <= 0 ? tr('الجوع والعطش', 'hunger and thirst') : S.thirst <= 0 ? tr('العطش', 'thirst') : S.hunger <= 0 ? tr('الجوع', 'hunger') : tr('التعب', 'exhaustion');
      const fix = S.thirst <= 0 ? tr('اشرب ماء', 'drink water') : S.hunger <= 0 ? tr('كل أي شيء', 'eat something') : tr('نم في الخيمة', 'sleep in the tent');
      banner(tr(`⚠️ صحتك تنزل من ${what}! ${fix} الحين`, `⚠️ You're dying of ${what}! ${fix} now`), 4500);
      sfx.hurt();
    }
    if (S.hp <= 0) die();
  } else if (!S.over && (S.hunger < 15 || S.thirst < 15) && !S.lowNeedWarned) {
    S.lowNeedWarned = true;
    toast(S.thirst < 15 ? tr('عطشان! إذا خلص الماء تبدأ صحتك تنزل', 'Thirsty! At zero your health starts dropping') : tr('جوعان! إذا خلص الأكل تبدأ صحتك تنزل', 'Hungry! At zero your health starts dropping'), 'bad');
  } else if (S.hunger > 30 && S.thirst > 30) S.lowNeedWarned = false;
  const f = S.baseGrid.stations.find((q) => q.kind === 'campfire');
  if (f && f.built && f.fuel > 0) {
    f.fuel = Math.max(0, f.fuel - hours);
    if (S.regionId === 'camp' && Math.hypot(player.x, player.z) < 4.5 && S.hp < S.maxHp && S.hunger > 15 && S.thirst > 15 && !S.sleep) {
      S.hp = Math.min(S.maxHp, S.hp + CFG.fireHeal * dt);
    }
  }
  syncBaseMirror();
}

const fadeEl = document.createElement('div');
fadeEl.style.cssText = 'position:fixed;inset:0;z-index:8;background:#02040a;opacity:0;pointer-events:none;transition:opacity .5s;display:flex;align-items:center;justify-content:center;font-size:22px;color:#9fb4d8;';
document.body.appendChild(fadeEl);

function startSleep() {
  if (S.raidActive || zombies.some((z) => (z.state === 'chase' || z.state === 'attack') && Math.hypot(z.x - player.x, z.z - player.z) < 28)) {
    toast(tr('لا يمكنك النوم والخطر قريب!', 'Cannot sleep with danger close!'), 'bad');
    return;
  }
  if (S.energy >= 78) { toast(tr('لست متعباً الآن', 'Not tired right now'), 'bad'); return; }
  closePanel();
  const night = S.phase === 'night' || S.phase === 'dusk';
  const target = night ? clamp((6.5 - S.clockH + 24) % 24, 2, 10) : clamp((100 - S.energy) / CFG.sleepGain, 2, 5);
  S.sleep = { left: target, total: target };
  fadeEl.textContent = tr('نوم واستراحة...', 'Sleeping...');
  fadeEl.style.opacity = '1';
}

function die() {
  if (S.over) return;
  S.over = true;
  S.running = false;
  S.deaths++;
  sfx.pdie();
  closePanel();
  S.search = null;

  // Drop player bag & gear into a corpse bag in the active region
  const items = [...S.bag];
  for (const k of ['primary', 'secondary', 'head', 'armor', 'pack']) {
    if (S.equip[k]) { items.push(S.equip[k]); S.equip[k] = null; }
  }
  if (items.length) {
    const c = addContainer('corpse', player.x, player.z, 0.4, { dyn: true, respawn: false, fixed: items });
    if (c) c.expH = S.totalH + CFG.corpseH;
  }
  S.bag.length = 0;
  getBagCapacity();
  captureRegionDelta();

  let best = S.day;
  try {
    best = Math.max(S.day, parseInt(localStorage.getItem('gw3dBest') || '0', 10) || 0);
    localStorage.setItem('gw3dBest', String(best));
  } catch (e) { /* blocked */ }
  const st = T().stats;
  $('overStats').innerHTML = `<div><b>${S.day}</b>${st.days}</div><div><b>${S.level}</b>${st.lvl}</div><div><b>${S.kills}</b>${st.kills}</div><div><b>${S.looted}</b>${st.loot}</div><div><b>${best}</b>${st.best}</div>`;
  const CAUSE = {
    starve_thirst: tr('مت من الجوع والعطش', 'You died of hunger and thirst'), thirst: tr('مت من العطش', 'You died of thirst'), starve: tr('مت من الجوع', 'You died of hunger'),
    exhaust: tr('مت من التعب، ما نمت', 'You died of exhaustion'), bleed: tr('نزفت لين مت', 'You bled out'), gas: tr('خنقك الغاز السام', 'Toxic gas killed you'),
    grab: tr('زومبي مسكك وعضّك', 'A zombie grabbed and bit you'), walker: tr('قتلك زومبي', 'A zombie killed you'), runner: tr('قتلك زومبي عدّاء', 'A runner killed you'),
    brute: tr('سحقك زومبي ضخم', 'A brute crushed you'), stalker: tr('قتلك متربص الليل', 'A night stalker killed you'), wolf: tr('افترسك ذيب', 'A wolf killed you'),
  };
  const cause = CAUSE[S.lastHurt] || tr('قتلك زومبي', 'A zombie killed you');
  const tip = /starve|thirst/.test(S.lastHurt || '') ? tr('نصيحة: لما تصير أيقونة الأكل أو الماء حمرا، كل واشرب قبل لا تخلص.', 'Tip: when the food or water icon turns red, eat and drink before it empties.') : '';
  $('overNote').innerHTML = `<b style="color:#ff8a7a;font-size:1.15em">${cause}</b><br>${tip ? tip + '<br>' : ''}${tr('أغراضك بقيت في شنطة بمكان سقوطك. قاعدتك وصناديقك في المخيم سليمة تماماً!', 'Your dropped gear remains in a bag where you fell. Base & chests are 100% safe.')}`;
  saveGame(false, true);
  $('over').classList.remove('hidden');
}

function respawn() {
  S.over = false;
  S.hp = Math.round(S.maxHp * 0.65);
  S.stamina = 100;
  S.hunger = Math.max(S.hunger, 65);
  S.thirst = Math.max(S.thirst, 65);
  S.energy = Math.max(S.energy, 70);
  S.injuries = { bleed: 0, infect: 0, sprain: 0, poison: 0 };
  if (!S.equip.primary) S.equip.primary = { t: 'weapon', id: 'stick', n: 1, dur: WDEF.stick.dur, max: WDEF.stick.dur };
  S.running = true;
  $('over').classList.add('hidden');
  travelToRegion('camp', 'walk');
}

// ---- Save & Load
function saveGame(manual = false, force = false) {
  if (!player || (!S.running && !S.over) || S.sleep) return false;
  if (!force && S.running && zombies.some((z) => z.state === 'chase' || z.state === 'attack')) {
    if (manual) toast(tr('لا يمكن الحفظ أثناء المطاردة', 'Cannot save while pursued'), 'bad');
    return false;
  }
  try {
    const snap = createSaveSnapshot(player, captureRegionDelta);
    localStorage.setItem(SAVE_KEY, JSON.stringify(snap));
    S.saveT = CFG.autosave;
    if (manual) { toast(tr('تم الحفظ بنجاح', 'Game saved'), 'rare'); sfx.pick(); }
    return true;
  } catch (e) {
    if (manual) toast(tr('تعذر الحفظ', 'Save failed'), 'bad');
    return false;
  }
}

async function loadGame() {
  let raw;
  try { raw = JSON.parse(rawSave()); } catch (e) { return false; }
  const sv = normalizeSaveData(migrateLegacySave(raw));
  if (!sv) return false;

  resetStateValues();
  Object.assign(S, sv.stats || {});
  S.xp = sv.player.xp || 0;
  S.level = sv.player.level || 1;
  S.skillPoints = sv.player.skillPoints || 0;
  S.perks = sv.player.perks || [];
  S.blueprints = sv.player.blueprints || S.blueprints;
  S.maxHp = sv.player.maxHp ?? 100;
  S.hp = sv.player.hp ?? S.maxHp;
  S.stamina = sv.player.stamina ?? 100;
  S.hunger = sv.player.hunger ?? 80;
  S.thirst = sv.player.thirst ?? 75;
  S.energy = sv.player.energy ?? 90;
  S.stewBuffT = sv.player.stewBuffT || 0;
  S.injuries = sv.player.injuries || S.injuries;
  S.bag = sv.player.bag || [];
  S.equip = sv.player.equip || S.equip;
  S.activeHand = sv.player.activeHand || 'primary';
  S.toolbelt = sv.player.toolbelt || S.toolbelt;
  S.unlockedRegions = sv.unlockedRegions || S.unlockedRegions;
  S.baseGrid = sv.baseGrid || S.baseGrid;
  S.projects = sv.projects || S.projects;
  S.companion = sv.companion || S.companion;
  S.quests = sv.quests || S.quests;
  S.regionDeltas = sv.regionDeltas || {};
  S.events = (sv.worldEvents || []).filter((e) => e.expiresH > ((sv.clock && sv.clock.totalH) || 0));
  S.totalH = (sv.clock && sv.clock.totalH) || 0;
  S.startH = (sv.clock && sv.clock.startH) ?? START_H;
  S.play = (sv.clock && sv.clock.play) || 0;
  S.sleptDay = (sv.clock && sv.clock.sleptDay) || 0;
  S.raidNextDay = (sv.clock && sv.clock.raidNextDay) || CFG.raidIntervalDays;
  S.raidActive = !!(sv.clock && sv.clock.raidActive);
  S.raidWaveLeft = (sv.clock && sv.clock.raidWaveLeft) || 0;
  S.raidKills = (sv.clock && sv.clock.raidKills) || 0;
  if (sv.weather) S.weather = { ...S.weather, ...sv.weather };

  // Prevent double-death softlock if player closed tab while on death screen
  let deadOnLoad = false;
  if (S.hp <= 0) {
    deadOnLoad = true;
    S.hp = Math.round(S.maxHp * 0.65);
    S.hunger = Math.max(S.hunger, 65);
    S.thirst = Math.max(S.thirst, 65);
    S.energy = Math.max(S.energy, 70);
    S.injuries = { bleed: 0, infect: 0, sprain: 0, poison: 0 };
    if (!S.equip.primary) S.equip.primary = { t: 'weapon', id: 'stick', n: 1, dur: WDEF.stick.dur, max: WDEF.stick.dur };
    S.raidActive = false;
    S.raidWaveLeft = 0;
  }

  const awayMin = Math.max(0, (Date.now() - (sv.savedAt || Date.now())) / 60000);
  const credit = Math.min(6, awayMin * 0.2);
  if (credit >= 0.05) applyAwayCredit(credit);

  S.clockH = (S.startH + S.totalH) % 24;
  S.phase = phaseOf(S.clockH);
  S.day = Math.max(1, Math.floor((S.startH + S.totalH - 5 + 24) / 24));
  getBagCapacity();
  syncBaseMirror();

  const targetRegion = deadOnLoad ? 'camp' : (sv.activeRegion || 'camp');
  const targetFloor = deadOnLoad ? 'surface' : (sv.activeFloor || 'surface');
  if (targetRegion !== 'camp') await awaitExtendedAssets();
  buildRegionWorld(targetRegion, targetFloor, S.events.find((e) => e.id === targetRegion), player, sfx);
  if (!deadOnLoad && sv.player.x != null) {
    player.x = sv.player.x;
    player.z = sv.player.z;
    player.yaw = sv.player.yaw || 0;
    pushOut(player, player.r);
  }
  applySky(S.clockH, activeSpec, targetFloor);
  onGearChanged();
  resetCamFocus(player.x, player.z);
  return true;
}

// ---- Build Mode Helpers
function toggleBuildMode() {
  if (S.regionId !== 'camp' || S.floorId !== 'surface') return;
  S.buildMode = !S.buildMode;
  // phones: the piece gets its own cursor, steered with the right side of the screen
  S.buildCur = S.buildMode && IS_TOUCH_ENV && player ? { x: player.x + input.ax * 3, z: player.z + input.az * 3 } : null;
  input.bx = 0; input.bz = 0;
  if (S.buildMode && IS_TOUCH_ENV && !S.buildHintShown) { S.buildHintShown = true; toast(tr('حرّك القطعة بإصبعك على يمين الشاشة، ودوّرها بزر التدوير', 'Steer the piece with your finger on the right side; rotate with the button'), 'good'); }
  renderBuildBar(onPlaceBuild, onRotateBuild, toggleBuildMode, selectBuildPiece);
  updateHudVitals();
}
function onPlaceBuild() {
  if (placeBuildPiece(player, input, addCollider, toast, sfx) && activeSpec) {
    rebuildPhysicsRegion(activeSpec, colliders, enterableBuildings, BASE_RUNTIME.walls);
    rebuildNavMeshForRegion(activeSpec, colliders, enterableBuildings, BASE_RUNTIME.walls);
  }
  renderBuildBar(onPlaceBuild, onRotateBuild, toggleBuildMode, selectBuildPiece);
  updateHudVitals();
}
function onRotateBuild() {
  S.buildRot = (S.buildRot + 1) % 4;
  sfx.click();
}
function selectBuildPiece(id) {
  S.buildPiece = id;
  sfx.click();
}

function selectWeaponSlot(slotName) {
  if (!S.equip[slotName]) return;
  S.activeHand = slotName;
  setHeld();
  renderSlots(selectWeaponSlot, useItem);
  sfx.click();
}

// ---- stealth takedown: crouch, get beside or behind a zombie that hasn't noticed you, and finish it silently
const TD_STATES = { idle: 1, wander: 1, investigate: 1 };
function takedownTarget() {
  if (!player || !S.crouching || S.grab || S.buildMode || P.fn) return null;
  let best = null, bd = 9;
  for (const z of zombies) {
    if (!TD_STATES[z.state] || z.staggerT > 0 || z.hiddenInRoom || z.raider) continue;
    const dx = player.x - z.x, dz = player.z - z.z, d = Math.hypot(dx, dz);
    if (d > 1.9 + z.r || d < 0.01) continue;
    const front = (Math.sin(z.yaw) * dx + Math.cos(z.yaw) * dz) / d; // 1 = right in front of its eyes
    if (front > 0.3) continue;
    if (d < bd) { bd = d; best = z; }
  }
  return best;
}
function doTakedown(z) {
  if (!z || z.state === 'dead') return false;
  const dx = z.x - player.x, dz = z.z - player.z, d = Math.hypot(dx, dz) || 1;
  // step in right behind it
  player.x = z.x - (dx / d) * (z.r + player.r + 0.15);
  player.z = z.z - (dz / d) * (z.r + player.r + 0.15);
  input.ax = dx / d; input.az = dz / d; input.aimAt = S.t;
  player.yaw = Math.atan2(dx, dz);
  pAction(player, 'Swing', false, 1.25);
  const w = activeWeaponObj(), wd = WDEF[w.id] || { dmg: 2 };
  const big = z.def.boss || z.def.charger;
  const dmg = big ? wd.dmg * 5 + 10 : z.hp + 50;
  combatDeps.damageZombieFn(z, dmg, dx, dz, { crit: true, silent: true, knock: 0.15 });
  if (big && z.state !== 'dead') { z.stunT = 3; z.state = 'stunned'; }
  sfx.swing(); if (sfx.thud) sfx.thud(z.x, z.z);
  S.hitStop = 0.13; S.slowT = 0.45;
  S.shake = Math.min(0.7, S.shake + 0.3);
  S.stamina = Math.max(0, S.stamina - 4);
  player.cd = 0.55;
  S.takedowns = (S.takedowns || 0) + 1;
  addXp(big ? 25 : 12, toast, sfx);
  if (S.takedowns <= 3 || S.takedowns % 10 === 0) toast(tr('اغتيال صامت! ما أحد سمعك', 'Silent takedown! Nobody heard'), 'good');
  S.td = null; setTakedownMark(null);
  return true;
}

// ---- grabbed by a zombie: mash attack / action / dodge to break free, or shove
function struggle() {
  if (!S.grab) return;
  S.grab.prog += 0.25;
  S.shake = Math.min(0.5, S.shake + 0.06);
  sfx.click();
}
function doShove() { if (interactive()) shove(player, input, zombies, sfx, toast); }
function updateGrabUI() {
  if (S.grab && (S.over || S.sleep || !zombies.includes(S.grab.z) || S.grab.z.state !== 'grab')) S.grab = null; // never leave you held by nothing
  const el = $('grabUI');
  if (!el) return;
  const on = !!S.grab;
  el.classList.toggle('on', on);
  if (on) el.querySelector('i').style.transform = `scaleX(${clamp(S.grab.prog, 0, 1)})`;
  const sb = $('btnShove');
  if (sb) sb.classList.toggle('cool', (S.shoveCd || 0) > 0 || S.stamina < CFG.shoveCost);
}

// ---- Ambient region zombie population
function updatePopulation(dt) {
  S.popT -= dt;
  if (S.popT > 0 || !activeSpec) return;
  S.popT = 2.0;

  const cap = S.regionId === 'camp' ? 4 : Math.min(18, 6 + Math.round((activeSpec.skulls || 1) * 2.5) + (S.phase === 'night' ? 4 : 0));
  const alive = zombies.filter((z) => z.state !== 'dead' && !z.raider).length;
  if (alive < cap && Math.random() < 0.65) {
    const hw = (activeSpec.bounds.hw || 60) - 8;
    const hd = (activeSpec.bounds.hd || 60) - 8;
    for (let i = 0; i < 8; i++) {
      const x = (Math.random() * 2 - 1) * hw;
      const z = (Math.random() * 2 - 1) * hd;
      if (Math.hypot(x - player.x, z - player.z) < 22) continue;
      if (S.regionId === 'camp' && Math.hypot(x, z) < 28) continue;
      // zombies come in packs: bigger in dangerous regions and at night
      const sk = activeSpec.skulls || 1;
      const size = Math.min(cap - alive, 2 + Math.floor(Math.random() * (1 + sk)) + (S.phase === 'night' ? 2 : 0));
      const gid = newGroupId();
      for (let k = 0; k < Math.max(1, size); k++) {
        let t = 'walker';
        const r = Math.random();
        if ((S.phase === 'night' || S.floorId !== 'surface') && sk >= 2 && r < 0.12) t = 'stalker';
        else if (r < 0.3 && sk >= 1) t = 'runner';
        else if (r < 0.38 && sk >= 2.5) t = 'worker';
        const a = Math.random() * 6.28, rr = Math.random() * 3.2;
        const zb = createZombie(t, x + Math.cos(a) * rr, z + Math.sin(a) * rr, 'wander', sfx);
        if (zb) zb.gid = gid;
      }
      break;
    }
  }
}

// ---- Update Player Loop
const aimAssist = () => SET.aim || Q.has('auto');
function updatePlayer(dt) {
  const p = player;
  if (S.dodgeCd > 0) S.dodgeCd -= dt;
  if (S.shoveCd > 0) S.shoveCd -= dt;
  if (S.buildMode && S.buildCur) { // move the build cursor; it stays within reach of you
    const c = S.buildCur;
    c.x += (input.bx || 0) * 5.5 * dt; c.z += (input.bz || 0) * 5.5 * dt;
    const dx = c.x - p.x, dz = c.z - p.z, dd = Math.hypot(dx, dz), MAXR = 9;
    if (dd > MAXR) { c.x = p.x + (dx / dd) * MAXR; c.z = p.z + (dz / dd) * MAXR; }
  }
  updateGrabUI();

  // Dodge Roll movement
  if (S.dodging) {
    S.dodgeT -= dt;
    const sp = CFG.dodgeDist / CFG.dodgeDur;
    p.x += S.dodgeDirX * sp * dt;
    p.z += S.dodgeDirZ * sp * dt;
    pushOut(p, p.r);
    p.yaw = Math.atan2(S.dodgeDirX, S.dodgeDirZ);
    const py = groundY(p.x, p.z);
    p.obj.position.set(p.x, py + Math.sin((S.dodgeT / CFG.dodgeDur) * Math.PI) * 0.25, p.z);
    p.obj.rotation.y = p.yaw;
    p.blob.position.set(p.x, py + 0.03, p.z);
    if (S.dodgeT <= 0) { S.dodging = false; p.obj.position.y = py; }
    return;
  }

  let mx = input.mx, mz = input.mz;
  if (!P.fn) {
    if (keys.has('KeyW') || keys.has('ArrowUp')) mz -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) mz += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  }
  const ml = Math.hypot(mx, mz);
  if (ml > 1) { mx /= ml; mz /= ml; }

  // ---- gaits: walk (gentle push), run (firm push), sprint (stick at the rim / Shift; costs stamina) ----
  // The speeds and animation rates are matched to the hero's real stride (walk 1.64 m/s, run 3.89 m/s at 1x), so feet do not slide.
  const DEAD = 0.12, RUN_AT = 0.62, SPRINT_AT = 0.93;
  const keyMove = !input.mx && !input.mz && ml > 0;
  if (S.exhausted && S.stamina > 30) S.exhausted = false;
  let gait = 0;
  if (ml > DEAD) {
    if (S.crouching) gait = 1;
    else if (keyMove) gait = input.sprint && S.stamina > 3 && !S.exhausted ? 3 : 2;
    else if (ml >= SPRINT_AT && S.stamina > 3 && !S.exhausted) gait = 3;
    else if (ml >= RUN_AT) gait = 2;
    else gait = 1;
  }
  if (S.grab) gait = 0; // held by a zombie: you can't walk away
  const wantSprint = gait === 3;
  const maxStam = getEffectiveMaxStamina();
  if (wantSprint) {
    S.stamina = Math.max(0, S.stamina - CFG.sprintStaminaDrain * dt);
    if (S.stamina <= 0) { S.exhausted = true; toast(tr('انقطع نفسك! امشِ شوي', 'Out of breath! Walk for a bit'), 'bad'); }
  } else if (S.stamDelay > 0) {
    S.stamDelay -= dt;
  } else {
    const regenRate = CFG.staminaRegen * (gait === 2 ? 0.45 : 1) * (S.stewBuffT > 0 ? 1.25 : 1.0) * (S.perks.includes('perk_artisan') ? 1.25 : 1.0);
    S.stamina = Math.min(maxStam, S.stamina + regenRate * dt);
  }
  const k01 = clamp((ml - DEAD) / (RUN_AT - DEAD), 0, 1);
  let tgt = 0;
  if (gait === 1) tgt = S.crouching ? CFG.crouchSpeed * (0.55 + 0.45 * k01) : CFG.walkSlow + (CFG.walkMax - CFG.walkSlow) * k01;
  else if (gait === 2) tgt = CFG.walkSpeed;
  else if (gait === 3) tgt = CFG.sprintSpeed * getSprintMultiplier();
  tgt *= S.energy < 15 ? 0.85 : 1;
  const dx = ml > 0 ? mx / ml : 0, dz = ml > 0 ? mz / ml : 0;
  p.vx = p.vx || 0; p.vz = p.vz || 0;
  const acc = tgt > Math.hypot(p.vx, p.vz) ? 11 : 15; // speed up a little slower than you stop
  p.vx += (dx * tgt - p.vx) * Math.min(1, dt * acc);
  p.vz += (dz * tgt - p.vz) * Math.min(1, dt * acc);
  const v = Math.hypot(p.vx, p.vz);
  p.x += p.vx * dt;
  p.z += p.vz * dt;
  pushOut(p, p.r);
  p.v = v; p.gait = gait;
  p.speed = Math.min(1, v / CFG.walkSpeed);

  const w = activeWeaponObj();
  let firing = input.firing && !P.fn && !S.buildMode;
  input.manualAimT -= dt;

  // Body faces walking direction unless manually aiming/firing!
  if (ml > 0.12 && !firing && S.t - input.aimAt > (IS_TOUCH_ENV ? 0.3 : 1.2)) {
    input.ax = mx / (ml || 1);
    input.az = mz / (ml || 1);
  }

  const wantYaw = Math.atan2(input.ax, input.az);
  p.yaw += angDiff(p.yaw, wantYaw) * Math.min(1, dt * (gait === 3 ? 10 : 14));
  const py = groundY(p.x, p.z);
  p.obj.position.set(p.x, py + (S.crouching ? -0.18 : 0), p.z);
  p.obj.rotation.y = p.yaw;
  p.blob.position.set(p.x, py + 0.03, p.z);

  // animation follows the REAL speed: walk clip below ~3 m/s, run clip above, playback rate = speed / stride speed
  let cyc = 0;
  if (v < 0.25) setPlayerAnim(p, 'Idle', 1);
  else if (v < 3.0 || S.crouching) { const ts = clamp(v / 1.64, 0.55, 1.75); setPlayerAnim(p, 'Walk', ts); cyc = 0.5 / ts; }
  else { const ts = clamp(v / 3.89, 0.8, 1.75); setPlayerAnim(p, 'Run', ts); cyc = 0.333 / ts; }

  if (cyc > 0) {
    p.stepT = (p.stepT || 0) - dt;
    if (p.stepT <= 0) {
      p.stepT = cyc;
      sfx.step(p.x, p.z, gait >= 2, S.crouching);
      const stepNoise = S.crouching ? (S.perks.includes('perk_silent') ? 1.0 : CFG.crouchNoise) : gait === 3 ? CFG.sprintNoise : gait === 2 ? CFG.walkNoise : CFG.walkNoise * 0.5;
      S.noiseLvl = Math.max(S.noiseLvl, stepNoise);
    }
  } else p.stepT = 0.05;

  // the move stick shows which gait you are in
  const stEl = $('stickL');
  if (stEl && stEl.dataset.g !== String(gait)) { stEl.dataset.g = String(gait); stEl.dataset.l = gait === 3 ? tr('ركض سريع', 'Sprint') : gait === 2 ? tr('ركض', 'Run') : gait === 1 ? (S.crouching ? tr('تسلل', 'Sneak') : tr('مشي', 'Walk')) : ''; }
  const vit = $('vit'); if (vit) vit.classList.toggle('tired', !!S.exhausted);

  updatePlayerAnim(p, dt);
  p.mixer.update(dt);
  p.cd -= dt;
  S.jamT -= dt;

  if (S.grab) { // every new press of attack struggles free a bit
    if (firing && !input.wasFiring) struggle();
    input.wasFiring = firing;
  } else if (firing && p.cd <= 0 && S.td && S.td.state !== 'dead' && TD_STATES[S.td.state]) {
    doTakedown(S.td);
  } else if (firing && p.cd <= 0 && S.jamT <= 0 && !S.over) {
    useActiveWeapon(player, input, zombies, wildlife, barrels, combatDeps);
    renderSlots(selectWeaponSlot, useItem);
  }

  p.recoil = Math.max(0, p.recoil - dt * 14);
  p.rifle.position.z = p.rifle.userData.base.z - p.recoil * 0.07;
  if (p.flashT > 0) { p.flashT -= dt; if (p.flashT <= 0) p.flash.intensity = 0; }

  if (S.healT > 0) {
    const step = Math.min(S.healT, dt);
    S.healT -= step;
    if (S.healDur > 0 && S.healAmt > 0 && S.hp > 0) {
      S.hp = Math.min(S.maxHp, S.hp + (S.healAmt / S.healDur) * step);
    }
    const k = 1 - Math.max(0, S.healT) / Math.max(0.01, S.healDur);
    $('healFill').style.transform = `scaleX(${k})`;
    updateHudVitals();
    if (S.healT <= 0) { $('healBar').style.display = 'none'; S.healAmt = 0; }
  }
}

// ---- Language, Settings & Customizer
function applyLang() {
  const lang = getLang();
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const t = T();
  $('tHp').textContent = t.hp;
  $('tStam').textContent = t.stamina;
  $('tDay').textContent = t.day;
  $('tNoise').textContent = t.noise;
  $('tHunger').textContent = t.hunger;
  $('tThirst').textContent = t.thirst;
  $('tEnergy').textContent = t.energy;
  $('objT').textContent = t.obj;
  $('tSub').textContent = t.sub;
  $('tHow').textContent = IS_TOUCH_ENV ? t.howTouch : t.howDesk;
  $('lTorch').textContent = t.torch;
  $('btnTorch').classList.toggle('on', S.torch);
  $('lJournal').textContent = tr('الصناعة', 'Craft');
  $('lBuild').textContent = t.build;
  $('lMap').textContent = t.map;
  $('lBag').textContent = tr('الشنطة', 'Bag');
  $('lGear').textContent = tr('الإعدادات', 'Settings');
  $('btnCrouch').textContent = t.crouch;
  $('btnDodge').textContent = t.dodge;
  $('btnShove').textContent = tr('دفع', 'Shove');
  $('grabT').textContent = tr('زومبي ماسكك! اضغط بسرعة أو ادفعه', 'Grabbed! Mash attack or shove');
  $('btnSwap').textContent = t.swap;

  const saved = hasSave();
  $('btnContinue').textContent = `${t.cont}${saved ? ` · ${t.day} ${savedDay()}` : ''}`;
  $('btnContinue').style.display = saved && !S.running ? '' : 'none';
  $('btnStart').textContent = !A.ready ? t.loading : saved ? t.start : t.startFirst;
  $('btnCustom').textContent = t.custom;
  $('btnSettings').textContent = t.settings;
  $('btnAgain').textContent = t.again;
  $('tOver').textContent = t.over;
  saveSet();
}

function renderSettings() {
  const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="cbtn ${String(SET[key]) === String(v) ? 'on' : ''}" data-s="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
  const onOff = [[true, tr('تشغيل', 'On')], [false, tr('إيقاف', 'Off')]];
  $('setCard').innerHTML = `<h2>${tr('الإعدادات', 'Settings')}</h2>
    <div class="set"><span>${tr('اللغة', 'Language')}</span>${seg('lang', [['ar', 'العربية'], ['en', 'English']])}</div>
    <div class="set"><span>${tr('قرب الكاميرا', 'Camera zoom')}</span><input type="range" min="0.7" max="1.5" step="0.05" value="${SET.zoom}" data-r="zoom"></div>
    <div class="set"><span>${tr('زاوية الكاميرا', 'Camera pitch')}</span><input type="range" min="36" max="64" step="1" value="${SET.pitch}" data-r="pitch"></div>
    <div class="set"><span>${tr('حجم الصوت', 'SFX Volume')}</span><input type="range" min="0" max="1" step="0.05" value="${SET.vol}" data-r="vol"></div>
    <div class="set"><span>${tr('وضع اليد اليسرى', 'Left-handed')}</span>${seg('lefty', onOff)}</div>
    <div class="set"><span>${tr('الجودة', 'Quality')}</span>${seg('quality', [['auto', tr('تلقائي', 'Auto')], ['low', tr('منخفضة', 'Low')], ['high', tr('عالية', 'High')]])}</div>
    <div class="set"><span>${tr('حد الإطارات (أقل = جوال أبرد)', 'Frame cap (lower = cooler phone)')}</span>${seg('fpsCap', [['auto', tr('تلقائي', 'Auto')], ['30', '30'], ['45', '45'], ['60', '60']])}</div>
    <div class="set"><span>${tr('عرض الأداء (FPS)', 'Show FPS')}</span>${seg('fps', onOff)}</div>
    <div class="cardfoot">
      <button class="cbtn" data-x="custom">${tr('تخصيص الشخصية', 'Customize')}</button>
      ${S.running ? `<button class="cbtn" data-x="save">${tr('حفظ الآن', 'Save')}</button>` : ''}
      <button class="cbtn" data-x="reset">${tr('مسح التقدم', 'Reset Save')}</button>
      <button class="cbtn go" data-x="close">${tr('رجوع', 'Back')}</button>
    </div>`;
}

function openSettings() { if (S.sleep) return; closePanel(); S.paused = true; renderSettings(); $('settings').classList.add('show'); }
function closeSettings() { $('settings').classList.remove('show'); if (!S.custom) S.paused = false; }

$('settings').addEventListener('pointerdown', (e) => { if (e.target === $('settings')) closeSettings(); });
bindDelegatedTap($('setCard'), 'button', (b) => {
  unlockAudio();
  if (b.dataset.s) {
    let v = b.dataset.v;
    v = v === 'true' ? true : v === 'false' ? false : v;
    SET[b.dataset.s] = v;
    document.body.classList.toggle('lefty', !!SET.lefty);
    $('fps').style.display = SET.fps || Q.has('debug') ? 'block' : 'none';
    if (b.dataset.s === 'quality') applyQuality();
    applyLang();
    renderSettings();
    return;
  }
  const x = b.dataset.x;
  if (x === 'close') closeSettings();
  else if (x === 'save') saveGame(true);
  else if (x === 'custom') openCustom();
  else if (x === 'reset') { clearSave(); closeSettings(); startGame('new'); }
});
$('setCard').addEventListener('input', (e) => {
  const r = e.target.dataset.r;
  if (!r) return;
  SET[r] = parseFloat(e.target.value);
  if (r === 'vol') setMasterVolume(SET.vol);
  saveSet();
});

function renderCustom() {
  const sw = (k, list) => list.map((c, i) => `<span class="sw ${look[k] === i ? 'on' : ''}" style="background:${c || '#7b8075'}" data-k="${k}" data-v="${i}"></span>`).join('');
  const beards = [['none', tr('بدون', 'None')], ['stubble', tr('خفيفة', 'Stubble')], ['beard', tr('كاملة', 'Full')]];
  $('custom').innerHTML = `<div class="swrow"><span>${tr('البشرة', 'Skin')}</span>${sw('skin', SKINS)}</div>
    <div class="swrow"><span>${tr('الجاكيت', 'Jacket')}</span>${sw('jacket', JACKETS)}</div>
    <div class="swrow"><span>${tr('البنطال', 'Pants')}</span>${sw('pants', PANTS)}</div>
    <div class="swrow"><span>${tr('الشعر', 'Hair')}</span>${sw('hair', HAIRS)}</div>
    <div class="swrow"><span>${tr('اللحية', 'Beard')}</span>${beards.map(([b, l]) => `<button class="hbtn ${(look.beard || 'stubble') === b ? 'on' : ''}" data-bd="${b}">${l}</button>`).join('')}</div>
    <div class="swrow"><span>${tr('الرأس', 'Head')}</span>${HEADS.map((h) => `<button class="hbtn ${look.head === h ? 'on' : ''}" data-h="${h}">${HEAD_NAMES[h][getLang() === 'ar' ? 0 : 1]}</button>`).join('')}</div>
    <div class="swrow"><button class="hbtn on" data-done>${tr('تم', 'Done')}</button></div>`;
}
function openCustom() {
  S.custom = true; S.paused = true;
  $('settings').classList.remove('show');
  $('start').classList.add('hidden');
  document.body.classList.add('customizing');
  renderCustom();
  $('custom').classList.add('show');
}
function closeCustom() {
  S.custom = false; S.paused = false;
  $('custom').classList.remove('show');
  document.body.classList.remove('customizing');
  if (!S.running) $('start').classList.remove('hidden');
  saveLook();
}
bindDelegatedTap($('custom'), '[data-k], [data-h], [data-bd], [data-done]', (t) => {
  if (t.dataset.k) { look[t.dataset.k] = +t.dataset.v; rebuildPlayer(); renderCustom(); }
  else if (t.dataset.h) { look.head = t.dataset.h; rebuildPlayer(); renderCustom(); }
  else if (t.dataset.bd) { look.beard = t.dataset.bd; rebuildPlayer(); renderCustom(); }
  else if ('done' in t.dataset) closeCustom();
});

// ---- Register UI Modal Handlers
registerInventoryActions(PA, { useItemFn: useItem, onGearChanged, sfx, toast, closePanelFn: closePanel, P });
registerWorldMapActions(PA, { onTravel: travelToRegion, closePanelFn: closePanel, toast });
registerJournalActions(PA, { sfx, toast, onGearChanged, onBaseChanged });
registerBaseActions(PA, {
  onBaseChanged, onGearChanged, onHudChange: updateHudVitals, sfx, toast, openPanelFn: openPanel, closePanelFn: closePanel,
  sleepFn: startSleep, saveFn: saveGame, spawnEventFn: spawnTimedWorldEvent, addColliderFn: addCollider,
  openTrunkFn: () => openLootContext(tr('حوض البيك أب', 'Pickup Truck Trunk'), S.projects.pickup.trunk, 12, 'trunk', S.projects.pickup),
  openDogBagFn: () => openLootContext(tr(`سرج ${S.companion.name}`, `${S.companion.name} Saddlebag`), S.companion.bag, 4, 'dog', S.companion),
});

// ---- Game Flow
async function startGame(mode = 'new') {
  unlockAudio();
  $('start').classList.add('hidden');
  $('over').classList.add('hidden');
  closePanel();

  if (mode === 'continue' && await loadGame()) {
    banner(tr(`اليوم ${S.day} — ${activeSpec[getLang()]}`, `Day ${S.day} — ${activeSpec[getLang()]}`), 2200);
  } else {
    clearSave();
    resetStateValues();
    resetRaidState();
    resetSpoilClock();
    cancelCombatTimers();
    invalidateVision();
    resetWeatherTimers();
    resetZombieState();
    buildRegionWorld('camp', 'surface', null, player, sfx);
    applySky(START_H, activeSpec, 'surface');
    onGearChanged();
    resetCamFocus(player.x, player.z);
    banner(tr('ابدأ البقاء: اجمع الموارد وابنِ قاعدتك ثم انطلق لاستكشاف القرية والوادي!', 'Start Surviving: build your camp, then explore the Najdi Quarter & Palm Wadi!'), 3400);
  }
  S.running = true;
  S.paused = false;
  applyLang();
  updateHudVitals();
}

// ---- Input Bindings
const interactive = () => S.running && !S.over && !S.sleep && !S.custom && !S.paused;

addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'INPUT') return;
  keys.add(e.code);
  if (e.code === 'Escape') {
    if ($('settings').classList.contains('show')) closeSettings();
    else if (S.custom) closeCustom();
    else if (P.fn) closePanel();
    else if (S.buildMode) toggleBuildMode();
    else if (S.running) openSettings();
    return;
  }
  if (!interactive()) return;
  unlockAudio();
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.sprint = true;
  if (e.code === 'Space') { e.preventDefault(); triggerDodge(player, input, sfx, toast); }
  else if (e.code === 'KeyG') doShove();
  else if (e.code === 'KeyC') { S.crouching = !S.crouching; updateHudVitals(); sfx.click(); }
  else if (e.code === 'KeyE') { if (P.fn) closePanel(); else if (S.buildMode) onPlaceBuild(); else doAct(); }
  else if (e.code === 'KeyB' || e.code === 'Tab') { e.preventDefault(); if (P.fn === pBagModal) closePanel(); else { resetBagSelection(); openPanel(pBagModal); } }
  else if (e.code === 'KeyJ') { if (P.fn === pJournalModal) closePanel(); else openPanel(pJournalModal); }
  else if (e.code === 'KeyM') { if (P.fn === pWorldMap) closePanel(); else openPanel(pWorldMap); }
  else if (e.code === 'KeyV') toggleBuildMode();
  else if (e.code === 'KeyR' && S.buildMode) onRotateBuild();
  else if (e.code === 'KeyF') { S.torch = !S.torch; sfx.click(); applyLang(); }
  else if (e.code === 'KeyQ') { selectWeaponSlot(S.activeHand === 'primary' ? 'secondary' : 'primary'); }
  else if (e.code === 'Digit1') selectWeaponSlot('primary');
  else if (e.code === 'Digit2') selectWeaponSlot('secondary');
  else if (e.code === 'Digit3' && S.equip.quick1) useItem(S.equip.quick1);
  else if (e.code === 'Digit4' && S.equip.quick2) useItem(S.equip.quick2);
});
addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.sprint = false;
});

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.9), tmpV = new THREE.Vector3();
function mouseAim(e) {
  if (e.pointerType === 'touch' || !player || P.fn) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  if (ray.ray.intersectPlane(plane, tmpV)) {
    const dx = tmpV.x - player.x, dz = tmpV.z - player.z, l = Math.hypot(dx, dz);
    if (l > 0.3) { input.ax = dx / l; input.az = dz / l; input.manualAimT = 0.3; input.aimAt = S.t; }
  }
}
const canvasEl = $('c');
canvasEl.addEventListener('pointermove', mouseAim);
canvasEl.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') return; unlockAudio(); if (!interactive() || P.fn) return; mouseAim(e); input.firing = true; });
addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') input.firing = false; });

function bindNippleSticks() {
  const zL = $('zoneL'), zR = $('zoneR');
  const sL = $('stickL'), sR = $('stickR');
  if (!zL || !zR || !IS_TOUCH_ENV) return;

  const MAX_KNOB = 34;
  const showStick = (el, pos, vx, vy) => {
    if (!el || !pos) return;
    el.style.display = 'block';
    el.style.left = `${pos.x}px`;
    el.style.top = `${pos.y}px`;
    const knob = el.firstElementChild;
    if (knob) knob.style.transform = `translate(${vx * MAX_KNOB}px, ${vy * MAX_KNOB}px)`;
  };
  const hideStick = (el) => {
    if (!el) return;
    el.style.display = 'none';
    const knob = el.firstElementChild;
    if (knob) knob.style.transform = 'translate(0px, 0px)';
  };
  const unwrap = (evt, maybeData) => (evt && evt.data ? evt.data : maybeData);

  const opts = (zone) => ({
    zone,
    mode: 'dynamic',
    dataOnly: true,
    size: 112,
    threshold: 0.08,
    multitouch: true,
    catchDistance: 80,
  });

  try {
    const joyL = nipplejs.create(opts(zL));
    joyL.on('start', (evt, maybeData) => {
      unlockAudio();
      const d = unwrap(evt, maybeData);
      if (d && d.position) showStick(sL, d.position, 0, 0);
    });
    joyL.on('move', (evt, maybeData) => {
      const data = unwrap(evt, maybeData);
      if (!data || !data.vector) return;
      // nipplejs 1.x vector is already normalized [-1..1] proportional to thumb distance; y is +up, world z is +down
      let vx = data.vector.x;
      let vz = -data.vector.y;
      const mag = Math.hypot(vx, vz);
      if (mag > 1) { vx /= mag; vz /= mag; }
      input.mx = vx;
      input.mz = vz;
      showStick(sL, data.position, vx, vz);
    });
    joyL.on('end', () => {
      input.mx = 0;
      input.mz = 0;
      hideStick(sL);
    });

    const joyR = nipplejs.create(opts(zR));
    joyR.on('start', (evt, maybeData) => {
      unlockAudio();
      const d = unwrap(evt, maybeData);
      if (d && d.position) showStick(sR, d.position, 0, 0);
    });
    joyR.on('move', (evt, maybeData) => {
      const data = unwrap(evt, maybeData);
      if (!data || !data.vector) return;
      let vx = data.vector.x;
      let vz = -data.vector.y;
      const mag = Math.hypot(vx, vz);
      if (mag > 1) { vx /= mag; vz /= mag; }
      showStick(sR, data.position, vx, vz);
      if (S.buildMode && S.buildCur) {
        input.bx = vx; input.bz = vz; input.firing = false;
        return;
      }
      if (mag > 0.22) {
        input.ax = vx / mag; input.az = vz / mag;
        input.firing = !P.fn;
        input.manualAimT = 0.35;
        input.aimAt = S.t;
      } else {
        input.firing = false;
      }
    });
    joyR.on('end', () => {
      input.firing = false;
      input.bx = 0;
      input.bz = 0;
      hideStick(sR);
    });

    addEventListener('blur', () => {
      input.mx = 0; input.mz = 0; input.bx = 0; input.bz = 0; input.firing = false;
      hideStick(sL); hideStick(sR);
    });
  } catch (err) {
    console.warn('nipplejs fallback:', err);
  }
}
bindNippleSticks();

const moreWrap = $('moreMenu');
const closeMore = () => { if (moreWrap) moreWrap.classList.remove('open'); };
onTap($('btnMore'), () => { unlockAudio(); if (moreWrap) moreWrap.classList.toggle('open'); });
document.addEventListener('pointerdown', (e) => {
  if (moreWrap && moreWrap.classList.contains('open') && !e.target.closest('#moreMenu, #btnMore')) closeMore();
});

onTap($('btnStart'), () => { if (A.ready) startGame('new'); });
onTap($('btnContinue'), () => { if (A.ready) startGame('continue'); });
onTap($('btnAgain'), () => respawn());
onTap($('btnCustom'), () => { unlockAudio(); if (A.ready) openCustom(); });
onTap($('btnSettings'), () => { unlockAudio(); openSettings(); });
onTap($('btnGear'), () => { unlockAudio(); closeMore(); if (S.running) openSettings(); });
onTap($('btnTorch'), () => { S.torch = !S.torch; sfx.click(); applyLang(); closeMore(); });
onTap($('btnBag'), () => { unlockAudio(); closeMore(); if (interactive()) { resetBagSelection(); P.fn === pBagModal ? closePanel() : openPanel(pBagModal); } });
onTap($('btnJournal'), () => { unlockAudio(); closeMore(); if (interactive()) { P.fn === pJournalModal ? closePanel() : openPanel(pJournalModal); } });
onTap($('btnBuild'), () => { unlockAudio(); closeMore(); if (interactive()) toggleBuildMode(); });
onTap($('btnMap'), () => { unlockAudio(); closeMore(); if (interactive()) { P.fn === pWorldMap ? closePanel() : openPanel(pWorldMap); } });
onTap($('obj'), () => { unlockAudio(); if (interactive()) openPanel(pJournalModal); });
onTap($('miniWrap'), () => { unlockAudio(); if (interactive()) openBigMap(); });
onTap($('bigMapClose'), () => closeBigMap());
onTap($('bigMapWorld'), () => { closeBigMap(); if (interactive()) openPanel(pWorldMap); });
$('bigMap').addEventListener('pointerup', (e) => { if (e.target.id === 'bigMap') closeBigMap(); });
onTap($('btnCrouch'), () => { unlockAudio(); if (interactive()) { S.crouching = !S.crouching; updateHudVitals(); sfx.click(); } });
onTap($('btnDodge'), () => { unlockAudio(); if (S.grab) { struggle(); return; } if (interactive()) triggerDodge(player, input, sfx, toast); });
onTap($('btnShove'), () => { unlockAudio(); doShove(); });
bindItemSources(() => sfx.click());
// tap an injury badge to learn what it does and how to cure it
$('statusBadges').addEventListener('pointerdown', (e) => {
  const b = e.target.closest('[data-inj]');
  if (!b) return;
  e.stopPropagation();
  const left = (k) => { const v = Math.ceil(S.injuries[k] || 0); return v > 90 ? `${Math.ceil(v / 60)} ${tr('د', 'min')}` : `${v} ${tr('ث', 's')}`; };
  const info = {
    bleed: tr(`نزيف (${left('bleed')}): تخسر صحة باستمرار. العلاج: ضمادة.`, `Bleeding (${left('bleed')}): you keep losing health. Cure: a bandage.`),
    infect: tr(`جرح ملوّث (${left('infect')}): لياقتك القصوى أقل. العلاج: شاي أعشاب وعسل أو مضاد حيوي، أو ينتهي مع الوقت.`, `Infected wound (${left('infect')}): lower max stamina. Cure: herbal tea or antibiotics, or wait it out.`),
    sprain: tr(`التواء (${left('sprain')}): ركضك أبطأ. العلاج: جبيرة.`, `Sprain (${left('sprain')}): slower sprint. Cure: a splint.`),
    poison: tr('تسمم: من الغاز أو الأكل الفاسد. ابتعد عن الغاز، والمضاد الحيوي يعالجه.', 'Poisoned: from gas or bad food. Get clear; antibiotics cure it.'),
  };
  toast(info[b.dataset.inj] || '', 'bad');
}, true);
onTap($('btnSwap'), () => { unlockAudio(); if (interactive()) selectWeaponSlot(S.activeHand === 'primary' ? 'secondary' : 'primary'); });
onTap($('btnAct'), () => { unlockAudio(); if (S.grab) { struggle(); return; } if (S.td && interactive()) { doTakedown(S.td); return; } doAct(); });

if (/\/3d\/(index\.html)?$/.test(location.pathname)) {
  $('btnMenu').style.display = '';
  $('menuBackLink').style.display = '';
}
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => {
  if (e.target.closest && e.target.closest('.card, #custom, #buildBar, input, button, a, .overlay, #srcInfo .src-card, #bigMapLegend')) return;
  e.preventDefault();
}, { passive: false });

// ---- Main Frame Loop
addEventListener('resize', resizeRenderer);
addEventListener('orientationchange', resizeRenderer);
resizeRenderer();

const clock = new THREE.Clock();
let fpsAcc = 0, fpsN = 0, fpsShow = 0;

// frame cap: phones default to 30 fps - half the GPU work, much less heat, same game speed (everything runs on dt)
let lastFrameMs = 0;
export function fpsCap() { const c = SET.fpsCap; return c === 'auto' || !c ? (IS_TOUCH_ENV ? 30 : 60) : Number(c); }
function frame(now = performance.now()) {
  requestAnimationFrame(frame);
  if (contextLost) return;
  const cap = fpsCap();
  if (cap < 60 && now - lastFrameMs < 1000 / cap - 3) return;
  lastFrameMs = now;
  const rawDt = Math.min(clock.getDelta(), 0.05);
  if (S.running && !S.paused) S.t += rawDt;

  if (S.hitStop > 0) {
    S.hitStop -= rawDt;
    renderer.render(scene, camera);
    return;
  }
  let dt = rawDt;
  if (S.slowT > 0) { S.slowT -= rawDt; dt = rawDt * 0.35; } // takedown slow-mo

  try { updateAudio(S.running && !S.paused ? dt : 0, player, zombies); } catch (e) { if (!frame.audioErr) { frame.audioErr = 1; console.error('audio', e); } }

  if (S.running && player && !S.paused) {
    if (S.sleep) {
      const hrs = Math.min(S.sleep.left, dt * CFG.sleepSpeed);
      S.sleep.left -= hrs;
      advanceClock(hrs, true);
      updateNeeds(dt, hrs);
      if (S.sleep.left <= 0.001) {
        S.sleep = null;
        fadeEl.style.opacity = '0';
        for (const z of [...zombies]) if (z.state !== 'dead' && Math.hypot(z.x, z.z) < 22) removeZombie(z);
        banner(T().phaseMsg[S.phase], 2200);
        sfx.dawn();
        saveGame(false, true);
      }
    } else {
      const hours = dt * SD;
      S.play += dt;
      advanceClock(hours, false);
      updatePlayer(dt);
      updateSearch(dt);
      spoilCheck(toast);
      updateNeeds(dt, hours);

      // Update resource & container respawns on unified S.totalH clock
      const ph = S.totalH;
      let resChanged = false;
      for (const n of RES) {
        if (n.nd.uses) {
          if (n.uses < n.nd.uses && ph >= n.nextH) { n.uses++; n.nextH = ph + n.nd.every; }
        } else if ((n.st === 'gone' || n.st === 'down' || n.st === 's2') && n.respH > 0 && ph >= n.respH && Math.hypot(n.x - player.x, n.z - player.z) > 6) {
          setRes(n, 'full'); resChanged = true;
        }
      }
      if (resChanged) flushRes();

      updateVision(dt, player, zombies);
      const curRoomToxic = !!(S.activeBuilding && S.activeBuilding.rooms.some((r) => r.revealed && r.poison && isPointInRoom(player.x, player.z, S.activeBuilding, r)));
      const inGas = updateGasClouds(dt, player) || curRoomToxic;
      updateInjuries(dt, player, inGas, toast, die);

      resetNavBudget();
      updateZombies(dt, player, activeSpec ? activeSpec.bounds : null, pushOut, enterableBuildings, {
        ...combatDeps,
        spawnZombieFn: (t, x, z, st) => createZombie(t, x, z, st, sfx),
      });
      updateWildlife(dt, player, activeSpec ? activeSpec.bounds : null, pushOut, combatDeps);
      updateCompanion(dt, player, zombies, pushOut, combatDeps);
      updateProjectiles(dt, player, zombies, wildlife, barrels, nearColliders, activeSpec ? activeSpec.bounds : null, combatDeps);
      updatePopulation(dt);
      updateSiegeRaids(
        dt, player, zombies,
        (t, x, z, st) => createZombie(t, x, z, st, sfx),
        addContainer,
        (xp) => addXp(xp, toast, sfx),
        banner, toast, sfx,
        () => rebuildBaseVisuals(addCollider),
        combatDeps.damageZombieFn
      );
      updateWeather(dt, player, activeSpec, sfx, toast);
      updateTerrainWater(S.t, S.weather.kind);
      updateBuildGhost(player, input);

      // Action button polling
      S.actT -= dt;
      if (S.actT <= 0) {
        S.actT = 0.1;
        S.act = nearestAct();
        S.td = takedownTarget();
        const btn = $('btnAct');
        btn.classList.toggle('td', !!S.td);
        if (S.td) {
          btn.style.display = 'inline-flex';
          btn.innerHTML = `<span>🗡 ${tr('اغتيال', 'Takedown')}</span><small>${tr('ضربة صامتة قاتلة', 'silent kill')}</small>`;
        } else if (S.act && !P.fn && !S.search) {
          const [l, s] = actLabel(S.act);
          btn.style.display = 'inline-flex';
          btn.innerHTML = `<span>${l}</span>${s ? `<small>${s}</small>` : ''}`;
        } else {
          btn.style.display = 'none';
        }
      }

      setTakedownMark(S.td && S.td.state !== 'dead' && TD_STATES[S.td.state] ? S.td : null);
      // Noise decay & quests
      S.noiseLvl = Math.max(player.speed > 0.05 ? 3 : 0, S.noiseLvl - 15 * dt);
      updateQuests(toast, sfx);
      updateHudVitals();

      S.saveT -= dt;
      if (S.saveT <= 0) saveGame();
    }
    if (S.hurtT > 0) {
      S.hurtT -= dt;
      if (S.hurtT <= 0) $('hurt').style.opacity = '0';
    }
    updateParts(dt);
    updateDecals(dt);
    updateAlerts(dt);
    updateNoiseRings(dt);
    updateSlash(dt, player);
    const fireObj = S.baseGrid.stations.find((q) => q.kind === 'campfire');
    setCampfireVfx(S.regionId === 'camp' && S.floorId === 'surface' && fireObj && fireObj.built && fireObj.fuel > 0, 0, groundY(0, 0), 0);
    updateVfx(dt);
  } else if (player && S.custom) {
    S.t += rawDt;
    setPlayerAnim(player, 'Idle', 1);
    updatePlayerAnim(player, dt);
    player.mixer.update(dt);
    player.yaw += dt * 0.55;
    player.obj.position.set(player.x, 0, player.z);
    player.obj.rotation.y = player.yaw;
    player.blob.position.set(player.x, 0.03, player.z);
  }

  if (player) {
    updateCamera(dt, player, input);
    updateLights(dt, player, BASE_RUNTIME.fireMesh, activeWeaponObj().id);
    updateHudFrame(dt, player, input, RES, containers, zombies, wildlife, dogRuntime, NDEF);
  }

  renderFrame(renderer, scene, camera, rawDt, SKY.dark);
  fpsAcc += rawDt;
  fpsN++;
  if (fpsAcc >= 1.5) {
    fpsShow = fpsN / fpsAcc;
    fpsAcc = 0;
    fpsN = 0;
    if ($('fps').style.display === 'block') {
      const fe = $('fps'), fv = Math.round(fpsShow);
      fe.textContent = `${fv} FPS` + (Q.has('debug') ? `\n${renderer.info.render.calls} dc · ${zombies.length} z` : '');
      const cp = fpsCap();
      fe.className = fv >= cp * 0.85 ? 'good' : fv >= cp * 0.6 ? 'mid' : 'bad';
    }
    stepQualityGovernor(fpsShow, fpsCap());
  }
}

let contextLost = false;
canvasEl.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  contextLost = true;
  saveGame(false, true);
  toast(tr('تم إيقاف الرسوميات مؤقتاً...', 'Graphics context paused...'), 'bad');
}, false);
canvasEl.addEventListener('webglcontextrestored', () => {
  contextLost = false;
  resizeRenderer();
  applyQuality();
  invalidateVision();
}, false);

if (SET.lefty) document.body.classList.add('lefty');
if (SET.fps || Q.has('debug')) $('fps').style.display = 'block';

document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(false, true); });
addEventListener('pagehide', () => saveGame(false, true));
addEventListener('blur', () => { keys.clear(); input.firing = false; input.sprint = false; input.mx = 0; input.mz = 0; });

// ---- Automation & Debug API (gated behind ?debug or DEV mode)
const DEBUG_ON = Q.has('debug') || (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV);
if (DEBUG_ON) {
  window.__gw = {
    S, zombies, wildlife, dogRuntime, containers, RES, enterableBuildings, BASE_RUNTIME, WORLD_SITES,
    get player() { return player; },
    input, camera, renderer, scene, WDEF, ITEM, ADEF, REGIONS,
    audio: audioStats,
    travel: (id, mode = 'walk') => travelToRegion(id, mode),
    enterFloor: (fid) => enterFloor(fid),
    setHour: (h) => { S.startH = h; S.totalH = 0; S.clockH = h; S.phase = phaseOf(h); applySky(h, activeSpec, S.floorId); },
    setWeather: (k) => setWeather(k, toast, 160),
    startRaid: () => startSiegeRaid((t, x, z, st) => createZombie(t, x, z, st, sfx), banner, sfx),
    spawn: (n = 3, type = 'walker', st = 'chase', dist = 8) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * 6.28;
        createZombie(type, player.x + Math.cos(a) * dist, player.z + Math.sin(a) * dist, st, sfx);
      }
    },
    tp: (x, z) => { player.x = x; player.z = z; pushOut(player, player.r); },
    item: (id, n = 1) => { const a = bagAdd(id, n); updateHudVitals(); return a; },
    give: (id) => smartReceiveEquipment({ t: WDEF[id] ? 'weapon' : ADEF[id] && ADEF[id].slot === 'pack' ? 'pack' : 'armor', id, n: 1 }, toast, onGearChanged),
    rescueDog: () => { S.companion.rescued = true; spawnCompanionForRegion(S.regionId, S.floorId, player); updateHudVitals(); },
    shove: () => doShove(), struggle: () => struggle(), takedown: () => doTakedown(takedownTarget()), tdTarget: () => takedownTarget(),
    unlockAll: () => {
      S.level = 20; S.skillPoints = 10;
      S.unlockedRegions = Object.keys(REGIONS);
      S.projects.pickup.stage = 2; S.projects.pickup.fuel = 100;
      S.projects.radio.stage = 1;
      onBaseChanged();
      updateHudVitals();
    },
    buildPiece: (piece) => { S.buildPiece = piece; return placeBuildPiece(player, input, addCollider, toast, sfx); },
    toggleBuild: () => toggleBuildMode(),
    act: () => { S.act = nearestAct(); if (S.act) doAct(); },
    open: (name) => {
      const map = { bag: pBagModal, journal: pJournalModal, map: pWorldMap, fire: pFireSite, bench: pBenchSite, tent: pTentSite, pickup: pPickupProject, radio: pRadioProject, dog: pDogHouse };
      if (map[name]) openPanel(map[name]);
    },
    closePanel,
    save: () => saveGame(true, true),
    load: () => loadGame(),
    die,
    respawn,
    physics: physicsStats,
    nav: navMeshStats,
    ecs: ecsStats,
    raycast: (x1, z1, x2, z2, y = 1.1) => raycastPhysics(x1, z1, x2, z2, y),
    stats: () => ({
      fps: Math.round(fpsShow),
      calls: renderer.info.render.calls,
      tris: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
      zombies: zombies.length,
      wildlife: wildlife.length,
      hp: S.hp,
      stamina: S.stamina,
      day: S.day,
      hour: S.clockH,
      region: S.regionId,
      floor: S.floorId,
      inside: S.insideBuilding,
      bag: S.bag.length,
      bagCap: S.bagCap,
      level: S.level,
      physics: physicsStats(),
      nav: navMeshStats(),
      ecs: ecsStats(),
      post: postStats(),
    }),
  };
}

(async function boot() {
  applyLang();
  $('btnStart').disabled = true;
  try {
    const [, physOk, navOk] = await Promise.all([
      loadAssets((pct) => {
        if (!A.ready) $('btnStart').textContent = `${T().loading} ${pct}%`;
      }),
      initPhysics(),
      initNavMesh(),
    ]);
    if (physOk) {
      setExternalProjectileRayFn((x1, _y1, z1, x2, _y2, z2) => !!raycastPhysics(x1, z1, x2, z2, 1.05));
      setExternalLosFn((x1, z1, x2, z2) => !!raycastPhysics(x1, z1, x2, z2, 1.2));
    }
    if (navOk) {
      setExternalNavStepFn(getNavStep);
    }
    registerProceduralModels(A);
    initPostProcessing(renderer, scene, camera);
    initVfx();
    player = makePlayer();
    buildRegionWorld('camp', 'surface', null, player, sfx);
    applySky(START_H, activeSpec, 'surface');
    onGearChanged();
    applyQuality();
    $('btnStart').disabled = false;
    applyLang();
    if (Q.has('autostart')) startGame(Q.has('continue') && hasSave() ? 'continue' : 'new');
  } catch (err) {
    console.error(err);
    $('btnStart').textContent = 'Error: ' + (err && err.message ? err.message : err);
  }
  frame(performance.now());
})();
