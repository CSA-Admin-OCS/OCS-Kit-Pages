# Education home page (`/education/`)

A dark, scroll-driven landing page that adapts to who is signed in. Markup is in `_includes/education/` (one file per
component), styles in `_sass/open-coding/education/` (one partial per component, compiled by
`assets/css/education-home.scss`), behaviour here. `home.js` is the entry point and starts every module.

| Module | What it does |
| --- | --- |
| `nav.js` | The bar turns solid on scroll, desktop mega-menus open on hover or click, the full-screen menu on phones and tablets. |
| `role.js` | Asks the backend who is signed in (`GET /api/id`). Greets them, points the main button at their toolkit (student `/student`, teacher `/teacher`, admin `/admin/`) and marks the carousel card that shows their view. Signed out, it changes nothing. |
| `starfield.js` | The hero's stars: three depths, a drift of denser stars, a slow twinkle, a little parallax. |
| `scene.js` | The pinned scene: ring, giant words, headline, carousel (see below). |
| `accordion.js` | One open row at a time; the demo window is shown beside the list on desktop and inside the row on phones. |
| `cloud.js`, `cylinder.js` | The dotted swirl and the rotating stack of dotted rings. |
| `sound.js` | A soft ambient pad from the Web Audio API. Off until you press the button. |
| `reveal.js` | Fade-up on scroll for anything marked `data-reveal`. |
| `util.js` | Small helpers (easing, canvas sizing, run-only-while-visible). |

## The pinned scene

`.edu-scene` is 700vh tall and holds one sticky stage. `scene.js` turns how far you have scrolled through it into a
number from 0 to 1 and draws everything from that, so the pace is yours. The stages are the `T` table at the top of the file:

1. ring with a phrase (0 to 0.14), 2. the ring dissolves and gathers into giant words that slide across (0.10 to 0.57),
3. the words resolve into the headline (0.50 to 0.64), 4. the headline moves up and the carousel scrolls card to card (0.585 to 1).

To change the pace, edit `T`, or the scene's height in `_sass/open-coding/education/_scene.scss` (`height: 700vh`). The words
are `SENTENCE` in `scene.js`. With reduced motion, or without the script, the scene is a plain stacked section and the carousel
is a swipeable row.

## Notes

- Copy is placeholder text: change it in `_includes/education/`. The wordmark is the site's `kit.school_name`.
- Colours, radii and breakpoints are tokens in `_sass/open-coding/education/_tokens.scss`.
- Jekyll 3.9 compiles SASS with libsass, so newer CSS functions with mixed units (`clamp`, `min`) are written inside `#{"..."}`.
