# OCS Vanilla: the Portfolio Home (`/`, also `/vanilla/`)

OCS Vanilla is the portfolio and the front door to OCS in a Kit. Vanilla is the starter that Business and Education are
built from: it is not a kit we give to, or support for, schools or organizations, so it has no member accounts (no
sign-in, sign-up or profile pages; admins use `/login`). The home page has who the portfolio belongs to, "Choose a kit"
and "What's next" (both from `_data/ocs_kit.json`), and the original Portfolio Home's sections (Sass grammar, Learning Buttons,
Development tools, Lessons and Guides, Code Runner Lessons, Class Progress) with their OCS grammar buttons.
Its look, "Studio Vanilla": warm cream paper, espresso ink and five sprinkle colours, built from outlined sticker pieces
with hard offset shadows that lift on hover and press in on click. An espresso dark mode follows the saved OCS theme.

| Page | Markup | Shown at |
| --- | --- | --- |
| Portfolio Home | `_includes/vanilla-home.html` | `/` on every kit except Business (`index.md`), and always at `/vanilla/` |
| Blog | `navigation/vanilla/blog.md` | `/vanilla/blog/`, the same posts as `/blogs/` |

The shared pieces are in `_includes/vanilla/` (`boot`, `icons`, `nav`, `footer`), and inner pages open and close
with `vanilla-page-head.html` and `vanilla-page-foot.html`. Styles are in `_sass/open-coding/vanilla/`, one partial
per component, all compiled by `assets/css/vanilla.scss`.

| Module | What it does |
| --- | --- |
| `home.js`, `page.js` | Entry points for the home page and the inner pages. |
| `app.js` | Shared: the mode (paper, espresso, or follow my theme), scroll-in reveals, back to top, and stepping aside when the live kit puts Business on the front page. |
| `nav.js` | The sticky bar, the blob under the link you point at, the sheet on tablets and phones, and the mode button. |
| `canvas.js` | The hero's sticker canvas: drag a sticker, or press Shuffle. |
| `tilt.js` | Portfolio cards lean toward the pointer (mouse and pen only, never with reduced motion). |
| `palette.js` | The accent swatches (Vanilla, your saved accent, and the OCS presets from `window.SitePreferences.PRESETS`) as a preview on this page, plus the mode switch. |
| `blog.js` | The blog's search box and filters. |

## How it fits the OCS theme

- Inside a Vanilla page, `body` points the `--pref-*` tokens at Vanilla's colours. Anything that reads them, such as
  the OCS button grammar (`.ocs__btn`), comes out in Vanilla's palette.
- A saved OCS theme forces text and link colours with `!important`. The `vanilla-tone()` mixin sets those tokens on
  each element too, so the forced rule paints Vanilla's colour.
- A saved accent becomes Vanilla's accent (`html.user-theme-active`), and "My theme" mode picks paper or espresso
  from the saved background colour.
- The mode choice is kept in `localStorage` under `ocs-vanilla-mode`. `_includes/vanilla/boot.html` applies it
  before first paint.
