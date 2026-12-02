// Where each part of the intro happens, as fractions of its scroll progress: 0 at the top of the page, 1 when the sticky stage is
// released into the page. Everything in the scene is a function of this one number, so scrolling back plays it all in reverse.
export const T = {
    hero: [0.0, 0.10],         // dense starfield; the headline and the email form fade up and out
    galaxy: [0.06, 0.62],      // the starfield swirls into a galaxy vortex, the camera pulling back to take in all of it
    // from .62 to 1 the galaxy keeps turning slowly while the camera drifts in; at 1 the stage is released into the page
};
// how much each dot's own move is staggered inside its window (so the dots do not travel in lockstep)
export const STAGGER = { galaxy: 0.16 };
