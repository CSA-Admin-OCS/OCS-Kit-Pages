// Where each part of the intro happens, as fractions of its scroll progress: 0 at the top of the page, 1 when the sticky stage is
// released into the page. Everything in the scene is a function of this one number, so scrolling back plays it all in reverse.
export const T = {
    hero: [0.0, 0.07],         // dense starfield; the headline and the email form fade up and out
    galaxy: [0.07, 0.17],      // the starfield swirls into a galaxy vortex
    ring: [0.17, 0.27],        // the galaxy settles into a tilted ring, with a slow camera dolly and tilt
    words: [0.27, 0.73],       // the ring is stable and slowly turning; a word in the middle cycles
    head: [0.73, 0.85],        // the ring's dots condense into the headline (the rest of the ring dissolves into the stars)
    text: [0.855, 0.945],      // the headline's own text fades up
    dotsOut: [0.88, 0.96],     // and the dots give way to it
};
// how much each dot's own move is staggered inside its window (so the dots do not travel in lockstep)
export const STAGGER = { galaxy: 0.05, ring: 0.05, head: 0.05 };
