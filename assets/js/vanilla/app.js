// Shared by every Vanilla page (the home page and the pages under /vanilla/): who is signed in, paper or espresso,
// the scroll-in reveals and back to top.
// Each page has its own entry file (home.js, page.js) that starts what it needs from here.
import { baseurl, pythonURI, javaURI, fetchOptions, springEnabled } from '../api/config.js';
import { createBackends } from '../login/backend.js';
import { createSession } from '../login/session.js';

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

// ---------------------------------------------------------------- who is signed in

// The OCS Login session (assets/js/login/), the same one the sign-in page and /logout use.
export const session = createSession(createBackends({ pythonURI, javaURI, fetchOptions, springEnabled }));

let userPromise = null;
/** The signed-in user (session.currentUser(): Flask's GET /api/id), or null. Asked once per page. */
export function currentUser() {
    if (!userPromise) userPromise = session.currentUser();
    return userPromise;
}

export function firstName(user) {
    return String(user.name || user.uid || '').trim().split(/\s+/)[0] || 'there';
}

/** A readable role for the user: the backend's label, else their role names, else the kit's member label. */
export function roleLabel(user) {
    if (user.role_label) return user.role_label;
    if (Array.isArray(user.roles) && user.roles.length) return user.roles.map(r => (r && r.name) || r).join(', ');
    if (user.is_admin) return 'Admin';
    return user.role || 'Member';
}

/** Signed in: Sign in becomes Profile and Get started becomes Sign out, everywhere on the page. */
async function showSession(root) {
    const user = await currentUser();
    if (!user) return;
    $$('[data-vanilla-signin]', root).forEach((a) => { a.textContent = 'Profile'; a.href = `${BASE}/vanilla/profile/`; });
    $$('[data-vanilla-signup]', root).forEach((a) => { a.textContent = 'Sign out'; a.href = `${BASE}/logout?returnTo=${encodeURIComponent(BASE + '/vanilla/')}`; });
    root.dispatchEvent(new CustomEvent('vanilla:user', { detail: user }));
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
    showSession(root);
    initReveal(root);
    initTop(root);
}
