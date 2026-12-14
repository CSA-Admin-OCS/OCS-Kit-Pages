---
---
// Profile page: the signed-in user's details from the Flask backend (GET /api/id).
import { $, el, currentUser, loginUrl } from '{{ site.baseurl }}/assets/js/business/app.js';

const box = $('#biz-profile');
const user = await currentUser();
box.replaceChildren();

if (!user) {
    box.append(el('p', 'ocs__lead', 'Sign in to see your profile.'));
    const links = el('div', 'ocs__links');
    const link = el('a', 'ocs__btn accent fill', 'Sign in');
    link.href = loginUrl;
    links.append(link);
    box.append(links);
} else {
    // Who you are as an ocs__card: your name, a badge with your role, your details as an ocs__table, and Sign out.
    box.append(el('span', 'ocs__badge', user.role_label || user.role || 'Member'));
    box.append(el('h3', null, user.name || user.uid));
    box.append(el('p', 'ocs__text', `@${user.uid}`));

    const body = el('tbody');
    const add = (label, value) => {
        if (!value || value === '?' || value === 'Unknown') return;
        const tr = el('tr');
        tr.append(el('th', null, label), el('td', null, value));
        body.append(tr);
    };
    add('Email', user.email);
    add('Organization', user.organization);
    if (Array.isArray(user.sections) && user.sections.length) add('Groups', user.sections.map(s => s.name).join(', '));
    if (body.children.length) {
        const wrap = el('div', 'ocs__table-wrap');
        const table = el('table', 'ocs__table');
        table.append(body);
        wrap.append(table);
        box.append(wrap);
    }

    const links = el('div', 'ocs__links');
    const out = el('a', 'ocs__btn', 'Sign out');
    out.href = '{{ site.baseurl }}/logout?returnTo={{ site.baseurl }}/business/';
    links.append(out);
    box.append(links);
}
