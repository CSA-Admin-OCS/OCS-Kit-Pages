// A still picture of the scene for browsers without WebGL2: the hero's indigo gradient, a scatter of stars and a dotted, tilted
// ring, drawn once with the 2D canvas.
import { seeded, gauss } from '../util.js';

export function drawFallbackRing(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    const rnd = seeded(5);
    const g = ctx.createLinearGradient(0, 0, w * 0.3, h);
    g.addColorStop(0, '#1c1a2e');
    g.addColorStop(1, '#2a2540');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 700; i++) {                              // stars
        ctx.globalAlpha = 0.15 + rnd() * 0.5;
        const s = 0.8 + rnd() * 1.4;
        ctx.fillRect(rnd() * w, rnd() * h, s, s);
    }
    const cx = w / 2, cy = h * 0.52, R = Math.min(w * 0.46, h * 0.9), squash = 0.38;
    for (let row = 0; row < 7; row++) {                          // the ring: seven rows on a tilted cylinder
        const y = (row - 3) * R * 0.05;
        for (let k = 0; k < 360; k++) {
            const a = (k / 360) * Math.PI * 2 + gauss(rnd) * 0.01;
            const depth = (Math.sin(a) + 1) / 2;                 // 0 at the back, 1 at the front
            ctx.globalAlpha = 0.12 + 0.75 * depth * depth;
            const s = 1 + depth * 1.3;
            ctx.fillRect(cx + Math.cos(a) * R - s / 2, cy + Math.sin(a) * R * squash + y - s / 2, s, s);
        }
    }
    ctx.globalAlpha = 1;
}
