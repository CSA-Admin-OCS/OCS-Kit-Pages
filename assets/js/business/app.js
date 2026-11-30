---
---
// Shared by the inner pages of the Business site (profile, assistant, posts, ...).
// Keeps the nav in step with the saved brand and with who is signed in, and gives the page scripts
// two small helpers: api() for the Flask backend and el() for building elements without innerHTML.
import { pythonURI, fetchOptions } from '{{ site.baseurl }}/assets/js/api/config.js';

const BASE = '{{ site.baseurl }}';
export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/** Build an element: el('p', 'ocs__biz-muted', 'text'). Text is always set as text, never as HTML. */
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
    if (!userPromise) userPromise = api('/api/id').then(r => (r.ok && r.body && r.body.uid ? r.body : null));
    return userPromise;
}

export const loginUrl = `${BASE}/login`;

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
    const name = $('[data-brand="name"]');
    if (name && brand.name) name.textContent = brand.name;
    const logo = $('[data-brand="logo"]');
    const mark = $('[data-brand-placeholder="logo"]');
    const url = safeUrl(brand.logo_url || '');
    if (logo) { logo.hidden = !url; if (url) { logo.src = url; logo.alt = brand.name ? `${brand.name} logo` : ''; } }
    if (mark) mark.hidden = !!url;
}

async function showSession() {
    const user = await currentUser();
    const signin = $('[data-biz-signin]');
    const action = $('[data-biz-action]');
    if (user) {
        if (signin) signin.hidden = true;                    // the nav already has Profile
        if (action) { action.textContent = 'Sign out'; action.href = `${BASE}/logout`; }
    }
}

document.documentElement.setAttribute('data-brand-home', '');
loadBrand();
showSession();
