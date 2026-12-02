// Closing graphic: a stack of four dotted rings with faint vertical lines between them, turning slowly.
import { clamp, fitCanvas, isPhone, onResize, reducedMotion, seeded, whileVisible } from './util.js';

export function initCylinder(root) {
    const canvas = root.querySelector('[data-cylinder]');
    if (!canvas) return;
    const rnd = seeded(31);
    let ctx, W, H, dots = [];
    const RINGS = 4;
    const COLUMNS = 120;

    const build = () => {
        dots = [];
        for (let ring = 0; ring < RINGS; ring++) {
            for (let sub = 0; sub < 5; sub++) {
                for (let k = 0; k < COLUMNS; k++) {
                    const bright = (k + sub * 3) % 6 === 0;
                    dots.push({ a: (k / COLUMNS) * 6.2832 + sub * 0.012, ring, sub, s: bright ? 2.1 : 0.9 + rnd() * 0.6, alpha: bright ? 1 : 0.5 + rnd() * 0.45 });
                }
            }
        }
    };

    const draw = (time) => {
        ctx.clearRect(0, 0, W, H);
        const R = Math.min(W * 0.46, 480);
        const squash = 0.2;
        const ringGap = Math.min(H * 0.21, 70);
        const cy = H * 0.5 - ringGap * (RINGS - 1) / 2;
        const spin = time * 0.07;
        ctx.fillStyle = '#fff';
        // vertical dotted lines joining the rings
        for (let k = 0; k < COLUMNS; k += 6) {
            const a = (k / COLUMNS) * 6.2832 + spin;
            const depth = (Math.sin(a) + 1) / 2;
            const x = W / 2 + Math.cos(a) * R;
            ctx.globalAlpha = 0.1 + 0.2 * depth;
            for (let y = cy; y <= cy + ringGap * (RINGS - 1); y += 6) ctx.fillRect(x, y + Math.sin(a) * R * squash, 1, 1);
        }
        for (const d of dots) {
            const a = d.a + spin;
            const depth = (Math.sin(a) + 1) / 2;
            const x = W / 2 + Math.cos(a) * R;
            const y = cy + d.ring * ringGap + Math.sin(a) * R * squash + (d.sub - 2) * 4.5;
            ctx.globalAlpha = d.alpha * (0.25 + 0.75 * depth);
            const s = d.s * (0.8 + 0.5 * depth);
            ctx.fillRect(x - s / 2, y - s / 2, s, s);
        }
        ctx.globalAlpha = 1;
    };

    const loop = whileVisible(canvas, draw);
    onResize(canvas, () => { ({ ctx, w: W, h: H } = fitCanvas(canvas, isPhone() ? 1.5 : 2)); build(); loop.redraw(); });
    if (reducedMotion()) loop.redraw();
}
