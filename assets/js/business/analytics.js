---
---
// Analytics page: how the site is used (GET /api/usage/summary), for managers and admins. The figures are an ocs__stats row
// and the lists are ocs__tables, each with a native <meter> for its share of the largest value.
import { $, el, api, currentUser, loginUrl } from '{{ site.baseurl }}/assets/js/business/app.js';

const note = $('#biz-note');
const stats = $('#stats');
let days = 14;

function say(message, withLogin) {
    note.hidden = !message;
    note.replaceChildren(document.createTextNode(message || ''));
    if (message && withLogin) { note.append(' '); const a = el('a', null, 'Sign in'); a.href = loginUrl; note.append(a); }
}
const short = (iso) => { const [, m, d] = iso.split('-'); return `${+m}/${+d}`; };

/** A figure: an ocs__stat of the ocs__stats row. */
function tile(label, value) {
    const t = el('div', 'ocs__stat');
    t.append(el('span', 'ocs__stat-value', String(value)), el('span', 'ocs__stat-label', label));
    return t;
}

/** A row of an ocs__table: text cells, then the share of the largest value as a native <meter>. */
function row(cells, value, max) {
    const tr = el('tr');
    cells.forEach(text => tr.append(el('td', null, String(text))));
    const meter = el('meter');
    meter.min = 0;
    meter.max = max;
    meter.value = value;
    meter.setAttribute('aria-hidden', 'true');
    const cell = el('td');
    cell.append(meter);
    tr.append(cell);
    return tr;
}

/** Fill an ocs__table: a header row, then one row per entry, largest first as the backend sends them. */
function table(host, headers, rows, cells, value) {
    const head = el('thead');
    const names = el('tr');
    [...headers, ''].forEach(h => names.append(el('th', null, h)));
    head.append(names);
    const body = el('tbody');
    if (!rows.length) {
        const empty = el('tr');
        const cell = el('td', null, 'Nothing yet.');
        cell.colSpan = headers.length + 1;
        empty.append(cell);
        body.append(empty);
    }
    const max = Math.max(1, ...rows.map(value));
    rows.forEach(r => body.append(row(cells(r), value(r), max)));
    host.replaceChildren(head, body);
}

async function load() {
    const res = await api(`/api/usage/summary?days=${days}`);
    stats.hidden = true;
    if (res.status === 401) { say('Sign in to see analytics.', true); return; }
    if (res.status === 403) { say('Only managers and admins can see analytics.'); return; }
    if (!res.ok || !res.body) { say('Analytics could not be loaded just now.'); return; }
    say('');
    const s = res.body;
    $('#tiles').replaceChildren(tile('Page views', s.total_views), tile('Active people', s.active_people), tile('Views per day', (s.total_views / s.days).toFixed(1)));
    table($('#daily'), ['Day', 'Views', 'People'], [...s.daily].reverse(), r => [short(r.date), r.views, r.people], r => r.views);
    table($('#pages'), ['Page', 'Views'], s.top_pages, r => [r.path, r.views], r => r.views);
    table($('#people'), ['Person', 'Views'], s.most_active, r => [r.name || r.uid, r.views], r => r.views);
    stats.hidden = false;
}

// The range buttons are ocs__btn pills; the chosen one is accent fill, as in sass-nav.html.
function markRange() {
    document.querySelectorAll('[data-days]').forEach(b => {
        const on = +b.dataset.days === days;
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('accent', on);
        b.classList.toggle('fill', on);
    });
}
document.querySelectorAll('[data-days]').forEach(button => {
    button.addEventListener('click', () => { days = +button.dataset.days; markRange(); load(); });
});
markRange();
await currentUser();
await load();
