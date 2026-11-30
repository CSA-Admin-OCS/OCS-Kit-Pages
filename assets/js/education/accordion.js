// "Ask for what you need": one row open at a time. Opening a row shows its description and its demo window.
export function initAccordion(root) {
    const acc = root.querySelector('[data-acc]');
    if (!acc) return;
    const items = Array.from(acc.querySelectorAll('[data-acc-item]'));
    const panels = Array.from(acc.querySelectorAll('[data-acc-panel]'));
    const open = (index) => {
        items.forEach((item, i) => {
            const on = i === index;
            item.classList.toggle('is-open', on);
            item.querySelector('button').setAttribute('aria-expanded', String(on));
        });
        panels.forEach((panel, i) => panel.classList.toggle('is-open', i === index));
    };
    items.forEach((item, i) => item.querySelector('button').addEventListener('click', () => { if (!item.classList.contains('is-open')) open(i); }));
}
