# Education home page (`/education/`)

A dark, scroll-driven landing page that adapts to who is signed in. Markup is in `_includes/education/` (one file per
component), styles in `_sass/open-coding/education/` (one partial per component, compiled by
`assets/css/education-home.scss`), behaviour here. `home.js` is the entry point and starts every module.

| Module | What it does |
| --- | --- |
| `intro.js` + `intro/` | The intro: the hero and the galaxy it swirls into, as ONE WebGL2 scene (see below). |
| `showcase.js` | The Student / Teacher / Admin carousel: its stage is pinned and vertical scroll becomes horizontal travel, snapping to each card. |
| `motion.js` | Loads GSAP and ScrollTrigger (for the carousel, the reveals and the cloud). Does nothing for reduced motion. |
| `nav.js` | The bar turns solid on scroll, desktop mega-menus open on hover or click, the full-screen menu on phones and tablets. |
| `role.js` | Asks the backend who is signed in (`GET /api/id`). Greets them, points the main button at their toolkit (student `/student`, teacher `/teacher`, admin `/admin/`) and marks the carousel card that shows their view. Signed out, it changes nothing. |
| `page.js` | The entry point of an inner page opened with `education/page-head.html` (`/education/events/`, `/education/login/`): `nav.js` and `role.js`. |
| `site.js` | The entry point of every other page of the site (see below): `nav.js` and `role.js` for the layout's bar and footer, with one lookup of who is signed in. |
| `accordion.js` | One open row at a time; the demo window is shown beside the list on desktop and inside the row on phones. |
| `cloud.js`, `cylinder.js` | The dotted swirl (turns a quarter turn by scroll progress and drifts slower than the text) and the rotating stack of dotted rings. |
| `sound.js` | A soft ambient pad from the Web Audio API. Off until you press the button. |
| `reveal.js` | Scroll-linked fade-up (24px, 0.08s stagger) for anything marked `data-reveal`. |
| `util.js` | Small helpers (easing, seeded random numbers, canvas sizing, run-only-while-visible). |

## The Education look on the rest of the site

The Education look is the whole site's look: every page gets the Education bar and footer, and the dark indigo palette, not only `/education/`.

- **Which pages.** `_includes/education/chrome-flags.html` decides for each page and sets `edu_site` and `edu_own`. The layouts that draw the page chrome
  (`_includes/themes/minima/base.html`, `_layouts/aesthetihawk.html`) include it, put `data-edu-site` on `<html>`, and swap the OCS header and footer for
  `education/site-nav.html` (the bar of the home page, fixed to the window) and `education/site-footer.html` (the Education footer; a page that sets
  `footer.previous` / `home` / `next` in its front matter keeps those buttons above it). Pages that open with `education/page-head.html` already draw their own bar and
  footer (`edu_own`), so they get neither. Vanilla and Business pages (`data-vanilla-home`, `data-brand-home`, the `#home-business` block) keep the look they bring.
- **Game pages.** A page that holds the `#gameContainer` block of the game engine (the `/gamify/*` pages) gets the bar but no footer (`edu_game`): the engine subtracts the
  height of the page's `<footer>` from its canvas, so a tall footer would shrink the game to a strip.
- **Turning it off.** `kit.chrome: ocs` in `_config.yml` keeps the original OCS header and footer for the whole site; `chrome: ocs` in one page's front matter does it for that page.
- **Palette.** `_sass/open-coding/education/_site.scss` (in `assets/css/education-site.css`, or `education-home.css` on the Education pages) sets the tokens the OCS
  components read (`--pref-bg-color`, `--panel`, `--ui-border`, ...) under `html[data-edu-site]`. `assets/js/user-preferences.js` applies its `Education` preset on those pages
  with the same values, which also recolours what only a script can reach (Tailwind classes, the lesson player). A theme saved earlier or picked on the Preferences page still brings
  its language, text size, button shape and text-to-speech settings, but no longer recolours these pages.
- **Header height.** The bar is 72px. `--site-header-h` (72px here, 80px under the OCS header) is what the lesson player and the leaderboard leave room for; the Aesthetihawk layout
  offsets its sidebar by the same amount.
- **Kit features.** `kit-features.js` leaves the bar and footer (`.edu--site`) in place when a page of a turned-off feature is replaced by its message.

## The intro (`intro.js`, `intro/`)

The hero and the galaxy it swirls into are one continuous particle scene. A wrapper under two screens tall (`.edu-intro.is-live`, 190lvh) holds a
`position: sticky; top: 0; height: 100lvh` stage. In the stage: one full-viewport WebGL2 canvas of about 64,000 particles (40,000 on phones) drawn as a
single `Points` system, plus the hero's HTML (its headline and the email form). The page scrolls natively. How far through the wrapper it has scrolled is
the progress `p` (0 to 1); each frame it is damped (`smoothed += (p - smoothed) * 0.1`, `DAMPING` at the top of `intro.js`) and passed to the shaders as
one uniform. The particles, the camera, the background gradient and the hero's fade are all functions of that one number, so scrolling back up plays
everything in reverse.

| Progress | What you see | Where it is set |
| --- | --- | --- |
| 0 to .10 | Dense starfield (the same particles); the hero text fades up and out | `overlay()` in `intro.js` |
| .06 to .62 | The stars swirl into a galaxy vortex (three spiral arms that turn faster near the middle), the camera pulling back to take in all of it | `T.galaxy`, `CAM`, `uGal` in `intro.js` |
| .62 to 1 | The galaxy keeps turning slowly while the camera drifts in; then the stage is released into the page | `CAM`, `PITCH`, `YAW`, `uGal` in `intro.js` |

Every part of that story is a number in `intro/timeline.js`; the wrapper's height (in `_intro.scss`) sets how much scrolling it takes. The two resting
places of every dot are the shader's attributes: A starfield and B galaxy (`buildBase()` in `intro/targets.js`). The vertex shader (`intro/shaders.js`)
mixes between them with a smoothstep, staggered per dot, adds a little curl while a dot travels, and sets size (about 1 to 3px, larger when near) and
brightness from the same mix; the fragment shader draws a soft round dot, additively. A few percent are bright.

Quality: the canvas never renders more than 2 device pixels per pixel; the loop stops while the wrapper is off screen or the tab is hidden; nothing is
allocated per frame (typed arrays are reused). With reduced motion the stage is a static hero over a still frame of the galaxy; without WebGL2 (or if
the context is lost) it is the same over a still galaxy drawn with the 2D canvas (`intro/fallback.js`). "Take the tour" scrolls to the carousel.

## How long the page takes to scroll

The page is meant to be quick: about 5,600px from top to bottom on a 1440x900 window (about 6 screens), so two firm trackpad swipes reach the bottom.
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
