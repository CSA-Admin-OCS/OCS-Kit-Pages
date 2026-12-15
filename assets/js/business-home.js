---
---
// Business home page (_includes/business-home.html): shown at /business/ on any build, and instead of the standard home page
// when the site runs the Business kit. It fills the tagline, welcome text and hero image from the saved brand (Admin >
// Branding); the name and logo are in the bar (look/business-nav.html, business/app.js). Anything not set yet keeps its
// placeholder. The page is plain OCS grammar in the Business look, so there is no stylesheet of its own.
import { pythonURI } from '{{ site.baseurl }}/assets/js/api/config.js';
import { track, currentUser } from '{{ site.baseurl }}/assets/js/business/app.js';
import { key, parse, when, fetchEvents, upcoming } from '{{ site.baseurl }}/assets/js/kit-events/events.js';

const KIT = 'business';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

function currentKit() {
    return (window.OCS_KIT && window.OCS_KIT.state && window.OCS_KIT.state.kit) || null;
}

let counted = false;
/** Tell Analytics this page was opened, once per page load. */
function visited() {
    if (counted) return;
    counted = true;
    track();
}

/** Wear the Business look. The front page of a build of another kit brings Vanilla's own look, so when an Admin switches
 *  the live kit to Business it loads the look's stylesheet and puts the Business palette on <html>. */
function wearBusinessLook() {
    const root = document.documentElement;
    if (root.getAttribute('data-look') === KIT) return;
    if (!document.querySelector('link[data-business-look]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = '{{ site.baseurl }}/assets/css/look-site.css';
        link.setAttribute('data-business-look', '');
        document.head.appendChild(link);
    }
    root.setAttribute('data-look', KIT);
    root.setAttribute('data-look-mode', 'dark');
}

/** Show the Business home for the Business kit, the standard home for any other. */
function chooseHome() {
    const home = $('#home-business');
    if (home && home.hasAttribute('data-forced')) {         // the page at /business/ always shows the Business site
        home.hidden = false;
        visited();
        return;
    }
    const kit = currentKit();
    if (!kit) return;
    const business = kit === KIT;
    const standard = $('#home-default');
    const chooser = $('#home-kits');
    if (home) home.hidden = !business;
    if (standard) standard.hidden = business;
    if (chooser) chooser.hidden = business;
    if (business) { visited(); wearBusinessLook(); }
}

// ---------------------------------------------------------------- brand

function safeUrl(value) {
    return /^https?:\/\//i.test(value) || (value.startsWith('/') && !value.startsWith('//')) ? value : '';
}

function setText(key, value) {
    const el = $(`#home-business [data-brand="${key}"]`);
    if (el && value) el.textContent = value;
}

function setImage(key, value) {
    const img = $(`#home-business [data-brand="${key}"]`);
    const url = safeUrl(value || '');
    if (!img) return;
    img.hidden = !url;
    if (url) img.src = url;
}

async function loadBrand() {
    try {
        const res = await fetch(`${pythonURI}/api/kit/brand`, { cache: 'no-store' });
        if (!res.ok) return;
        const brand = await res.json();
        setText('tagline', brand.tagline);
        setText('hero_text', brand.hero_text);
        setImage('hero_image', brand.hero_image_url);
    } catch (_) { /* backend down: the placeholders stay */ }
}

// ---------------------------------------------------------------- one navigation: reflect who is signed in

// Asks the OCS Login session itself (business/app.js), so the home's buttons match the bar's.
// ---------------------------------------------------------------- at a glance: three steps, or the signed-in person's week

function tile(value, label) {
    const box = document.createElement('div');
    box.className = 'ocs__stat';
    const v = document.createElement('span'); v.className = 'ocs__stat-value'; v.textContent = value;
    const l = document.createElement('span'); l.className = 'ocs__stat-label'; l.textContent = label;
    box.append(v, l);
    return box;
}

/** Signed in, the row under the hero shows the next event, how many events fall in the next 7 days, and who is signed in.
 *  Signed out (or the backend is down) it keeps the three getting-started steps written in the page. */
async function showGlance(user) {
    const row = $('#home-business [data-home-glance]');
    if (!row || !user) return;
    const today = new Date();
    const end = new Date(today); end.setDate(today.getDate() + 60);
    const { status, events } = await fetchEvents(key(today), key(end));
    if (status !== 'ok') return;
    const soon = upcoming(events || []);
    const weekEnd = key(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 6));
    const thisWeek = soon.filter(ev => key(parse(ev.start)) <= weekEnd).length;
    const next = soon[0];
    const name = user.name || user.uid || 'you';
    row.replaceChildren(
        next ? tile(next.title, `Next event · ${when(next).short} · ${when(next).time}`) : tile('Nothing planned', 'Next event · open the calendar to add one'),
        tile(`${thisWeek} event${thisWeek === 1 ? '' : 's'}`, 'In the next 7 days'),
        tile(name, `Signed in${user.role ? ` · ${user.role}` : ''}`),
    );
}

function setupSession() {
    currentUser().then((user) => {
        showGlance(user).catch(() => { /* the steps stay */ });
        const signin = $$('[data-home-signin]');
        const signup = $$('[data-home-signup]');
        // Every account link stays inside the Business site: its own profile, sign-in page and sign-out.
        const base = '{{ site.baseurl }}';
        if (user) {
            signin.forEach(a => { a.textContent = a.classList.contains('large') ? 'Open your profile' : 'Profile'; a.href = `${base}/business/profile/`; });
            signup.forEach(a => { a.hidden = true; });       // signed in: no sign-up; sign out stays in the bar
        } else {
            signin.forEach(a => { a.textContent = 'Sign in'; a.href = `${base}/business/login/`; });
            signup.forEach(a => { a.hidden = false; });
        }
    });
}

chooseHome();
document.addEventListener('ocs:kit', chooseHome);
loadBrand();
setupSession();
