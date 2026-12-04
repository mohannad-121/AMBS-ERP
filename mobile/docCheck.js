/* AMBS Driver: is the scanned picture a written document? (sky, wall, floor or a blank page is refused)
   Copied from public/assets/docscan.js checkDocument(); keep the two the same. */
import decodeJpeg from 'jpeg-js/lib/decoder';

function grayOf(d, n) {
  const g = new Uint8ClampedArray(n);
  for (let i = 0, j = 0; i < n; i++, j += 4) g[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8;
  return g;
}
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
export function checkDocument(d, w, h) {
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

/* base64 JPEG (a small copy of the scan) -> check */
export function checkJpeg(base64) {
  const bin = atob(base64), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const img = decodeJpeg(u, { useTArray: true, formatAsRGBA: true });
  return checkDocument(img.data, img.width, img.height);
}
