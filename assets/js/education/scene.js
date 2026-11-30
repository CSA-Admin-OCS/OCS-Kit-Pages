// The pinned scene. One sticky stage plays four things in order while the page scrolls:
//   1. a tilted ring of glowing dots with a short phrase in its middle,
//   2. the ring dissolves into dots that gather into giant words, which slide across the screen,
//   3. the words resolve into a normal headline,
//   4. the headline moves up and a carousel of three views slides in; scrolling moves it from card to card.
// Everything is driven by how far the page has scrolled through the scene, so you stay in control of the pace.
// Without the script, or with reduced motion, the same content is a plain stacked section with a swipeable carousel.
import { clamp, ease, easeOut, fitCanvas, isPhone, lerp, onResize, reducedMotion, seeded, seg, whileVisible } from './util.js';

const SENTENCE = 'Start a lesson.   Run your code.   Hand in your work.   Check your grade.';
// where each part of the scene starts and ends, as a share of the scene's scroll distance
const T = { phraseOut: [0.07, 0.14], dissolve: [0.1, 0.22], ringFade: [0.14, 0.22], wordsIn: [0.14, 0.24], wordsMove: [0.16, 0.52], wordsOut: [0.5, 0.57], headIn: [0.5, 0.57], headMove: [0.58, 0.64], cardsIn: [0.585, 0.65], cards: [0.65, 1] };

