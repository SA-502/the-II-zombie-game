#!/usr/bin/env node
/*
 * Map sanity check, headless (uses the server's sandbox, so it runs the real map code).
 *
 *   node tools/check_map.js [lumina|gemini|frostfall ...]      (default: all three)
 *
 * Fails (exit 1) when, on any map:
 *   1. two zones touch with no wall or door between them (a bought door would be pointless),
 *   2. a zone cannot be reached from the start once every door is open,
 *   3. a wall-buy, perk, crate, generator, window or riser cannot be reached on foot.
 */
'use strict';
const path = require('path');
const { Sim } = require(path.join(__dirname, '..', 'server', 'sim.js'));

function check(id) {
  const errors = [];
  const sim = new Sim(1, [0], () => {}, id);
  const M = sim.GW.Map, TT = M.TT, W = M.W, H = M.H;
  const name = (z) => (M.zones[z] && (M.zones[z].short || M.zones[z].name)) || String(z);
  const floor = (t) => t === TT.FLOOR || t === TT.LOW;
  const open = (t) => floor(t) || t === TT.DOOR; // doors count as open for reachability

  // 1. zones touching with no door/wall between them
  const touch = {};
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!floor(M.tiles[i])) continue;
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx >= W || ny >= H) continue;
        const j = ny * W + nx;
        if (!floor(M.tiles[j])) continue;
        const a = M.zone[i], b = M.zone[j];
        if (a >= 0 && b >= 0 && a !== b) (touch[[name(a), name(b)].sort().join(' | ')] = touch[[name(a), name(b)].sort().join(' | ')] || []).push(x + ',' + y);
      }
    }
  for (const k in touch) errors.push('zones touch with no door: ' + k + ' at ' + touch[k].slice(0, 6).join(' '));

  // 2 + 3. flood from the start with every door open
  const start = M.spawn || M.start || null;
  let sx = -1, sy = -1;
  if (start && start.x !== undefined) { sx = Math.floor(start.x / sim.GW.CFG.TILE); sy = Math.floor(start.y / sim.GW.CFG.TILE); }
  if (sx < 0 || !open(M.tiles[sy * W + sx])) {
    outer: for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (M.zone[y * W + x] === M.Z.HUB && floor(M.tiles[y * W + x])) { sx = x; sy = y; break outer; }
  }
  const seen = new Uint8Array(W * H), q = [sy * W + sx];
  seen[q[0]] = 1;
  while (q.length) {
    const c = q.pop(), x = c % W, y = (c / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const i = ny * W + nx;
      if (seen[i] || !open(M.tiles[i])) continue;
      seen[i] = 1;
      q.push(i);
    }
  }
  const reach = (x, y) => x >= 0 && y >= 0 && x < W && y < H && seen[y * W + x] === 1;
  const near = (x, y) => reach(x, y) || reach(x + 1, y) || reach(x - 1, y) || reach(x, y + 1) || reach(x, y - 1);

  const zoneSeen = new Set();
  for (let i = 0; i < W * H; i++) if (seen[i] && M.zone[i] >= 0) zoneSeen.add(M.zone[i]);
  for (const z of M.zones) if (!zoneSeen.has(z.id)) errors.push('zone not reachable even with every door open: ' + name(z.id));

  for (const wb of M.wallbuys || []) if (!reach(wb.tx + wb.fx, wb.ty + wb.fy)) errors.push('wall-buy ' + wb.weapon + ' not reachable at ' + wb.tx + ',' + wb.ty);
  for (const s of M.perkSpots || []) if (!near(s.tx, s.ty)) errors.push('perk ' + s.perk + ' not reachable at ' + s.tx + ',' + s.ty);
  for (const b of M.boxSpots || []) if (!near(b.tx, b.ty)) errors.push('crate not reachable at ' + b.tx + ',' + b.ty);
  for (const g of M.generators || []) if (!near(g.tx, g.ty)) errors.push('generator not reachable at ' + g.tx + ',' + g.ty);
  for (const w of M.windows || []) if (!reach(w.ix, w.iy)) errors.push('window inner side not reachable at ' + w.tx + ',' + w.ty);
  for (const r of M.risers || []) if (!reach(r.tx, r.ty)) errors.push('riser not reachable at ' + r.tx + ',' + r.ty);

  // the server sim must run
  try {
    for (let i = 0; i < 1800; i++) sim.GW.Game.update(1 / 60);
  } catch (e) {
    errors.push('simulation threw: ' + (e && e.stack || e));
  }
  return errors;
}

const ids = process.argv.length > 2 ? process.argv.slice(2) : ['lumina', 'gemini', 'frostfall'];
let bad = 0;
for (const id of ids) {
  const errs = check(id);
  console.log((errs.length ? 'FAIL ' : 'ok   ') + id);
  for (const e of errs) console.log('       - ' + e);
  bad += errs.length;
}
process.exit(bad ? 1 : 0);
