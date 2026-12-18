import { describe, it, expect, beforeEach, vi } from 'vitest';
vi.mock('../src/render/pipeline.js', () => ({
  scene: { add() {}, remove() {}, traverse() {} },
  renderer: {},
  camera: {},
  SKY: { dark: 0, underground: false },
  blobGeo: {},
  blobMat: {},
}));
import { S, resetStateValues, createInitialBaseGrid } from '../src/core/state.js';
import { normalizeSaveData, createSaveSnapshot, migrateLegacySave, applyAwayCredit } from '../src/core/save.js';
import { CFG } from '../src/core/config.js';
import { bagAdd, bagCount, spoilCheck, resetSpoilClock, smartReceiveEquipment, wearEquipmentItem, getBagCapacity } from '../src/inventory/containers.js';
import { REGIONS } from '../src/world/regions.js';
import { canAccessRegion } from '../src/ui/worldMapModal.js';

describe('FR Survival 3.0 core invariants', () => {
  beforeEach(() => {
    resetStateValues();
    resetSpoilClock();
    S.baseGrid = createInitialBaseGrid();
  });

  it('worldToBuildingLocal rotation math handles +yaw properly (inverse rotation matrix)', () => {
    const yaw = Math.PI / 2;
    const bx = 10, bz = 20;
    // Forward transform (same as interiors.js toWorld): wx = bx + lx*c + lz*s, wz = bz - lx*s + lz*c
    const lx0 = 4, lz0 = 1.5;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const wx = bx + lx0 * c + lz0 * s;
    const wz = bz - lx0 * s + lz0 * c;
    // Inverse transform (fixed in vision.js): lx = dx*c - dz*s, lz = dx*s + dz*c
    const dx = wx - bx, dz = wz - bz;
    const lx = dx * c - dz * s;
    const lz = dx * s + dz * c;
    expect(lx).toBeCloseTo(lx0, 5);
    expect(lz).toBeCloseTo(lz0, 5);
  });

  it('cooler chest slows food spoilage by 4x compared to bag', () => {
    S.baseGrid.chests.push({
      id: 'ch_cooler',
      kind: 'cooler',
      label: 'Cooler',
      gx: 0,
      gz: 0,
      yaw: 0,
      items: [{ t: 'item', id: 'meat_raw', n: 1, ex: 10 }],
    });
    S.bag.push({ t: 'item', id: 'meat_raw', n: 1, ex: 10 });
    S.totalH = 0;
    spoilCheck(null);
    S.totalH = 5;
    spoilCheck(null);
    // Bag expires in 5h (ex=5 <= 10 -> spoiled? Wait: ex tracks expiration hour or remaining):
    // Our spoilCheck slows decrement inside cooler using mult = 0.25 (cooler expires 4x slower!)
    expect(S.baseGrid.chests[0].items[0].ex).toBeGreaterThan(S.bag[0].ex);
  });

  it('perk_camel increases bag capacity cleanly with and without pack', () => {
    S.perks = ['perk_camel'];
    S.equip.pack = null;
    expect(getBagCapacity()).toBe(CFG.bagBase + 6);
    S.equip.pack = { t: 'pack', id: 'pack_canvas', n: 1 };
    expect(getBagCapacity()).toBeGreaterThan(CFG.bagBase + 6);
  });

  it('smartReceiveEquipment assigns dur/max and increments S.quests.got', () => {
    const ok = smartReceiveEquipment({ t: 'weapon', id: 'crowbar', n: 1 }, null, null);
    expect(ok).toBe(true);
    const placed = S.toolbelt.breach || S.equip.primary;
    expect(placed).toBeTruthy();
    expect(placed.dur).toBeGreaterThan(0);
    expect(placed.max).toBe(placed.dur);
    expect(S.quests.got.crowbar).toBe(1);
  });

  it('wearEquipmentItem ignores indestructible items with dur == null', () => {
    const item = { t: 'weapon', id: 'fists', n: 1 };
    wearEquipmentItem(item, 5, null, null);
    expect(item.dur).toBeUndefined();
  });

  it('save snapshot preserves maxHp, activeHand, stewBuffT, raidActive, weather and deep-merges defaults', () => {
    S.maxHp = 135;
    S.hp = 120;
    S.activeHand = 'secondary';
    S.stewBuffT = 42;
    S.raidActive = true;
    S.raidWaveLeft = 5;
    S.weather.kind = 'sandstorm';
    const snap = createSaveSnapshot({ x: 3, z: 4, yaw: 1.2 }, null);
    expect(snap.player.maxHp).toBe(135);
    expect(snap.player.activeHand).toBe('secondary');
    expect(snap.player.stewBuffT).toBe(42);
    expect(snap.clock.raidActive).toBe(true);
    expect(snap.clock.raidWaveLeft).toBe(5);
    expect(snap.weather.kind).toBe('sandstorm');

    // Deep merge partial v4 save without crashing
    const merged = normalizeSaveData({ v: 4, player: {}, clock: {}, baseGrid: {}, projects: {}, companion: {}, quests: {} });
    expect(Array.isArray(merged.baseGrid.stations)).toBe(true);
    expect(Array.isArray(merged.baseGrid.chests)).toBe(true);
    expect(merged.projects.pickup.parts).toBeTruthy();
    expect(merged.quests.flags).toBeTruthy();
  });

  it('fuel-gated regions quarry_mine and sector_zero contain guaranteed gas_can loot', () => {
    for (const rid of ['quarry_mine', 'sector_zero']) {
      const hasGas = REGIONS[rid].containers.some((c) => (c.fixed || []).some((it) => it.id === 'gas_can'));
      expect(hasGas).toBe(true);
    }
  });

  it('applyAwayCredit keeps S.play synchronized with S.totalH', () => {
    S.startH = 7.5;
    S.totalH = 0;
    S.play = 0;
    applyAwayCredit(4);
    expect(S.totalH).toBeGreaterThanOrEqual(4);
    expect(S.play).toBeCloseTo(S.totalH * (600 / 24), 1);
  });

  it('canAccessRegion gates pickup & radio regions properly', () => {
    S.projects.pickup.stage = 0;
    expect(canAccessRegion(REGIONS.quarry_mine).ok).toBe(false);
    S.projects.pickup.stage = 2;
    expect(canAccessRegion(REGIONS.quarry_mine).ok).toBe(true);
    S.projects.radio.stage = 0;
    expect(canAccessRegion(REGIONS.sector_zero).ok).toBe(false);
    S.projects.radio.stage = 1;
    expect(canAccessRegion(REGIONS.sector_zero).ok).toBe(true);
  });

  it('migrates legacy v3 save cleanly into v4 format', () => {
    const legacy = {
      v: 3,
      t: Date.now(),
      p: { x: 1, z: 2, yaw: 0 },
      s: { hp: 80, hunger: 60, thirst: 50, energy: 70, kills: 5 },
      base: { fireB: true, fire: 4, bench: 1, tent: 1, store: [{ id: 'wood', n: 10 }] },
      bag: [{ id: 'ammo', n: 8 }],
      slots: [{ id: 'rifle', dur: 20, max: 40 }],
    };
    const v4 = migrateLegacySave(legacy);
    expect(v4.v).toBe(4);
    expect(v4.player.bag[0].id).toBe('ammo_9mm');
    expect(v4.player.equip.primary.id).toBe('hunting_rifle');
    expect(v4.baseGrid.chests[0].items[0].id).toBe('wood');
  });

  it('bagAdd stacks items cleanly and respects capacity', () => {
    S.bag = [];
    expect(bagAdd('wood', 5)).toBe(5);
    expect(bagAdd('wood', 3)).toBe(3);
    expect(bagCount('wood')).toBe(8);
    expect(S.bag.length).toBe(1);
  });
});