export function initScene(root) {
    const scene = root.querySelector('[data-scene]');
    if (!scene) return;
    const pin = scene.querySelector('[data-pin]');
    const canvas = scene.querySelector('[data-ring]');
    const head = scene.querySelector('[data-head]');
    const track = scene.querySelector('[data-track]');
    const cards = Array.from(scene.querySelectorAll('[data-card]'));
    const pager = scene.querySelector('[data-pager]');
    const prev = scene.querySelector('[data-prev]');
    const next = scene.querySelector('[data-next]');
    const last = cards.length - 1;

    const setPager = (index) => {
        pager.textContent = `${index + 1} / ${cards.length}`;
        prev.disabled = index <= 0;
        next.disabled = index >= last;
    };

    // ---------------------------------------------------------------- the simple version
    if (reducedMotion() || !canvas.getContext) {
        const step = () => (cards[0].offsetWidth || 300) + parseFloat(getComputedStyle(track).columnGap || 24);
        const current = () => clamp(Math.round(track.scrollLeft / step()), 0, last);
        prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'auto' }));
        next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'auto' }));
        track.addEventListener('scroll', () => setPager(current()), { passive: true });
        setPager(0);
        return;
    }

    // ---------------------------------------------------------------- the pinned version
    scene.classList.add('is-live');
    const rnd = seeded(11);
    const family = getComputedStyle(root).fontFamily;
    let ctx, W = 0, H = 0, ring = null, words = null, metrics = { total: 1, headH: 40, cardStep: 400, centerY: 0, finalY: 0 };
    let applied = {};

    const setVar = (name, value, digits = 3) => {                // only touch the page when a value really changed
        const text = typeof value === 'number' ? value.toFixed(digits) : value;
        if (applied[name] !== text) { applied[name] = text; scene.style.setProperty(name, text); }
    };

    // the ring: rows of dots round a cylinder, tilted so we look down on it, plus vertical dotted lines and faint floor rings
    const buildRing = () => {
        const compact = W < 1100;                                // tablets and phones: the ring spans edge to edge
        const R = compact ? W * 0.43 : Math.min(W * 0.26, 380);
        const rows = 9;
        const bandH = R * (compact ? 0.26 : 0.22);
        const perRow = W < 600 ? 170 : 300;
        const dots = [];
        for (let r = 0; r < rows; r++) {
            for (let k = 0; k < perRow; k++) {
                const node = k % 11 === 0;
                dots.push({ a: (k / perRow) * 6.2832 + r * 0.05, y: (r - (rows - 1) / 2) * (bandH / (rows - 1)), s: node ? 2.1 : 0.9 + rnd() * 0.7, node, vx: rnd() - 0.5, vy: rnd() - 0.5, big: rnd() });
            }
        }
        const lines = compact ? 32 : 48;
        for (let k = 0; k < lines; k++) {
            const a = (k / lines) * 6.2832;
            for (let j = 0; j < 12; j++) dots.push({ a, y: (-0.5 + j / 11) * bandH, s: 0.7, node: false, vx: rnd() - 0.5, vy: rnd() - 0.5, big: rnd(), faint: true });
        }
        ring = { R, squash: 0.4, dots, bandH };
    };

    // the giant words: the sentence is written once into a hidden canvas, then sampled into a grid of dots
    const buildWords = () => {
        const fontPx = Math.round(Math.min(H * 0.42, W * (W < 1100 ? 0.62 : 0.3)));
        const off = document.createElement('canvas');
        let octx = off.getContext('2d', { willReadFrequently: true });
        octx.font = `500 ${fontPx}px ${family}`;
        const textW = Math.ceil(octx.measureText(SENTENCE).width);
        off.width = textW + 40;
        off.height = Math.ceil(fontPx * 1.3);
        octx = off.getContext('2d', { willReadFrequently: true });
        octx.font = `500 ${fontPx}px ${family}`;
        octx.fillStyle = '#fff';
        octx.fillText(SENTENCE, 20, fontPx * 0.98);
        const data = octx.getImageData(0, 0, off.width, off.height).data;
        const step = Math.max(5, Math.round(fontPx / 50));
        const xs = [], ys = [], edge = [], rx = [], ry = [];
        const alphaAt = (x, y) => (x < 0 || y < 0 || x >= off.width || y >= off.height) ? 0 : data[((y | 0) * off.width + (x | 0)) * 4 + 3];
        for (let x = 0; x < off.width; x += step) {
            const shift = ((x / step) & 1) ? step / 2 : 0;
            for (let y = shift; y < off.height; y += step) {
                if (alphaAt(x, y) < 140) continue;
                xs.push(x); ys.push(y);
                edge.push(alphaAt(x - step, y) < 40 || alphaAt(x + step, y) < 40 || alphaAt(x, y - step) < 40 || alphaAt(x, y + step) < 40 ? 1 : 0);
                rx.push(rnd() - 0.5); ry.push(rnd() - 0.5);
            }
        }
        words = { xs: Float32Array.from(xs), ys: Float32Array.from(ys), edge: Uint8Array.from(edge), rx: Float32Array.from(rx), ry: Float32Array.from(ry), width: off.width, height: off.height, fontPx, step };
    };

    const measure = () => {
        const total = Math.max(1, scene.offsetHeight - pin.offsetHeight);
        const headH = head.offsetHeight;
        const cardW = cards[0].offsetWidth;
        const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || 24);
        // the headline, the cards and the email row sit together; centre that group in the window (below the bar)
        const foot = scene.querySelector('.edu-carousel__foot');
        const below = 48;                                       // between the headline and the cards
        const group = headH + below + cards[0].offsetHeight + 36 + (foot ? foot.offsetHeight : 48);
        const top = Math.max(72 + 16, (H - group) / 2);
        scene.style.setProperty('--ct', `${Math.round(top + headH + below)}px`);
        metrics = { total, headH, cardStep: cardW + gap, centerY: H / 2 - headH / 2, finalY: top };
    };

    const backdrop = (p) => {                                    // the stage starts a little purple and settles to the page's near-black
        const t = seg(p, 0, 0.35);
        const top = [lerp(40, 14, t), lerp(37, 14, t), lerp(62, 23, t)].map(Math.round);
        const bot = [lerp(28, 14, t), lerp(26, 14, t), lerp(44, 23, t)].map(Math.round);
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, `rgb(${top})`);
        g.addColorStop(1, `rgb(${bot})`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    };

    const drawRing = (time, p) => {
        const fade = 1 - ease(seg(p, T.ringFade[0], T.ringFade[1]));
        if (fade <= 0.003) return;
        const d = ease(seg(p, T.dissolve[0], T.dissolve[1]));
        const { R, squash, dots } = ring;
        const cx = W / 2, cy = H * 0.5;
        const spin = time * 0.12 + p * 5;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = '#fff';
        // faint dotted rings on the floor
        ctx.globalAlpha = 0.09 * fade * (1 - d);
        for (const k of [1.3, 1.7, 2.2, 2.8]) {
            ctx.beginPath();
            ctx.setLineDash([1.5, 7]);
            ctx.strokeStyle = '#fff';
            ctx.ellipse(cx, cy + R * 0.18, R * k, R * k * squash, 0, 0, 6.2832);
            ctx.stroke();
        }
        ctx.setLineDash([]);
        for (const dot of dots) {
            const a = dot.a + spin;
            const x = Math.cos(a) * R;
            const z = Math.sin(a) * R;
            const depth = (z + R) / (2 * R);                      // 0 at the back, 1 at the front
            const push = Math.pow(d, 1.25);
            const sx = cx + x + dot.vx * push * R * 1.5;
            const sy = cy + z * squash + dot.y + dot.vy * push * R * 1.1 - push * R * 0.25;
            const alpha = (dot.faint ? 0.16 : 0.3 + 0.7 * depth) * fade * (1 - d * 0.85);
            if (alpha < 0.01) continue;
            const s = dot.s * (0.75 + 0.6 * depth);
            ctx.globalAlpha = alpha;
            if (dot.node) {
                ctx.beginPath(); ctx.arc(sx, sy, s, 0, 6.2832); ctx.fill();
                ctx.globalAlpha = alpha * 0.14; ctx.beginPath(); ctx.arc(sx, sy, s * 3.2, 0, 6.2832); ctx.fill();   // a soft glow
            }
            else ctx.fillRect(sx - s / 2, sy - s / 2, s, s);
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    };

    const lowerBound = (arr, value) => { let lo = 0, hi = arr.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (arr[mid] < value) lo = mid + 1; else hi = mid; } return lo; };

    const drawWords = (p) => {
        const a = ease(seg(p, T.wordsIn[0], T.wordsIn[1]));
        const b = ease(seg(p, T.wordsOut[0], T.wordsOut[1]));
        const vis = a * (1 - b);
        if (vis <= 0.004) return;
        const travel = seg(p, T.wordsMove[0], T.wordsMove[1]);
        const ox = lerp(W * 0.72, -(words.width - W * 0.3), travel);
        const oy = H * 0.5 - words.fontPx * 0.58;
        const from = lowerBound(words.xs, -ox - 60);
        const unit = words.fontPx / 380;
        ctx.fillStyle = '#fff';
        for (let i = from; i < words.xs.length; i++) {
            const sx0 = ox + words.xs[i];
            if (sx0 > W + 60) break;
            const focus = Math.exp(-Math.pow((sx0 - W / 2) / (W * 0.34), 2));
            const alpha = vis * (0.14 + 0.86 * focus);
            if (alpha < 0.012) continue;
            const gather = (1 - a) * 260 + b * 320;               // dots arrive from the dissolved ring, and leave again
            const sx = sx0 + words.rx[i] * gather;
            const sy = oy + words.ys[i] + words.ry[i] * gather - b * 60;
            const s = (words.edge[i] ? 2.4 : 1.7) * Math.max(0.7, unit);
            ctx.globalAlpha = alpha;
            ctx.fillRect(sx - s / 2, sy - s / 2, s, s);
        }
        ctx.globalAlpha = 1;
    };

    const placeLayers = (p) => {
        setVar('--po', 1 - ease(seg(p, T.phraseOut[0], T.phraseOut[1])));
        setVar('--ho', ease(seg(p, T.headIn[0], T.headIn[1])));
        setVar('--hy', `${lerp(metrics.centerY, metrics.finalY, ease(seg(p, T.headMove[0], T.headMove[1]))).toFixed(1)}px`, 1);
        setVar('--co', ease(seg(p, T.cardsIn[0], T.cardsIn[1])));
        setVar('--cy', `${lerp(48, 0, easeOut(seg(p, T.cardsIn[0], T.cardsIn[1]))).toFixed(1)}px`, 1);
        const position = seg(p, T.cards[0], T.cards[1]) * last;
        setVar('--tx', `${(-position * metrics.cardStep).toFixed(1)}px`, 1);
        cards.forEach((card, i) => {
            const near = clamp(1 - Math.abs(i - position), 0, 1);
            const value = (0.42 + 0.58 * near).toFixed(2);
            if (card.dataset.o !== value) { card.dataset.o = value; card.style.opacity = value; }
        });
        const index = Math.round(position);
        if (pager.dataset.i !== String(index)) { pager.dataset.i = String(index); setPager(index); }
    };

    const draw = (time) => {
        const top = scene.getBoundingClientRect().top;
        const p = clamp(-top / metrics.total);
        ctx.clearRect(0, 0, W, H);
        backdrop(p);
        drawRing(time, p);
        drawWords(p);
        placeLayers(p);
    };

    const loop = whileVisible(scene, draw, '200px');
    onResize(pin, () => {
        ({ ctx, w: W, h: H } = fitCanvas(canvas, isPhone() ? 1.5 : 2));
        applied = {};
        buildRing();
        buildWords();
        measure();
        loop.redraw();
    });

    // the arrows (and a tap on a neighbouring card) scroll the page to that card's place in the scene
    const go = (index) => {
        const i = clamp(index, 0, last);
        const p = lerp(T.cards[0], T.cards[1], last ? i / last : 0);
        const top = scene.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: Math.round(top + p * metrics.total), behavior: 'smooth' });
    };
    const current = () => Math.round(seg(clamp(-scene.getBoundingClientRect().top / metrics.total), T.cards[0], T.cards[1]) * last);
    prev.addEventListener('click', () => go(current() - 1));
    next.addEventListener('click', () => go(current() + 1));
    cards.forEach((card, i) => card.addEventListener('click', () => { if (i !== current()) go(i); }));
    setPager(0);
}
