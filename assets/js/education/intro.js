// The intro: the hero, a dotted ring with words in it, giant dotted letters and the headline are ONE continuous WebGL scene.
//
// A wrapper about six screens tall holds a sticky, full-screen stage. In the stage: one canvas of about 64,000 particles (a single
// Points system), and HTML for the hero, the word in the middle of the ring and the final headline. The page scrolls natively; how
// far through the wrapper it has scrolled is the progress p (0 to 1), which is damped each frame and passed to the shaders as one
// uniform. Every particle's position, size and brightness, the camera, the background and the HTML layers are functions of that
// number alone, so scrolling back up plays everything in reverse. The parts of the story are in intro/timeline.js.
//
//   starfield (the hero)  ->  galaxy vortex  ->  tilted ring  ->  giant letters  ->  the headline  ->  solid HTML text
//
// Off screen the loop stops. With reduced motion, or without WebGL2, the stage is a static hero over a still picture.
import { clamp, ease, isPhone, lerp, reducedMotion, seg } from './util.js';
import { T } from './intro/timeline.js';
import { fragmentSource, gradFragmentSource, gradVertexSource, vertexSource } from './intro/shaders.js';
import { buildBase, buildHeadline, buildLetters } from './intro/targets.js';
import { drawFallbackRing } from './intro/fallback.js';
import { scrollToY } from './motion.js';

const DAMPING = 0.1;                                          // the share of the gap between the scroll and the scene closed each frame (at 60fps)
const FOV = (22 * Math.PI) / 180;                              // a long lens: the ring keeps its shape instead of ballooning toward the camera
const GIANT = ['Learn.', 'Code.', 'Submit.', 'Grow.'];        // the giant letters: one sentence, one word after another
const STILL_P = 0.42;                                         // the frame shown when the scene is still: the ring
const TOUR_P = 0.31;                                          // "Take the tour" scrolls here: the ring, with its first word

// the camera over the whole scroll: how far away, how much it tilts up, how much it turns; [progress, value] pairs, eased between
const CAM = [[0, 0.88], [0.10, 1.0], [0.20, 1.40], [0.30, 1.32], [0.60, 1.22], [0.69, 1.0], [1, 1.0]];
const PITCH = [[0, 0], [0.10, 0], [0.30, 0.20], [0.52, 0.10], [0.69, 0], [1, 0]];
const YAW = [[0, 0], [0.10, 0], [0.20, -0.16], [0.40, 0.12], [0.60, -0.05], [0.69, 0], [1, 0]];
const HERO_TOP = [28, 26, 46];                                // the hero's indigo gradient...
const HERO_BOT = [42, 37, 64];
const PAGE = [14, 14, 23];                                    // ...fades to the page's near-black

const curve = (keys, p) => {
    for (let i = 0; i < keys.length - 1; i++) {
        const a = keys[i], b = keys[i + 1];
        if (p <= b[0]) return lerp(a[1], b[1], ease((p - a[0]) / (b[0] - a[0])));
    }
    return keys[keys.length - 1][1];
};

