// The Vanilla profile (/vanilla/profile/): who is signed in, from the Flask backend (GET /api/id). Signed out, it
// offers sign in and sign up instead. Nothing is edited here; the full editor stays at /profile.
import { $, el, BASE, currentUser, roleLabel } from './app.js';

const box = $('[data-vanilla-profile]');

function signedOut() {
    box.append(el('h2', 'ocs__vanilla-title', 'You are not signed in.'));
    const lead = el('p', 'ocs__vanilla-lead', 'Sign in to see your profile, or make an account. It takes a minute.');
    const row = el('div', 'ocs__vanilla-cta-row');
    row.classList.add('ocs__vanilla-profile-cta');
    const signin = el('a', 'ocs__vanilla-btn ocs__vanilla-btn--accent', 'Sign in');
    const back = `?returnTo=${encodeURIComponent(`${BASE}/vanilla/profile/`)}`;   // come back here after signing in
    signin.href = `${BASE}/vanilla/login/${back}`;
    const signup = el('a', 'ocs__vanilla-btn', 'Create an account');
    signup.href = `${BASE}/vanilla/login/${back}#signup`;
    row.append(signin, signup);
    box.append(lead, row);
}

function signedIn(user) {
    const id = el('div', 'ocs__vanilla-id');
    id.append(el('span', 'ocs__vanilla-avatar', (user.name || user.uid || '?').trim().charAt(0).toUpperCase()));
    const who = el('div');
    who.append(el('h2', null, user.name || user.uid), el('p', null, `@${user.uid}`), el('span', 'ocs__vanilla-role', roleLabel(user)));
    id.append(who);
    box.append(id);

    const facts = el('dl', 'ocs__vanilla-facts-list');
    const add = (label, value) => {
        if (!value || value === '?' || value === 'Unknown') return;
        facts.append(el('dt', null, label), el('dd', null, String(value)));
    };
    add('Email', user.email);
    add('School', user.school);
    add('Organization', user.organization);
    if (Array.isArray(user.sections) && user.sections.length) add('Groups', user.sections.map(s => s.name || s.abbreviation || s).join(', '));
    if (facts.children.length) box.append(facts);
    else box.append(el('p', 'ocs__vanilla-lead', 'Add your email and groups from Edit your profile.'));

    const out = $('[data-vanilla-signout]');
    if (out) out.hidden = false;
}

if (box) {
    const user = await currentUser();
    box.replaceChildren();
    if (user) signedIn(user); else signedOut();
    box.setAttribute('aria-busy', 'false');
}
