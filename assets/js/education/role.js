// Role-aware home: when someone is signed in, the page greets them, points the main button at their own toolkit and
// marks the carousel card that shows their view. Signed out, it stays the plain sign-up page.
import { pythonURI, javaURI, fetchOptions, springEnabled } from '../api/config.js';
import { createBackends } from '../login/backend.js';
import { createSession } from '../login/session.js';

// The OCS Login session (assets/js/login/), the same one /education/login/ signs in with.
const session = createSession(createBackends({ pythonURI, javaURI, fetchOptions, springEnabled }));

/** Who is signed in (session.currentUser(): Flask's GET /api/id), or null when signed out or the backend is down. */
function currentUser() {
    return session.currentUser();
}

/** Applies the signed-in view to one Education root: the home page, an inner page, or the site's navigation and footer. */
function applyRole(root, user) {
    const base = (root.dataset.base || '').replace(/\/$/, '');
    const role = user.is_admin ? 'admin' : (user.is_teacher ? 'staff' : 'member');
    root.dataset.role = role;

    root.querySelectorAll('[data-edu-login]').forEach((a) => { a.textContent = 'Profile'; a.href = `${base}/profile`; });
    root.querySelectorAll('[data-edu-ghost]').forEach((a) => { a.textContent = 'Sign out'; a.href = `${base}/logout?returnTo=${encodeURIComponent(`${base}/education/`)}`; });
    root.querySelectorAll('[data-edu-signout]').forEach((a) => { a.hidden = false; a.href = `${base}/logout?returnTo=${encodeURIComponent(`${base}/education/`)}`; });
    const target = { member: ['Open your toolkit', '/student'], staff: ['Open your toolkit', '/teacher'], admin: ['Open admin dashboard', '/admin/'] }[role];
    root.querySelectorAll('[data-edu-cta]').forEach((a) => { a.textContent = target[0]; a.href = `${base}${target[1]}`; });

    const hero = root.querySelector('[data-edu-hero]');
    if (hero) {
        const form = hero.querySelector('[data-signup]');
        const back = hero.querySelector('[data-signed-in]');
        const hello = hero.querySelector('[data-hello]');
        if (form) form.hidden = true;
        if (back) back.hidden = false;
        if (hello) hello.textContent = `Welcome back, ${String(user.name || user.uid).trim().split(/\s+/)[0]}.`;
    }
    root.querySelectorAll('.edu-card').forEach((card) => {
        const mine = card.dataset.role === role;
        const badge = card.querySelector('[data-you]');
        if (badge) badge.hidden = !mine;
    });
}

/** @param roots one Education root element, or several (the site's navigation and footer are separate elements): the
 *  signed-in user is looked up once and applied to each. */
export async function initRole(roots) {
    const list = roots instanceof Element ? [roots] : Array.from(roots || []);
    if (!list.length) return;
    const user = await currentUser();
    if (!user) return;
    list.forEach((root) => applyRole(root, user));
}
