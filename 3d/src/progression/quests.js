// 5 Story Chapters (25 Quests) + Collectible Survivor Notes across the 7 regions
import { S } from '../core/state.js';
import { tr } from '../core/i18n.js';
import { addXp } from './blueprints.js';

export const CHAPTERS = [
  { id: 1, ar: 'الفصل 1: رماد الليلة الأولى', en: 'Ch 1: Ashes of Night One' },
  { id: 2, ar: 'الفصل 2: القرية النجدية والرفيق', en: 'Ch 2: Najdi Quarter & Loyal Hound' },
  { id: 3, ar: 'الفصل 3: هدير البيك أب واللاسلكي', en: 'Ch 3: Pickup Engine & Radio Signal' },
  { id: 4, ar: 'الفصل 4: ضباب المرتفعات والمنجم', en: 'Ch 4: Mist Woods & Deep Mine' },
  { id: 5, ar: 'الفصل 5: القطاع صفر تحت الأرض', en: 'Ch 5: Sector Zero Bunker' },
];

export const QUESTS = [
  // Chapter 1: Camp Survival
  { id: 'ch1_q1', ch: 1, xp: 50, ar: 'اجمع الموارد الأولية حول المخيم (حطب، حجارة، ألياف)', en: 'Gather wood, stone & fibre around camp', done: () => (S.quests.got.wood || 0) >= 4 && (S.quests.got.stone || 0) >= 3 && (S.quests.got.fiber || 0) >= 2 },
  { id: 'ch1_q2', ch: 1, xp: 60, ar: 'اصنع فأساً حجرياً أو معولاً حجرياً (يُضاف لحزام الأدوات)', en: 'Craft a Stone Axe or Pick (Auto-Toolbelt)', done: () => !!(S.toolbelt.axe || S.toolbelt.pick) },
  { id: 'ch1_q3', ch: 1, xp: 70, ar: 'ابنِ نار المخيم وأشعلها بالصوّان', en: 'Build & light the Campfire with flint', done: () => S.base.fireB && S.base.fire > 0 },
  { id: 'ch1_q4', ch: 1, xp: 80, ar: 'أصلح الورشة (المستوى 1) وضع صندوق تخزين في قاعدتك', en: 'Repair Workbench L1 & build a Storage Chest', done: () => S.base.bench >= 1 && S.baseGrid.chests.length >= 1 },
  { id: 'ch1_q5', ch: 1, xp: 90, ar: 'استخدم وضع البناء الحر لتشييد جدار وباب لحماية المخيم', en: 'Build at least 2 Base Walls/Doors in Build Mode', done: () => Object.values(S.baseGrid.cells).some((c) => c.wallN || c.wallS || c.wallE || c.wallW) },

  // Chapter 2: Najdi Quarter & Palm Wadi
  { id: 'ch2_q1', ch: 2, xp: 100, ar: 'سافر عبر حافة المخيم إلى حي الأطلال النجدي', en: 'Travel to Najdi Quarter via world map', done: () => !!S.quests.flags.visited_najdi_quarter },
  { id: 'ch2_q2', ch: 2, xp: 110, ar: 'ادخل مبنى نجدياً واقتحم غرفة مقفلة داخله', en: 'Enter a building & open a closed/locked room', done: () => !!S.quests.flags.opened_interior_room },
  { id: 'ch2_q3', ch: 2, xp: 120, ar: 'اجمع عتلة فولاذية أو اصنعها في الورشة', en: 'Obtain or craft a Crowbar', done: () => !!(S.toolbelt.breach || (S.quests.got.crowbar || 0) >= 1) },
  { id: 'ch2_q4', ch: 2, xp: 140, ar: 'سافر إلى وادي النخيل وأنقذ الكلب المرافق (رعد)', en: 'Visit Palm Wadi & rescue Raad the companion dog', done: () => S.companion.rescued },
  { id: 'ch2_q5', ch: 2, xp: 160, ar: 'اصطد حيواناً برياً في الوادي أو صد أول غارة على القاعدة', en: 'Hunt wild game in Wadi or repel a Base Raid', done: () => !!S.quests.flags.hunted_game || S.raidKills >= 3 },

  // Chapter 3: Highway Rest & Strategic Projects
  { id: 'ch3_q1', ch: 3, xp: 150, ar: 'تقدّم للمستوى 4 وافتح استراحة الطريق ومحطة الوقود', en: 'Reach Level 4 & visit Highway Rest Stop', done: () => !!S.quests.flags.visited_highway_rest },
  { id: 'ch3_q2', ch: 3, xp: 200, ar: 'اهزم زعيم ورشة الميكانيكا في استراحة الطريق', en: 'Defeat the Garage Juggernaut Boss', done: () => S.bossKillIds.includes('garage_boss') },
  { id: 'ch3_q3', ch: 3, xp: 220, ar: 'أكمل إصلاح سيارة البيك أب في المخيم لتفتح المحجر البعيد', en: 'Complete the Pickup Truck at Base', done: () => S.projects.pickup.stage >= 2 },
  { id: 'ch3_q4', ch: 3, xp: 220, ar: 'أصلح برج اللاسلكي في القاعدة والتقط شفرة القطاع صفر', en: 'Rebuild the Radio Tower & scan Sector Zero', done: () => S.projects.radio.stage >= 1 },

  // Chapter 4: Highland Woods & Quarry Deep Mine
  { id: 'ch4_q1', ch: 4, xp: 180, ar: 'ادخل غابات المرتفعات الضبابية واجمع الخشب الصلب', en: 'Travel to Highland Woods & gather Hardwood', done: () => (S.quests.got.hardwood || 0) >= 4 },
  { id: 'ch4_q2', ch: 4, xp: 200, ar: 'ابنِ فرن صهر المعادن وأنتج سبائك الحديد والنحاس', en: 'Build the Ore Smelter & smelt iron/copper ingots', done: () => (S.quests.got.iron_ingot || 0) >= 3 },
  { id: 'ch4_q3', ch: 4, xp: 240, ar: 'سافر للمحجر وانزل مصعد المنجم العميق تحت الأرض', en: 'Descend into Quarry Deep Mine (B1)', done: () => !!S.quests.flags.visited_mine_b1 },
  { id: 'ch4_q4', ch: 4, xp: 260, ar: 'اصنع كمامة غاز ومطرقة ثقيلة لاقتحام خزائن العمق', en: 'Craft a Gas Mask or Sledgehammer', done: () => (S.quests.got.gas_mask || 0) >= 1 || (S.quests.got.sledgehammer || 0) >= 1 },

  // Chapter 5: Sector Zero Military Bunker
  { id: 'ch5_q1', ch: 5, xp: 300, ar: 'اقتحم ساحة القطاع صفر وانزل للمخبأ العسكري تحت الأرض', en: 'Infiltrate Sector Zero & descend to Bunker F1', done: () => !!S.quests.flags.visited_bunker_f1 },
  { id: 'ch5_q2', ch: 5, xp: 400, ar: 'احصل على بطاقة الدخول وانزل للطابق الثاني (الترسانة)', en: 'Enter Bunker F2 Armory & Lab', done: () => !!S.quests.flags.visited_bunker_f2 },
  { id: 'ch5_q3', ch: 5, xp: 600, ar: 'اهزم قائد القطاع صفر المدرع وافتح الخزنة العسكرية الكبرى', en: 'Defeat the Sector Zero Commander Boss!', done: () => S.bossKillIds.includes('bunker_boss') },
];

