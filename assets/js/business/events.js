---
---
// Events page (/business/events/): a card for every upcoming event, then the month as an ocs__table of the shared events
// (GET/POST/PUT/DELETE /api/calendar/events). See details on a card, or on an event of the chosen day, opens every detail.
// Cards, dates and the detail dialog come from the shared assets/js/kit-events/events.js (prefix 'ocs': OCS elements only),
// which Education uses too.
import { $, el, api, currentUser, loginUrl } from '{{ site.baseurl }}/assets/js/business/app.js';
import { MONTHS, DAYS, key, parse, clock, span, onDay, fetchEvents, upcoming, renderCards, createDetailDialog } from '{{ site.baseurl }}/assets/js/kit-events/events.js';

const PREFIX = 'ocs';
const UPCOMING_DAYS = 180;                 // how far ahead the Upcoming list looks

const grid = $('#cal-grid');
const title = $('#cal-title');
const panel = $('#cal-panel');
const note = $('#biz-note');
const form = $('#cal-form');
const list = $('#ev-list');
const F = { title: $('#cal-title-in'), date: $('#cal-date'), from: $('#cal-from'), to: $('#cal-to'), all: $('#cal-allday'), place: $('#cal-place'), notes: $('#cal-notes') };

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

const details = createDetailDialog({ prefix: PREFIX, onEdit: (ev) => beginEdit(ev), host: $('#business-app') || document.body });

async function loadUpcoming() {
    const today = new Date();
    const last = new Date(today); last.setDate(today.getDate() + UPCOMING_DAYS);
    const { status, events: found } = await fetchEvents(key(today), key(last));
    if (status === 'signed-out') { list.replaceChildren(el('p', 'ocs__callout', 'Sign in to see your events.')); return; }
    if (status === 'error') { list.replaceChildren(el('p', 'ocs__callout', 'Events could not be loaded just now.')); return; }
    renderCards(list, upcoming(found), { prefix: PREFIX, onOpen: details.open, empty: 'Nothing coming up. Add an event in the month view below.' });
}

async function load() {
    const first = new Date(month); first.setDate(1 - first.getDay());
    const last = new Date(first); last.setDate(first.getDate() + 41);
    const { status, events: found } = await fetchEvents(key(first), key(last));
    if (status === 'signed-out') say('Sign in to see the events.', true);
    else if (status === 'error') say('The events could not be loaded just now.');
    else say('');
    events = found;
    draw(first);
}

function draw(first) {
    title.textContent = `${MONTHS[month.getMonth()]} ${month.getFullYear()}`;
    const head = el('thead');
    const names = el('tr');
    DAYS.forEach(d => names.append(el('th', null, d)));
    head.append(names);
    const body = el('tbody');
    const today = key(new Date());
    let week = null;
    for (let i = 0; i < 42; i++) {
        if (i % 7 === 0) { week = el('tr'); body.append(week); }
        const d = new Date(first); d.setDate(first.getDate() + i);
        const k = key(d);
        const cell = el('td');
        // The day is an ocs__btn: the chosen day accent fill, today accent; a day of another month names its month.
        const other = d.getMonth() !== month.getMonth();
        const label = other ? `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}` : String(d.getDate());
        const day = el('button', `ocs__btn small${k === selected ? ' accent fill' : (k === today ? ' accent' : ' pill')}`, label);
        day.type = 'button';
        day.setAttribute('aria-label', `${MONTHS[d.getMonth()]} ${d.getDate()}${k === today ? ', today' : ''}`);
        if (k === selected) day.setAttribute('aria-pressed', 'true');
        day.addEventListener('click', () => { selected = k; editing = null; draw(first); showDay(); });
        cell.append(day);
        const todays = events.filter(e => onDay(e, k));
        todays.slice(0, 2).forEach(e => cell.append(el('div', 'ocs__text', e.title)));
        if (todays.length > 2) cell.append(el('div', 'ocs__text', `+${todays.length - 2} more`));
        week.append(cell);
    }
    grid.replaceChildren(head, body);
    showDay();
}

function showDay() {
    if (!user) { panel.hidden = true; return; }
    panel.hidden = false;
    const d = parse(selected);
    $('#cal-day').textContent = `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
    const dayList = $('#cal-events');
    dayList.replaceChildren();
    const todays = events.filter(e => onDay(e, selected));
    if (!todays.length) dayList.append(el('p', 'ocs__text', 'Nothing planned.'));
    todays.forEach(ev => {
        const when = ev.all_day ? 'All day' : [clock(ev.start), clock(ev.end)].filter(Boolean).join(' – ');
        const row = el('div', 'ocs__callout');
        row.append(el('strong', null, ev.title), el('p', 'ocs__text', [when, ev.location].filter(Boolean).join(' · ')));
        const actions = el('div', 'ocs__links');
        const more = el('button', 'ocs__btn small', 'Details');
        more.type = 'button';
        more.setAttribute('aria-haspopup', 'dialog');
        more.addEventListener('click', () => details.open(ev));
        actions.append(more);
        if (ev.can_edit) {
            const edit = el('button', 'ocs__btn small', 'Edit');
            edit.type = 'button';
            edit.addEventListener('click', () => beginEdit(ev));
            actions.append(edit);
        }
        row.append(actions);
        dayList.append(row);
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
function beginEdit(ev) {
    if (!user) return;
    editing = ev;
    selected = span(ev)[0];
    panel.hidden = false;
    fillForm();
    form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    F.title.focus();
}
function syncTimes() { F.from.disabled = F.to.disabled = F.all.checked; }
F.all.addEventListener('change', syncTimes);

async function refresh() { await Promise.all([load(), loadUpcoming()]); }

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
    await refresh();
});
$('#cal-cancel').addEventListener('click', () => { editing = null; fillForm(); });
$('#cal-delete').addEventListener('click', async () => {
    if (!editing || !confirm('Delete this event?')) return;
    const res = await api(`/api/calendar/events/${editing.id}`, { method: 'DELETE' });
    if (!res.ok) { say('The event could not be deleted.'); return; }
    editing = null;
    await refresh();
});

const go = (delta) => { month = new Date(month.getFullYear(), month.getMonth() + delta, 1); load(); };
$('[data-cal-prev]').addEventListener('click', () => go(-1));
$('[data-cal-next]').addEventListener('click', () => go(1));
$('[data-cal-today]').addEventListener('click', () => { const n = new Date(); month = new Date(n.getFullYear(), n.getMonth(), 1); selected = key(n); editing = null; load(); });

user = await currentUser();
await refresh();
