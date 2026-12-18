// Scheduled Night Siege Raids on Camp Homestead (attack outer walls/traps, NEVER wipe chests)
import { CFG } from '../core/config.js';
import { S } from '../core/state.js';
import { tr } from '../core/i18n.js';
import { rand } from '../core/utils.js';
import { BASE_RUNTIME } from './gridBuilder.js';

let raidSpawnTimer = 0;
let raidWarned = false;

export function resetRaidState() {
  raidSpawnTimer = 0;
  raidWarned = false;
}

export function startSiegeRaid(createZombieFn, bannerFn, sfx) {
  if (S.raidActive || S.regionId !== 'camp' || S.floorId !== 'surface') return;
  const waveSize = Math.min(22, 6 + Math.floor(S.day * 1.1));
  S.raidActive = true;
  S.raidWaveLeft = waveSize;
  S.raidKills = 0;
  raidSpawnTimer = 0.5;
  if (bannerFn) bannerFn(tr('بدأت غارة الحصار الليلية! دافع عن قاعدتك', 'Night Siege Raid started! Defend your homestead'), 3200);
  if (sfx && sfx.horn) sfx.horn();
  S.shake = 0.45;
}

export function updateSiegeRaids(dt, player, zombies, createZombieFn, addContainerFn, addXpFn, bannerFn, toastFn, sfx, onWallsChanged, damageZombieFn = null) {
  if (S.regionId !== 'camp' || S.floorId !== 'surface') return;

  // Spike traps are always active at camp (even against ambient wanderers!)
  for (const trp of BASE_RUNTIME.traps) {
    const src = trp.ref || trp;
    if (src.hp <= 0) continue;
    for (let i = zombies.length - 1; i >= 0; i--) {
      const z = zombies[i];
      if (!z || z.state === 'dead' || z.state === 'rising') continue;
      if (Math.hypot(z.x - trp.wx, z.z - trp.wz) < 1.25) {
        z.trapSlowT = 0.8;
        z.trapTick = (z.trapTick || 0) - dt;
        if (z.trapTick <= 0) {
          z.trapTick = 0.7;
          src.hp = Math.max(0, src.hp - 4);
          trp.hp = src.hp;
          if (damageZombieFn) damageZombieFn(z, 2.8, z.x - trp.wx, z.z - trp.wz, { silent: true, knock: 0.08 });
          else {
            z.hp -= 2.8;
            if (z.hp <= 0 && z.killMe) z.killMe();
          }
        }
      }
    }
  }

  // 12-hour advance warning on raid day
  const hoursUntilRaid = (S.raidNextDay - S.day) * 24 + (CFG.raidHour - S.clockH);
  if (hoursUntilRaid > 0 && hoursUntilRaid <= CFG.raidWarnHours && !raidWarned) {
    raidWarned = true;
    if (toastFn) toastFn(tr(`تحذير: غارة حصار على القاعدة الليلة الساعة ${CFG.raidHour}:00`, `Warning: Base Siege Raid tonight at ${CFG.raidHour}:00`), 'bad');
  }

  // Trigger at scheduled hour when awake
  if (!S.raidActive && !S.sleep && S.day >= S.raidNextDay && S.clockH >= CFG.raidHour) {
    startSiegeRaid(createZombieFn, bannerFn, sfx);
  }

  if (!S.raidActive) return;

  // Spawn raiders in staggered bursts from camp perimeter
  raidSpawnTimer -= dt;
  const activeRaiders = zombies.filter((z) => z.raider && z.state !== 'dead').length;
  if (S.raidWaveLeft > 0 && raidSpawnTimer <= 0 && activeRaiders < 9) {
    raidSpawnTimer = 2.6;
    const batch = Math.min(3, S.raidWaveLeft);
    const a0 = Math.random() * Math.PI * 2;
    for (let i = 0; i < batch; i++) {
      const a = a0 + (Math.random() - 0.5) * 0.6;
      const dist = rand(29, 36);
      let type = 'walker';
      const r = Math.random();
      if (S.day >= 12 && r < 0.14) type = 'brute';
      else if (S.day >= 6 && r < 0.34) type = 'worker';
      else if (r < 0.58) type = 'runner';

      const z = createZombieFn(type, Math.cos(a) * dist, Math.sin(a) * dist, 'chase');
      z.raider = true;
      z.horde = true;
      S.raidWaveLeft--;
    }
  }

  // Raiders prioritize blocking base walls on their way in
  let wallDamaged = false;
  for (const z of zombies) {
    if (!z.raider || z.state === 'dead' || z.state === 'rising') continue;
    for (const wObj of BASE_RUNTIME.walls) {
      if (wObj.w.hp <= 0) continue;
      if (Math.hypot(z.x - wObj.wx, z.z - wObj.wz) < z.r + 1.05) {
        z.wallHitT = (z.wallHitT || 0) - dt;
        if (z.wallHitT <= 0) {
          z.wallHitT = 0.9;
          const dmg = z.type === 'brute' ? 35 : z.type === 'worker' ? 16 : 10;
          wObj.w.hp = Math.max(0, wObj.w.hp - dmg);
          if (sfx && sfx.bashDoor) sfx.bashDoor();
          if (wObj.w.hp <= 0) {
            wallDamaged = true;
            if (toastFn) toastFn(tr('اخترق الزومبي أحد جدران القاعدة!', 'Zombies breached a base wall!'), 'bad');
          }
        }
      }
    }
  }
  if (wallDamaged && onWallsChanged) onWallsChanged();

  // Check Raid victory!
  if (S.raidWaveLeft <= 0 && activeRaiders === 0) {
    S.raidActive = false;
    S.raidNextDay = S.day + CFG.raidIntervalDays;
    raidWarned = false;
    if (addContainerFn) {
      addContainerFn('raidcache', player.x + 2.2, player.z + 1.8, 0.3, { dyn: true, respawn: false });
    }
    if (addXpFn) addXpFn(160);
    if (bannerFn) bannerFn(tr('صددت الغارة بنجاح! سقط صندوق غنائم قرب القاعدة', 'Raid Repelled! Supply cache dropped nearby'), 3400);
    if (sfx && sfx.uiConfirm) sfx.uiConfirm();
  }
}
