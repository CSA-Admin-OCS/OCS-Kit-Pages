# Education home page (`/education/`)

A dark, scroll-driven landing page that adapts to who is signed in. Markup is in `_includes/education/` (one file per
component), styles in `_sass/open-coding/education/` (one partial per component, compiled by
`assets/css/education-home.scss`), behaviour here. `home.js` is the entry point and starts every module.

| Module | What it does |
| --- | --- |
| `intro.js` + `intro/` | The intro: the hero, a dotted ring with words in it and the headline as ONE WebGL2 scene (see below). |
| `showcase.js` | The Student / Teacher / Admin carousel: its stage is pinned and vertical scroll becomes horizontal travel, snapping to each card. |
| `motion.js` | Loads GSAP and ScrollTrigger (for the carousel, the reveals and the cloud). Does nothing for reduced motion. |
| `nav.js` | The bar turns solid on scroll, desktop mega-menus open on hover or click, the full-screen menu on phones and tablets. |
| `role.js` | Asks the backend who is signed in (`GET /api/id`). Greets them, points the main button at their toolkit (student `/student`, teacher `/teacher`, admin `/admin/`) and marks the carousel card that shows their view. Signed out, it changes nothing. |
| `accordion.js` | One open row at a time; the demo window is shown beside the list on desktop and inside the row on phones. |
| `cloud.js`, `cylinder.js` | The dotted swirl (turns a quarter turn by scroll progress and drifts slower than the text) and the rotating stack of dotted rings. |
| `sound.js` | A soft ambient pad from the Web Audio API. Off until you press the button. |
| `reveal.js` | Scroll-linked fade-up (24px, 0.08s stagger) for anything marked `data-reveal`. |
| `util.js` | Small helpers (easing, seeded random numbers, canvas sizing, run-only-while-visible). |

## The intro (`intro.js`, `intro/`)

One continuous particle scene, not separate sections. A wrapper two and a half screens tall (`.edu-intro.is-live`, 260lvh) holds a
`position: sticky; top: 0; height: 100lvh` stage. In the stage: one full-viewport WebGL2 canvas of about 64,000 particles (40,000 on phones) drawn as a
single `Points` system, plus HTML for the hero (headline and email form), the word in the middle of the ring, and the final headline. The page scrolls
natively. How far through the wrapper it has scrolled is the progress `p` (0 to 1); each frame it is damped (`smoothed += (p - smoothed) * 0.1`,
`DAMPING` at the top of `intro.js`) and passed to the shaders as one uniform. The particles, the camera, the background gradient and the HTML layers
are all functions of that one number, so scrolling back up plays everything in reverse.

| Progress | What you see | Where it is set |
| --- | --- | --- |
| 0 to .07 | Dense starfield (the same particles); the hero text fades up and out | `overlay()` in `intro.js` |
| .07 to .27 | The stars swirl into a galaxy vortex, then settle into a tilted ring (stacked rows on a wide cylinder, sparse vertical connector lines, an outline on the floor), with a slow camera dolly and tilt | `T.galaxy`, `T.ring`, `CAM`, `PITCH`, `YAW` |
| .27 to .73 | The ring turns slowly; a word in the middle (HTML, bright white) cycles through four, each crossfading with a slight rise | `T.words`, `overlay()` |
| .73 to .85 | A few thousand of the ring's dots condense into the headline; the rest of the ring dissolves into the stars | `T.head` |
| .855 to 1 | The dots give way to the headline's solid white HTML text, and the stage is released into the page | `T.text`, `T.dotsOut` |

Every part of that story is a number in `intro/timeline.js`; the wrapper's height (in `_intro.scss`) sets how much scrolling it takes. The four resting
places of every dot are the shader's attributes: A starfield, B galaxy, C ring (made once, `buildBase()`) and E headline (read from real text, so remade
when the window or the fonts change: `buildHeadline()` in `intro/targets.js`). E is read from the page's own headline, letter by letter, so the dots land
exactly on the text that fades in over them. The vertex shader (`intro/shaders.js`) mixes between the places with a smoothstep per transition, staggered
per dot, adds a little curl while a dot travels, and sets size (about 1 to 3px, larger when near) and brightness from the same mix; the fragment shader
draws a soft round dot, additively. A few percent are bright.

Quality: the canvas never renders more than 2 device pixels per pixel; the loop stops while the wrapper is off screen or the tab is hidden; nothing is
allocated per frame (typed arrays are reused). With reduced motion the stage is a static hero over a still frame of the scene; without WebGL2 (or if
the context is lost) it is the same over a still dotted ring drawn with the 2D canvas (`intro/fallback.js`).

## How long the page takes to scroll

The page is meant to be quick: about 6,200px from top to bottom on a 1440x900 window (about 8 screens), so two firm trackpad swipes reach the bottom.
The length comes from three places: the intro wrapper (`height` in `_intro.scss`), the carousel's pinned stretch (`LEN` in `showcase.js`), and the
padding and gaps of the sections below (`_base.scss`, `_rows.scss`, `_footer.scss` and the other partials). To make the page longer or shorter, change those.

## The carousel (`showcase.js`)

Its stage is pinned (GSAP ScrollTrigger on the native scroll) for a short stretch, 20% of a screen height (`LEN`); vertical scroll becomes horizontal travel with
`snap: 1 / (cards - 1)`, 0.4s, `power2.inOut`. The active card is full size and opaque, the others 94% and 50%. The "1 / 3" counter and the arrows follow the
same position, and the arrows scroll the page to the matching spot.

## Rebuilding the motion bundle

`../vendor/education-motion.js` is GSAP 3.15.1 with ScrollTrigger in one file (entry: `vendor.src.js`), so the site needs no CDN. GSAP is under its
[standard no-charge licence](https://gsap.com/standard-license) (its notice is kept in the bundle). The intro itself uses no library: it is raw WebGL2.
To rebuild, run this in a scratch folder (not inside the site) so `node_modules` stays out of the repo:

```bash
npm install gsap@3.15.1 esbuild
NODE_PATH=$PWD/node_modules ./node_modules/.bin/esbuild /path/to/assets/js/education/vendor.src.js \
  --bundle --format=esm --minify --target=es2020 --outfile=/path/to/assets/js/vendor/education-motion.js
```

## Notes

- Copy is placeholder text: change it in `_includes/education/`. The wordmark is the site's `kit.school_name`.
- Colours, radii and breakpoints are tokens in `_sass/open-coding/education/_tokens.scss`.
- Jekyll 3.9 compiles SASS with libsass, so newer CSS functions with mixed units (`clamp`, `min`) are written inside `#{"..."}`.
