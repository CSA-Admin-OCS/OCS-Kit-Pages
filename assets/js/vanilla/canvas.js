// The sticker canvas in the hero: drag any sticker with a mouse, pen or finger (it leans in the direction you throw it
// and settles when you let go), or press Shuffle to scatter them. Positions are the --x / --y custom properties the
// stylesheet reads (_sass/open-coding/vanilla/_hero.scss). The stickers are decoration, so this is pointer-only; the
// Shuffle button is the keyboard's way to play.
import { $, $$, calm } from './app.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
let raised = 10;                                        // shared, so the last sticker picked up is always on top
const tilt = () => `${Math.round(Math.random() * 16 - 8)}deg`;

function place(piece, x, y, r) {
    piece.style.setProperty('--x', `${x}%`);
    piece.style.setProperty('--y', `${y}%`);
    if (r !== undefined) piece.style.setProperty('--r', r);
}

function makeDraggable(board, piece) {
    let start = null;
    let last = null;

    piece.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        const rect = board.getBoundingClientRect();
        const box = piece.getBoundingClientRect();
        start = {
            rect,
            dx: event.clientX - (box.left + box.width / 2),     // where on the sticker it was grabbed
            dy: event.clientY - (box.top + box.height / 2),
        };
        last = { x: event.clientX, t: performance.now() };
        piece.setPointerCapture(event.pointerId);
        piece.classList.add('is-dragging');
        piece.style.setProperty('--z', String(raised++));   // the last one picked up sits on top
    });

    piece.addEventListener('pointermove', (event) => {
        if (!start) return;
        const { rect, dx, dy } = start;
        const x = clamp(((event.clientX - dx - rect.left) / rect.width) * 100, 6, 94);
        const y = clamp(((event.clientY - dy - rect.top) / rect.height) * 100, 8, 84);
        const now = performance.now();
        const speed = (event.clientX - last.x) / Math.max(16, now - last.t);   // px per ms, sideways
        last = { x: event.clientX, t: now };
        place(piece, x, y, calm ? undefined : `${clamp(speed * 14, -18, 18)}deg`);
    });

    const drop = (event) => {
        if (!start) return;
        start = null;
        piece.classList.remove('is-dragging');
        if (piece.hasPointerCapture(event.pointerId)) piece.releasePointerCapture(event.pointerId);
        piece.style.setProperty('--r', tilt());
    };
    piece.addEventListener('pointerup', drop);
    piece.addEventListener('pointercancel', drop);
}

/** Scatter the stickers over a 3 x 3 grid, one per cell, each nudged a little off-centre. */
function shuffle(pieces) {
    const cells = [];
    for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) cells.push([col, row]);
    for (let i = cells.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    pieces.forEach((piece, i) => {
        const [col, row] = cells[i % cells.length];
        const x = 18 + col * 32 + (Math.random() * 10 - 5);
        const y = 16 + row * 30 + (Math.random() * 8 - 4);
        place(piece, clamp(x, 8, 92), clamp(y, 10, 80), tilt());
    });
}

export function initCanvas(root) {
    const board = $('[data-vanilla-board]', root);
    if (!board) return;
    const pieces = $$('[data-vanilla-piece]', board);
    pieces.forEach(piece => makeDraggable(board, piece));
    const button = $('[data-vanilla-shuffle]', board);
    if (button) button.addEventListener('click', () => shuffle(pieces));
}
