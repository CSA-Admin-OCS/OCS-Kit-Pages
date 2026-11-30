// "How a post is made": the three steps are an ARIA tablist. Clicking a step (or using the arrow keys, Home and End)
// shows its scene and replays its little animation; the dashed track fills up to the chosen step.
import { $, $$ } from './app.js';

export function initPipeline(root) {
    const box = $('[data-vanilla-pipeline]', root);
    if (!box) return;
    const list = $('[data-vanilla-steps]', box);
    const tabs = $$('[role="tab"]', list);

    const select = (index, focus) => {
        tabs.forEach((tab, i) => {
            const on = i === index;
            tab.setAttribute('aria-selected', String(on));
            tab.tabIndex = on ? 0 : -1;
            const scene = document.getElementById(tab.getAttribute('aria-controls'));
            if (!scene) return;
            scene.hidden = !on;
            scene.classList.remove('is-active');
            if (on) {
                void scene.offsetWidth;                 // restart the scene's animation
                scene.classList.add('is-active');
            }
        });
        list.style.setProperty('--step', String(index));
        if (focus) tabs[index].focus();
    };

    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => select(i, false));
        tab.addEventListener('keydown', (event) => {
            const keys = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
            if (!(event.key in keys)) return;
            event.preventDefault();
            select((keys[event.key] + tabs.length) % tabs.length, true);
        });
    });
}
