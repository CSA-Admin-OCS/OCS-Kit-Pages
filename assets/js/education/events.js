// Events page of the Education site (/education/events/): a card for every upcoming event, each opening a dialog with
// every detail, and a form where signed-in teachers and students add or edit one. The events, the cards and the dialog
// are the shared assets/js/kit-events/events.js, the same ones the Business site uses (the Flask events API).
import { pythonURI, javaURI, fetchOptions, springEnabled, baseurl } from '../api/config.js';
import { createBackends } from '../login/backend.js';
import { createSession } from '../login/session.js';
import { key, clock, span, api, fetchEvents, upcoming, renderCards, createDetailDialog, el } from '../kit-events/events.js';

const PREFIX = 'edu-ev';
const UPCOMING_DAYS = 180;
const BASE = baseurl.replace(/\/$/, '');
const session = createSession(createBackends({ pythonURI, javaURI, fetchOptions, springEnabled }));

const root = document.getElementById('education-page');
const $ = (selector) => root.querySelector(selector);
const list = $('[data-ev-list]');
const msg = $('[data-ev-msg]');
const panel = $('[data-ev-panel]');
const form = $('[data-ev-form]');
const newBtn = $('[data-ev-new]');
const F = form.elements;

let user = null;
let editing = null;

function say(text, kind, withLogin) {
    msg.hidden = !text;
    msg.replaceChildren(document.createTextNode(text || ''));
    if (kind) msg.dataset.kind = kind; else delete msg.dataset.kind;
    if (text && withLogin) {
        msg.append(' ');
        const a = el('a', null, 'Log in');
        a.href = `${BASE}/education/login/?returnTo=${encodeURIComponent(location.pathname)}`;
        msg.append(a);
    }
}

const details = createDetailDialog({ prefix: PREFIX, onEdit: (ev) => openForm(ev), host: root });

async function load() {
    const today = new Date();
    const last = new Date(today); last.setDate(today.getDate() + UPCOMING_DAYS);
    const { status, events } = await fetchEvents(key(today), key(last));
    if (status === 'signed-out') { list.replaceChildren(); say('Log in to see your class events.', 'warn', true); return; }
    if (status === 'error') { list.replaceChildren(); say('Events could not be loaded just now.', 'bad'); return; }
    say('');
    renderCards(list, upcoming(events), { prefix: PREFIX, onOpen: details.open, empty: 'Nothing coming up yet.' });
}

function syncTimes() { F.from.disabled = F.to.disabled = F.allday.checked; }
F.allday.addEventListener('change', syncTimes);

function openForm(ev) {
    if (!user) return;
    editing = ev || null;
    $('[data-ev-form-title]').textContent = ev ? 'Edit event' : 'New event';
    $('[data-ev-save]').textContent = ev ? 'Save changes' : 'Add event';
    $('[data-ev-delete]').hidden = !ev;
    F.title.value = ev ? ev.title : '';
    F.date.value = ev ? span(ev)[0] : key(new Date());
    F.from.value = ev && !ev.all_day ? clock(ev.start) : '';
    F.to.value = ev && !ev.all_day ? clock(ev.end) : '';
    F.allday.checked = ev ? ev.all_day : false;
    F.place.value = ev ? ev.location || '' : '';
    F.notes.value = ev ? ev.description || '' : '';
    syncTimes();
    panel.hidden = false;
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    F.title.focus({ preventScroll: true });
}
function closeForm() { editing = null; panel.hidden = true; }

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const date = F.date.value;
    const allDay = F.allday.checked || !F.from.value;
    const body = { title: F.title.value.trim(), description: F.notes.value.trim(), location: F.place.value.trim(), all_day: allDay };
    const [, lastDay] = editing ? span(editing) : [date, date];
    const endDay = editing && lastDay > date ? lastDay : date;      // an event that already spans days keeps its last day
    if (allDay) { body.start = date; body.end = endDay !== date ? endDay : null; }
    else { body.start = `${date}T${F.from.value}`; body.end = F.to.value ? `${endDay}T${F.to.value}` : null; }
    const res = editing
        ? await api(`/api/calendar/events/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
        : await api('/api/calendar/events', { method: 'POST', body: JSON.stringify(body) });
    if (!res.ok) { say(res.body && res.body.message ? res.body.message : 'The event could not be saved.', 'bad'); return; }
    closeForm();
    await load();
    say('Saved.', 'good');
});
$('[data-ev-cancel]').addEventListener('click', closeForm);
$('[data-ev-delete]').addEventListener('click', async () => {
    if (!editing || !confirm('Delete this event?')) return;
    const res = await api(`/api/calendar/events/${editing.id}`, { method: 'DELETE' });
    if (!res.ok) { say('The event could not be deleted.', 'bad'); return; }
    closeForm();
    await load();
});
newBtn.addEventListener('click', () => openForm(null));

user = await session.currentUser();
newBtn.hidden = !user;
await load();
