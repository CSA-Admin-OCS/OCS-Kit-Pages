// Small helpers shared by the Education home page's modules.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
/** How far through [a, b] the value p is, from 0 to 1. */
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const ease = (t) => t * t * (3 - 2 * t);
export const easeOut = (t) => 1 - Math.pow(1 - t, 3);
export const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isDesktop = () => window.matchMedia('(min-width: 1100px)').matches;
export const isPhone = () => window.matchMedia('(max-width: 599px)').matches;

/** A small seeded random generator, so the dots sit in the same places on every visit. */
export function seeded(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
export const gauss = (rnd) => (rnd() + rnd() + rnd() + rnd() - 2) / 2;

/** Size a canvas to its CSS box at the screen's pixel ratio (capped) and return a 2D context that draws in CSS pixels. */
export function fitCanvas(canvas, maxDpr = 2) {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, canvas.clientWidth);
    const h = Math.max(1, canvas.clientHeight);
    const pw = Math.round(w * dpr);
    const ph = Math.round(h * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h, dpr };
}

/** Run draw(seconds, delta) every frame while `el` is on screen and the tab is visible. Returns { redraw }. */
export function whileVisible(el, draw, margin = '160px') {
    let visible = false;
    let raf = 0;
    let last = 0;
    const frame = (now) => {
        raf = 0;
        if (!visible || document.hidden) return;
        const dt = Math.min(0.05, (now - (last || now)) / 1000);
        last = now;
        draw(now / 1000, dt);
        raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf && visible && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => { visible = entries.some(e => e.isIntersecting); start(); }, { rootMargin: margin }).observe(el);
    } else { visible = true; start(); }
    document.addEventListener('visibilitychange', start);
    return { redraw: () => draw(performance.now() / 1000, 0) };
}

/** Run fn when the element's box changes size (and once now). */
export function onResize(el, fn) {
    if ('ResizeObserver' in window) new ResizeObserver(() => fn()).observe(el);
    else window.addEventListener('resize', fn);
    fn();
}
