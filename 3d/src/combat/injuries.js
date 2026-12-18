// Player injury status system (bleeding, wound infection, sprain, toxic poison) and armor mitigation
import { CFG } from '../core/config.js';
import { S } from '../core/state.js';
import { tr } from '../core/i18n.js';
import { clamp } from '../core/utils.js';
import { getArmorDR, hasGasImmunity, wearEquipmentItem } from '../inventory/containers.js';

export function getEffectiveMaxStamina() {
  return Math.max(45, CFG.staminaMax - (S.injuries.infect > 0 ? CFG.infectMaxCapDrop : 0));
}

export function getSprintMultiplier() {
  let m = 1.0;
  if (S.injuries.sprain > 0) m *= (1 - CFG.sprainSprintDrop);
  if (S.stewBuffT > 0) m *= 1.12;
  return m;
}

export function applyIncomingPlayerDamage(rawDmg, kind, options = {}) {
  const { addDecal, player, toast, sfx, onHurt, onDie, onGearChanged } = options;
  if (S.over || S.sleep) return false;

  // Dodge roll immunity frames!
  if (S.dodging && S.dodgeT > (CFG.dodgeDur - CFG.dodgeIframes)) {
    return false;
  }

  const dr = getArmorDR();
  const dmg = Math.max(1, rawDmg * (1 - dr));
  S.hp = Math.max(0, S.hp - dmg);
  S.lastHurt = kind || 'hit';
  S.hurtT = 0.38;
  S.shake = Math.min(0.65, S.shake + 0.25);

  if (S.equip.armor) wearEquipmentItem(S.equip.armor, 2, toast, onGearChanged);
  if (S.equip.head) wearEquipmentItem(S.equip.head, 1, toast, onGearChanged);

  // Status injury rolls
  if (kind === 'stalker' || (kind === 'wolf' && Math.random() < 0.45) || (rawDmg >= 12 && Math.random() < 0.28)) {
    if (S.injuries.bleed <= 0) {
      S.injuries.bleed = CFG.bleedDur;
      if (toast) toast(tr('أصبت بنزيف! استخدم ضمادة لإيقافه', 'Bleeding! Use a bandage to stop it'), 'bad');
    }
  }
  if ((kind === 'walker' || kind === 'runner' || kind === 'bloater' || kind === 'grab') && dr < 0.25 && Math.random() < (kind === 'grab' ? 0.12 : 0.07)) {
    if (S.injuries.infect <= 0) {
      S.injuries.infect = 180;
      if (toast) toast(tr('جرحك تلوّث! لياقتك القصوى أقل. العلاج: شاي أعشاب أو مضاد حيوي', 'Wound infected! Lower max stamina. Cure: herbal tea or antibiotics'), 'bad');
    }
  }
  if ((kind === 'brute' || kind === 'garage_boss' || kind === 'bunker_boss') && Math.random() < 0.45) {
    if (S.injuries.sprain <= 0) {
      S.injuries.sprain = CFG.sprainDur;
      if (toast) toast(tr('التواء في الكاحل! تنخفض سرعة الركض حتى تستخدم جبيرة', 'Ankle sprained! Craft or use a splint'), 'bad');
    }
  }

  if (addDecal && player) addDecal(player.x, player.z, 0.9);
  if (sfx && sfx.hurt) sfx.hurt();
  if (onHurt) onHurt();
  if (S.hp <= 0 && onDie) onDie();
  return true;
}

export function updateInjuries(dt, player, inToxicGas, toast, onDie) {
  if (!S.running || S.over || S.sleep) return;

  if (S.stewBuffT > 0) S.stewBuffT = Math.max(0, S.stewBuffT - dt);

  if (S.injuries.bleed > 0) {
    S.injuries.bleed = Math.max(0, S.injuries.bleed - dt);
    S.hp = Math.max(0, S.hp - CFG.bleedDps * dt);
    S.lastHurt = 'bleed';
  }
  if (S.injuries.infect > 0) {
    S.injuries.infect = Math.max(0, S.injuries.infect - dt);
  }
  if (S.injuries.sprain > 0) {
    S.injuries.sprain = Math.max(0, S.injuries.sprain - dt);
  }

  if (inToxicGas && !hasGasImmunity()) {
    S.injuries.poison = Math.max(S.injuries.poison, 4.0);
    S.hp = Math.max(0, S.hp - CFG.gasDps * dt);
    S.lastHurt = 'gas';
    S.gasNoteT = (S.gasNoteT || 0) - dt;
    if (S.gasNoteT <= 0 && toast) {
      S.gasNoteT = 3.5;
      toast(tr('غاز سام! تحتاج كمامة غاز أو اخرج فوراً', 'Toxic gas! Equip a gas mask or get clear!'), 'bad');
    }
  } else if (S.injuries.poison > 0) {
    S.injuries.poison = Math.max(0, S.injuries.poison - dt);
    S.hp = Math.max(0, S.hp - 0.6 * dt);
    S.lastHurt = 'gas';
  }

  if (S.hp <= 0 && onDie) onDie();
}
