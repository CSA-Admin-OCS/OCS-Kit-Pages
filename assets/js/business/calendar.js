---
---
// Calendar page: a month grid of the shared team calendar (GET/POST/PUT/DELETE /api/calendar/events).
// Times are floating: 09:00 is 09:00 wherever you are, so dates are read and written as plain text, never through UTC.
import { $, el, api, currentUser, loginUrl } from '{{ site.baseurl }}/assets/js/business/app.js';

const grid = $('#cal-grid');
const title = $('#cal-title');
const panel = $('#cal-panel');
const note = $('#biz-note');
const form = $('#cal-form');
const F = { title: $('#cal-title-in'), date: $('#cal-date'), from: $('#cal-from'), to: $('#cal-to'), all: $('#cal-allday'), place: $('#cal-place'), notes: $('#cal-notes') };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const pad = (n) => String(n).padStart(2, '0');
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function parse(text) {
    const m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(text || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null;
}
const clock = (text) => { const d = parse(text); return d && /T/.test(text) ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : ''; };
function say(message, withLogin) {
    note.hidden = !message;
    note.replaceChildren(document.createTextNode(message || ''));
    if (message && withLogin) { note.append(' '); const a = el('a', null, 'Sign in'); a.href = loginUrl; note.append(a); }
}

let user = null;
let month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
let events = [];
let selected = key(new Date());
let editing = null;

function span(ev) {                       // the first and last day an event touches
    const first = key(parse(ev.start));
    const last = ev.end ? key(parse(ev.end)) : first;
    return [first, last < first ? first : last];
}
const onDay = (ev, day) => { const [a, b] = span(ev); return a <= day && day <= b; };

async function load() {
    const first = new Date(month); first.setDate(1 - first.getDay());
    const last = new Date(first); last.setDate(first.getDate() + 41);
    const res = await api(`/api/calendar/events?start=${key(first)}&end=${key(last)}T23:59`);
    if (res.status === 401) { say('Sign in to see the calendar.', true); events = []; }
    else if (!res.ok) { say('The calendar could not be loaded just now.'); events = []; }
    else { say(''); events = res.body.events || []; }
    draw(first);
}

function draw(first) {
    title.textContent = `${MONTHS[month.getMonth()]} ${month.getFullYear()}`;
    const cells = DAYS.map(d => el('div', 'ocs__biz-cal-dow', d));
    const today = key(new Date());
    for (let i = 0; i < 42; i++) {
        const d = new Date(first); d.setDate(first.getDate() + i);
        const k = key(d);
        const cell = el('button', 'ocs__biz-cal-day');
        cell.type = 'button';
        if (d.getMonth() !== month.getMonth()) cell.classList.add('is-other');
        if (k === today) cell.classList.add('is-today');
        if (k === selected) cell.classList.add('is-selected');
        cell.setAttribute('aria-label', `${MONTHS[d.getMonth()]} ${d.getDate()}`);
        cell.append(el('span', 'ocs__biz-cal-num', String(d.getDate())));
        const todays = events.filter(e => onDay(e, k));
        todays.slice(0, 2).forEach(e => cell.append(el('span', 'ocs__biz-cal-chip', e.title)));
        if (todays.length > 2) cell.append(el('span', 'ocs__biz-cal-more', `+${todays.length - 2} more`));
        cell.addEventListener('click', () => { selected = k; editing = null; draw(first); showDay(); });
        cells.push(cell);
    }
    grid.replaceChildren(...cells);
    showDay();
}

function showDay() {
    if (!user) { panel.hidden = true; return; }
    panel.hidden = false;
    const d = parse(selected);
    $('#cal-day').textContent = `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
    const list = $('#cal-events');
    list.replaceChildren();
    const todays = events.filter(e => onDay(e, selected));
    if (!todays.length) list.append(el('p', 'ocs__biz-muted', 'Nothing planned.'));
    todays.forEach(ev => {
        const row = el('div', 'ocs__biz-event');
        const when = ev.all_day ? 'All day' : [clock(ev.start), clock(ev.end)].filter(Boolean).join(' – ');
        const text = el('div');
        text.append(el('strong', null, ev.title), el('span', 'ocs__biz-muted', [when, ev.location].filter(Boolean).join(' · ')));
        if (ev.description) text.append(el('p', 'ocs__biz-event-note', ev.description));
        if (ev.created_by_name) text.append(el('span', 'ocs__biz-muted', `Added by ${ev.created_by_name}`));
        row.append(text);
        if (ev.can_edit) {
            const edit = el('button', 'ocs__biz-link', 'Edit');
            edit.type = 'button';
            edit.addEventListener('click', () => beginEdit(ev));
            row.append(edit);
        }
        list.append(row);
    });
    fillForm();
}

function fillForm() {
    const ev = editing;
    $('#cal-form-title').textContent = ev ? 'Edit event' : 'New event';
    $('#cal-save').textContent = ev ? 'Save changes' : 'Add event';
    $('#cal-cancel').hidden = !ev;
    $('#cal-delete').hidden = !ev;
    F.title.value = ev ? ev.title : '';
    F.date.value = ev ? span(ev)[0] : selected;
    F.from.value = ev && !ev.all_day ? clock(ev.start) : '';
    F.to.value = ev && !ev.all_day ? clock(ev.end) : '';
    F.all.checked = ev ? ev.all_day : false;
    F.place.value = ev ? ev.location : '';
    F.notes.value = ev ? ev.description : '';
    syncTimes();
}
function beginEdit(ev) { editing = ev; fillForm(); form.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); F.title.focus(); }
function syncTimes() { F.from.disabled = F.to.disabled = F.all.checked; }
F.all.addEventListener('change', syncTimes);

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const date = F.date.value;
    const allDay = F.all.checked;
    const body = { title: F.title.value.trim(), description: F.notes.value.trim(), location: F.place.value.trim(), all_day: allDay };
    if (allDay || !F.from.value) { body.start = date; body.all_day = allDay || !F.from.value; }
    else body.start = `${date}T${F.from.value}`;
    const [, lastDay] = editing ? span(editing) : [date, date];
    const endDay = editing && lastDay > date ? lastDay : date;      // an event that already spans days keeps its last day
    body.end = allDay || !F.from.value ? (endDay !== date ? endDay : null) : (F.to.value ? `${endDay}T${F.to.value}` : null);
    const res = editing
        ? await api(`/api/calendar/events/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
        : await api('/api/calendar/events', { method: 'POST', body: JSON.stringify(body) });
    if (!res.ok) { say(res.body && res.body.message ? res.body.message : 'The event could not be saved.'); return; }
    say('');
    selected = date;
    editing = null;
    await load();
});
$('#cal-cancel').addEventListener('click', () => { editing = null; fillForm(); });
$('#cal-delete').addEventListener('click', async () => {
    if (!editing || !confirm('Delete this event?')) return;
    const res = await api(`/api/calendar/events/${editing.id}`, { method: 'DELETE' });
    if (!res.ok) { say('The event could not be deleted.'); return; }
    editing = null;
    await load();
});

const go = (delta) => { month = new Date(month.getFullYear(), month.getMonth() + delta, 1); load(); };
$('[data-cal-prev]').addEventListener('click', () => go(-1));
$('[data-cal-next]').addEventListener('click', () => go(1));
$('[data-cal-today]').addEventListener('click', () => { const n = new Date(); month = new Date(n.getFullYear(), n.getMonth(), 1); selected = key(n); editing = null; load(); });

user = await currentUser();
await load();
