// The resting places of the intro's dots. A to C (starfield, galaxy, ring) are the same at any screen size, so they are made once.
// E (the headline) is read from real text, so it is made again when the window or the fonts change.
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
 * E: a few thousand of the dots, picked at random, become the headline; the rest stay dust. Returns the places (x, y in px from the
 * centre, z = 1 for the dots that take part) and how bright each should be.
 */
export function buildHeadline({ title, stage, n }) {
    const rnd = seeded(29);
    const E = new Float32Array(n * 3);
    const lattice = headlineLattice(title, stage);
    if (!lattice) return { E, count: 0, gain: 1 };
    const M = lattice.xs.length;
    const want = Math.min(Math.floor(n * 0.2), Math.max(M * 3, 2400));
    const order = new Uint32Array(M);
    for (let i = 0; i < M; i++) order[i] = i;
    for (let i = M - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; const t = order[i]; order[i] = order[j]; order[j] = t; }
    let count = 0;
    for (let i = 0; i < n && count < want; i++) {
        if (rnd() * n >= want * 1.04) continue;                  // each dot has the same chance of being picked
        const m = order[count % M];
        E[i * 3] = lattice.xs[m] + (rnd() - 0.5) * 0.7;
        E[i * 3 + 1] = lattice.ys[m] + (rnd() - 0.5) * 0.7;
        E[i * 3 + 2] = 1;
        count++;
    }
    return { E, count, gain: count ? clamp((M * 1.5) / count, 0.2, 1) : 1 };
}
