// Role-aware home: when someone is signed in, the page greets them, points the main button at their own toolkit and
// marks the carousel card that shows their view. Signed out, it stays the plain sign-up page.
import { pythonURI, fetchOptions } from '../api/config.js';

async function currentUser() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
        const res = await fetch(`${pythonURI}/api/id`, { ...fetchOptions, signal: controller.signal });
        if (!res.ok) return null;
        const user = await res.json();
        return user && user.uid ? user : null;
    } catch (_) {
        return null;                                    // backend not running: stay on the signed-out page
    } finally {
        clearTimeout(timer);
    }
}

export async function initRole(root) {
    const user = await currentUser();
    if (!user) return;
    const base = (root.dataset.base || '').replace(/\/$/, '');
    const role = user.is_admin ? 'admin' : (user.is_teacher ? 'staff' : 'member');
    root.dataset.role = role;

    root.querySelectorAll('[data-edu-login]').forEach((a) => { a.textContent = 'Profile'; a.href = `${base}/profile`; });
    root.querySelectorAll('[data-edu-ghost]').forEach((a) => { a.textContent = 'Sign out'; a.href = `${base}/logout`; });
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