/** The GL side: programs, buffers and one draw call per frame. Nothing is allocated after this is built. */
function createScene(gl, n) {
    const compile = (type, source) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
        return shader;
    };
    const link = (vertex, fragment) => {
        const program = gl.createProgram();
        gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
        gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
        return program;
    };
    const dots = link(vertexSource, fragmentSource);
    const back = link(gradVertexSource, gradFragmentSource);
    const u = {};
    ['uProj', 'uView', 'uP', 'uTime', 'uDpr', 'uFlat', 'uHeroCam', 'uHalf', 'uTan', 'uGalR', 'uGal', 'uTiltG', 'uRing', 'uBand', 'uSpin', 'uTilt', 'uLift', 'uSlide', 'uSwirl', 'uLetGain', 'uHeadGain']
        .forEach((name) => { u[name] = gl.getUniformLocation(dots, name); });
    const ub = { top: gl.getUniformLocation(back, 'uTop'), bot: gl.getUniformLocation(back, 'uBot'), res: gl.getUniformLocation(back, 'uRes') };

    const base = buildBase(n);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const attribute = (location, data, size) => {
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
        return buffer;
    };
    attribute(0, base.A, 3);
    attribute(1, base.B, 3);
    attribute(2, base.C, 3);
    const bufferD = attribute(3, new Float32Array(n * 3), 3);
    const bufferE = attribute(4, new Float32Array(n * 3), 3);
    attribute(5, base.R, 4);
    gl.bindVertexArray(null);
    const emptyVao = gl.createVertexArray();

    const proj = new Float32Array(16);
    const view = new Float32Array(16);
    const size = { w: 1, h: 1, dpr: 1, flat: 1 };
    const state = { slide: 0, letGain: 1, headGain: 1 };

    return {
        state,
        resize(w, h, dpr) {
            Object.assign(size, { w, h, dpr, flat: (h / 2) / Math.tan(FOV / 2) });
            gl.viewport(0, 0, Math.round(w * dpr), Math.round(h * dpr));
            const f = 1 / Math.tan(FOV / 2), near = size.flat * 0.05, far = size.flat * 8;
            proj.fill(0);
            proj[0] = f / (w / h);
            proj[5] = f;
            proj[10] = (far + near) / (near - far);
            proj[11] = -1;
            proj[14] = (2 * far * near) / (near - far);
        },
        setTargets(D, E) {
            gl.bindBuffer(gl.ARRAY_BUFFER, bufferD);
            gl.bufferData(gl.ARRAY_BUFFER, D, gl.STATIC_DRAW);
            gl.bindBuffer(gl.ARRAY_BUFFER, bufferE);
            gl.bufferData(gl.ARRAY_BUFFER, E, gl.STATIC_DRAW);
        },
        draw(p, bgP, time) {
            const { w, h, dpr, flat } = size;
            // the camera
            const cam = flat * curve(CAM, p);
            const pitch = curve(PITCH, p), yaw = curve(YAW, p);
            const sa = Math.sin(pitch), ca = Math.cos(pitch), sb = Math.sin(yaw), cb = Math.cos(yaw);
            view[0] = cb; view[1] = sa * sb; view[2] = -ca * sb; view[3] = 0;
            view[4] = 0; view[5] = ca; view[6] = sa; view[7] = 0;
            view[8] = sb; view[9] = -sa * cb; view[10] = ca * cb; view[11] = 0;
            view[12] = 0; view[13] = 0; view[14] = -cam; view[15] = 1;

            // the background
            const mix = ease(seg(bgP, 0.12, 0.34));
            gl.disable(gl.BLEND);
            gl.bindVertexArray(emptyVao);
            gl.useProgram(back);
            gl.uniform3f(ub.top, lerp(HERO_TOP[0], PAGE[0], mix) / 255, lerp(HERO_TOP[1], PAGE[1], mix) / 255, lerp(HERO_TOP[2], PAGE[2], mix) / 255);
            gl.uniform3f(ub.bot, lerp(HERO_BOT[0], PAGE[0], mix) / 255, lerp(HERO_BOT[1], PAGE[1], mix) / 255, lerp(HERO_BOT[2], PAGE[2], mix) / 255);
            gl.uniform2f(ub.res, w, h);
            gl.drawArrays(gl.TRIANGLES, 0, 3);

            // the dots
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.ONE, gl.ONE);
            gl.bindVertexArray(vao);
            gl.useProgram(dots);
            gl.uniformMatrix4fv(u.uProj, false, proj);
            gl.uniformMatrix4fv(u.uView, false, view);
            gl.uniform1f(u.uP, p);
            gl.uniform1f(u.uTime, time);
            gl.uniform1f(u.uDpr, dpr);
            gl.uniform1f(u.uFlat, flat);
            gl.uniform1f(u.uHeroCam, flat * 0.88);
            gl.uniform2f(u.uHalf, w / 2, h / 2);
            gl.uniform1f(u.uTan, Math.tan(FOV / 2));
            gl.uniform1f(u.uGalR, 0.52 * w);
            gl.uniform1f(u.uGal, p * 10);
            gl.uniform1f(u.uTiltG, 0.62);
            gl.uniform1f(u.uRing, 0.60 * w);
            gl.uniform1f(u.uBand, 0.22 * 0.60 * w);
            gl.uniform1f(u.uSpin, 0.5 + (p - 0.2) * 4);
            gl.uniform1f(u.uTilt, 0.40);
            gl.uniform1f(u.uLift, 0.07 * h);
            gl.uniform1f(u.uSlide, state.slide);
            gl.uniform1f(u.uSwirl, 0.14 * Math.min(w, h));
            gl.uniform1f(u.uLetGain, state.letGain);
            gl.uniform1f(u.uHeadGain, state.headGain);
            gl.drawArrays(gl.POINTS, 0, n);
        },
    };
}

