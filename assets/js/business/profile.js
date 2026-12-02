---
---
// Profile page: the signed-in user's details from the Flask backend (GET /api/id).
import { $, el, currentUser, loginUrl } from '{{ site.baseurl }}/assets/js/business/app.js';

const box = $('#biz-profile');
const user = await currentUser();
box.replaceChildren();

if (!user) {
    box.append(el('p', 'ocs__biz-lead', 'Sign in to see your profile.'));
    const link = el('a', 'ocs__pearl-cta', 'Sign in');
    link.href = loginUrl;
    box.append(link);
} else {
    const head = el('div', 'ocs__biz-person');
    head.append(el('span', 'ocs__biz-avatar', (user.name || user.uid || '?').trim().charAt(0).toUpperCase()));
    const who = el('div');
    who.append(el('h2', 'ocs__biz-name', user.name || user.uid));
    who.append(el('p', 'ocs__biz-muted', `@${user.uid} · ${user.role_label || user.role || 'Member'}`));
    head.append(who);
    box.append(head);

    const rows = el('dl', 'ocs__biz-facts');
    const add = (label, value) => {
        if (!value || value === '?' || value === 'Unknown') return;
        rows.append(el('dt', null, label), el('dd', null, value));
    };
    add('Email', user.email);
    add('Organization', user.organization);
    if (Array.isArray(user.sections) && user.sections.length) add('Groups', user.sections.map(s => s.name).join(', '));
    if (rows.children.length) box.append(rows);

    const out = el('a', 'ocs__pearl-outline', 'Sign out');
    out.href = '{{ site.baseurl }}/logout?returnTo={{ site.baseurl }}/business/';
    box.append(out);
}
