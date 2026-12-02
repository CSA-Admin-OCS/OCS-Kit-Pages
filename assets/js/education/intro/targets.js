// The resting places of the intro's dots: A (starfield) and B (galaxy). They are the same at any screen size, so they are made once; the
// shader scales them to the screen.
import { gauss, seeded } from '../util.js';

const TAU = Math.PI * 2;

/** A (starfield), B (galaxy) and the random numbers, for n dots. */
export function buildBase(n) {
    const rnd = seeded(7);
    const A = new Float32Array(n * 3);
    const B = new Float32Array(n * 3);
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
        R[i * 4] = rnd();
        R[i * 4 + 1] = rnd();
        R[i * 4 + 2] = rnd();
        R[i * 4 + 3] = rnd();
    }
    return { A, B, R };
}
