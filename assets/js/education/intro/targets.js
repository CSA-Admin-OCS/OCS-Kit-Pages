// The resting places of the intro's dots. A to C (starfield, galaxy, ring) are the same at any screen size, so they are made once.
// D (giant letters) and E (the headline) are read from real text, so they are made again when the window or the fonts change.
import { clamp, gauss, seeded } from '../util.js';

const TAU = Math.PI * 2;
const ROWS = 7;          // stacked rows on the ring's cylinder
const LINES = 36;        // sparse vertical connector lines between the rows

/** A (starfield), B (galaxy), C (ring) and the random numbers, for n dots. */
export function buildBase(n) {
    const rnd = seeded(7);
    const A = new Float32Array(n * 3);
    const B = new Float32Array(n * 3);
    const C = new Float32Array(n * 3);
    const R = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
        const i3 = i * 3;
        // A: anywhere the camera can see, at any depth
        A[i3] = rnd() * 2 - 1;
        A[i3 + 1] = rnd() * 2 - 1;
        A[i3 + 2] = Math.pow(rnd(), 0.65);
        // B: a disc with three spiral arms (and a haze of dots between them) that thins out toward the edge
        const r = Math.pow(rnd(), 0.6);
        const arm = Math.floor(rnd() * 3) * (TAU / 3);
        B[i3] = r;
        B[i3 + 1] = rnd() < 0.22 ? rnd() * TAU : arm + r * 5.2 + gauss(rnd) * 0.42 * (1 - 0.45 * r);
        B[i3 + 2] = gauss(rnd) * 0.03 * (1 - 0.7 * r);
        // C: most dots sit in the ring's rows, some on the connector lines, a few on the floor outline
        const roll = rnd();
        if (roll < 0.86) {
            const row = Math.floor(rnd() * ROWS);
            C[i3] = rnd() * TAU;
            C[i3 + 1] = -0.45 + 0.9 * (row / (ROWS - 1)) + gauss(rnd) * 0.05;
            C[i3 + 2] = 0;
        } else if (roll < 0.95) {
            C[i3] = (Math.floor(rnd() * LINES) / LINES) * TAU + gauss(rnd) * 0.004;
            C[i3 + 1] = rnd() * 0.9 - 0.45;
            C[i3 + 2] = 1;
        } else {
            C[i3] = rnd() * TAU;
            C[i3 + 1] = 0;
            C[i3 + 2] = 2;
        }
        R[i * 4] = rnd();
        R[i * 4 + 1] = rnd();
        R[i * 4 + 2] = rnd();
        R[i * 4 + 3] = rnd();
    }
    return { A, B, C, R };
}

/**
 * D: the giant letters. The words are written in a heavy font into a hidden canvas, laid in one row with a gap between them, and
 * sampled on a staggered grid of dots; every dot of the scene is given one of those places. Returns where each word starts, how
 * wide it is, and the dots' places (x along the row, y up, in px).
 */
export function buildLetters({ words, family, weight, W, H, n }) {
    const rnd = seeded(13);
    const fontPx = Math.round(Math.min(0.52 * W, 0.8 * H));            // huge: two or three letters fill the screen
    const font = `${weight} ${fontPx}px ${family}`;
    const sc = 0.5;                                                    // sampled at half size: plenty for a dot grid, and fast
    const canvas = document.createElement('canvas');
    let x = canvas.getContext('2d', { willReadFrequently: true });
    x.font = font;
    const widths = words.map((w) => x.measureText(w).width);
    const capH = x.measureText('H').actualBoundingBoxAscent || fontPx * 0.72;
    const gap = 0.25 * W;
    const pad = fontPx * 0.12;
    const lefts = [];
    let cursor = pad;
    widths.forEach((w) => { lefts.push(cursor); cursor += w + gap; });
    const totalW = cursor - gap + pad;
    const heightPx = Math.ceil(fontPx * 1.35);
    canvas.width = Math.max(1, Math.ceil(totalW * sc));
    canvas.height = Math.max(1, Math.ceil(heightPx * sc));
    x = canvas.getContext('2d', { willReadFrequently: true });
    x.setTransform(sc, 0, 0, sc, 0, 0);
    x.font = font;
    x.fillStyle = '#fff';
    x.strokeStyle = '#fff';
    x.lineJoin = 'round';
    x.lineWidth = fontPx * 0.03;                                       // a touch heavier than the font itself
    const baseline = fontPx;
    words.forEach((w, i) => { x.fillText(w, lefts[i], baseline); x.strokeText(w, lefts[i], baseline); });
    const data = x.getImageData(0, 0, canvas.width, canvas.height).data;
    const aw = canvas.width, ah = canvas.height;
    let ink = 0;
    for (let k = 3; k < data.length; k += 4) if (data[k] > 128) ink++;
    const area = ink / (sc * sc);
    const pitch = clamp(Math.sqrt(area / (1.15 * n)), 3, 14);         // a grid with a few more places than there are dots, where the letters are big enough
    const xs = [], ys = [];
    for (let gx = 0, col = 0; gx < totalW; gx += pitch, col++) {
        const shift = (col & 1) ? pitch / 2 : 0;
        const px = Math.min(aw - 1, (gx * sc) | 0);
        for (let gy = shift; gy < heightPx; gy += pitch) {
            const py = (gy * sc) | 0;
            if (py >= ah) break;
            if (data[(py * aw + px) * 4 + 3] > 128) { xs.push(gx); ys.push(gy); }
        }
    }
    const count = xs.length;
    if (!count) return null;
    const order = new Uint32Array(count);
    for (let i = 0; i < count; i++) order[i] = i;
    for (let i = count - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; const t = order[i]; order[i] = order[j]; order[j] = t; }
    const D = new Float32Array(n * 3);
    const startX = -0.42 * W;                                          // the first word starts at the left of the screen
    const jitter = Math.min(0.5, pitch * 0.12);
    for (let i = 0; i < n; i++) {
        const k = order[i % count];                                    // (shuffled, so with spare places some are simply left empty, evenly)
        D[i * 3] = xs[k] - lefts[0] + startX + (rnd() - 0.5) * 2 * jitter;
        D[i * 3 + 1] = baseline - capH / 2 - ys[k] + (rnd() - 0.5) * 2 * jitter;
    }
    return { D, lefts: lefts.map((l) => l - lefts[0]), widths, gap, fontPx, startX, gain: clamp((1.1 * count) / n, 0.2, 1), count };
}