export const SURVIVOR_NOTES = {
  note_najdi: {
    ar: 'يوميات ناجٍ — الحي النجدي: أغلقنا أبواب البيوت بالمفاتيح والعتلات، لكن الصارخين يتبعون أي ضجيج عالٍ. لا تكسر الأبواب بالفأس إن وجدت عتلة!',
    en: 'Najdi Survivor Note: We barred the rooms inside, but Screamers summon the whole street if you bash doors loudly. Use a crowbar!',
  },
  note_wadi: {
    ar: 'رسالة راعٍ — وادي النخيل: كلبي الوفي رعد أصيب قرب الصخور الغربية وهو يحميني من الذئاب. من يجد ضمادة وقطعة لحم فليعالجه وسيدله على المخاطر.',
    en: 'Shepherd Note: My loyal hound Raad was wounded by wolves near the western rocks. Heal him with a bandage and meat—he senses zombies behind closed doors.',
  },
  note_highway: {
    ar: 'سجل محطة الوقود: ميكانيكي الورشة تحوّل إلى وحش ضخم مدرع! اتركه يرتطم بالأعمدة أثناء اندفاعه لتنهال عليه بالضرب.',
    en: 'Station Log: The Garage mechanic turned into an armored Juggernaut! Dodge his red charge path into walls to stun him.',
  },
  note_mine: {
    ar: 'تحذير المنجم: الغازات السامة تتسرب في نفق الخزنة السفلي، ولا ينجو من يدخلها بدون كمامة الغاز التكتيكية.',
    en: 'Mine Warning: Toxic gas leaks through the lower vault tunnel. Never breach it without a Tactical Gas Mask.',
  },
};

export function getActiveQuest() {
  for (const q of QUESTS) {
    if (!S.quests.completed.includes(q.id)) return q;
  }
  return null;
}

export function updateQuests(toastFn, sfx) {
  let q = getActiveQuest();
  while (q && q.done()) {
    S.quests.completed.push(q.id);
    S.quests.chapter = Math.max(S.quests.chapter, q.ch);
    if (toastFn) toastFn(tr(`✓ أنجزت: ${q.ar}`, `✓ Completed: ${q.en}`), 'rare');
    addXp(q.xp || 80, toastFn, sfx);
    q = getActiveQuest();
    if (q) S.quests.activeId = q.id;
  }
  if (q) S.quests.activeId = q.id;
}
