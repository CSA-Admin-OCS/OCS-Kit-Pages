---
---
// Shared by the inner pages of the Business site (profile, assistant, posts, ...) and the Business bar (look/business-nav.html).
// Keeps the bar in step with the saved brand and with who is signed in, and gives the page scripts
// two small helpers: api() for the Flask backend and el() for building elements without innerHTML.
import { pythonURI, javaURI, fetchOptions } from '{{ site.baseurl }}/assets/js/api/config.js';
import { createBackends } from '{{ site.baseurl }}/assets/js/login/backend.js';
import { createSession } from '{{ site.baseurl }}/assets/js/login/session.js';

// The OCS Login session (assets/js/login/): Flask alone, as OCS for Business, like /business/login/ uses.
export const session = createSession(createBackends({ pythonURI, javaURI, fetchOptions, springEnabled: false }));

const BASE = '{{ site.baseurl }}';
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/** Build an element: el('p', 'ocs__text', 'text'). Text is always set as text, never as HTML. */
export function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
}

/** Call the Flask backend with the signed-in user's cookie. Never throws: returns { ok, status, body }. */
export async function api(path, options = {}) {
    try {
        const res = await fetch(`${pythonURI}${path}`, { ...fetchOptions, ...options, headers: { ...fetchOptions.headers, ...(options.headers || {}) } });
        let body = null;
        try { body = await res.json(); } catch (_) { /* empty or not JSON */ }
        return { ok: res.ok, status: res.status, body };
    } catch (_) {
        return { ok: false, status: 0, body: null };
    }
}

let userPromise = null;
/** The signed-in user, or null. Asked once per page. */
export function currentUser() {
    if (!userPromise) userPromise = session.currentUser();
    return userPromise;
}

// Sign in on the Business site, then come back to the page that asked.
export const loginUrl = `${BASE}/business/login/?returnTo=${encodeURIComponent(location.pathname)}`;

function safeUrl(value) {
    return /^https?:\/\//i.test(value) || (value.startsWith('/') && !value.startsWith('//')) ? value : '';
}

async function loadBrand() {
    let brand = null;
    try {                                                    // a plain request, like the home page's: the route is public
        const res = await fetch(`${pythonURI}/api/kit/brand`, { cache: 'no-store' });
        brand = res.ok ? await res.json() : null;
    } catch (_) { /* backend down: the placeholder name stays */ }
    if (!brand) return;
    const name = $('[data-look-biz] [data-brand="name"]');
    if (name && brand.name) name.textContent = brand.name;
    const logo = $('[data-look-biz] [data-brand="logo"]');
    const mark = $('[data-look-biz] [data-brand-placeholder="logo"]');
    const url = safeUrl(brand.logo_url || '');
    if (logo) { logo.hidden = !url; if (url) { logo.src = url; logo.alt = brand.name ? `${brand.name} logo` : ''; } }
    if (mark) mark.hidden = !!url;
}

async function showSession() {
    const user = await currentUser();
    const signin = $('[data-biz-signin]');
    const action = $('[data-biz-action]');
    if (user) {
        if (signin) signin.hidden = true;                    // the bar already has Profile
        if (action) { action.textContent = 'Sign out'; action.href = `${BASE}/logout?returnTo=${encodeURIComponent(`${BASE}/business/`)}`; }
    }
}

/** Record that the signed-in user opened this page (the Analytics usage view). Quiet when signed out or offline. */
export async function track() {
    if (!(await currentUser())) return;
    let path = location.pathname;
    if (BASE && path.startsWith(BASE)) path = path.slice(BASE.length);
    api('/api/usage/track', { method: 'POST', body: JSON.stringify({ path: path || '/' }) });
}

/** The brand and who is signed in, for the Business bar on the shared pages (look/business-nav.html); no usage ping, no page chrome. */
export function initChrome() {
    loadBrand();
    showSession();
    wireCalendar();
}

// The pop-up calendar (look/business-calendar.html): the bar's calendar button, and any link to #calendar, open it. Its script
// (business/calendar.js) loads on the first open.
let calendar = null;
function openCalendar() {
    if (!calendar) calendar = import(`${BASE}/assets/js/business/calendar.js`);
    calendar.then((m) => m.openCalendar()).catch(() => { calendar = null; });
}
function wireCalendar() {
    const dialog = $('#biz-cal');
    if (!dialog || dialog.dataset.wired) return;
    dialog.dataset.wired = '1';
    document.addEventListener('click', (e) => {
        const opener = e.target.closest('[data-biz-cal-open], a[href$="#calendar"]');
        if (opener) { e.preventDefault(); openCalendar(); return; }
        if (e.target.closest('[data-biz-cal-close]')) dialog.close();
    });
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });   // a click on the backdrop
    if (location.hash === '#calendar') openCalendar();
}

/** Called once by each inner page (business-page-scripts.html): the usage ping. The brand and who is signed in are the bar's
 *  (initChrome, started by assets/js/look/site.js, since the pages wear the Business look). */
export function initShell() {
    track();
}
