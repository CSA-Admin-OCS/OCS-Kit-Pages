// Shared by every Vanilla page (the home page and the pages under /vanilla/): paper or espresso, the scroll-in reveals
// and back to top. Vanilla has no member accounts (it is the starter, not a kit anyone is given), so nothing here asks
// who is signed in.
// Each page has its own entry file (home.js, page.js) that starts what it needs from here.
import { baseurl } from '../api/config.js';

export const BASE = baseurl.replace(/\/$/, '');
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
export const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Build an element without innerHTML: el('p', 'ocs__vanilla-lead', 'text'). Text is always set as text. */
export function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
}

// ---------------------------------------------------------------- paper or espresso

const MODE_KEY = 'ocs-vanilla-mode';

/** What the reader picked: light, dark or theme (follow the saved OCS theme). */
export function modePick() {
    try { return localStorage.getItem(MODE_KEY) || 'theme'; } catch (_) { return 'theme'; }
}

/** The saved OCS theme's background, as paper (light) or espresso (dark); paper when nothing is saved. */
function themeMode() {
    try {
        const prefs = JSON.parse(localStorage.getItem('sitePreferences') || 'null');
        let hex = prefs && typeof prefs.bg === 'string' ? prefs.bg.replace('#', '') : '';
        if (hex.length === 3) hex = hex.replace(/(.)/g, '$1$1');
        if (!/^[0-9a-f]{6}$/i.test(hex)) return 'light';
        const n = parseInt(hex, 16);
        return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255 > 0.5 ? 'light' : 'dark';
    } catch (_) {
        return 'light';
    }
}

/** Apply and remember a pick. Fires vanilla:mode on the document so the switch and the toggle stay in step. */
export function setMode(pick) {
    try { localStorage.setItem(MODE_KEY, pick); } catch (_) { /* storage blocked: this page only */ }
    const mode = pick === 'theme' ? themeMode() : pick;
    document.documentElement.setAttribute('data-vanilla-mode', mode);
    document.dispatchEvent(new CustomEvent('vanilla:mode', { detail: { pick, mode } }));
}

export function currentMode() {
    return document.documentElement.getAttribute('data-vanilla-mode') === 'dark' ? 'dark' : 'light';
}

// ---------------------------------------------------------------- scroll-in reveals

function initReveal(root) {
    const nodes = $$('[data-vanilla-reveal]', root);
    if (!nodes.length || calm || !('IntersectionObserver' in window)) return;
    root.classList.add('is-js');                        // only now do the pieces start hidden
    // pieces that share a parent arrive one after another
    nodes.forEach((node) => {
        const siblings = Array.from(node.parentElement.children).filter(n => n.hasAttribute('data-vanilla-reveal'));
        node.style.setProperty('--vanilla-stagger', String(Math.min(siblings.indexOf(node), 6)));
    });
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    nodes.forEach(n => observer.observe(n));
}

function initTop(root) {
    $$('[data-vanilla-top]', root).forEach((button) => {
        button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));
    });
}

// ---------------------------------------------------------------- the front page's kit

/** On the front page the live kit may be Business, whose home then takes over (assets/js/business-home.js hides
 *  #home-default). Vanilla only marks the document as its own while its home is the one showing. */
function followKit(root) {
    if (root.id !== 'home-default' || root.hasAttribute('data-forced')) return;
    const sync = () => document.documentElement.toggleAttribute('data-vanilla-home', !root.hidden);
    document.addEventListener('ocs:kit', () => setTimeout(sync, 0));
    sync();
}

/** Called once by each page's entry file. */
export function initShell(root) {
    followKit(root);
    initReveal(root);
    initTop(root);
}
