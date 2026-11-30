// Where each part of the intro happens, as fractions of its scroll progress: 0 at the top of the page, 1 when the sticky stage is
// released into the page. Everything in the scene is a function of this one number, so scrolling back plays it all in reverse.
export const T = {
    hero: [0.0, 0.09],         // dense starfield; the headline and the email form fade up and out
    galaxy: [0.08, 0.38],      // the starfield swirls into a galaxy vortex
    ring: [0.38, 0.66],        // the galaxy settles into a tilted ring, with a slow camera dolly and tilt
    // from .66 to 1 the ring is stable and slowly turning while the camera drifts in; at 1 the stage is released into the page
};
// how much each dot's own move is staggered inside its window (so the dots do not travel in lockstep)
export const STAGGER = { galaxy: 0.12, ring: 0.12 };
