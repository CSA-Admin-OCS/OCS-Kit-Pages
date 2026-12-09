import { requestSite } from './api.js';

const form = document.getElementById('business-editor');
const eventList = document.getElementById('business-event-editor');
const status = document.getElementById('business-editor-status');
const dateFields = ['starts', 'ends', 'publish'];
const textFields = ['title', 'description', 'location'];
let revision;

function localDate(iso) {
    if (!iso) return '';
    const date = new Date(iso);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
}

function addPhoto(eventRow, photo = {}) {
    const list = eventRow.querySelector('.business-photos');
    if (list.children.length >= 12) {
        status.textContent = 'Each event can have up to 12 photos.';
        return;
    }
    const row = document.getElementById('business-photo-template').content.firstElementChild.cloneNode(true);
    row.querySelector('[data-photo="url"]').value = photo.url || '';
    row.querySelector('[data-photo="alt"]').value = photo.alt || '';
    row.querySelector('[data-action="remove-photo"]').onclick = () => row.remove();
    list.append(row);
    return row;
}

function addEvent(event = {}) {
    if (eventList.children.length >= 150) {
        status.textContent = 'Remove an old event before adding more than 150 events.';
        return;
    }
    const row = document.getElementById('business-event-template').content.firstElementChild.cloneNode(true);
    row.dataset.id = event.id || crypto.randomUUID();
    for (const field of textFields) row.querySelector(`[data-field="${field}"]`).value = event[field] || '';
    for (const field of dateFields) {
        const input = row.querySelector(`[data-field="${field}"]`);
        input.value = localDate(event[field]);
        input.dataset.original = event[field] || '';
        input.dataset.local = input.value;
    }
    for (const field of ['published', 'shared']) {
        row.querySelector(`[data-field="${field}"]`).checked = Boolean(event[field]);
    }
    row.querySelector('[data-action="remove-event"]').onclick = () => row.remove();
    row.querySelector('[data-action="add-photo"]').onclick = () => addPhoto(row)?.querySelector('input').focus();
    for (const photo of event.photos || []) addPhoto(row, photo);
    eventList.append(row);
    return row;
}

function readEvent(row) {
    const event = { id: row.dataset.id };
    for (const field of ['published', 'shared']) event[field] = row.querySelector(`[data-field="${field}"]`).checked;
    for (const field of textFields) event[field] = row.querySelector(`[data-field="${field}"]`).value;
    for (const field of dateFields) {
        const input = row.querySelector(`[data-field="${field}"]`);
        event[field] = input.value === input.dataset.local ? input.dataset.original :
            (input.value ? new Date(input.value).toISOString() : '');
    }
    event.photos = Array.from(row.querySelector('.business-photos').children, photo => ({
        url: photo.querySelector('[data-photo="url"]').value,
        alt: photo.querySelector('[data-photo="alt"]').value,
    }));
    return event;
}

document.getElementById('business-add-event').onclick = () => addEvent()?.querySelector('input').focus();
form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    status.textContent = 'Saving…';
    try {
        const body = {
            revision,
            name: form.elements.namedItem('name').value,
            intro: form.elements.intro.value,
            accent: form.elements.accent.value,
            ticker: form.elements.ticker.checked,
            events: Array.from(eventList.children, readEvent),
        };
        const saved = await requestSite({ admin: true, body });
        revision = saved.revision;
        status.textContent = 'Saved. The public site updates automatically.';
    } catch (error) {
        status.textContent = error.message;
    } finally {
        button.disabled = false;
    }
});

try {
    const site = await requestSite({ admin: true });
    revision = site.revision;
    for (const key of ['name', 'intro', 'accent']) form.elements.namedItem(key).value = site[key];
    form.elements.ticker.checked = site.ticker;
    for (const event of site.events) addEvent(event);
    status.textContent = '';
    form.hidden = false;
} catch (error) {
    status.textContent = error.message;
    document.getElementById('business-editor-login').hidden = error.status !== 401;
}