export function initIntro(root) {
    const wrap = root.querySelector('[data-intro]');
    if (!wrap) return;
    const stage = wrap.querySelector('[data-stage]');
    let canvas = wrap.querySelector('[data-gl]');
    const hero = wrap.querySelector('[data-hero]');
    const words = Array.from(wrap.querySelectorAll('[data-words] span'));
    const title = wrap.querySelector('[data-title]');
    const family = getComputedStyle(root).fontFamily;
    const n = isPhone() ? 40000 : 64000;
    const still = reducedMotion();

    // ---------------------------------------------------------------- a picture instead of the scene
    const stillPicture = () => {
        wrap.classList.remove('is-live');
        wrap.classList.add('is-still');
        drawFallbackRing(canvas);
        if ('ResizeObserver' in window) new ResizeObserver(() => drawFallbackRing(canvas)).observe(canvas);
    };
    let gl = null;
    try {
        gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    } catch (error) { gl = null; }
    let scene = null;
    if (gl) { try { scene = createScene(gl, n); } catch (error) { console.warn('Education page: the particle scene could not start.', error); } }
    if (!scene) { stillPicture(); tourLink(root, null, title); return; }

    // ---------------------------------------------------------------- sizes and the scroll range
    let W = 0, H = 0, dpr = 1;
    let top = 0, range = 1;                                     // where the wrapper starts, and how far the page scrolls while the stage is held
    let slideWin = new Float32Array(0), slideDist = new Float32Array(0);
    const measure = () => {
        top = wrap.getBoundingClientRect().top + window.scrollY;
        range = Math.max(1, wrap.offsetHeight - stage.offsetHeight);
    };
    const slideAt = (p) => {
        let s = 0;
        for (let i = 0; i < slideDist.length; i++) s += slideDist[i] * ease(seg(p, slideWin[i * 2], slideWin[i * 2 + 1]));
        return s;
    };
    const size = () => {
        W = canvas.clientWidth; H = canvas.clientHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);          // never more than 2 device pixels per pixel
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        scene.resize(W, H, dpr);
    };
    // the giant letters and the headline are read from real text, so they are made again when the window or the fonts change
    const readText = () => {
        const letters = buildLetters({ words: GIANT, family, weight: 800, W, H, n });
        if (!letters) return;
        const count = letters.lefts.length;
        slideDist = new Float32Array(count);
        slideWin = new Float32Array(count * 2);
        let total = 0;
        for (let i = 0; i < count; i++) {
            // each word's window moves the row up to the next word; the last stops with its tail still on screen
            slideDist[i] = i < count - 1 ? letters.lefts[i + 1] - letters.lefts[i] : Math.max(0.2 * W, letters.widths[i] - 0.54 * W);
            total += slideDist[i];
        }
        let t = T.slide[0];
        for (let i = 0; i < count; i++) {
            const span = (T.slide[1] - T.slide[0]) * slideDist[i] / total;
            slideWin[i * 2] = t;
            slideWin[i * 2 + 1] = t + span;
            t += span;
        }
        const head = buildHeadline({ title, stage, D: letters.D, sEnd: total, n, W });
        scene.setTargets(letters.D, head.E);
        scene.state.letGain = letters.gain;
        scene.state.headGain = head.gain;
    };

    // ---------------------------------------------------------------- the story told in HTML: the hero, the word in the ring, the headline
    const layer = (el, opacity, y, centered, always) => {
        if (Math.abs(opacity - el._o) < 0.004 && Math.abs(y - el._y) < 0.25) return;
        el._o = opacity;
        el._y = y;
        el.style.opacity = opacity;
        if (!always) el.style.visibility = opacity < 0.004 ? 'hidden' : 'visible';     // (the headline stays readable to screen readers throughout)
        if (centered) el.style.transform = `translate3d(0, calc(-50% + ${y}px), 0)`;
        else if (centered === false) el.style.transform = `translate3d(0, ${y}px, 0)`;
    };
    [hero, title, ...words].forEach((el) => { el._o = -1; el._y = 0; });
    const overlay = (p) => {
        const h = 1 - ease(seg(p, 0.012, 0.085));                // the hero fades up and out
        layer(hero, h, -70 * (1 - h), false);
        for (let i = 0; i < words.length; i++) {                 // one word at a time in the ring, each crossfading with a slight rise
            const start = T.words[0] - 0.03 + i * 0.085, end = start + 0.115;
            const o = ease(seg(p, start, start + 0.03)) * (1 - ease(seg(p, end - 0.03, end)));
            layer(words[i], o, lerp(18, -18, seg(p, start, end)), true);
        }
        layer(title, ease(seg(p, T.text[0], T.text[1])), 0, null, true);   // the headline's own text takes over from the dots
    };

    // ---------------------------------------------------------------- the loop
    let smoothed = 0, last = 0, raf = 0, visible = true;
    const target = () => clamp((window.scrollY - top) / range, 0, 1);
    const render = (p, now) => {
        scene.state.slide = slideAt(p);
        scene.draw(p, p, now / 1000);
        overlay(p);
    };
    const frame = (now) => {
        raf = 0;
        if (!visible || document.hidden) return;
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        const p = target();
        smoothed += (p - smoothed) * (1 - Math.pow(1 - DAMPING, dt * 60));   // the damped value: all motion follows it
        if (Math.abs(p - smoothed) < 0.00005) smoothed = p;
        render(smoothed, now);
        raf = requestAnimationFrame(frame);
    };
    const start = () => {
        if (raf || !visible || document.hidden) return;
        smoothed = target();                                     // coming back to the scene never glides from where it stopped
        last = performance.now();
        raf = requestAnimationFrame(frame);
    };

    // ---------------------------------------------------------------- go
    if (still) {
        wrap.classList.add('is-still');
        size();
        scene.draw(STILL_P, 0, 0);
        new ResizeObserver(() => { size(); scene.draw(STILL_P, 0, 0); }).observe(canvas);
        tourLink(root, null, title);
        return;
    }
    wrap.classList.add('is-live');
    size();
    measure();
    readText();
    smoothed = target();
    render(smoothed, performance.now());
    if ('IntersectionObserver' in window) {
        new IntersectionObserver((entries) => { visible = entries.some((e) => e.isIntersecting); if (visible) start(); }, { rootMargin: '120px' }).observe(wrap);
    }
    document.addEventListener('visibilitychange', start);
    start();

    let timer = 0;
    const refresh = () => { size(); measure(); readText(); if (!raf) render(smoothed, performance.now()); };
    let firstLook = true;                                       // the observer reports once as soon as it starts: nothing has changed yet
    new ResizeObserver(() => { if (firstLook) { firstLook = false; return; } clearTimeout(timer); timer = setTimeout(refresh, 120); }).observe(stage);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    window.addEventListener('load', () => { measure(); });
    tourLink(root, () => top + range * TOUR_P, title);

    // a lost GL context (a driver reset, a GPU swap) falls back to the picture rather than a blank stage
    canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        cancelAnimationFrame(raf);
        raf = 0;
        visible = false;
        const fresh = document.createElement('canvas');
        fresh.className = canvas.className;
        fresh.setAttribute('aria-hidden', 'true');
        fresh.setAttribute('data-gl', '');
        canvas.replaceWith(fresh);
        canvas = fresh;
        [hero, title, ...words].forEach((el) => { el.style.opacity = ''; el.style.visibility = ''; el.style.transform = ''; });
        stillPicture();
    });
}

/** "Take the tour": the ring, with its first word, when the scene is live; the headline otherwise. */
function tourLink(root, where, title) {
    root.querySelectorAll('a[href="#tour"]').forEach((link) => {
        link.addEventListener('click', (event) => {
            event.preventDefault();
            scrollToY(where ? where() : title.getBoundingClientRect().top + window.scrollY - 96);
        });
    });
}
