# OCS Vanilla: the Portfolio Home (`/`, also `/vanilla/`)

OCS Vanilla is the portfolio and the front door to OCS in a Kit. Vanilla is the starter that Business and Education are
built from: it is not a kit we give to, or support for, schools or organizations, so it has no member accounts (no
sign-in, sign-up or profile pages; admins use `/login`). The home page has who the portfolio belongs to, "Choose a kit"
and "What's next" (both from `_data/ocs_kit.json`), and the original Portfolio Home's sections (Sass grammar, Learning Buttons,
Development tools, Lessons and Guides, Code Runner Lessons, Class Progress) with their OCS grammar buttons.
Its look, "Studio Vanilla": warm cream paper, espresso ink, a tangerine accent and a mint shadow, built from outlined sticker
pieces with hard offset shadows that lift on hover and press in on click. An espresso dark mode follows the saved OCS theme.

| Page | Markup | Shown at |
| --- | --- | --- |
| Portfolio Home | `_includes/vanilla-home.html` | `/` on every kit except Business (`index.md`), and always at `/vanilla/` |
| Blog | `navigation/vanilla/blog.md` | `/vanilla/blog/`, the same posts as `/blogs/` |

The pages are plain OCS grammar: `##` headings with a `>` note under each, `ocs__links` groups of `ocs__btn` buttons, an
`ocs__hub-grid` of `ocs__nav-card` links, `ocs__table` and `ocs__badge`. The bar and the footer are the site's Vanilla bar and
footer (`_includes/vanilla/nav.html`, `footer.html`, included by `look/site-nav.html` and `look/site-footer.html`), also in
the OCS button grammar. The one Vanilla stylesheet is the theme layer `_sass/open-coding/look/_vanilla.scss`, compiled with
the other looks by `assets/css/look-site.scss`; it only colours and shapes those elements.

| Module | What it does |
| --- | --- |
| `mode.js` | The mode: paper, espresso, or follow my theme (`setMode`, `currentMode`, `modePick`). The bar's round button (`assets/js/look/site.js`) and the home page use it. |
| `home.js` | The Paper / Espresso / My theme buttons in "Your theme, your colours". |
| `blog.js` | The blog's search box and filters. |

## How it fits the OCS theme

- The Vanilla palette is the token set `look-vanilla-light` / `look-vanilla-dark` in `_sass/open-coding/look/_mixins.scss`, put
  on `<html data-look="vanilla">` by `_sass/open-coding/look/_palette.scss`. The OCS button grammar (`.ocs__btn`) and every other
  OCS element read those tokens (`--pref-*`, `--panel`, `--ui-border`), so they come out in Vanilla's colours.
- A saved accent becomes Vanilla's accent (`html.user-theme-active`), and "My theme" mode picks paper or espresso
  from the saved background colour.
- The mode choice is kept in `localStorage` under `ocs-vanilla-mode`. `_includes/look/boot.html` applies it before first paint.
