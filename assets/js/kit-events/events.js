// Events (assets/js/kit-events/events.js), shared by the Business pop-up calendar (look/business-calendar.html) and Education (/education/events/) sites.
// Both read the Flask events API (GET/POST/PUT/DELETE /api/calendar/events, the "calendar" feature) and show the same
// thing in their own look: a card for every upcoming event, and a dialog with every detail of the event you click.
// Education passes a class prefix (edu-ev), and its own Sass styles those classes. Business passes prefix 'ocs': the cards and
// the dialog are then built from the standard OCS elements (ocs__card, ocs__badge, ocs__btn, dialog.ocs__modal-card), with no
// Sass of their own.
// Times are floating: 09:00 is 09:00 wherever you are, so dates are read and written as plain text, never through UTC.
// Nothing here uses innerHTML: every value from the backend is set as text.
import { pythonURI, fetchOptions } from '../api/config.js';

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const LONG_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const pad = (n) => String(n).padStart(2, '0');
/** A Date as YYYY-MM-DD in local time. */
export const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** YYYY-MM-DD or YYYY-MM-DDTHH:MM as a local Date, or null. */
export function parse(text) {
    const m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d))?/.exec(text || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) : null;
}
/** HH:MM of a date-time, or '' for a plain date. */
export const clock = (text) => { const d = parse(text); return d && /T/.test(text) ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : ''; };

/** The first and last day an event touches, as YYYY-MM-DD. */
export function span(ev) {
    const first = key(parse(ev.start));
    const last = ev.end ? key(parse(ev.end)) : first;
    return [first, last < first ? first : last];
}
export const onDay = (ev, day) => { const [a, b] = span(ev); return a <= day && day <= b; };

/** Build an element: el('p', 'name', 'text'). Text is always set as text. */
export function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
}

/** Call the Flask backend with the signed-in user's cookie. Never throws: returns { ok, status, body }. */
export async function api(path, options = {}) {
    try {
        const res = await fetch(`${pythonURI}${path}`, { ...fetchOptions, ...options, headers: { ...fetchOptions.headers, ...(options.headers || {}) } });
        let body = null;
        try { body = await res.json(); } catch (_) { /* empty or not JSON */ }
        return { ok: res.ok, status: res.status, body };
    } catch (_) {
        return { ok: false, status: 0, body: null };
    }
}

/** Events overlapping [first, last] (YYYY-MM-DD). { status: 'ok' | 'signed-out' | 'error', events } */
export async function fetchEvents(first, last) {
    const res = await api(`/api/calendar/events?start=${first}&end=${last}T23:59`);
    if (res.status === 401) return { status: 'signed-out', events: [] };
    if (!res.ok) return { status: 'error', events: [] };
    return { status: 'ok', events: (res.body && res.body.events) || [] };
}

/** Events that have not finished before `today`, soonest first. */
export function upcoming(events, today = key(new Date())) {
    return events.filter(ev => span(ev)[1] >= today).sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : a.id - b.id));
}

const longDate = (d) => `${LONG_DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
const shortDate = (d) => `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;

/** How to say when an event is: { date, time, days } for the card and the dialog. */
export function when(ev) {
    const [first, last] = span(ev);
    const a = parse(first);
    const b = parse(last);
    const date = first === last ? longDate(a) : `${longDate(a)} to ${longDate(b)}`;
    const short = first === last ? shortDate(a) : `${shortDate(a)} – ${shortDate(b)}`;
    const time = ev.all_day ? 'All day' : [clock(ev.start), clock(ev.end)].filter(Boolean).join(' – ') || 'All day';
    const days = Math.round((b - a) / 86400000) + 1;
    return { date, short, time, days };
}

/** The rows of the detail dialog, in order. Rows with nothing to say are left out. */
export function detailRows(ev) {
    const w = when(ev);
    const rows = [
        ['Date', w.date],
        ['Time', w.time],
    ];
    if (w.days > 1) rows.push(['Length', `${w.days} days`]);
    rows.push(['Where', ev.location || 'No place given']);
    rows.push(['Details', ev.description || 'No details given']);
    if (ev.created_by_name || ev.created_by) {
        rows.push(['Added by', ev.created_by && ev.created_by_name ? `${ev.created_by_name} (@${ev.created_by})` : (ev.created_by_name || `@${ev.created_by}`)]);
    }
    rows.push(['Event', `#${ev.id}`]);
    return rows;
}

const OCS = 'ocs';

/** The OCS-element cards: an ocs__card per event (a badge with the date, the title, when and where, a line of the details)
 *  and a See details button that calls onOpen(ev). */
