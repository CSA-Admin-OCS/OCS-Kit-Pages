// Where each part of the intro happens, as fractions of its scroll progress: 0 at the top of the page, 1 when the sticky stage is
// released into the page. Everything in the scene is a function of this one number, so scrolling back plays it all in reverse.
export const T = {
    hero: [0.0, 0.10],         // dense starfield; the headline and the email form fade up and out
    galaxy: [0.10, 0.20],      // the starfield swirls into a galaxy vortex
    ring: [0.20, 0.30],        // the galaxy settles into a tilted ring, with a slow camera dolly and tilt
    words: [0.30, 0.60],       // the ring is stable and slowly turning; a word in the middle cycles
    letters: [0.60, 0.69],     // the ring's dots morph into giant letters
    slide: [0.68, 0.85],       // the letters slide across, one word after another
    head: [0.85, 0.93],        // the dots condense into the headline
    text: [0.935, 0.985],      // the headline's own text fades up
    dotsOut: [0.955, 0.995],   // and the dots give way to it
};
// how much each dot's own move is staggered inside its window (so the dots do not travel in lockstep)
export const STAGGER = { galaxy: 0.05, ring: 0.055, letters: 0.06, head: 0.04 };
