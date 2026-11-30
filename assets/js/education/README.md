# Education home page (`/education/`)

A dark, scroll-driven landing page that adapts to who is signed in. Markup is in `_includes/education/` (one file per
component), styles in `_sass/open-coding/education/` (one partial per component, compiled by
`assets/css/education-home.scss`), behaviour here. `home.js` is the entry point and starts every module.

| Module | What it does |
| --- | --- |
| `nav.js` | The bar turns solid on scroll, desktop mega-menus open on hover or click, the full-screen menu on phones and tablets. |
| `role.js` | Asks the backend who is signed in (`GET /api/id`). Greets them, points the main button at their toolkit (student `/student`, teacher `/teacher`, admin `/admin/`) and marks the carousel card that shows their view. Signed out, it changes nothing. |
| `motion.js` | The motion engine: Lenis (smooth scrolling) driven by GSAP's ticker, plus GSAP and ScrollTrigger. Every module that scrubs or pins something reads it from here. Does nothing for reduced motion. |
| `starfield.js` | The hero's stars: three depths, a drift of denser stars, a slow twinkle, a little parallax. |
| `scene.js` | The pinned scene: ring, giant words, headline, carousel (see below). |
| `accordion.js` | One open row at a time; the demo window is shown beside the list on desktop and inside the row on phones. |
| `cloud.js`, `cylinder.js` | The dotted swirl (turns a quarter turn by scroll progress and drifts slower than the text) and the rotating stack of dotted rings. |
| `sound.js` | A soft ambient pad from the Web Audio API. Off until you press the button. |
| `reveal.js` | Scroll-linked fade-up (24px, 0.08s stagger) for anything marked `data-reveal`. |
| `util.js` | Small helpers (easing, canvas sizing, run-only-while-visible). |

## Scrolling

Smooth scrolling is [Lenis](https://github.com/darkroomengineering/lenis) (wheel and touch), driven by `gsap.ticker`
and feeding `ScrollTrigger.update`, so every scroll-linked animation follows the smoothed position. The pinned scene, the
cloud and its parallax are scrubbed ScrollTriggers (`scrub: 1`) and play backwards when you scroll back up; there are no one-shot
triggers inside the pinned scene. Text reveals (`reveal.js`) start when an element crosses 85% of the screen height, stagger by
0.08s, and run back when it is scrolled back below that line, so nothing stays half-faded. `ScrollTrigger.refresh()` runs once
the fonts and then the images have loaded.

**To tune how the scroll feels, change `GLIDE` at the top of `motion.js`** (the share of the remaining distance covered each
frame). 0.11 stops about 0.85s after the wheel does; 0.09 takes about 1.1s and feels floaty, 0.14 about 0.65s. Raise it if it
still drifts too long, lower it toward 0.09 if it feels twitchy.

With reduced motion (or if the vendor file fails to load) none of this starts: the page scrolls natively, the scene is a plain
stacked section, the carousel is a swipeable row, and nothing is left hidden.

## The pinned scene

One stage is pinned (`pin: true`, `pinSpacing: true`) for **740%** of a screen height, and three scrubbed triggers share it,
one after another. `LEN` and `PH` at the top of `scene.js` are the numbers to change.

| Part | Length | What happens |
| --- | --- | --- |
| Ring and words | 450% | ONE master timeline, 0 to 1. **0 to .25** the ring turns and tilts, its dots spreading a little. **.25 to .40** the ring dissolves and the centre phrase fades out. **.40 to .85** four giant dot-filled phrases slide across one after another, each easing in and out. **.85 to 1** the last phrase's dots drift into the shapes of the headline's letters, hold a beat as dotted text, then cross-fade into the headline's solid white text. |
| Settle | 40% | The headline moves to the top and the carousel arrives under it. |
| Cards | 250% | Vertical scroll becomes horizontal travel across the cards, snapping to each one (`snap: 1 / (cards - 1)`, 0.4s, `power2.inOut`). The active card is full size and opaque, the others are 94% size and 50% opaque. The "1 / 3" counter and the arrows follow the same position, and the arrows scroll the page to the matching spot. |

The canvas draws as a pure function of the master timeline's progress (`ringTl.progress()`), once per tick and only while the
stage is near the screen and the progress has changed, so it has no clock of its own and reverses exactly. It never renders
more than 2 device pixels per pixel. The other canvases (stars, cylinder) stop while they are off screen.

The words are `PHRASES`. They sit in one row a `GAP` apart; the row moves one phrase further in each phrase's own window of the
timeline, so the phrases follow one another at an even pace. Dots condense into letters as they enter on the right and
break up into dust as they leave on the left.

The last phrase stops with its tail on screen, and those dots become the headline. Where each letter of the headline sits is read
from the page itself (a hidden copy of the headline, letter by letter, in `headlinePoints()`), so the dots land exactly on the
text that fades in over them, on one line or wrapped on a phone. `HEAD` at the top of `scene.js` sets the timing inside the last
phase (drift, hold, cross-fade). If the headline can't be read, it comes into focus instead (a fade with a slight blur) and the
last phrase slides out.

To make the whole section longer or shorter, change `LEN`. Changing `PH` moves the four stages inside the master timeline.

## Rebuilding the motion bundle

`../vendor/education-motion.js` is GSAP 3.15.1, ScrollTrigger and Lenis 1.3.29 bundled into one file (entry: `vendor.src.js`),
so the site needs no CDN. GSAP is under its [standard no-charge licence](https://gsap.com/standard-license) (its notice is kept
in the bundle); Lenis is MIT. To rebuild, run this in a scratch folder (not inside the site) so `node_modules` stays out of the repo:

```bash
npm install gsap@3.15.1 lenis@1.3.29 esbuild
NODE_PATH=$PWD/node_modules ./node_modules/.bin/esbuild /path/to/assets/js/education/vendor.src.js \
  --bundle --format=esm --minify --target=es2020 --outfile=/path/to/assets/js/vendor/education-motion.js
```

## Notes

- Copy is placeholder text: change it in `_includes/education/`. The wordmark is the site's `kit.school_name`.
- Colours, radii and breakpoints are tokens in `_sass/open-coding/education/_tokens.scss`.
- Jekyll 3.9 compiles SASS with libsass, so newer CSS functions with mixed units (`clamp`, `min`) are written inside `#{"..."}`.
