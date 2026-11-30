# OCS Vanilla site (`/vanilla/`)

The baseline site's own look, "Studio Vanilla": warm cream paper, espresso ink and five sprinkle colours, built from
outlined sticker pieces with hard offset shadows that lift on hover and press in on click. An espresso dark mode
follows the reader's saved OCS theme.

| Page | Markup | Shown at |
| --- | --- | --- |
| Home | `_includes/vanilla-home.html` | `/vanilla/`, opened from the Vanilla card in the Portfolio page's kit chooser (`_includes/kit-chooser.html`) |
| Blog | `navigation/vanilla/blog.md` | `/vanilla/blog/`, the same posts as `/blogs/` |
| Profile | `navigation/vanilla/profile.md` | `/vanilla/profile/`, a read-only card; editing stays at `/profile` |

The shared pieces are in `_includes/vanilla/` (`boot`, `icons`, `nav`, `footer`), and inner pages open and close
with `vanilla-page-head.html` and `vanilla-page-foot.html`. Styles are in `_sass/open-coding/vanilla/`, one partial
per component, all compiled by `assets/css/vanilla.scss`.

| Module | What it does |
| --- | --- |
| `home.js`, `page.js` | Entry points for the home page and the inner pages. |
| `app.js` | Shared: who is signed in (`GET /api/id`), the mode (paper, espresso, or follow my theme), scroll-in reveals and back to top. |
| `nav.js` | The sticky bar, the blob under the link you point at, the sheet on tablets and phones, and the mode button. |
| `canvas.js` | The hero's sticker canvas: drag a sticker, or press Shuffle. |
| `tilt.js` | Feature cards lean toward the pointer (mouse and pen only, never with reduced motion). |
| `pipeline.js` | The "How a post is made" steps, as an ARIA tablist with arrow-key support. |
| `palette.js` | The accent swatches (Vanilla, your saved accent, and the OCS presets from `window.SitePreferences.PRESETS`) as a preview on this page, plus the mode switch. |
| `blog.js`, `profile.js` | The blog's search box and filters, and the profile card. |

## How it fits the OCS theme

- Inside a Vanilla page, `body` points the `--pref-*` tokens at Vanilla's colours. Anything that reads them, such as
  the OCS button grammar (`.ocs__btn`), comes out in Vanilla's palette.
- A saved OCS theme forces text and link colours with `!important`. The `vanilla-tone()` mixin sets those tokens on
  each element too, so the forced rule paints Vanilla's colour.
- A saved accent becomes Vanilla's accent (`html.user-theme-active`), and "My theme" mode picks paper or espresso
  from the saved background colour.
- The mode choice is kept in `localStorage` under `ocs-vanilla-mode`. `_includes/vanilla/boot.html` applies it
  before first paint.
