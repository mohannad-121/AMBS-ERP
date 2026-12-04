/* AMBS document scanner (driver page): finds the paper in a photo, straightens it like a scanner,
   whitens the background, and refuses pictures that are not a written document (sky, wall, floor, blank page).
   No library: plain canvas maths. The same checkDocument() is copied in mobile/docCheck.js for the phone app. */
(function (root) {
  'use strict';

  function grayOf(d, n) {
    const g = new Uint8ClampedArray(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
    return g;
  }
  // mean of a (2r+1)^2 square around every pixel, with an integral image
  function boxMean(g, w, h, r) {
    const W = w + 1, I = new Float64Array(W * (h + 1)), out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) { let s = 0; for (let x = 0; x < w; x++) { s += g[y * w + x]; I[(y + 1) * W + x + 1] = I[y * W + x + 1] + s; } }
    for (let y = 0; y < h; y++) {
      const y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
      for (let x = 0; x < w; x++) {
        const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1);
        out[y * w + x] = (I[y1 * W + x1] - I[y0 * W + x1] - I[y1 * W + x0] + I[y0 * W + x0]) / ((y1 - y0) * (x1 - x0));
      }
    }
    return out;
  }
  // max (dilate) or min (erode) over a square, separable
  function morph(a, w, h, r, max) {
    const t = new a.constructor(a.length), o = new a.constructor(a.length), pick = max ? Math.max : Math.min;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = a[y * w + x]; for (let k = Math.max(0, x - r), e = Math.min(w - 1, x + r); k <= e; k++) v = pick(v, a[y * w + k]); t[y * w + x] = v;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let v = t[y * w + x]; for (let k = Math.max(0, y - r), e = Math.min(h - 1, y + r); k <= e; k++) v = pick(v, t[k * w + x]); o[y * w + x] = v;
    }
    return o;
  }
  function otsu(g) {
    const hist = new Float64Array(256); for (let i = 0; i < g.length; i++) hist[g[i]]++;
    let sum = 0; for (let i = 0; i < 256; i++) sum += i * hist[i];
    let sB = 0, wB = 0, best = 0, t = 127;
    for (let i = 0; i < 256; i++) {
      wB += hist[i]; if (!wB) continue; const wF = g.length - wB; if (!wF) break;
      sB += i * hist[i]; const mB = sB / wB, mF = (sum - sB) / wF, v = wB * wF * (mB - mF) ** 2;
      if (v > best) { best = v; t = i; }
    }
    return t;
  }
  const area = q => Math.abs(q.reduce((s, p, i) => { const n = q[(i + 1) % 4]; return s + p.x * n.y - n.x * p.y; }, 0)) / 2;
  function convex(q) {
    let sign = 0;
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4], z = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
      if (Math.abs(z) < 1e-9) return false; if (!sign) sign = Math.sign(z); else if (Math.sign(z) !== sign) return false;
    }
    return true;
  }

  /* The paper: the largest bright, not-too-colourful area. Returns 4 corners (TL, TR, BR, BL) as fractions 0..1, or null. */
  function detectPage(d, w, h) {
    const n = w * h, g = grayOf(d, n), t = Math.max(90, otsu(g));
    let m = new Uint8Array(n);
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      const mx = Math.max(d[j], d[j + 1], d[j + 2]), mn = Math.min(d[j], d[j + 1], d[j + 2]);
      m[i] = g[i] > t && (mx ? (mx - mn) / mx : 0) < 0.45 ? 1 : 0;
    }
    m = morph(morph(m, w, h, 3, true), w, h, 3, false);            // close the gaps the writing leaves
    const lab = new Int32Array(n), stack = new Int32Array(n);
    let best = 0, bestLab = 0, cur = 0;
    for (let s = 0; s < n; s++) {
      if (!m[s] || lab[s]) continue;
      cur++; let top = 0, size = 0; stack[top++] = s; lab[s] = cur;
      while (top) {
        const p = stack[--top], x = p % w, y = (p - x) / w; size++;
        if (x > 0 && m[p - 1] && !lab[p - 1]) { lab[p - 1] = cur; stack[top++] = p - 1; }
        if (x < w - 1 && m[p + 1] && !lab[p + 1]) { lab[p + 1] = cur; stack[top++] = p + 1; }
        if (y > 0 && m[p - w] && !lab[p - w]) { lab[p - w] = cur; stack[top++] = p - w; }
        if (y < h - 1 && m[p + w] && !lab[p + w]) { lab[p + w] = cur; stack[top++] = p + w; }
      }
      if (size > best) { best = size; bestLab = cur; }
    }
    if (best < n * 0.12) return null;
    // two ways to read the corners: page held straight (diagonal extremes) or turned (top/right/bottom/left extremes)
    const e = { tl: [1e9], br: [-1e9], tr: [-1e9], bl: [1e9], t: [1e9], b: [-1e9], l: [1e9], r: [-1e9] };
    for (let p = 0; p < n; p++) {
      if (lab[p] !== bestLab) continue;
      const x = p % w, y = (p - x) / w, s = x + y, dd = x - y;
      if (s < e.tl[0]) e.tl = [s, x, y]; if (s > e.br[0]) e.br = [s, x, y];
      if (dd > e.tr[0]) e.tr = [dd, x, y]; if (dd < e.bl[0]) e.bl = [dd, x, y];
      if (y < e.t[0]) e.t = [y, x, y]; if (y > e.b[0]) e.b = [y, x, y];
      if (x < e.l[0]) e.l = [x, x, y]; if (x > e.r[0]) e.r = [x, x, y];
    }
    const P = a => ({ x: a[1], y: a[2] });
    const qa = [P(e.tl), P(e.tr), P(e.br), P(e.bl)], qb = [P(e.l), P(e.t), P(e.r), P(e.b)];
    let q = convex(qb) && area(qb) > area(qa) * 1.08 ? qb : qa;
    if (q === qb) {   // put the turned page's top-left corner first
      const k = q.reduce((bi, p, i) => (p.x + p.y < q[bi].x + q[bi].y ? i : bi), 0); q = [0, 1, 2, 3].map(i => q[(k + i) % 4]);
    }
    const A = area(q);
    if (!convex(q) || A < n * 0.12 || best / A < 0.72) return null;
    const near = (p, x, y) => Math.abs(p.x - x) < w * 0.025 && Math.abs(p.y - y) < h * 0.025;
    if (near(q[0], 0, 0) && near(q[1], w - 1, 0) && near(q[2], w - 1, h - 1) && near(q[3], 0, h - 1)) return null; // just the whole frame
    return q.map(p => ({ x: p.x / (w - 1), y: p.y / (h - 1) }));
  }

  /* Is this (straightened) picture a written document? Paper-light background with writing on it. */
  function checkDocument(d, w, h) {
    const n = w * h, g = grayOf(d, n), bg = boxMean(g, w, h, Math.max(8, Math.round(Math.max(w, h) / 25)));
    const mx = Math.round(w * 0.03), my = Math.round(h * 0.03);
    let px = 0, light = 0, ink = 0, starts = 0, colour = 0;
    for (let y = my; y < h - my; y++) {
      let prev = false;
      for (let x = mx; x < w - mx; x++) {
        const i = y * w + x, b = bg[i], j = i * 4; px++;
        if (b >= 115) light++;
        const isInk = b >= 90 && g[i] < b - Math.max(28, b * 0.2);
        if (isInk) { ink++; if (!prev) starts++; }
        else { const a = Math.max(d[j], d[j + 1], d[j + 2]), z = Math.min(d[j], d[j + 1], d[j + 2]); if (a && (a - z) / a > 0.5) colour++; }
        prev = isInk;
      }
    }
    const inkF = ink / px, lightF = light / px, colourF = colour / Math.max(1, px - ink), startsK = starts / (px / 1000);
    const stats = { lightF: +lightF.toFixed(3), inkF: +inkF.toFixed(4), startsK: +startsK.toFixed(2), colourF: +colourF.toFixed(3) };
    if (lightF < 0.55) return { ok: false, stats, reason: 'This is not a delivery note — the picture is too dark or the paper is not in it. Put the delivery note on a flat surface in good light and scan it again.' };
    if (colourF > 0.45) return { ok: false, stats, reason: 'This is not a delivery note — no paper found in the picture. Scan the paper delivery note.' };
    if (inkF < 0.006 || startsK < 1.2) return { ok: false, stats, reason: 'No writing found — this is not a delivery note. Scan the signed delivery note itself, close enough to read it.' };
    if (inkF > 0.38) return { ok: false, stats, reason: 'This does not look like a delivery note. Scan the paper delivery note on a flat surface.' };
    return { ok: true, stats };
  }

  // 3x3 perspective map from the output rectangle (u,v) to the photo (x,y)
  function homography(from, to) {
    const A = [], B = [];
    for (let i = 0; i < 4; i++) {
      const { x: u, y: v } = from[i], { x, y } = to[i];
      A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]); B.push(x);
      A.push([0, 0, 0, u, v, 1, -u * y, -v * y]); B.push(y);
    }
    for (let c = 0; c < 8; c++) {   // Gaussian elimination
      let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c], A[p]] = [A[p], A[c]]; [B[c], B[p]] = [B[p], B[c]];
      for (let r = 0; r < 8; r++) {
        if (r === c) continue; const f = A[r][c] / A[c][c];
        for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; B[r] -= f * B[c];
      }
    }
    return B.map((b, i) => b / A[i][i]);
  }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  /* Straighten: corners (TL, TR, BR, BL) in photo pixels -> a flat page canvas, longest side at most `max` px */
  function warp(src, q, max) {
    const sw = src.width, sh = src.height, sd = src.getContext('2d').getImageData(0, 0, sw, sh).data;
    let W = Math.max(dist(q[0], q[1]), dist(q[3], q[2])), H = Math.max(dist(q[0], q[3]), dist(q[1], q[2]));
    const k = Math.min(1, (max || 1600) / Math.max(W, H)); W = Math.max(8, Math.round(W * k)); H = Math.max(8, Math.round(H * k));
    const M = homography([{ x: 0, y: 0 }, { x: W - 1, y: 0 }, { x: W - 1, y: H - 1 }, { x: 0, y: H - 1 }], q);
    const out = document.createElement('canvas'); out.width = W; out.height = H;
    const ctx = out.getContext('2d'), img = ctx.createImageData(W, H), od = img.data;
    for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) {
      const z = M[6] * u + M[7] * v + 1, x = Math.min(sw - 1.001, Math.max(0, (M[0] * u + M[1] * v + M[2]) / z)), y = Math.min(sh - 1.001, Math.max(0, (M[3] * u + M[4] * v + M[5]) / z));
      const x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4, o = (v * W + u) * 4;
      for (let c = 0; c < 3; c++) od[o + c] = (sd[i00 + c] * (1 - fx) + sd[i10 + c] * fx) * (1 - fy) + (sd[i01 + c] * (1 - fx) + sd[i11 + c] * fx) * fy;
      od[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return out;
  }

  /* Scanner look: even out shadows and light, white paper, dark writing (colours such as stamps are kept) */
  function enhance(c) {
    const w = c.width, h = c.height, ctx = c.getContext('2d'), img = ctx.getImageData(0, 0, w, h), d = img.data;
    const g = grayOf(d, w * h), bg = boxMean(morph(g, w, h, Math.max(3, Math.round(Math.max(w, h) / 250)), true), w, h, Math.max(10, Math.round(Math.max(w, h) / 30)));
    for (let i = 0, j = 0; i < w * h; i++, j += 4) {
      const b = Math.max(40, bg[i]);
      for (let k = 0; k < 3; k++) d[j + k] = 255 * Math.pow(Math.min(1, d[j + k] / b * 1.04), 1.7);
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  // draw a canvas (or image) into a small canvas and read its pixels
  function pixels(src, long) {
    const sw = src.width || src.naturalWidth, sh = src.height || src.naturalHeight, k = Math.min(1, long / Math.max(sw, sh));
    const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(sw * k)); c.height = Math.max(1, Math.round(sh * k));
    const x = c.getContext('2d'); x.drawImage(src, 0, 0, c.width, c.height);
    return { d: x.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height };
  }

  root.DocScan = { detectPage, checkDocument, warp, enhance, pixels };
})(typeof window !== 'undefined' ? window : globalThis);
