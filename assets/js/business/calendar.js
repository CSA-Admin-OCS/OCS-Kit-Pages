---
---
// The Business calendar (look/business-calendar.html): a pop-up month of the shared events (GET/POST/PUT/DELETE
// /api/calendar/events). Pick a day to see what is planned and to add an event to it with the form at the bottom; click an
// event, in the month or in the day's list, to edit or delete it. Started by business/app.js on the first open.
import { $, el, api, currentUser, loginUrl } from '{{ site.baseurl }}/assets/js/business/app.js';
import { MONTHS, DAYS, key, parse, clock, span, onDay, fetchEvents } from '{{ site.baseurl }}/assets/js/kit-events/events.js';

const dialog = $('#biz-cal');
const grid = $('#cal-grid');
const title = $('#biz-cal-title');
const panel = $('#cal-panel');
const note = $('#cal-note');
const form = $('#cal-form');
const F = { title: $('#cal-title-in'), date: $('#cal-date'), from: $('#cal-from'), to: $('#cal-to'), all: $('#cal-allday'), place: $('#cal-place'), notes: $('#cal-notes') };

let user = null;
let month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
let events = [];
let selected = key(new Date());
let editing = null;

function say(message, withLogin) {
    note.hidden = !message;
    note.replaceChildren(document.createTextNode(message || ''));
    if (message && withLogin) { note.append(' '); const a = el('a', null, 'Sign in'); a.href = loginUrl; note.append(a); }
}

const firstShown = () => { const f = new Date(month); f.setDate(1 - f.getDay()); return f; };

async function load() {
    const first = firstShown();
    const last = new Date(first); last.setDate(first.getDate() + 41);
    const { status, events: found } = await fetchEvents(key(first), key(last));
    if (status === 'signed-out') say('Sign in to see and add events.', true);
    else if (status === 'error') say('The events could not be loaded just now.');
    else say('');
    events = found;
    draw();
}

/** An event as a small button; clicking it opens it in the form. */
function eventButton(ev, size = 'small') {
    const b = el('button', `ocs__btn ${size} pill`, ev.title);
    b.type = 'button';
    b.title = ev.can_edit ? `Edit ${ev.title}` : ev.title;
    b.addEventListener('click', (e) => { e.stopPropagation(); beginEdit(ev); });
    return b;
}

function draw() {
    const first = firstShown();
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
        const day = el('button', `ocs__btn small${k === selected ? ' accent fill' : (k === today ? ' accent' : '')}`, String(d.getDate()));
        day.type = 'button';
        day.setAttribute('aria-label', `${MONTHS[d.getMonth()]} ${d.getDate()}${k === today ? ', today' : ''}`);
        if (k === selected) day.setAttribute('aria-pressed', 'true');
        day.addEventListener('click', () => { selected = k; editing = null; draw(); });
        cell.append(day);
        const todays = events.filter(e => onDay(e, k));
        todays.slice(0, 2).forEach(e => cell.append(eventButton(e)));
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
    const todays = events.filter(e => onDay(e, selected));
    dayList.replaceChildren(...(todays.length ? todays.map(ev => {
        const when = ev.all_day ? 'All day' : [clock(ev.start), clock(ev.end)].filter(Boolean).join('–');
        const b = eventButton(ev, 'medium');
        b.textContent = [ev.title, when, ev.location].filter(Boolean).join(' · ');
        return b;
    }) : [el('p', 'ocs__text', 'Nothing planned. Add an event below.')]));
    fillForm();
}

function fillForm() {
    const ev = editing;
    $('#cal-form-title').textContent = ev ? 'Edit event' : 'Add an event';
    $('#cal-save').textContent = ev ? 'Save changes' : 'Add event';
    $('#cal-save').hidden = !!ev && !ev.can_edit;
    $('#cal-cancel').hidden = !ev;
    $('#cal-delete').hidden = !ev || !ev.can_edit;
    F.title.value = ev ? ev.title : '';
    F.date.value = ev ? span(ev)[0] : selected;
    F.from.value = ev && !ev.all_day ? clock(ev.start) : '';
    F.to.value = ev && !ev.all_day ? clock(ev.end) : '';
    F.all.checked = ev ? ev.all_day : false;
    F.place.value = ev ? ev.location || '' : '';
    F.notes.value = ev ? ev.description || '' : '';
    syncTimes();
}

function beginEdit(ev) {
    if (!user) return;
    editing = ev;
    selected = span(ev)[0];
    draw();
    F.title.focus({ preventScroll: true });
    form.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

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
    selected = date;
    editing = null;
    await load();
});
$('#cal-cancel').addEventListener('click', () => { editing = null; fillForm(); });
$('#cal-delete').addEventListener('click', async () => {
    if (!editing || !confirm(`Delete "${editing.title}"?`)) return;
    const res = await api(`/api/calendar/events/${editing.id}`, { method: 'DELETE' });
    if (!res.ok) { say('The event could not be deleted.'); return; }
    editing = null;
    await load();
});

const go = (delta) => { month = new Date(month.getFullYear(), month.getMonth() + delta, 1); editing = null; load(); };
$('[data-cal-prev]', dialog).addEventListener('click', () => go(-1));
$('[data-cal-next]', dialog).addEventListener('click', () => go(1));
$('[data-cal-today]', dialog).addEventListener('click', () => { const n = new Date(); month = new Date(n.getFullYear(), n.getMonth(), 1); selected = key(n); editing = null; load(); });

/** Opens the calendar; the events are loaded fresh each time. */
export async function openCalendar() {
    if (!dialog.open) dialog.showModal();
    user = await currentUser();
    await load();
}
