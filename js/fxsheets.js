/* GRAVEWAVE — pixel-art effects played from sprite sheets.
   The sheets are made with pixelfx (github.com/SA-502/pixelfx_DESIGHN, src/fx/topdown/*): rendered once to
   assets/fx/*.webp, played here frame by frame. If a sheet hasn't loaded, play() returns false and the caller
   falls back to the procedural effect, so nothing breaks offline or on file://. */
(function () {
  'use strict';
  const GW = window.GW, U = GW.U, FX = GW.FX;

  // frame grids, copied from each sheet's JSON (meta.pixelfx): fps, frames, frame size, pivot, columns.
  // size: the effect's reference radius in art pixels (explosion: its shock ring; acid: its puddle)
  const SHEETS = {
    explosion: { file: 'assets/fx/explosion.webp', fps: 30, n: 103, w: 224, h: 224, px: 112, py: 112, cols: 11, size: 80 },
    explosionToxic: { file: 'assets/fx/explosion-toxic.webp', fps: 30, n: 103, w: 224, h: 224, px: 112, py: 112, cols: 11, size: 80 },
    acid: { file: 'assets/fx/acid-splash.webp', fps: 20, n: 73, w: 176, h: 176, px: 88, py: 88, cols: 9, size: 21 },
    blood: { file: 'assets/fx/blood-splat.webp', fps: 30, n: 67, w: 144, h: 104, px: 36, py: 52, cols: 7, size: 1 },
  };

  const S = (FX.Sheets = { list: [], max: 48, img: {}, def: SHEETS });
  for (const k in SHEETS) {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => (S.img[k] = im);
    im.src = SHEETS[k].file;
  }
  S.has = (k) => !!S.img[k];
  /** Seconds a sheet runs for. */
  S.length = (k) => SHEETS[k].n / SHEETS[k].fps;

  /**
   * Start an effect at a world point. opts: { scale, angle, flip, layer: 'floor' | 'air' }.
   * Returns false when the sheet isn't loaded (use the old effect then).
   */
  S.play = function (k, x, y, opts) {
    if (!S.img[k]) return false;
    opts = opts || {};
    if (S.list.length >= S.max) {
      // drop the oldest blood first, then the oldest of anything
      let i = S.list.findIndex((e) => e.k === 'blood');
      S.list.splice(i < 0 ? 0 : i, 1);
    }
    S.list.push({ k, x, y, t: 0, scale: opts.scale || 1, angle: opts.angle || 0, flip: !!opts.flip, layer: opts.layer || 'air' });
    return true;
  };

  S.update = function (dt) {
    for (let i = S.list.length - 1; i >= 0; i--) {
      const e = S.list[i];
      e.t += dt;
      if (e.t >= S.length(e.k)) S.list.splice(i, 1);
    }
  };

  /** Draw frame `t` (seconds) of sheet k centred on its pivot at x, y. */
  S.drawAt = function (ctx, k, t, x, y, scale, angle, flip, alpha) {
    const im = S.img[k];
    if (!im) return false;
    const d = SHEETS[k], i = U.clamp(Math.floor(t * d.fps), 0, d.n - 1);
    const sx = (i % d.cols) * d.w, sy = Math.floor(i / d.cols) * d.h;
    const smooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false; // keep the pixels crisp
    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    ctx.scale(scale, flip ? -scale : scale); // flip mirrors across the travel direction, so a spray still goes the same way
    if (alpha !== undefined) ctx.globalAlpha = alpha;
    ctx.drawImage(im, sx, sy, d.w, d.h, -d.px, -d.py, d.w, d.h);
    ctx.restore();
    ctx.imageSmoothingEnabled = smooth;
    return true;
  };

  /** Draw every running effect on one layer. inView(x, y, r) skips what's off screen. */
  S.draw = function (ctx, layer, inView) {
    for (const e of S.list) {
      if (e.layer !== layer) continue;
      const d = SHEETS[e.k], r = Math.max(d.w, d.h) * e.scale;
      if (inView && !inView(e.x, e.y, r)) continue;
      S.drawAt(ctx, e.k, e.t, e.x, e.y, e.scale, e.angle, e.flip);
    }
  };

  /**
   * Acid puddles last as long as the game says (C.ZOMBIE.spit.puddleLife), not as long as the sheet:
   * play the splash, rock back and forth through the boiling part while the puddle lives, and play the
   * last second (it eats itself away) as the puddle runs out.
   */
  S.acidTime = function (elapsed, left) {
    const L = S.length('acid'), A0 = 0.9, A1 = 2.2, END = 1.0;
    if (left < END) return L - left;
    if (elapsed < A0) return elapsed;
    const span = A1 - A0, ph = (elapsed - A0) % (span * 2);
    return A0 + (ph < span ? ph : span * 2 - ph);
  };


  /* ------------------------------------------------------------------ */
  /* scorch marks: pixel-art burn / frost / coal patches on the floor that fade away              */
  /* (they replace the old permanent black ellipses stamped into the floor layer)                  */
  /* ------------------------------------------------------------------ */
  const MARK_N = 40, MARK_LIFE = { burn: 7, frost: 5, coal: 9 }, MARK_COLORS = {
    burn: ['#07050b', '#150d17', '#2a1a22'],
    frost: ['#d8f8ff', '#9fe3f2', '#5bb7d0'],
    coal: ['#0b0503', '#1f0f08', '#3b1c0c'],
  };
  const markArt = {};
  S.marks = [];
  S.maxMarks = 14;

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** One 40x40 pixel patch, made once per kind and variant: a ragged dark core, a dithered rim, a few flecks. */
  function makeMark(kind, v) {
    const key = kind + v;
    if (markArt[key]) return markArt[key];
    const c = document.createElement('canvas');
    c.width = c.height = MARK_N;
    const g = c.getContext('2d'), R = rng(1000 + v * 97 + kind.length * 13), C = MARK_COLORS[kind];
    const lobes = [];
    for (let i = 0; i < 5; i++) lobes.push({ a: R() * 6.283, d: R() * 5, r: 7 + R() * 5 });
    for (let y = 0; y < MARK_N; y++)
      for (let x = 0; x < MARK_N; x++) {
        const px = x - 19.5, py = y - 19.5;
        let m = 0;
        for (const l of lobes) {
          const dx = px - Math.cos(l.a) * l.d, dy = py - Math.sin(l.a) * l.d;
          m = Math.max(m, 1 - Math.hypot(dx, dy) / l.r);
        }
        m += (R() - 0.5) * 0.16;
        if (m > 0.55) g.fillStyle = C[0];
        else if (m > 0.3) g.fillStyle = C[1];
        else if (m > 0.12 && (x + y) % 2 === 0) g.fillStyle = C[2]; // checkerboard rim: the pixel-art "soft edge"
        else continue;
        g.fillRect(x, y, 1, 1);
      }
    for (let i = 0; i < 7; i++) {
      const a = R() * 6.283, d = 12 + R() * 7;
      g.fillStyle = C[1];
      g.fillRect(Math.round(19.5 + Math.cos(a) * d), Math.round(19.5 + Math.sin(a) * d), 1 + (R() < 0.3 ? 1 : 0), 1);
    }
    return (markArt[key] = c);
  }

  /** A fading mark on the floor. kind: 'burn' (explosions), 'frost' (cryo), 'coal' (fire trap). r = radius in game pixels. */
  S.scorch = function (x, y, r, kind, alpha) {
    kind = MARK_COLORS[kind] ? kind : 'burn';
    if (S.marks.length >= S.maxMarks) S.marks.shift();
    const v = Math.floor(Math.random() * 3);
    S.marks.push({ x, y, r, kind, v, t: 0, life: MARK_LIFE[kind], a: alpha === undefined ? 0.8 : alpha, ang: Math.floor(Math.random() * 4) * Math.PI / 2 });
    return true;
  };

  function drawMarks(ctx, inView) {
    const smooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    for (const m of S.marks) {
      if (inView && !inView(m.x, m.y, m.r)) continue;
      const left = m.life - m.t, fade = Math.min(1, left / 2.5, 0.3 + m.t * 6); // quick in, slow out
      if (fade <= 0.02) continue;
      const sz = m.r * 2.1;
      ctx.save();
      ctx.globalAlpha = m.a * fade;
      ctx.translate(m.x, m.y);
      ctx.rotate(m.ang);
      ctx.drawImage(makeMark(m.kind, m.v), -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }
    ctx.imageSmoothingEnabled = smooth;
  }
  const baseDraw = S.draw;
  S.draw = function (ctx, layer, inView) {
    if (layer === 'floor') drawMarks(ctx, inView); // under the blood
    baseDraw(ctx, layer, inView);
  };
  const baseSUpdate = S.update;
  S.update = function (dt) {
    baseSUpdate(dt);
    for (let i = S.marks.length - 1; i >= 0; i--) {
      const m = S.marks[i];
      m.t += dt;
      if (m.t >= m.life) S.marks.splice(i, 1);
    }
  };

  // run with the other effects
  const baseUpdate = FX.update, baseReset = FX.reset;
  FX.update = function (dt) {
    baseUpdate(dt);
    S.update(dt);
  };
  FX.reset = function () {
    baseReset();
    S.list.length = 0;
    S.marks.length = 0;
  };

  /**
   * A blood splat on the floor, sprayed along `dir` (radians). size ~1 for a kill.
   * Falls back to nothing: FX.blood's particles are still drawn by the callers.
   */
  FX.splat = function (x, y, dir, size) {
    return S.play('blood', x, y, { scale: 0.85 * (size || 1), angle: dir || 0, flip: Math.random() < 0.5, layer: 'floor' });
  };
})();
