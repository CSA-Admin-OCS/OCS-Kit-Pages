// A still picture of the scene for browsers without WebGL2: the hero's indigo gradient, a scatter of stars and a spiral galaxy, drawn
// once with the 2D canvas.
import { seeded, gauss } from '../util.js';

export function drawFallbackGalaxy(canvas) {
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
    const cx = w / 2, cy = h * 0.52, R = Math.min(w * 0.36, h * 0.9), tilt = 0.62;
    for (let i = 0; i < 9000; i++) {                             // the galaxy: three spiral arms and a haze, seen at an angle
        const r = Math.pow(rnd(), 0.6);
        const arm = Math.floor(rnd() * 3) * (Math.PI * 2 / 3);
        const a = (rnd() < 0.22 ? rnd() * Math.PI * 2 : arm + r * 5.2 + gauss(rnd) * 0.42 * (1 - 0.45 * r)) + 4 * (0.45 + 2.4 / (1 + 8 * r));
        const x = Math.cos(a) * r * R;
        const z = Math.sin(a) * r * R;
        ctx.globalAlpha = Math.min(1, (0.2 + 0.5 * rnd()) * (1 + 1.8 * Math.exp(-r * 8)));
        const s = 0.8 + rnd() * 1.3;
        ctx.fillRect(cx + x - s / 2, cy - z * Math.sin(tilt) - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
}
