// The resting places of the intro's dots: A (starfield), B (galaxy) and C (ring). They are the same at any screen size, so they are
// made once; the shader scales them to the screen.
import { gauss, seeded } from '../util.js';

const TAU = Math.PI * 2;
const ROWS = 7;          // stacked rows on the ring's cylinder
const LINES = 36;        // sparse vertical connector lines between the rows

/** A (starfield), B (galaxy), C (ring) and the random numbers, for n dots. */
export function buildBase(n) {
    const rnd = seeded(7);
    const A = new Float32Array(n * 3);
    const B = new Float32Array(n * 3);
    const C = new Float32Array(n * 3);
    const R = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) {
        const i3 = i * 3;
        // A: anywhere the camera can see, at any depth
        A[i3] = rnd() * 2 - 1;
        A[i3 + 1] = rnd() * 2 - 1;
        A[i3 + 2] = Math.pow(rnd(), 0.65);
        // B: a disc with three spiral arms (and a haze of dots between them) that thins out toward the edge
        const r = Math.pow(rnd(), 0.6);
        const arm = Math.floor(rnd() * 3) * (TAU / 3);
        B[i3] = r;
        B[i3 + 1] = rnd() < 0.22 ? rnd() * TAU : arm + r * 5.2 + gauss(rnd) * 0.42 * (1 - 0.45 * r);
        B[i3 + 2] = gauss(rnd) * 0.03 * (1 - 0.7 * r);
        // C: most dots sit in the ring's rows, some on the connector lines, a few on the floor outline
        const roll = rnd();
        if (roll < 0.86) {
            const row = Math.floor(rnd() * ROWS);
            C[i3] = rnd() * TAU;
            C[i3 + 1] = -0.45 + 0.9 * (row / (ROWS - 1)) + gauss(rnd) * 0.05;
            C[i3 + 2] = 0;
        } else if (roll < 0.95) {
            C[i3] = (Math.floor(rnd() * LINES) / LINES) * TAU + gauss(rnd) * 0.004;
            C[i3 + 1] = rnd() * 0.9 - 0.45;
            C[i3 + 2] = 1;
        } else {
            C[i3] = rnd() * TAU;
            C[i3 + 1] = 0;
            C[i3 + 2] = 2;
        }
        R[i * 4] = rnd();
        R[i * 4 + 1] = rnd();
        R[i * 4 + 2] = rnd();
        R[i * 4 + 3] = rnd();
    }
    return { A, B, C, R };
}
