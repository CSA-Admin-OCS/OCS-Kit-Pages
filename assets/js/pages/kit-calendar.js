const root = document.getElementById('kit-calendar');
const status = document.getElementById('kit-calendar-status');
const sources = document.getElementById('kit-calendar-source');
const legend = document.getElementById('kit-calendar-legend');
const view = document.getElementById('kit-calendar-view');
const add = document.getElementById('kit-calendar-add');
const kitBadge = document.getElementById('kit-calendar-kit-badge');
const editor = document.getElementById('kit-calendar-editor');
const editorTitle = document.getElementById('kit-calendar-editor-title');
const details = document.getElementById('kit-calendar-details');
const detailStatus = document.getElementById('kit-calendar-detail-status');
const detailActions = document.getElementById('kit-calendar-detail-actions');
const form = document.getElementById('kit-calendar-form');
const saveStatus = document.getElementById('kit-calendar-save-status');
const submitBtn = document.getElementById('kit-calendar-submit');
const fields = form.elements;
const compact = matchMedia('(max-width: 40rem)');

const labels = {
    public: 'Public events',
    shared: 'Shared calendar',
    spring: 'Classroom',
    assignments: 'Assignments',
};
const kitColors = {
    vanilla: { public: '#495057', shared: '#2b4c7e', spring: '#3b5bdb', assignments: '#b45309' },
    education: { public: '#4c6ef5', shared: '#1c7ed6', spring: '#3b5bdb', assignments: '#d97706' },
    business: { public: '#b84a27', shared: '#285f82', spring: '#586324', assignments: '#b45309' },
};
const kitLabels = { vanilla: 'Vanilla', education: 'Education', business: 'Business' };
const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const dateOnly = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

let loaded = {};
let loadSequence = 0;
let activeFeeds;
let pending;
let editingEvent = null;
let selectedEvent = null;
let canScheduleFlask = false;
let canScheduleSpring = false;
let manuallySelectedView = false;

function currentKit() {
    const k = window.OCS_KIT?.state?.kit;
    return kitColors[k] ? k : 'business';
}

function applyKitLook() {
    const kit = currentKit();
    root.dataset.kit = kit;
    if (kitBadge) {
        kitBadge.textContent = kitLabels[kit] || kit;
        kitBadge.hidden = !window.OCS_KIT?.state?.kit;
    }
}

async function request(base, path, { credentials = 'include', method, body } = {}) {
    if (!base) throw Object.assign(new Error('Calendar backend is not configured.'), { status: 404 });
    const response = await fetch(base.replace(/\/$/, '') + path, {
        credentials,
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
        ...(method ? { method } : body ? { method: 'POST' } : {}),
        ...(body !== undefined && {
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        }),
    });
    if (!response.ok) {
        const data = await response.json().catch(() => null);
        const text = !data ? await response.text().catch(() => '') : '';
        throw Object.assign(
            new Error(data?.message || text || 'Could not connect to this calendar.'),
            { status: response.status },
        );
    }
    const contentType = response.headers.get('content-type') || '';
    return contentType.includes('application/json') ? response.json() : response.text();
}

const flask = (path, options) => request(window.pythonURI, '/api/business-site/calendar/' + path, options);

