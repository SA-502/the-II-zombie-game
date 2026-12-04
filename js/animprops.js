/* GRAVEWAVE — animated map props (Dustline Outpost): spinning helicopter rotor, swaying palms and tents,
   blinking lamps + steam on the oil tanks.

   The static map layers are baked once; anything that moves is drawn here each frame instead, only for the
   props that are on screen, straight from small pre-baked sprites (assets/props/*, made by
   tools/pixelart/gen_props.py) or the existing prop images with a tiny transform. Cheap enough for 30 FPS phones. */
(function () {
  'use strict';
  const GW = window.GW, U = GW.U, T = GW.CFG.TILE, M = GW.Map;
  const AP = (GW.AnimProps = {});

  const OWNED = { g_heli: 1, g_palm: 1, g_tent: 1, g_oil_tank: 1 };
  const IMG = { g_heli: 'gemini_prop_heli', g_palm: 'gemini_prop_palm', g_tent: 'gemini_prop_tent', g_oil_tank: 'gemini_prop_oil_tank' };
  const PAD = 4, LIFT = 14; // same placement as the baked props in map_gemini.js (paintProp, top pass)

  /** True if this prop kind is drawn by this module (and so left out of the baked layer). */
  AP.owns = (kind) => !!OWNED[kind] && !!(GW.Assets && GW.Assets.get('ap_heli'));

  let list = null, listFor = null;
  function props() {
    if (listFor !== M.props) {
      listFor = M.props;
      list = M.props.filter((p) => OWNED[p.kind]).map((p) => ({
        p, kind: p.kind, x: p.tx * T - PAD, y: p.ty * T - LIFT - PAD, w: p.w * T + PAD * 2, h: p.h * T + PAD * 2,
        ph: U.hash(p.tx, p.ty, 77) * 6.283,
      }));
    }
    return list;
  }

  function heli(g, e, t) {
    const body = GW.Assets.get('ap_heli'), rot = GW.Assets.get('ap_rotor');
    if (!body || !rot) return;
    const s = 1.5; // 1.5 game px per art px, like the player skins: pixels stay square and even
    const ox = e.x + PAD, oy = e.y + PAD, sz = 128 * s;
    g.imageSmoothingEnabled = false;
    g.drawImage(body, ox, oy, sz, sz);
    const tf = Math.floor(t * 24) & 3; // tail rotor: fast flicker
    g.drawImage(rot, tf * 16, 128, 16, 16, ox + 56 * s, oy + 106 * s, 16 * s, 16 * s);
    const f = Math.floor(t * 12) & 7; // main rotor: slow pixel steps (90 degrees every 8 frames)
    g.drawImage(rot, f * 128, 0, 128, 128, ox, oy, sz, sz);
    g.imageSmoothingEnabled = true;
    // a red beacon on the tail that blinks
    if ((t * 1.3) % 1 < 0.2) {
      g.fillStyle = '#ff3b4e';
      g.fillRect(ox + 64 * s - 2, oy + 120 * s, 4, 4);
    }
  }

  function swayed(g, e, t, amp, rate, scl) {
    const im = GW.Assets.get(IMG[e.kind]);
    if (!im) return;
    const q = Math.floor(t * 10) / 10; // stepped, so it reads as hand-animated pixel art
    const a = Math.sin(q * rate + e.ph) * amp, k = 1 + Math.sin(q * rate * 1.9 + e.ph * 2) * scl;
    g.save();
    g.translate(e.x + e.w / 2, e.y + e.h / 2);
    g.rotate(a + (e.p.rot || 0));
    g.scale(k, k);
    g.drawImage(im, -e.w / 2, -e.h / 2, e.w, e.h);
    g.restore();
  }

  function tank(g, e, t) {
    const im = GW.Assets.get(IMG[e.kind]), st = GW.Assets.get('ap_steam');
    if (!im) return;
    g.drawImage(im, e.x, e.y, e.w, e.h);
    // pressure lamp: alternates red / green
    const on = ((t * 0.9 + e.ph) % 2) < 1;
    const lx = e.x + e.w * 0.69, ly = e.y + e.h * 0.25, ls = Math.max(5, e.w * 0.03);
    g.fillStyle = on ? '#ff3b4e' : '#3dff8b';
    g.globalAlpha = 0.3;
    g.fillRect(lx - ls, ly - ls, ls * 3, ls * 3);
    g.globalAlpha = 1;
    g.fillRect(lx, ly, ls, ls);
    // steam leaking from the valve
    if (st) {
      const f = Math.floor(t * 5 + e.ph) % 6;
      const sz = Math.round(e.w * 0.22);
      g.imageSmoothingEnabled = false;
      g.drawImage(st, f * 16, 0, 16, 16, e.x + e.w * 0.3 - sz / 2, e.y + e.h * 0.7 - sz, sz, sz);
      g.imageSmoothingEnabled = true;
    }
  }

  /** Draw every animated prop inside `view` (world rect). Called right after the baked top layer. */
  AP.draw = function (g, view, t) {
    if (!GW.Assets || M.activeMap !== 'gemini') return;
    for (const e of props()) {
      if (e.x + e.w < view.x || e.x > view.x + view.w || e.y + e.h < view.y || e.y > view.y + view.h) continue;
      if (e.kind === 'g_heli') heli(g, e, t);
      else if (e.kind === 'g_palm') swayed(g, e, t, 0.04, 1.1, 0.018);
      else if (e.kind === 'g_tent') swayed(g, e, t, 0.012, 1.7, 0.01);
      else if (e.kind === 'g_oil_tank') tank(g, e, t);
    }
  };
})();