/**
 * The headline as a grid of points, in px from the stage's centre (y up). Where each letter sits is read from the page itself,
 * letter by letter, so the dots land exactly on the text that fades in over them. Returns null if it can't be read.
 */
export function headlineLattice(title, stage) {
    const box = stage.getBoundingClientRect();
    const glyphs = [];
    const range = document.createRange();
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    let font = '';
    let fontPx = 0;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!/\S/.test(node.textContent)) continue;                    // the blank space between tags is not text
        const cs = getComputedStyle(node.parentElement);
        font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        fontPx = parseFloat(cs.fontSize);
        const text = node.textContent;
        for (let i = 0; i < text.length; i++) {
            if (/\s/.test(text[i])) continue;
            range.setStart(node, i);
            range.setEnd(node, i + 1);
            const r = range.getBoundingClientRect();
            if (r.width > 0) glyphs.push({ ch: text[i], x: r.left - box.left, top: r.top - box.top, w: r.width, h: r.height });
        }
    }
    if (!glyphs.length) return null;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const g of glyphs) { x0 = Math.min(x0, g.x); x1 = Math.max(x1, g.x + g.w); y0 = Math.min(y0, g.top); y1 = Math.max(y1, g.top + g.h); }
    const pad = 6;
    const ox = Math.floor(x0 - pad), oy = Math.floor(y0 - pad);
    const off = document.createElement('canvas');
    off.width = Math.ceil(x1 - x0 + pad * 2);
    off.height = Math.ceil(y1 - y0 + pad * 2);
    const ctx = off.getContext('2d', { willReadFrequently: true });
    ctx.font = font;
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#fff';
    // the canvas must have taken the font: each letter should be about as wide as the page's own letter
    const mismatch = glyphs.reduce((sum, g) => sum + Math.abs(ctx.measureText(g.ch).width - g.w) / g.w, 0) / glyphs.length;
    if (mismatch > 0.12) return null;
    const ascent = ctx.measureText('Hg').fontBoundingBoxAscent || glyphs[0].h * 0.8;   // the page's letter box starts one ascent above the baseline
    for (const g of glyphs) ctx.fillText(g.ch, g.x - ox, g.top - oy + ascent);
    const data = ctx.getImageData(0, 0, off.width, off.height).data;
    const step = Math.max(3, Math.round(fontPx / 21));
    const xs = [], ys = [];
    for (let gx = 0, col = 0; gx < off.width; gx += step, col++) {
        const shift = (col & 1) ? step / 2 : 0;
        for (let gy = shift; gy < off.height; gy += step) {
            if (data[((gy | 0) * off.width + gx) * 4 + 3] > 140) {
                xs.push(gx + ox + 0.5 - box.width / 2);
                ys.push(box.height / 2 - (gy + oy + 0.5));
            }
        }
    }
    return xs.length ? { xs, ys } : null;
}

/**
 * E: the dots that are on-screen letters when the slide ends (about a third of them, at random) become the headline; the rest
 * stay dust. Returns the places (x, y in px from the centre, z = 1 for the dots that take part) and how bright each should be.
 */
export function buildHeadline({ title, stage, D, sEnd, n, W }) {
    const rnd = seeded(29);
    const E = new Float32Array(n * 3);
    const lattice = headlineLattice(title, stage);
    if (!lattice) return { E, count: 0, gain: 1 };
    const M = lattice.xs.length;
    const candidates = [];
    for (let i = 0; i < n; i++) if (Math.abs(D[i * 3] - sEnd) < 0.45 * W) candidates.push(i);
    const want = Math.min(candidates.length, Math.max(M * 3, 2400));
    for (let i = 0; i < want; i++) { const j = i + ((rnd() * (candidates.length - i)) | 0); const t = candidates[i]; candidates[i] = candidates[j]; candidates[j] = t; }
    const order = new Uint32Array(M);
    for (let i = 0; i < M; i++) order[i] = i;
    for (let i = M - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; const t = order[i]; order[i] = order[j]; order[j] = t; }
    for (let k = 0; k < want; k++) {
        const i = candidates[k];
        const m = order[k % M];
        E[i * 3] = lattice.xs[m] + (rnd() - 0.5) * 0.7;
        E[i * 3 + 1] = lattice.ys[m] + (rnd() - 0.5) * 0.7;
        E[i * 3 + 2] = 1;
    }
    return { E, count: want, gain: want ? clamp((M * 1.5) / want, 0.2, 1) : 1 };
}
