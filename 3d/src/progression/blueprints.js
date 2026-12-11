// Survivor Level 1-30 curve, Blueprint Skill Tree, and Milestones Perks
import { S } from '../core/state.js';
import { tr } from '../core/i18n.js';

export const MAX_LEVEL = 30;
export const xpForLevel = (lvl) => Math.round(80 * Math.pow(lvl, 1.35));

export const BLUEPRINTS = [
  { id: 'bp_stone_tools', lvl: 1, pts: 0, free: true, ar: 'أدوات الصوان والحجر', en: 'Stone & Flint Basics', descAr: 'مفتوحة من البداية', descEn: 'Unlocked at start' },
  { id: 'bp_camp_basics', lvl: 1, pts: 0, free: true, ar: 'أساسيات المخيم', en: 'Camp Basics', descAr: 'النار والورشة والخيمة', descEn: 'Campfire, Workbench & Tent' },
  { id: 'bp_slingshot', lvl: 1, pts: 0, free: true, ar: 'المقلاع والرمح', en: 'Slingshot & Spear', descAr: 'أسلحة بدائية للصيد والتسلل', descEn: 'Early hunting & stealth weapons' },
  { id: 'bp_bow', lvl: 2, pts: 1, ar: 'مخطط قوس الصيد', en: 'Hunting Bow Blueprint', descAr: 'يفتح القوس الصامت للغزلان والصارخ', descEn: 'Unlocks silent Hunting Bow' },
  { id: 'bp_leather_armor', lvl: 3, pts: 1, ar: 'سترة جلدية', en: 'Leather Armor', descAr: 'دفاع أولي 15% من الجلود', descEn: '15% damage reduction vest' },
  { id: 'bp_breach', lvl: 4, pts: 1, ar: 'معدات الاقتحام', en: 'Breach Gear', descAr: 'يفتح صناعة العتلة ومقص الحديد', descEn: 'Unlocks Crowbar & Bolt Cutters' },
  { id: 'bp_packs', lvl: 5, pts: 1, ar: 'حقيبة جلدية (32 خانة)', en: 'Ranger Pack (32)', descAr: 'يرفع سعة الشنطة إلى 32 خانة', descEn: '32-slot Ranger Pack' },
  { id: 'bp_scrap_armor', lvl: 7, pts: 1, ar: 'درع صفائح حديد', en: 'Scrap Plate Armor', descAr: 'حماية قوية 28% للأحياء والغابة', descEn: '28% iron plate protection' },
  { id: 'bp_heavy', lvl: 9, pts: 1, ar: 'المطرقة الثقيلة', en: 'Sledgehammer', descAr: 'تهدم الجدران المتصدعة وتحطم الدروع', descEn: 'Breaks cracked walls & heavy armor' },
  { id: 'bp_hunter_bow', lvl: 10, pts: 1, ar: 'القوس المقوّى', en: 'Composite Bow', descAr: 'قوس خارق بصمت تام', descEn: 'Silent piercing composite bow' },
  { id: 'bp_packs2', lvl: 11, pts: 1, ar: 'حقيبة رحّالة (40 خانة)', en: 'Expedition Pack (40)', descAr: 'أوسع شنطة قبل القطاع صفر', descEn: '40-slot heavy pack' },
  { id: 'bp_ammo', lvl: 12, pts: 1, ar: 'إنتاج الذخيرة', en: 'Ammunition Press', descAr: 'صناعة طلقات المسدس والشوتقن والبندقية', descEn: 'Craft 9mm, shells & rifle ammo' },
  { id: 'bp_gasmask', lvl: 13, pts: 1, ar: 'كمامة الغاز التكتيكية', en: 'Tactical Gas Mask', descAr: 'مناعة تامة ضد غرف الغاز السام', descEn: '100% toxic gas immunity' },
  { id: 'bp_tac_armor', lvl: 15, pts: 2, ar: 'الدرع العسكري المصفح', en: 'Tactical Body Armor', descAr: 'أقوى حماية 45% للقطاع صفر', descEn: '45% top-tier tactical armor' },
];

export const PERKS = [
  { id: 'perk_silent', lvl: 5, ar: 'خطوات الصياد', en: 'Hunter Stride', descAr: 'ضجيج التسلل أقل بـ 30%', descEn: '30% quieter crouch steps' },
  { id: 'perk_camel', lvl: 10, ar: 'ظهر الجمل', en: 'Pack Mule', descAr: '+6 خانات إضافية في الشنطة للأبد', descEn: '+6 permanent bag slots' },
  { id: 'perk_vitality', lvl: 15, ar: 'عزيمة البقاء', en: 'Iron Vitality', descAr: '+25 صحة قصوى دائمة', descEn: '+25 permanent Max HP' },
  { id: 'perk_artisan', lvl: 20, ar: 'يد الحرفي', en: 'Master Artisan', descAr: 'استهلاك اللياقة في المراوغة أقل بـ 25%', descEn: '25% faster stamina recovery' },
];

export function addXp(amount, toastFn = null, sfx = null) {
  if (S.level >= MAX_LEVEL) return;
  S.xp += amount;
  let leveled = false;
  while (S.level < MAX_LEVEL && S.xp >= xpForLevel(S.level)) {
    S.xp -= xpForLevel(S.level);
    S.level++;
    S.skillPoints++;
    leveled = true;
    // Auto-unlock free region access at milestones
    if (S.level >= 4 && !S.unlockedRegions.includes('highway_rest')) S.unlockedRegions.push('highway_rest');
    if (S.level >= 7 && !S.unlockedRegions.includes('highland_woods')) S.unlockedRegions.push('highland_woods');
    for (const pk of PERKS) {
      if (pk.lvl === S.level && !S.perks.includes(pk.id)) {
        S.perks.push(pk.id);
        if (pk.id === 'perk_vitality') { S.maxHp += 25; S.hp = Math.min(S.maxHp, S.hp + 25); }
      }
    }
  }
  if (leveled) {
    if (sfx && sfx.uiConfirm) sfx.uiConfirm();
    if (toastFn) toastFn(tr(`ترقيت للمستوى ${S.level}! (+1 نقطة مخطط)`, `Level Up ${S.level}! (+1 Blueprint Pt)`), 'rare');
  }
}

export function unlockBlueprint(bpId, toastFn = null, sfx = null) {
  const bp = BLUEPRINTS.find((b) => b.id === bpId);
  if (!bp || S.blueprints.includes(bpId)) return false;
  if (S.level < bp.lvl || S.skillPoints < bp.pts) return false;
  S.skillPoints -= bp.pts;
  S.blueprints.push(bpId);
  if (sfx && sfx.uiConfirm) sfx.uiConfirm();
  if (toastFn) toastFn(tr(`فتحت مخطط: ${bp.ar}`, `Unlocked blueprint: ${bp.en}`), 'rare');
  return true;
}

export function hasBlueprint(bpId) {
  if (!bpId) return true;
  return S.blueprints.includes(bpId);
}
