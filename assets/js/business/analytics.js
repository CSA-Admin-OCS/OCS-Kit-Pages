---
---
// Analytics page: how the site is used (GET /api/usage/summary), for managers and admins.
import { $, el, api, currentUser, loginUrl } from '{{ site.baseurl }}/assets/js/business/app.js';

const note = $('#biz-note');
const stats = $('#stats');
const NS = 'http://www.w3.org/2000/svg';
let days = 14;

function say(message, withLogin) {
    note.hidden = !message;
    note.replaceChildren(document.createTextNode(message || ''));
    if (message && withLogin) { note.append(' '); const a = el('a', null, 'Sign in'); a.href = loginUrl; note.append(a); }
}
const short = (iso) => { const [, m, d] = iso.split('-'); return `${+m}/${+d}`; };

function tile(label, value) {
    const t = el('div', 'ocs__biz-tile');
    t.append(el('span', 'ocs__biz-tile-label', label), el('strong', 'ocs__biz-tile-value', String(value)));
    return t;
}

function chart(daily, width) {
    const w = Math.max(260, Math.round(width || 640)), h = 180, pad = 22, top = 10;
    const max = Math.max(1, ...daily.map(d => d.views));
    const slot = (w - pad * 2) / daily.length;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('class', 'ocs__biz-chart');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `Page views for each of the last ${daily.length} days. The busiest day had ${max}.`);
    daily.forEach((d, i) => {
        const barH = Math.round(((h - pad - top) * d.views) / max);
        const rect = document.createElementNS(NS, 'rect');
        rect.setAttribute('x', String(pad + i * slot + slot * 0.18));
        rect.setAttribute('y', String(h - pad - barH));
        rect.setAttribute('width', String(slot * 0.64));
        rect.setAttribute('height', String(Math.max(barH, d.views ? 2 : 0)));
        rect.setAttribute('rx', '4');
        const tip = document.createElementNS(NS, 'title');
        tip.textContent = `${short(d.date)}: ${d.views} view${d.views === 1 ? '' : 's'}, ${d.people} ${d.people === 1 ? 'person' : 'people'}`;
        rect.append(tip);
        svg.append(rect);
    });
    [0, daily.length - 1].forEach(i => {
        const t = document.createElementNS(NS, 'text');
        t.textContent = short(daily[i].date);
        t.setAttribute('x', String(pad + i * slot + slot / 2));
        t.setAttribute('y', String(h - 5));
        t.setAttribute('text-anchor', i === 0 ? 'start' : 'end');
        if (i === 0) t.setAttribute('x', String(pad));
        else t.setAttribute('x', String(w - pad));
        svg.append(t);
    });
    return svg;
}

function bars(list, rows, label, value) {
    list.replaceChildren();
    if (!rows.length) { list.append(el('li', 'ocs__biz-muted', 'Nothing yet.')); return; }
    const max = Math.max(...rows.map(value));
    rows.forEach(r => {
        const li = el('li');
        const line = el('div', 'ocs__biz-bar-line');
        line.append(el('span', 'ocs__biz-bar-label', label(r)), el('span', 'ocs__biz-muted', String(value(r))));
        const track = el('div', 'ocs__biz-bar');
        const fill = el('span');
        fill.style.width = `${Math.max(4, Math.round((value(r) / max) * 100))}%`;
        track.append(fill);
        li.append(line, track);
        list.append(li);
    });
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
    bars($('#pages'), s.top_pages, r => r.path, r => r.views);
    bars($('#people'), s.most_active, r => r.name || r.uid, r => r.views);
    stats.hidden = false;                       // shown first, so the chart can measure the space it has
    lastDaily = s.daily;
    drawChart();
}
let lastDaily = null;
function drawChart() {
    if (!lastDaily) return;
    const host = $('#chart');
    host.replaceChildren(chart(lastDaily, host.clientWidth));
}
let resizing = 0;
window.addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(drawChart, 150); });

document.querySelectorAll('[data-days]').forEach(button => {
    const on = () => button.setAttribute('aria-pressed', String(+button.dataset.days === days));
    on();
    button.addEventListener('click', () => { days = +button.dataset.days; document.querySelectorAll('[data-days]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.days === days))); load(); });
});
await currentUser();
await load();