function parseAssignmentDate(raw) {
    if (!raw) return null;
    if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
    const parts = raw.split('/');
    if (parts.length !== 3) return null;
    const [month, day, year] = parts.map(Number);
    if (!month || !day || !year) return null;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function toLocalDateStr(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function toLocalInputValue(date) {
    if (!date) return '';
    const d = date instanceof Date ? date : new Date(date);
    if (Number.isNaN(d.getTime())) return '';
    return `${toLocalDateStr(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function showDetailRow(name, value) {
    const row = details.querySelector(`[data-detail-row="${name}"]`);
    const target = details.querySelector(`[data-detail="${name}"]`);
    if (target) target.textContent = value || '';
    if (row) row.hidden = !value;
}

function canManageSource(source) {
    if (source === 'public' || source === 'shared') return canScheduleFlask;
    if (source === 'spring') return canScheduleSpring;
    return false;
}

const calendar = window.FullCalendar && new FullCalendar.Calendar(document.getElementById('kit-calendar-grid'), {
    initialView: compact.matches ? 'listMonth' : 'dayGridMonth',
    headerToolbar: { start: 'prev,next today', center: '', end: 'title' },
    height: 'auto',
    dayMaxEvents: true,
    noEventsText: 'No events this month.',
    dateClick: ({ dateStr }) => {
        if (!add.hidden) openEditor({ day: dateStr });
    },
    eventClick: ({ event }) => {
        selectedEvent = event;
        details.querySelector('h2').textContent = event.title;
        const when = event.allDay
            ? dateOnly.format(event.start)
            : (event.end ? dateTime.formatRange(event.start, event.end) : dateTime.format(event.start));
        details.querySelector('[data-detail="when"]').textContent = when;
        const pill = details.querySelector('[data-detail="source"]');
        pill.textContent = event.extendedProps.sourceLabel || '';
        pill.style.setProperty('--pill-color', event.backgroundColor || 'var(--cal-accent)');
        showDetailRow('location', event.extendedProps.location);
        showDetailRow('period', event.extendedProps.period);
        showDetailRow('description', event.extendedProps.description);
        detailStatus.textContent = '';
        detailActions.hidden = !canManageSource(event.extendedProps.sourceKey);
        details.showModal();
    },
});

function changeView() {
    view.value = calendar.view.type;
}

function renderLegend() {
    const available = Object.keys(loaded);
    if (available.length <= 1) {
        legend.hidden = true;
        legend.replaceChildren();
        return;
    }
    const palette = kitColors[currentKit()];
    const chips = [
        { key: '', label: 'All', color: '' },
        ...available.map(key => ({ key, label: labels[key], color: palette[key] })),
    ];
    legend.replaceChildren(...chips.map(({ key, label, color }) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'kit-calendar-chip';
        btn.setAttribute('aria-pressed', String(sources.value === key));
        if (color) {
            const dot = document.createElement('span');
            dot.className = 'kit-calendar-dot';
            dot.style.backgroundColor = color;
            btn.append(dot);
        }
        btn.append(document.createTextNode(label));
        btn.onclick = () => {
            sources.value = key;
            renderEvents();
        };
        return btn;
    }));
    legend.hidden = false;
}

function renderEvents() {
    const entries = new Map();
    const palette = kitColors[currentKit()];
    // When an event appears in both Flask feeds, show it only once in the combined view.
    for (const [source, events] of Object.entries(loaded)) {
        if (sources.value && sources.value !== source) continue;
        for (const event of events) {
            if (source === 'assignments') {
                const due = parseAssignmentDate(event.dueDate);
                if (!due) continue;
                const id = 'assignment:' + event.id;
                entries.set(id, {
                    id,
                    title: event.name || 'Assignment',
                    start: due,
                    allDay: true,
                    color: palette.assignments,
                    extendedProps: {
                        rawId: String(event.id),
                        sourceKey: 'assignments',
                        sourceLabel: labels.assignments,
                        description: event.description || '',
                        period: event.class || event.period || '',
                    },
                });
                continue;
            }
            const prefix = source === 'spring' ? 'spring:' : 'flask:';
            const id = prefix + event.id;
            if (entries.has(id)) continue;
            const rawTitle = event.title || event.name || 'Event';
            entries.set(id, {
                id,
                title: source === 'spring' ? rawTitle.replace(/\(P[13]\)/gi, '').trim() : rawTitle,
                start: event.starts || event.date,
                end: event.ends,
                allDay: source === 'spring',
                color: palette[source],
                extendedProps: {
                    rawId: String(event.id),
                    sourceKey: source,
                    sourceLabel: labels[source],
                    location: event.location || '',
                    description: event.description || '',
                    period: event.period || event.class || '',
                },
            });
        }
    }
    renderLegend();
    calendar.batchRendering(() => {
        calendar.getEventSources().forEach(source => source.remove());
        calendar.addEventSource([...entries.values()]);
    });
}

function hasSpringStaffRole(user) {
    const roles = user?.roles || [];
    return roles.some(role => {
        const name = typeof role === 'string' ? role : role?.name;
        return ['ROLE_ADMIN', 'ROLE_TEACHER', 'ROLE_STAFF'].includes(name);
    });
}

async function loadEvents() {
    const sequence = ++loadSequence;
    const selection = sources.value;
    const runtime = window.OCS_KIT;
    const business = !runtime || runtime.isEnabled('business-site');
    const classroom = !runtime || runtime.isEnabled('calendar');
    const assignments = !runtime || runtime.isEnabled('assignments');
    activeFeeds = [business, classroom, assignments].join(',');
    applyKitLook();

    const requests = {};
    if (business && window.pythonURI) {
        requests.public = flask('public', { credentials: 'omit' });
        requests.shared = flask('shared');
        requests.manage = flask('manage');
    }
    if (classroom && window.javaURI) {
        requests.spring = request(window.javaURI, '/api/calendar/events');
        requests.springUser = request(window.javaURI, '/api/id');
    }
    if (assignments && window.javaURI) {
        requests.assignments = request(window.javaURI, '/api/assignments/');
    }

    const results = Object.fromEntries(await Promise.all(Object.entries(requests).map(async ([key, response]) => {
        try { return [key, { data: await response }]; }
        catch (error) { return [key, { error }]; }
    })));
    if (sequence !== loadSequence) return;

    loaded = {};
    for (const source of Object.keys(labels)) {
        if (Array.isArray(results[source]?.data)) loaded[source] = results[source].data;
    }

    sources.replaceChildren(new Option('All calendars', ''));
    for (const source of Object.keys(loaded)) sources.add(new Option(labels[source], source));
    if (Object.hasOwn(loaded, selection)) sources.value = selection;

    canScheduleFlask = Boolean(results.manage?.data?.canSchedule);
    canScheduleSpring = Boolean(classroom && window.javaURI && hasSpringStaffRole(results.springUser?.data));
    add.hidden = !(canScheduleFlask || canScheduleSpring);

    const signIn = document.getElementById('kit-calendar-login');
    const needsSharedLogin = results.shared?.error?.status === 401;
    const needsClassroomLogin = [401, 403].includes(results.spring?.error?.status);
    signIn.hidden = !(needsSharedLogin || needsClassroomLogin);
    signIn.textContent = needsSharedLogin ? 'Sign in for shared events' : 'Sign in for classroom events';
    const loginUrl = new URL(signIn.href);
    loginUrl.searchParams.set('calendar', needsSharedLogin ? 'shared' : 'classroom');
    signIn.href = loginUrl.href;

    const failed = Object.keys(labels).filter(source => {
        const error = results[source]?.error;
        return error && ![401, 403, 404].includes(error.status);
    });
    status.textContent = failed.length
        ? 'Could not load: ' + failed.map(source => labels[source]).join(', ') + '.'
        : (Object.keys(loaded).length ? '' : 'No calendars are available.');

    renderEvents();
}

function populateAudiences(selected) {
    const options = [];
    if (canScheduleFlask) {
        options.push(new Option('Shared · signed-in members', 'shared'));
        options.push(new Option('Public · everyone', 'public'));
    }
    if (canScheduleSpring) {
        options.push(new Option('Classroom · Spring calendar', 'spring'));
    }
    fields.audience.replaceChildren(...options);
    if (selected && options.some(opt => opt.value === selected)) {
        fields.audience.value = selected;
    }
}

function syncFields() {
    const isSpring = fields.audience.value === 'spring';
    const isEditing = Boolean(editingEvent);

    document.getElementById('kit-calendar-location-wrap').hidden = isSpring;
    document.getElementById('kit-calendar-ends-wrap').hidden = isSpring;
    fields.ends.disabled = isSpring;

    document.getElementById('kit-calendar-period-wrap').hidden = !isSpring;
    fields.period.disabled = !isSpring;

    fields.publish.disabled = isEditing || isSpring || fields.audience.value !== 'public';
    document.getElementById('kit-calendar-publish').hidden = fields.publish.disabled;

    document.getElementById('kit-calendar-repeat-wrap').hidden = isEditing;
    fields.repeat.disabled = isEditing;
    fields.count.disabled = isEditing || !fields.repeat.value;
    document.getElementById('kit-calendar-count').hidden = fields.count.disabled;
    fields.audience.disabled = isEditing;
}

function openEditor({ day, event } = {}) {
    form.reset();
    pending = null;
    editingEvent = event || null;
    if (editingEvent) {
        const sourceKey = editingEvent.extendedProps.sourceKey;
        editorTitle.textContent = 'Edit event';
        submitBtn.textContent = 'Save changes';
        populateAudiences(sourceKey);
        fields.title.value = editingEvent.title || '';
        fields.description.value = editingEvent.extendedProps.description || '';
        fields.location.value = editingEvent.extendedProps.location || '';
        fields.period.value = editingEvent.extendedProps.period || '';
        if (sourceKey === 'spring') {
            fields.starts.value = (editingEvent.start ? toLocalDateStr(editingEvent.start) : '') + 'T09:00';
            fields.ends.value = (editingEvent.start ? toLocalDateStr(editingEvent.start) : '') + 'T10:00';
        } else {
            fields.starts.value = toLocalInputValue(editingEvent.start);
            fields.ends.value = toLocalInputValue(editingEvent.end || editingEvent.start);
        }
    } else {
        editorTitle.textContent = 'Schedule event';
        submitBtn.textContent = 'Schedule';
        populateAudiences();
        if (day) {
            fields.starts.value = day + 'T09:00';
            fields.ends.value = day + 'T10:00';
        }
    }
    syncFields();
    saveStatus.textContent = '';
    editor.showModal();
}

function addDaysToLocalDate(dayStr, offset) {
    const [y, m, d] = dayStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d + offset);
    return toLocalDateStr(dt);
}

function occurrence(value, offset) {
    const [day, time] = value.split('T');
    const date = new Date(day + 'T12:00:00Z');
    date.setUTCDate(date.getUTCDate() + offset);
    const local = date.toISOString().slice(0, 10) + 'T' + time;
    const result = new Date(local);
    const localTime = new Date(result.getTime() - result.getTimezoneOffset() * 60000).toISOString();
    if (!localTime.startsWith(local)) throw new Error('An occurrence falls in a clock change. Choose a different time.');
    return result.toISOString();
}

fields.audience.onchange = syncFields;
fields.repeat.onchange = syncFields;
form.addEventListener('input', () => { pending = null; });
document.getElementById('kit-calendar-cancel').onclick = () => editor.close();
document.getElementById('kit-calendar-close-x').onclick = () => editor.close();
editor.addEventListener('cancel', event => {
    if (submitBtn.disabled) event.preventDefault();
});

document.getElementById('kit-calendar-edit').onclick = () => {
    if (!selectedEvent) return;
    const ev = selectedEvent;
    details.close();
    openEditor({ event: ev });
};

document.getElementById('kit-calendar-delete').onclick = async () => {
    if (!selectedEvent) return;
    const sourceKey = selectedEvent.extendedProps.sourceKey;
    const rawId = selectedEvent.extendedProps.rawId;
    if (!confirm(`Delete "${selectedEvent.title}"?`)) return;
    const deleteBtn = document.getElementById('kit-calendar-delete');
    deleteBtn.disabled = true;
    detailStatus.textContent = 'Deleting…';
    try {
        if (sourceKey === 'spring') {
            await request(window.javaURI, `/api/calendar/delete/${encodeURIComponent(rawId)}`, { method: 'DELETE' });
        } else {
            await flask(`manage/${encodeURIComponent(rawId)}`, { method: 'DELETE' });
        }
        details.close();
        await loadEvents();
        status.textContent = ['Event deleted.', status.textContent].filter(Boolean).join(' ');
    } catch (error) {
        detailStatus.textContent = error.message;
    } finally {
        deleteBtn.disabled = false;
    }
};

form.addEventListener('submit', async event => {
    event.preventDefault();
    const controls = [...form.elements].filter(control => !control.disabled);
    try {
        const audience = fields.audience.value;
        let navigateTo;
        let message;

        if (editingEvent) {
            const rawId = editingEvent.extendedProps.rawId;
            const sourceKey = editingEvent.extendedProps.sourceKey;
            controls.forEach(control => { control.disabled = true; });
            saveStatus.textContent = 'Saving…';
            if (sourceKey === 'spring') {
                const dateStr = fields.starts.value.slice(0, 10);
                await request(window.javaURI, `/api/calendar/edit/${encodeURIComponent(rawId)}`, {
                    method: 'PUT',
                    body: {
                        newTitle: fields.title.value.trim(),
                        description: fields.description.value,
                        date: dateStr,
                        period: fields.period.value || editingEvent.extendedProps.period || 'All',
                    },
                });
                navigateTo = new Date(dateStr + 'T12:00:00');
            } else {
                const starts = occurrence(fields.starts.value, 0);
                await flask(`manage/${encodeURIComponent(rawId)}`, {
                    method: 'PUT',
                    body: {
                        title: fields.title.value.trim(),
                        description: fields.description.value,
                        location: fields.location.value,
                        starts,
                        ends: occurrence(fields.ends.value, 0),
                    },
                });
                navigateTo = new Date(starts);
            }
            message = 'Event updated.';
        } else if (audience === 'spring') {
            const count = fields.repeat.value ? Number(fields.count.value) : 1;
            const step = Number(fields.repeat.value || 0);
            const baseDay = fields.starts.value.slice(0, 10);
            const springBatch = {
                events: Array.from({ length: count }, (_, index) => ({
                    title: fields.title.value.trim(),
                    description: fields.description.value,
                    date: addDaysToLocalDate(baseDay, index * step),
                    period: fields.period.value || '',
                    type: 'event',
                })),
            };
            controls.forEach(control => { control.disabled = true; });
            saveStatus.textContent = 'Scheduling…';
            const saved = await request(window.javaURI, '/api/calendar/add_events', { method: 'POST', body: springBatch });
            navigateTo = new Date(baseDay + 'T12:00:00');
            const total = (saved?.created || 0) + (saved?.updated || 0) || count;
            message = total === 1 ? 'Event scheduled.' : `${total} events scheduled.`;
        } else {
            if (!pending) {
                const published = audience === 'public';
                const count = fields.repeat.value ? Number(fields.count.value) : 1;
                pending = {
                    events: Array.from({ length: count }, (_, index) => {
                        const offset = index * Number(fields.repeat.value);
                        return {
                            id: crypto.randomUUID(),
                            title: fields.title.value,
                            description: fields.description.value,
                            location: fields.location.value,
                            starts: occurrence(fields.starts.value, offset),
                            ends: occurrence(fields.ends.value, offset),
                            publish: published && fields.publish.value ? occurrence(fields.publish.value, 0) : '',
                            published,
                            shared: !published,
                            photos: [],
                        };
                    }),
                };
            }
            controls.forEach(control => { control.disabled = true; });
            saveStatus.textContent = 'Scheduling…';
            const saved = await flask('manage', { body: pending });
            navigateTo = new Date(pending.events[0].starts);
            pending = null;
            message = saved.scheduled === 1 ? 'Event scheduled.' : saved.scheduled + ' events scheduled.';
        }

        editingEvent = null;
        editor.close();
        if (navigateTo && !Number.isNaN(navigateTo.getTime())) calendar.gotoDate(navigateTo);
        await loadEvents();
        status.textContent = [message, status.textContent].filter(Boolean).join(' ');
    } catch (error) {
        saveStatus.textContent = error.message;
    } finally {
        controls.forEach(control => { control.disabled = false; });
        syncFields();
    }
});

if (calendar) {
    applyKitLook();
    calendar.render();
    changeView();
    add.onclick = () => openEditor();
    sources.onchange = renderEvents;
    view.onchange = () => {
        manuallySelectedView = true;
        calendar.changeView(view.value);
    };
    compact.addEventListener('change', () => {
        if (manuallySelectedView) return;
        calendar.changeView(compact.matches ? 'listMonth' : 'dayGridMonth');
        changeView();
    });
    status.textContent = 'Loading calendars…';
    const runtime = window.OCS_KIT;
    if (!runtime || runtime.state.settled) loadEvents();
    document.addEventListener('ocs:kit', ({ detail }) => {
        applyKitLook();
        if (!detail.settled) return;
        const enabled = ['business-site', 'calendar', 'assignments'].map(feature => runtime.isEnabled(feature)).join(',');
        if (enabled !== activeFeeds) loadEvents();
    });
} else {
    root.querySelector('.kit-calendar-tools').hidden = true;
    status.textContent = 'The calendar could not load. Reload the page to try again.';
}
