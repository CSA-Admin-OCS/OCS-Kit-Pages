// The pinned scene, scrubbed by scroll with GSAP ScrollTrigger and smoothed by Lenis (see motion.js).
//
// One stage stays pinned for 740% of a screen height. Three ScrollTriggers share it, each scrubbed (scrub: 1, so the animation
// catches up with the scroll over about a second) and each fully reversible, so scrolling back up plays everything backwards:
//
//   ring   (450%)  ONE master timeline, 0 to 1:
//                    0    to .25  the ring turns and tilts, its dots spreading a little
//                    .25  to .40  the ring dissolves and the centre phrase fades out
//                    .40  to .85  giant dot-filled words slide across, one after another, each easing in and out
//                    .85  to 1    the last phrase's dots drift into the shapes of the headline's letters, then cross-fade into the
//                                 headline's own solid white text
//   settle (40%)   the headline moves to the top and the carousel arrives under it
//   cards  (250%)  vertical scroll becomes horizontal travel across the cards, snapping to each one
//
// The canvas draws from the ring timeline's progress every frame; it has no clock of its own.
// Without the motion engine (or with reduced motion) the same content is a plain stacked section with a swipeable carousel.
import { motion, scrollTo } from './motion.js';
import { clamp, fitCanvas, lerp, seeded, seg } from './util.js';

const PHRASES = ['Start a lesson.', 'Run your code.', 'Hand in your work.', 'Check your grade.'];
const LEN = { ring: 450, settle: 40, cards: 250 };            // how long each part stays pinned, in % of a screen height
const GAP = 0.2;                                              // the space between one phrase and the next, in screen widths
const PH = { spin: [0, 0.25], dissolve: [0.25, 0.4], words: [0.4, 0.85], headline: [0.85, 1] };   // the ring timeline's phases
const HEAD = { drift: [0.85, 0.93], text: [0.945, 0.99], dots: [0.955, 0.998] };   // inside the last phase: dots drift into the letters, hold a beat as dotted text, then dots and text cross-fade

const smooth = (t) => t * t * (3 - 2 * t);
const sine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

