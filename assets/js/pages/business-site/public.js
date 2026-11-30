import { requestSite } from './api.js';

const get = (id) => document.getElementById('business-' + id);
const track = get('track');
const pause = get('pause');
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let lastRender;

function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
}

function eventCard(event) {
    const card = element('article', '', 'business-card');
    card.id = 'event-' + event.id;
    const link = element('a', event.title);
    link.href = '#' + card.id;
    card.append(element('h3'), element('p', dateFormat.formatRange(new Date(event.starts), new Date(event.ends))));
    card.firstChild.append(link);
    if (event.location) card.append(element('p', event.location));
    if (event.description) card.append(element('p', event.description));
    return card;
}

function galleryGroup(event) {
    const group = element('section', '', 'business-gallery-group');
    const grid = element('div', '', 'business-grid');
    for (const photo of event.photos) {
        const image = element('img');
        image.src = photo.url;
        image.alt = photo.alt;
        image.loading = 'lazy';
        image.referrerPolicy = 'no-referrer';
        const figure = element('figure');
        figure.append(image, element('figcaption', photo.alt));
        grid.append(figure);
    }
    group.append(element('h3', event.title), grid);
    return group;
}

function render(site) {
    get('site').style.setProperty('--business-accent', site.accent);
    get('name').textContent = site.name;
    get('intro').textContent = site.intro;
    get('intro').hidden = !site.intro;
    get('events').replaceChildren(...(site.events.length ? site.events.map(eventCard) : [element('p', 'No upcoming events yet.')]));
    get('gallery').replaceChildren(...(site.gallery.length ? site.gallery.map(galleryGroup) : [element('p', 'No recent event photos yet.')]));

    get('stream').hidden = !site.ticker || !site.events.length || reducedMotion.matches;
    if (!get('stream').hidden) {
        const announcement = site.events.map(event => event.title + ' · ' + dateFormat.format(new Date(event.starts))).join('   •   ');
        track.textContent = announcement;
        track.style.setProperty('--business-duration', Math.max(14, announcement.length / 11) + 's');
    }
}

pause.addEventListener('click', () => {
    const paused = pause.getAttribute('aria-pressed') !== 'true';
    pause.setAttribute('aria-pressed', String(paused));
    pause.textContent = paused ? 'Resume' : 'Pause';
    track.classList.toggle('business-paused', paused);
});

async function refresh() {
    try {
        const site = await requestSite();
        const next = JSON.stringify(site);
        if (next !== lastRender) {
            const firstLoad = lastRender === undefined;
            render(site);
            lastRender = next;
            if (firstLoad && location.hash.startsWith('#event-')) {
                document.getElementById(location.hash.slice(1))?.scrollIntoView();
            }
        }
        get('status').textContent = '';
    } catch (error) {
        if (error.status === 404 || lastRender === undefined) {
            get('events').replaceChildren();
            get('gallery').replaceChildren();
            get('stream').hidden = true;
            lastRender = undefined;
        }
        get('status').textContent = lastRender ? 'Could not refresh events. Showing the last loaded schedule.' : error.message;
    }
}

reducedMotion.addEventListener('change', () => {
    lastRender = undefined;
    refresh();
});
await refresh();
setInterval(refresh, 30000);
