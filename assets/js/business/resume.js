---
---
// Resume page: write your own resume, read anyone's, and see who has one (GET/PUT/DELETE /api/resume, GET /api/resume/<uid>,
// GET /api/resume/people). Everything is built as text, never as HTML, because resumes are written by other people.
import { $, el, api, currentUser, loginUrl } from '{{ site.baseurl }}/assets/js/business/app.js';

const note = $('#biz-note');
const view = $('#view');
const editor = $('#editor');
const SECTIONS = {
    experience: { label: 'Experience', add: 'Add a job', fields: [['role', 'Role'], ['company', 'Company'], ['start', 'From'], ['end', 'To'], ['details', 'Details', true]] },
    education: { label: 'Education', add: 'Add a school', fields: [['school', 'School'], ['degree', 'Degree'], ['start', 'From'], ['end', 'To']] },
    links: { label: 'Links', add: 'Add a link', fields: [['label', 'Name'], ['url', 'Address (https://…)']] },
};

function say(message, withLogin) {
    note.hidden = !message;
    note.replaceChildren(document.createTextNode(message || ''));
    if (message && withLogin) { note.append(' '); const a = el('a', null, 'Sign in'); a.href = loginUrl; note.append(a); }
}
const safeHref = (url) => (/^https?:\/\//i.test(url) ? url : null);

// ---------------------------------------------------------------- reading
function render(resume, own) {
    const card = el('article', 'ocs__biz-card ocs__biz-resume');
    const head = el('header');
    head.append(el('h2', 'ocs__biz-name', resume.name || resume.uid));
    if (resume.headline) head.append(el('p', 'ocs__biz-lead', resume.headline));
    if (resume.location) head.append(el('p', 'ocs__biz-muted', resume.location));
    card.append(head);
    if (resume.summary) card.append(el('p', 'ocs__biz-summary', resume.summary));
    if (resume.skills.length) {
        const chips = el('div', 'ocs__biz-chips');
        resume.skills.forEach(s => chips.append(el('span', 'ocs__biz-chip is-static', s)));
        card.append(el('h3', 'ocs__biz-h3', 'Skills'), chips);
    }
    const entries = (list, line, sub) => {
        list.forEach(item => {
            const row = el('div', 'ocs__biz-entry');
            row.append(el('strong', null, line(item)));
            const when = [item.start, item.end].filter(Boolean).join(' – ');
            const meta = [sub(item), when].filter(Boolean).join(' · ');
            if (meta) row.append(el('span', 'ocs__biz-muted', meta));
            if (item.details) row.append(el('p', 'ocs__biz-event-note', item.details));
            card.append(row);
        });
    };
    if (resume.experience.length) { card.append(el('h3', 'ocs__biz-h3', 'Experience')); entries(resume.experience, i => i.role, i => i.company); }
    if (resume.education.length) { card.append(el('h3', 'ocs__biz-h3', 'Education')); entries(resume.education, i => i.school, i => i.degree); }
    if (resume.links.length) {
        card.append(el('h3', 'ocs__biz-h3', 'Links'));
        const list = el('p', 'ocs__biz-links');
        resume.links.forEach(l => {
            const href = safeHref(l.url);
            if (!href) return;
            const a = el('a', null, l.label);
            a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
            list.append(a);
        });
        card.append(list);
    }
    if (!resume.headline && !resume.summary && !resume.skills.length && !resume.experience.length && !resume.education.length) {
        card.append(el('p', 'ocs__biz-muted', own ? 'Your resume is empty. Fill in the form below to start.' : 'This resume is empty.'));
    }
    return card;
}

// ---------------------------------------------------------------- writing
function field(label, name, value, long, max) {
    const wrap = el('label', 'ocs__biz-field', label);
    const input = el(long ? 'textarea' : 'input');
    if (long) input.rows = 3; else input.type = 'text';
    if (max) input.maxLength = max;
    input.name = name;
    input.value = value || '';
    wrap.append(input);
    return wrap;
}
function rowEditor(kind, values) {
    const row = el('div', 'ocs__biz-subform');
    row.dataset.kind = kind;
    const grid = el('div', 'ocs__biz-row');
    SECTIONS[kind].fields.forEach(([name, label, long]) => {
        const f = field(label, name, values && values[name], long, long ? 600 : (name === 'url' ? 300 : 100));
        if (long) f.classList.add('is-wide');
        grid.append(f);
    });
    const remove = el('button', 'ocs__biz-link', 'Remove');
    remove.type = 'button';
    remove.addEventListener('click', () => row.remove());
    row.append(grid, remove);
    return row;
}
function buildEditor(resume) {
    editor.replaceChildren(el('h2', 'ocs__biz-h2', 'Edit your resume'));
    editor.append(field('Headline', 'headline', resume.headline, false, 120));
    editor.append(field('Location', 'location', resume.location, false, 80));
    editor.append(field('Summary', 'summary', resume.summary, true, 1500));
    editor.append(field('Skills (separate with commas)', 'skills', resume.skills.join(', '), false));
    Object.entries(SECTIONS).forEach(([kind, section]) => {
        const box = el('div', 'ocs__biz-section');
        box.dataset.section = kind;
        box.append(el('h3', 'ocs__biz-h3', section.label));
        (resume[kind] || []).forEach(item => box.append(rowEditor(kind, item)));
        const add = el('button', 'ocs__pearl-outline', section.add);
        add.type = 'button';
        add.addEventListener('click', () => box.insertBefore(rowEditor(kind), add));
        box.append(add);
        editor.append(box);
    });
    const actions = el('div', 'ocs__biz-actions');
    const save = el('button', 'ocs__pearl-cta', 'Save resume');
    save.type = 'submit';
    const del = el('button', 'ocs__biz-link', 'Delete my resume');
    del.type = 'button';
    del.addEventListener('click', async () => {
        if (!confirm('Delete your resume?')) return;
        const res = await api('/api/resume', { method: 'DELETE' });
        say(res.ok || res.status === 404 ? 'Your resume was deleted.' : 'Your resume could not be deleted.');
        if (res.ok || res.status === 404) await showMine();
    });
    actions.append(save, del);
    editor.append(actions);
    editor.hidden = false;
}
function collect() {
    const value = (name) => (editor.querySelector(`[name="${name}"]`) || {}).value || '';
    const body = { headline: value('headline'), location: value('location'), summary: value('summary'), skills: value('skills').split(',').map(s => s.trim()).filter(Boolean) };
    Object.keys(SECTIONS).forEach(kind => {
        body[kind] = Array.from(editor.querySelectorAll(`[data-kind="${kind}"]`)).map(row => {
            const item = {};
            row.querySelectorAll('input, textarea').forEach(i => { item[i.name] = i.value; });
            return item;
        });
    });
    return body;
}
editor.addEventListener('submit', async (event) => {
    event.preventDefault();
    const res = await api('/api/resume', { method: 'PUT', body: JSON.stringify(collect()) });
    if (!res.ok) { say(res.body && res.body.message ? res.body.message : 'Your resume could not be saved.'); return; }
    say('Saved.');
    await showMine();
});

// ---------------------------------------------------------------- pages
async function showMine() {
    const res = await api('/api/resume');
    if (!res.ok) { say('Your resume could not be loaded just now.'); return; }
    view.replaceChildren(render(res.body, true));
    buildEditor(res.body);
    await showPeople();
}
async function showPeople() {
    const res = await api('/api/resume/people');
    const box = $('#people');
    box.replaceChildren();
    const people = res.ok && res.body ? res.body.people : [];
    $('#people-card').hidden = !people.length;
    people.forEach(p => {
        const a = el('a', 'ocs__biz-person-link');
        a.href = `?u=${encodeURIComponent(p.uid)}`;
        a.append(el('strong', null, p.name || p.uid), el('span', 'ocs__biz-muted', [p.headline, p.location].filter(Boolean).join(' · ')));
        box.append(a);
    });
}
async function showOther(uid) {
    const res = await api(`/api/resume/${encodeURIComponent(uid)}`);
    if (res.status === 404) { say('That person has not written a resume yet.'); }
    else if (!res.ok) { say('That resume could not be loaded.'); }
    else view.replaceChildren(render(res.body, false));
    const back = el('a', 'ocs__pearl-outline', 'Back to my resume');
    back.href = location.pathname;
    view.append(back);
    await showPeople();
}

const user = await currentUser();
const who = new URLSearchParams(location.search).get('u');
if (!user) {
    say('Sign in to read and write resumes.', true);
} else if (who && who !== user.uid) {
    await showOther(who);
} else {
    await showMine();
}