export function initScene(root) {
    const scene = root.querySelector('[data-scene]');
    if (!scene) return;
    const stage = scene.querySelector('[data-pin]');
    const canvas = scene.querySelector('[data-ring]');
    const phrase = scene.querySelector('[data-phrase]');
    const head = scene.querySelector('[data-head]');
    const carousel = scene.querySelector('[data-carousel]');
    const track = scene.querySelector('[data-track]');
    const cards = Array.from(scene.querySelectorAll('[data-card]'));
    const pager = scene.querySelector('[data-pager]');
    const prev = scene.querySelector('[data-prev]');
    const next = scene.querySelector('[data-next]');
    const foot = scene.querySelector('.edu-carousel__foot');
    const last = cards.length - 1;

    const setPager = (index) => {
        pager.textContent = `${index + 1} / ${cards.length}`;
        prev.disabled = index <= 0;
        next.disabled = index >= last;
    };

    // ---------------------------------------------------------------- the plain version
    if (!motion.ready || !canvas.getContext) {
        const step = () => (cards[0].offsetWidth || 300) + parseFloat(getComputedStyle(track).columnGap || 24);
        const current = () => clamp(Math.round(track.scrollLeft / step()), 0, last);
        prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'auto' }));
        next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'auto' }));
        track.addEventListener('scroll', () => setPager(current()), { passive: true });
        setPager(0);
        return;
    }

    // ---------------------------------------------------------------- the pinned, scrubbed version
    const { gsap, ScrollTrigger, lenis } = motion;
    scene.classList.add('is-live');
    const rnd = seeded(11);
    const family = getComputedStyle(root).fontFamily;
    let ctx, W = 0, H = 0;
    let ring = null, phrases = [], strip = null, morph = null;
    let metrics = { centerY: 0, finalY: 0, step: 0 };
    let pinTrigger, ringTl, settleTl, cardsTl;
    let lastProgress = -1;
    let dirty = true;

    // the ring: rows of dots round a cylinder, plus vertical dotted lines. Everything here is placed from the progress alone.
    const buildRing = () => {
        const compact = W < 1100;                                 // tablets and phones: the ring spans edge to edge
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
        ring = { R, dots };
    };

    // one set of dots per phrase: the text is written into a hidden canvas, then sampled into a staggered grid
    const sample = (text, fontPx, step) => {
        const off = document.createElement('canvas');
        let octx = off.getContext('2d', { willReadFrequently: true });
        octx.font = `500 ${fontPx}px ${family}`;
        const textW = Math.ceil(octx.measureText(text).width);
        off.width = textW + 40;
        off.height = Math.ceil(fontPx * 1.3);
        octx = off.getContext('2d', { willReadFrequently: true });
        octx.font = `500 ${fontPx}px ${family}`;
        octx.fillStyle = '#fff';
        octx.fillText(text, 20, fontPx * 0.98);
        const data = octx.getImageData(0, 0, off.width, off.height).data;
        const alphaAt = (x, y) => (x < 0 || y < 0 || x >= off.width || y >= off.height) ? 0 : data[((y | 0) * off.width + (x | 0)) * 4 + 3];
        const xs = [], ys = [], edge = [], rx = [], ry = [];
        for (let x = 0; x < off.width; x += step) {
            const shift = ((x / step) & 1) ? step / 2 : 0;
            for (let y = shift; y < off.height; y += step) {
                if (alphaAt(x, y) < 140) continue;
                xs.push(x); ys.push(y);
                edge.push(alphaAt(x - step, y) < 40 || alphaAt(x + step, y) < 40 || alphaAt(x, y - step) < 40 || alphaAt(x, y + step) < 40 ? 1 : 0);
                rx.push(rnd() - 0.5); ry.push(rnd() - 0.5);
            }
        }
        return { xs: Float32Array.from(xs), ys: Float32Array.from(ys), edge: Uint8Array.from(edge), rx: Float32Array.from(rx), ry: Float32Array.from(ry), width: off.width, fontPx };
    };
    // The headline as a grid of dots. Where each letter sits is read from the page itself (from a hidden copy of the headline,
    // letter by letter), so the dots land exactly on the text that fades in over them. Returns null if the headline can't be read.
    const headlinePoints = () => {
        const probe = head.cloneNode(true);
        probe.removeAttribute('data-head');
        probe.setAttribute('aria-hidden', 'true');
        probe.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
        probe.style.cssText = 'position:absolute;left:0;right:0;top:0;margin:0;visibility:hidden;pointer-events:none;';
        stage.appendChild(probe);
        try {
            const box = probe.getBoundingClientRect();
            if (!box.width || !box.height) return null;
            const glyphs = [];
            const range = document.createRange();
            const walker = document.createTreeWalker(probe, NodeFilter.SHOW_TEXT);
            let font = '';
            for (let node = walker.nextNode(); node; node = walker.nextNode()) {
                if (!/\S/.test(node.textContent)) continue;                     // the blank space between tags is not text
                const cs = getComputedStyle(node.parentElement);
                font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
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
            const off = document.createElement('canvas');
            off.width = Math.ceil(box.width);
            off.height = Math.ceil(box.height);
            const octx = off.getContext('2d', { willReadFrequently: true });
            octx.font = font;
            octx.textBaseline = 'alphabetic';
            octx.fillStyle = '#fff';
            // the canvas must have taken the font: each letter should be about as wide as the page's own letter
            const off1 = glyphs.reduce((sum, g) => sum + Math.abs(octx.measureText(g.ch).width - g.w) / g.w, 0) / glyphs.length;
            if (off1 > 0.12) return null;
            const ascent = octx.measureText('Hg').fontBoundingBoxAscent || glyphs[0].h * 0.8;   // the page's letter box starts one ascent above the baseline
            for (const g of glyphs) octx.fillText(g.ch, g.x, g.top + ascent);
            const data = octx.getImageData(0, 0, off.width, off.height).data;
            const step = 3, xs = [], ys = [];
            for (let x = 0; x < off.width; x += step) {
                const shift = ((x / step) & 1) ? step / 2 : 0;
                for (let y = shift; y < off.height; y += step) {
                    if (data[((y | 0) * off.width + x) * 4 + 3] > 140) { xs.push(x + 0.5); ys.push(y + 0.5); }
                }
            }
            return xs.length ? { xs, ys } : null;
        } finally {
            probe.remove();
        }
    };

    // The dots that carry the last phrase into the headline: the ones still on screen when the row comes to rest. Each is paired
    // with a dot of the headline in left-to-right order, and starts drifting a little after the one before it.
    const makeMorph = (points) => {
        const tail = phrases[phrases.length - 1];
        const rest = strip.lefts[phrases.length - 1] - strip.total;              // where the last phrase stands once the row has stopped
        const sources = [];
        tail.sel = new Uint8Array(tail.xs.length);
        for (let k = 0; k < tail.xs.length; k++) {
            if (rest + tail.xs[k] >= -W * 0.12) { sources.push(k); tail.sel[k] = 1; }
        }
        const K = sources.length, M = points.xs.length;
        if (!K || !M) { tail.sel = null; return null; }
        const n = Math.max(K, M);                                                // every source and every target gets used
        const f = (len) => new Float32Array(len);
        const m = { n, x0: f(n), y0: f(n), a0: f(n), s0: f(n), tx: f(n), ty: f(n), delay: f(n), sx: f(n), sy: f(n) };
        const oy = H * 0.5 - tail.fontPx * 0.58;
        const unit = Math.max(0.7, tail.fontPx / 380);
        for (let i = 0; i < n; i++) {
            const k = sources[Math.floor(i * K / n)];
            const j = Math.floor(i * M / n);
            // where this dot is when the words stop: exactly as drawWords() puts it
            const sx0 = rest + tail.xs[k];
            const form = smooth(seg(sx0, W, W * 0.72)) * smooth(seg(sx0, 0, W * 0.28));
            const focus = Math.exp(-Math.pow((sx0 - W / 2) / (W * 0.34), 2));
            const scatter = (1 - form) * 300;
            m.x0[i] = sx0 + tail.rx[k] * scatter;
            m.y0[i] = oy + tail.ys[k] + tail.ry[k] * scatter;
            m.a0[i] = (0.14 + 0.86 * focus) * (0.3 + 0.7 * form);
            m.s0[i] = (tail.edge[k] ? 2.4 : 1.7) * unit;
            m.tx[i] = points.xs[j];
            m.ty[i] = points.ys[j];                                              // measured from the headline's own top: the stage adds where that sits
            m.delay[i] = 0.32 * (i / n) + 0.04 * rnd();
            m.sx[i] = (rnd() - 0.5) * W * 0.08;                                  // a little sideways wander on the way
            m.sy[i] = (rnd() - 0.5) * W * 0.08;
        }
        return m;
    };

    const buildPhrases = () => {
        const fontPx = Math.round(Math.min(H * 0.42, W * (W < 1100 ? 0.62 : 0.3)));
        const step = Math.max(5, Math.round(fontPx / 50));
        phrases = PHRASES.map((text) => sample(text, fontPx, step));
        const points = headlinePoints();
        // The phrases sit in one row, a gap apart, and the row slides left across the screen. Each phrase gets its own window of the
        // timeline, in proportion to its length, and the row moves one phrase further in that window, easing in and out: so the
        // phrases follow one another at the same pace, and the screen is never left empty. When the headline can be built from
        // dots, the last phrase stops with its tail still on screen (those dots become the headline); otherwise it slides on out.
        const gap = W * GAP;
        const first = W * 0.85;                                   // where the first phrase starts: just inside the right edge
        const stop = points ? W * 0.68 : W * 0.04;                // where the last phrase's right end stops
        const dist = phrases.map((ph, i) => ph.width + (i < phrases.length - 1 ? gap : first - stop));
        const total = dist.reduce((a, b) => a + b, 0);
        let t = PH.words[0], left = first;
        strip = { windows: [], lefts: [], dist, total };
        phrases.forEach((ph, i) => {
            const span = (PH.words[1] - PH.words[0]) * dist[i] / total;
            strip.windows.push([t, t + span]);
            strip.lefts.push(left);
            t += span;
            left += ph.width + gap;
        });
        morph = points ? makeMorph(points) : null;
    };

    const resizeCanvas = () => {
        ({ ctx, w: W, h: H } = fitCanvas(canvas, 2));             // never more than 2 device pixels per pixel
        buildRing();
        buildPhrases();
        dirty = true;
    };

    // ---------------------------------------------------------------- drawing (a pure function of the timeline's progress)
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

    const drawRing = (p) => {
        const fade = 1 - smooth(seg(p, 0.28, PH.dissolve[1]));
        if (fade <= 0.003) return;
        const spin = smooth(seg(p, PH.spin[0], PH.spin[1]));
        const d = smooth(seg(p, PH.dissolve[0], PH.dissolve[1]));
        const rotation = -0.6 + 2.6 * spin + 1.1 * seg(p, PH.dissolve[0], PH.dissolve[1]);   // turns through the first phase, keeps turning as it dissolves
        const squash = lerp(0.38, 0.6, spin);                     // tilts toward the viewer
        const spread = 0.1 * spin;                                // the dots drift slightly apart
        const { R, dots } = ring;
        const cx = W / 2, cy = H * 0.5;
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = '#fff';
        ctx.strokeStyle = '#fff';
        ctx.globalAlpha = 0.09 * fade * (1 - d);                   // faint dotted rings on the floor
        ctx.setLineDash([1.5, 7]);
        for (const k of [1.3, 1.7, 2.2, 2.8]) {
            ctx.beginPath();
            ctx.ellipse(cx, cy + R * 0.18, R * k, R * k * squash, 0, 0, 6.2832);
            ctx.stroke();
        }
        ctx.setLineDash([]);
        const push = Math.pow(d, 1.25);
        for (const dot of dots) {
            const a = dot.a + rotation;
            const radius = R * (1 + spread * (0.4 + dot.big));
            const x = Math.cos(a) * radius;
            const z = Math.sin(a) * radius;
            const depth = (z / radius + 1) / 2;                   // 0 at the back, 1 at the front
            const sx = cx + x + dot.vx * push * R * 1.5;
            const sy = cy + z * squash + dot.y * (1 + spread * 4) + dot.vy * push * R * 1.1 - push * R * 0.25;
            const alpha = (dot.faint ? 0.16 : 0.3 + 0.7 * depth) * fade * (1 - d * 0.85);
            if (alpha < 0.01) continue;
            const s = dot.s * (0.75 + 0.6 * depth);
            ctx.globalAlpha = alpha;
            if (dot.node) {
                ctx.beginPath(); ctx.arc(sx, sy, s, 0, 6.2832); ctx.fill();
                ctx.globalAlpha = alpha * 0.14; ctx.beginPath(); ctx.arc(sx, sy, s * 3.2, 0, 6.2832); ctx.fill();   // a soft glow
            } else {
                ctx.fillRect(sx - s / 2, sy - s / 2, s, s);
            }
        }
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
    };

    const lowerBound = (arr, value) => { let lo = 0, hi = arr.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (arr[mid] < value) lo = mid + 1; else hi = mid; } return lo; };

    const drawWords = (p) => {
        if (p < PH.words[0] || p > PH.words[1]) return;
        // (without the headline dots the last phrase fades out as the words end)
        const phase = smooth(seg(p, PH.words[0], PH.words[0] + 0.03)) * (morph ? 1 : 1 - smooth(seg(p, PH.words[1] - 0.03, PH.words[1])));
        if (phase <= 0.004) return;
        const handed = morph && p >= HEAD.drift[0];               // from here the tail of the last phrase is drawn by drawHeadline()
        ctx.fillStyle = '#fff';
        let shift = 0;                                           // how far the row has slid
        strip.windows.forEach(([from, to], i) => { shift += strip.dist[i] * sine(seg(p, from, to)); });
        phrases.forEach((ph, i) => {
            const x = strip.lefts[i] - shift;
            if (x > W + 60 || x + ph.width < -60) return;
            const oy = H * 0.5 - ph.fontPx * 0.58;
            const unit = Math.max(0.7, ph.fontPx / 380);
            const skip = handed && ph.sel;
            for (let k = lowerBound(ph.xs, -x - 60); k < ph.xs.length; k++) {
                if (skip && ph.sel[k]) continue;
                const sx0 = x + ph.xs[k];
                if (sx0 > W + 60) break;
                // the dots condense into letters as they come in from the right, and break up into dust as they leave on the left
                const form = smooth(seg(sx0, W, W * 0.72)) * smooth(seg(sx0, 0, W * 0.28));
                const focus = Math.exp(-Math.pow((sx0 - W / 2) / (W * 0.34), 2));
                const alpha = phase * (0.14 + 0.86 * focus) * (0.3 + 0.7 * form);
                if (alpha < 0.012) continue;
                const scatter = (1 - form) * 300;
                const s = (ph.edge[k] ? 2.4 : 1.7) * unit;
                ctx.globalAlpha = alpha;
                ctx.fillRect(sx0 + ph.rx[k] * scatter - s / 2, oy + ph.ys[k] + ph.ry[k] * scatter - s / 2, s, s);
            }
        });
        ctx.globalAlpha = 1;
    };

    // the last phrase's dots drift into the shapes of the headline's letters, hold there for a beat, then fade out as the headline's
    // own text fades in over them
    const drawHeadline = (p) => {
        if (!morph || p < HEAD.drift[0]) return;
        const out = 1 - smooth(seg(p, HEAD.dots[0], HEAD.dots[1]));
        if (out <= 0.004) return;
        const prog = seg(p, HEAD.drift[0], HEAD.drift[1]);
        const { n, x0, y0, a0, s0, tx, ty, delay, sx, sy } = morph;
        const top = metrics.centerY;                              // where the headline sits on the stage while this plays
        const dotPx = 1.6;
        ctx.fillStyle = '#fff';
        for (let i = 0; i < n; i++) {
            const u = seg(prog, delay[i], delay[i] + 0.64);        // this dot's own trip, 0 to 1
            const e = smooth(u);
            const wander = 4 * u * (1 - u);
            const x = x0[i] + (tx[i] - x0[i]) * e + sx[i] * wander;
            const y = y0[i] + (top + ty[i] - y0[i]) * e + sy[i] * wander;
            const size = s0[i] + (dotPx - s0[i]) * e;
            ctx.globalAlpha = (a0[i] + (0.95 - a0[i]) * e) * out;
            ctx.fillRect(x - size / 2, y - size / 2, size, size);
        }
        ctx.globalAlpha = 1;
    };

    const draw = (p) => {
        ctx.clearRect(0, 0, W, H);
        backdrop(p);
        drawRing(p);
        drawWords(p);
        drawHeadline(p);
    };

    // one draw per tick while the stage is near the screen, and only when the progress actually moved
    gsap.ticker.add(() => {
        if (!pinTrigger || !ringTl) return;
        const y = lenis ? lenis.scroll : window.scrollY;
        if (y < pinTrigger.start - H * 1.2 || y > pinTrigger.end + H * 0.5) return;
        const p = ringTl.progress();
        if (p === lastProgress && !dirty) return;
        lastProgress = p;
        dirty = false;
        draw(p);
    });

    // ---------------------------------------------------------------- layout the timelines depend on
    const layout = () => {
        const headH = head.offsetHeight;
        const below = 48;                                         // between the headline and the cards
        const group = headH + below + cards[0].offsetHeight + 36 + (foot ? foot.offsetHeight : 48);
        const top = Math.max(72 + 16, (H - group) / 2);           // the headline, the cards and the email row, centred as a group below the bar
        scene.style.setProperty('--ct', `${Math.round(top + headH + below)}px`);
        const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || 24);
        metrics = { centerY: H / 2 - headH / 2, finalY: top, step: cards[0].offsetWidth + gap };
    };

    // ---------------------------------------------------------------- the cards: the active one is full size and bright
    const setters = cards.map((card) => ({ x: gsap.quickSetter(card, 'scaleX'), y: gsap.quickSetter(card, 'scaleY'), opacity: gsap.quickSetter(card, 'opacity') }));
    let shown = -1;
    const paintCards = (position) => {
        cards.forEach((_, i) => {
            const near = clamp(1 - Math.abs(i - position), 0, 1);
            const scale = 0.94 + 0.06 * near;
            setters[i].x(scale);
            setters[i].y(scale);
            setters[i].opacity(0.5 + 0.5 * near);
        });
        const index = Math.round(position);
        if (index !== shown) { shown = index; setPager(index); }
    };

    // ---------------------------------------------------------------- the ScrollTriggers
    resizeCanvas();
    layout();
    gsap.context(() => {
        const total = LEN.ring + LEN.settle + LEN.cards;
        // the pin: one stage held in place for the whole sequence (pinSpacing makes the page below wait for it)
        pinTrigger = ScrollTrigger.create({ trigger: stage, start: 'top top', end: `+=${total}%`, pin: true, pinSpacing: true, anticipatePin: 1, invalidateOnRefresh: true });

        // 1. ring and words: one master timeline, scrubbed, whose progress is all the canvas needs
        ringTl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: stage, start: 'top top', end: `+=${LEN.ring}%`, scrub: 1, invalidateOnRefresh: true } });
        ringTl.to(phrase, { opacity: 0, duration: 0.12, ease: 'power1.out' }, PH.dissolve[0]);
        if (morph) {
            // the headline's own text comes in over the dots: the dots fade out (drawHeadline) as it fades up to solid white
            ringTl.fromTo(head, { opacity: 0, color: 'rgba(237,237,243,0.6)' }, { opacity: 1, color: '#ffffff', duration: HEAD.text[1] - HEAD.text[0], ease: 'none' }, HEAD.text[0]);
        } else {
            // the headline can't be built from dots here: it comes into focus instead, fading up to bright white
            ringTl.fromTo(head, { opacity: 0, color: 'rgba(237,237,243,0.4)', filter: 'blur(8px)' }, { opacity: 1, color: '#ffffff', filter: 'blur(0px)', duration: PH.headline[1] - PH.headline[0], ease: 'power2.out' }, PH.headline[0]);
        }
        ringTl.to({}, { duration: 1 }, 0);                        // the timeline is exactly 1 long: its time is its progress

        // 2. the headline moves up and the cards arrive under it
        settleTl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: stage, start: () => ringTl.scrollTrigger.end, end: `+=${LEN.settle}%`, scrub: 1, invalidateOnRefresh: true } });
        settleTl
            .fromTo(head, { y: () => metrics.centerY }, { y: () => metrics.finalY, duration: 1, ease: 'power2.inOut' }, 0)
            .fromTo(carousel, { opacity: 0, y: 48 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, 0.3);

        // 3. vertical scroll becomes horizontal travel, and it snaps to each card
        cardsTl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
                trigger: stage,
                start: () => settleTl.scrollTrigger.end,
                end: `+=${LEN.cards}%`,
                scrub: 1,
                invalidateOnRefresh: true,
                snap: { snapTo: 1 / last, duration: 0.4, ease: 'power2.inOut', inertia: false },
            },
            onUpdate: () => paintCards(cardsTl.progress() * last),
        });
        cardsTl.fromTo(track, { x: 0 }, { x: () => -last * metrics.step, duration: 1 }, 0);
        paintCards(0);
    }, scene);

    // measurements change with the window: remeasure before the triggers do, and rebuild the dots after
    ScrollTrigger.addEventListener('refreshInit', () => { H = stage.clientHeight || H; layout(); });
    ScrollTrigger.addEventListener('refresh', () => { if (stage.clientWidth !== W || stage.clientHeight !== H) resizeCanvas(); dirty = true; });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { buildPhrases(); dirty = true; ScrollTrigger.refresh(); });

    // ---------------------------------------------------------------- the arrows and the pager
    const go = (index) => {
        const trigger = cardsTl.scrollTrigger;
        const i = clamp(index, 0, last);
        scrollTo(Math.round(lerp(trigger.start, trigger.end, last ? i / last : 0)), { duration: 1.1 });
    };
    const current = () => Math.round(cardsTl.scrollTrigger.progress * last);
    prev.addEventListener('click', () => go(current() - 1));
    next.addEventListener('click', () => go(current() + 1));
    cards.forEach((card, i) => card.addEventListener('click', () => { if (i !== current()) go(i); }));
}