function renderOcsCards(list, events, { onOpen, empty }) {
    list.replaceChildren();
    if (!events.length) { list.append(el('p', 'ocs__callout', empty)); return; }
    events.forEach((ev) => {
        const start = parse(ev.start);
        const w = when(ev);
        const card = el('article', 'ocs__card');
        card.append(el('span', 'ocs__badge', `${MONTHS[start.getMonth()].slice(0, 3)} ${start.getDate()}`));
        card.append(el('h3', null, ev.title));
        card.append(el('p', 'ocs__text', [w.days > 1 ? w.short : null, w.time, ev.location].filter(Boolean).join(' · ')));
        if (ev.description) card.append(el('p', 'ocs__text', ev.description.split('\n')[0]));
        const more = el('button', 'ocs__btn small', 'See details');
        more.type = 'button';
        more.setAttribute('aria-haspopup', 'dialog');
        more.setAttribute('aria-label', `${ev.title}, ${w.date}, ${w.time}. Show every detail`);
        more.addEventListener('click', () => onOpen(ev));
        const links = el('div', 'ocs__links');
        links.append(more);
        card.append(links);
        list.append(card);
    });
}

/**
 * Fill `list` with one card per event. Each card is a button that calls onOpen(ev).
 * Card parts: <p>-card, -badge (month and day), -body (title, time, place, a line of the details).
 */
export function renderCards(list, events, { prefix, onOpen, empty = 'No upcoming events.' }) {
    if (prefix === OCS) { renderOcsCards(list, events, { onOpen, empty }); return; }
    list.replaceChildren();
    if (!events.length) { list.append(el('p', `${prefix}-empty`, empty)); return; }
    events.forEach((ev) => {
        const start = parse(ev.start);
        const w = when(ev);
        const card = el('button', `${prefix}-card`);
        card.type = 'button';
        card.setAttribute('aria-haspopup', 'dialog');
        card.setAttribute('aria-label', `${ev.title}, ${w.date}, ${w.time}. Show every detail`);
        const badge = el('span', `${prefix}-badge`);
        badge.setAttribute('aria-hidden', 'true');
        badge.append(el('span', `${prefix}-badge-month`, MONTHS[start.getMonth()].slice(0, 3)), el('span', `${prefix}-badge-day`, String(start.getDate())));
        const body = el('span', `${prefix}-body`);
        body.append(el('span', `${prefix}-title`, ev.title));
        body.append(el('span', `${prefix}-meta`, [w.days > 1 ? w.short : null, w.time, ev.location].filter(Boolean).join(' · ')));
        if (ev.description) body.append(el('span', `${prefix}-snippet`, ev.description.split('\n')[0]));
        body.append(el('span', `${prefix}-more`, 'See details'));
        card.append(badge, body);
        card.addEventListener('click', () => onOpen(ev));
        list.append(card);
    });
}

// The detail dialog in OCS elements: a dialog.ocs__modal-card with a header row, the facts as an ocs__table, and ocs__btn actions.
const OCS_DIALOG = {
    dialog: 'ocs__card ocs__modal-card',
    'dialog-head': 'ocs__modal-header',
    'dialog-title': 'ocs__modal-title',
    'dialog-close': 'ocs__btn small',
    'dialog-facts': 'ocs__table',
    'dialog-actions': 'ocs__modal-actions',
    'dialog-edit': 'ocs__btn small',
    'dialog-done': 'ocs__btn small accent fill',
};

/**
 * A <dialog> that shows every detail of one event. Returns { open(ev) }.
 * onEdit(ev), when given, adds an Edit button for events the viewer may change (ev.can_edit).
 * host is where the dialog is mounted: the kit's root element, so it takes the kit's fonts and colours.
 */
export function createDetailDialog({ prefix, onEdit, host = document.body }) {
    const ocs = prefix === OCS;
    const name = (part) => (ocs ? OCS_DIALOG[part] : `${prefix}-${part}`);
    const dialog = el('dialog', name('dialog'));
    dialog.setAttribute('aria-labelledby', `${prefix}-dialog-title`);
    const head = el('div', name('dialog-head'));
    const title = el('h2', name('dialog-title'));
    title.id = `${prefix}-dialog-title`;
    const close = el('button', name('dialog-close'), '×');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close');
    head.append(title, close);
    const facts = el(ocs ? 'table' : 'dl', name('dialog-facts'));
    const actions = el('div', name('dialog-actions'));
    dialog.append(head, facts, actions);
    host.append(dialog);

    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });   // the backdrop

    let opener = null;
    dialog.addEventListener('close', () => { if (opener && opener.focus) opener.focus(); opener = null; });

    return {
        open(ev) {
            opener = document.activeElement;
            title.textContent = ev.title;
            facts.replaceChildren();
            const rows = ocs ? el('tbody') : facts;
            detailRows(ev).forEach(([label, value]) => {
                if (ocs) {
                    const row = el('tr');
                    row.append(el('th', null, label), el('td', null, value));
                    rows.append(row);
                    return;
                }
                const row = el('div', `${prefix}-dialog-row${label === 'Details' ? ' is-details' : ''}`);
                row.append(el('dt', null, label), el('dd', null, value));
                facts.append(row);
            });
            if (ocs) facts.append(rows);
            actions.replaceChildren();
            if (onEdit && ev.can_edit) {
                const edit = el('button', name('dialog-edit'), 'Edit event');
                edit.type = 'button';
                edit.addEventListener('click', () => { dialog.close(); onEdit(ev); });
                actions.append(edit);
            }
            const done = el('button', name('dialog-done'), 'Close');
            done.type = 'button';
            done.addEventListener('click', () => dialog.close());
            actions.append(done);
            if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
            close.focus();
        },
    };
}
