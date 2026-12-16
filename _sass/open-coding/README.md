# Open Coding Sass Guide

This directory contains reusable Sass grammar for the Open Coding Society site.
Use these elements for new reusable UI before creating a project-specific style.

## Start with OCS grammar

OCS grammar is intended to help you build interesting pages with zero custom
CSS. Start with the existing classes and composition patterns. Add project CSS
only for an exceptional visual or interaction that the shared grammar cannot
express yet.

The examples are demonstrated in [`buttons.md`](../../_projects/lessons/sass/navigation/buttons.md) for buttons,
[`grids.md`](../../_projects/lessons/sass/navigation/grids.md) for grids, and
[`containers.md`](../../_projects/lessons/sass/navigation/containers.md) for container composition.

## Composition relationship

Think of the grammar as a page composition hierarchy:

```text
ocs__container
├── ocs__capstone-nav or ocs__links
├── ocs__badge
├── h1 page heading
├── ocs__description
├── ocs__card
│   ├── ocs__description, ocs__callout, or ocs__entity-list
│   ├── ocs__grid
│   │   └── ocs__grid-cell
│   │       ├── ocs__image-frame or image content
│   │       ├── text and status pills
│   │       └── ocs__btn actions
│   └── ocs__table-wrap
│       └── ocs__table
└── ocs__pager or footer content
```

A table is usually a content sibling of a grid inside a card, not a child of
the grid. Images belong inside the card or grid cell that explains them. Buttons
belong beside the content they act on, while navigation buttons belong in an
`ocs__links` group or a capstone navigation wrapper.

Example composition, also demonstrated live in [`containers.md`](../../_projects/lessons/sass/navigation/containers.md).
This is the sensible default for a project or nonprofit hub; use a different
composition only when the content requires it:

```html
<div class="ocs__container">
  <h2 class="ocs__section-title">Project Hardware</h2>
  <div class="ocs__card">
    <div class="ocs__grid ocs__grid--card">
      <div class="ocs__grid-cell">
        <img class="ocs__image-frame" src="/images/example.png" alt="Example hardware">
        <h3>Camera</h3>
        <a class="ocs__btn accent fill" href="/details">Details</a>
      </div>
    </div>
    <div class="ocs__table-wrap">
      <table class="ocs__table">
        <thead><tr><th>Item</th><th>Status</th></tr></thead>
        <tbody><tr><td>Camera</td><td>Current</td></tr></tbody>
      </table>
    </div>
  </div>
</div>
```

## Color and preferences

The user-preference system controls the page background, text, font, and accent.
New reusable OCS elements should use the preference tokens and derived UI
variables instead of choosing a fixed color palette:

- `--pref-bg-color`: page and primary surface background
- `--pref-text-color`: readable foreground text
- `--pref-font-family`, `--pref-font-size`: typography preferences
- `--pref-accent-color`: links, active states, borders, and emphasis
- `--panel`, `--ui-bg`, `--ui-border`, `--text-muted`: derived surfaces and secondary UI

Do not add literal values such as `#2563eb`, `rgb(...)`, `rgba(...)`, `white`,
or `black` to new reusable OCS or capstone styles. We do not design to one
fixed color theme; the same page must remain readable when preferences change.

### Color composition

Compose color in layers instead of assigning unrelated colors to every element:

```text
page background:       --pref-bg-color
└── container surface:  --panel
    ├── card surface:   --panel or color-mix(..., --panel)
    ├── border:         --ui-border
    ├── muted content:   --text-muted
    └── active layer:   color-mix(--pref-accent-color, --panel)
```

Example:

```scss
.example-card {
  background: var(--panel);
  border: 1px solid var(--ui-border);
  color: var(--pref-text-color);
}

.example-card--active {
  background: color-mix(in srgb, var(--pref-accent-color) 12%, var(--panel));
  border-color: var(--pref-accent-color);
  color: var(--pref-accent-color);
}
```

RFID uses scoped aliases that map back to preferences in
[`presence-system-common-style.html`](../../../_includes/presence-system-common-style.html).
Jarvis uses the same pattern in [`jarvis.scss`](../capstone/jarvis.scss):

```scss
.ocs__container {
  --jv-bg: var(--pref-bg-color);
  --jv-text: var(--pref-text-color);
  --jv-accent: var(--pref-accent-color);
  --jv-surface: color-mix(in srgb, var(--pref-text-color) 6%, var(--pref-bg-color));
}
```

### The kits (Education, Business, Vanilla)

The kit stylesheets follow the same rule. They hold no literal colors: a component names a layer of the preference tokens with the
helpers in [`look/_mixins.scss`](look/_mixins.scss), and the layer follows the page's palette.

```scss
.edu-card { border: 1px solid tint(var(--pref-text-color), 0.14);            // the text color at 14%
            background: blend(var(--pref-accent-color), var(--bg-1), 0.12);   // a breath of the accent in the surface
            box-shadow: 0 20px 60px -20px tint(var(--look-shadow), 0.6); }
.biz-pane { background: glass(0.55); }                                         // a pane of the --panel / --panel-mid glass
```

- `tint($color, $alpha)`, `blend($color, $into, $share)` and `glass($alpha)` print `color-mix()` on tokens, so they also work for
  `var(--...)` values, where `rgba()` and `mix()` cannot.
- The default values of the tokens for each kit (`look-education-dark`, `look-education-light`, `look-business`, `look-vanilla-*`)
  are the only literal colors, in [`look/_mixins.scss`](look/_mixins.scss). [`look/_palette.scss`](look/_palette.scss) puts them on
  `<html data-look>` (the Business pages always wear `data-look="business"`, from `look: business` in their front matter), and
  `assets/js/user-preferences.js` (its `LOOKS` table) sets the same values at run time.
- Kit decoration that is not a preference (Business's second hue `--look-teal`, Education's `--look-warn`) is a `--look-*` token
  set in the same mixins, never a literal in a component.
- A custom property cannot be bound to itself (`--pref-text-color: var(--pref-text-color)` is invalid and drops the whole value).
  A scope that only needs the page's value leaves the token alone.

Literal color is acceptable only when it is content itself, required by a
third-party diagram syntax, or isolated to a custom visualization. Document
that exception instead of making it the default styling pattern.

## Grammar reference

### Buttons and links

```html
<div class="ocs__links ocs__links--wide">
  <a class="ocs__btn" href="/example">Default</a>
  <a class="ocs__btn pill accent fill" href="/example">Selected</a>
  <a class="ocs__btn alert-green fill" href="/example">Semantic state</a>
</div>
```

Common button classes:

- `ocs__btn`: base button/link treatment
- `ocs__links`, `ocs__links--wide`: button groups
- `pill`: rounded pill shape
- `accent`: preference accent color
- `fill`: filled state
- `alert-green`, `alert-yellow`, `alert-red`: semantic tones
- `small`, `medium`, `large`: button-scoped sizes
- `ocs__btn--icon`, `ocs__btn-icon`: icon buttons

See [`elements/buttons`](elements/buttons) and [`buttons.md`](../../_projects/lessons/sass/navigation/buttons.md).

### Layout and containers

```html
<div class="ocs__container">
  <div class="ocs__card">Reusable document panel</div>
</div>

<div class="ocs__grid ocs__grid--standard cols-2">
  <div class="ocs__grid-cell">Content</div>
  <div class="ocs__grid-cell ocs__grid-cell--accent">Accent content</div>
</div>
```

Common layout classes:

- `ocs__container`: reusable page-width container
- `ocs__card`: framed content panel
- `ocs__grid`: grid root
- `ocs__grid--standard`, `ocs__grid--card`, `ocs__grid--gallery`: grid variants
- `cols-2`, `cols-3`, `cols-4`: standard-grid column counts
- `ocs__grid-cell--header`, `--accent`, `--muted`, `--wide`: cell modifiers

See [`elements/containers`](elements/containers), [`elements/grids`](elements/grids),
and [`grids.md`](../../_projects/lessons/sass/navigation/grids.md).

### Tables

```html
<div class="ocs__table-wrap">
  <table class="ocs__table">
    <thead><tr><th>Decision</th><th>Detail</th></tr></thead>
    <tbody><tr><td>Example</td><td>Preference-aware row treatment.</td></tr></tbody>
  </table>
</div>
```

Use `ocs__table-wrap` for horizontal scrolling and `ocs__table` for theme-aware
headers, borders, alternating rows, and hover states.

See [`elements/tables`](elements/tables).

### Capstone document elements

These shared classes are used by the RFID and Jarvis capstone documents:

- `ocs__section-title`, `ocs__badge`, `ocs__description`
- `ocs__callout`, `ocs__status`, `ocs__team`, `ocs__team-label`, `ocs__team-name`
- `ocs__diagram`, `ocs__entity-list`
- `ocs__hub-grid`, `ocs__hub-card`, `ocs__hub-card-title`
- `ocs__pager`, `ocs__pager-link`
- `ocs__checklist`, `ocs__checklist-box`
- `ocs__status-pill`, `ocs__status-pill--good`, `--warn`, `--bad`, `--neutral`

See [`elements/capstone`](elements/capstone).

## Page and layout stylesheets

CSS that used to be written inline in a `<style>` block, or in a standalone `.css` file, now lives in
Sass partials. The page links the compiled file at the exact spot its `<style>` block used to be, so the
cascade, the scope and the look are unchanged.

| Partial folder | Holds the CSS of |
| --- | --- |
| `layouts/` | `_layouts/<name>.html` |
| `includes/` | `_includes/<name>.html` |
| `pages/` | a page (`.html` or `.md`) at the same path, e.g. `pages/navigation/signup.scss` for `navigation/signup.md` |
| `stylesheets/` | the old standalone `.css` files, e.g. `stylesheets/login.scss` for `/assets/css/login.css` |

Every partial has a tiny entry file at `assets/css/<same path>.scss` (front matter plus one `@import`).
Jekyll compiles it to `assets/css/<same path>.css`, and the page links that:

```html
<link rel="stylesheet" href="{{ '/assets/css/layouts/toolkit.css' | relative_url }}">
```

- Edit the partial, not the entry file. A page that has several `<style>` blocks has one partial per block (`-1`, `-2`, ...).
- Layouts that carried identical blocks share one partial (`layouts/fortunefinders`, `layouts/lessonbase`, `pages/game-builder`).
- Values were kept exactly as they were written. When a page is restyled on purpose, move its colors onto the `--pref-*` tokens below.
- Liquid does not run inside `_sass`, so a style that needs a Liquid value belongs in the entry file, which has front matter.
- If a kit feature removes one of these stylesheets, list its entry file and its partial together in `kits/catalog.json` (as `marketEvents` does). Removing only one of them breaks the build with a dangling `@import`.

## Kit sites

Each kit has its own website look, kept in its own partials. Each look defines its palette as Sass variables in one
tokens file and builds every component from those.

| Kit | Partials | Entry file | Notes |
| --- | --- | --- | --- |
| Vanilla | `look/_vanilla.scss` (the bar, the footer and the sticker theme) | `assets/css/look-site.scss` | No page Sass: the pages are OCS grammar (`ocs__links`, `ocs__btn`, `ocs__nav-card`, `ocs__table`, `ocs__badge`) in the Vanilla palette (`look-vanilla-light`, `look-vanilla-dark`). See [`assets/js/vanilla/README.md`](../../assets/js/vanilla/README.md). |
| Business | `look/_business.scss` (the bar's strip only) | `assets/css/look-site.scss` | No page Sass: the pages are OCS grammar (`ocs__links`, `ocs__btn`, `ocs__card`, `ocs__field`, `ocs__table`) in the Business palette (`look-business`). |
| Education | `education/` (`_tokens.scss` first) | `assets/css/education-home.scss` | See [`assets/js/education/README.md`](../../assets/js/education/README.md). |

Vanilla follows the preference contract below in two ways. It points the `--pref-*` tokens at its own colours inside
its pages, so OCS grammar placed there matches. It also takes a user's saved accent and light or dark background as
its own.

## OCS Sass only

Every page is styled by OCS Sass and nothing else. `python3 scripts/tests/ocs_sass_only.py` enforces it and CI runs it
before the build. It fails on:

- `style="..."` attributes (also inside JavaScript templates) and `onmouseover="this.style..."` style handlers
- `<style>` blocks, and scripts that write CSS (`style.cssText`, `setAttribute('style', ...)`, `createElement('style')`, `insertRule`)
- stylesheet `<link>`s to another host, `@import url(...)` of fonts or sheets, and the Tailwind Play CDN or Font Awesome kit scripts
- any tracked `.css` file

Where the styling goes instead:

| Need | Put it in |
| --- | --- |
| A look for one element or page | A class in `components/<feature>/_main.scss`, named for what it is (`fintech-stats-container`), written like any OCS Sass: theme tokens for color, the `$spacing-*`, `$radius-*` and `$text-*` scales, nested `&:hover` |
| Hover, focus or active looks | Nested `&:hover` / `&:focus` in the same class, never an `onmouse*` handler |
| A width from data (a percentage bar) | `ocs__pct-0` to `ocs__pct-100` (`components/data-values`) |
| A colour chosen at runtime | A custom property set from script (`el.style.setProperty('--swatch', c)`) read by a class |
| Sizes a template takes as a setting | The scale classes in `forms/_sizes.scss` (`cp-gap-*`, `gr-width-*`, `ui-h-*`) |
| Hiding a feature the kit turned off | `html[data-kit-off-features~="id"] [data-feature="id"]`, built by `assets/css/kit-gate.scss` |
| The saved Preferences theme | `theme/_user-theme-overrides.scss`; script only sets `--pref-*` tokens |
| Bootstrap, Tailwind, Font Awesome, CodeMirror, DataTables, fonts and the like | `_sass/vendor/` plus an entry in `assets/css/vendor/`, linked as `/assets/css/vendor/<name>.css`. Rebuild them with `scripts/build_vendor_sass.py` (its header lists the npm packages); Tailwind only contains classes found in the repo, so rerun it after you add new ones |

Color in `components/` follows the rule in [Color and preferences](#color-and-preferences): preference tokens and the palette
(`--green`, `--red`, `--warn`, `--teal`, `--purple`), never a hex or `rgb()` value. Only neutral `rgba(0, 0, 0, a)`
shadows and scrims stay literal, as in the modal backdrop. The lint's `literal-color` rule enforces it. The folders load under
`body` (see `components/_main.scss`) so they win over a framework class of the same weight; a rule for `body` itself is written
`&.class` inside its folder.

Scripts may still set runtime state such as an element's position, size, `display`, `opacity`, `transform`, `transition`,
animation, z-index, or a value that comes from data or settings (`el.style.left = ...`, `Object.assign(el.style, { width: cfg.width })`).
A fixed look (colour, font, border, padding, shadow) is a class that scripts toggle with `classList`; the lint's `js-look`
rule flags `el.style.color = '#fff'`. When a script has to reset a state, reset the class, not an inline value.

## Theme file reference

`user-preferences.scss` defines the current user-selectable theme contract.
New reusable OCS elements should use these tokens and derived UI variables such as `--panel`, `--ui-bg`, and `--ui-border`.

- `--pref-bg-color`
- `--pref-text-color`
- `--pref-font-family`
- `--pref-font-size`
- `--pref-accent-color`

`legacy/user-colors.scss` is the editable Sass palette used by older components.
`legacy/root-color-map.scss` is generated compatibility infrastructure.

The old paths `_sass/user-colors.scss`, `_sass/root-color-map.scss`, and
`_sass/open-coding/user-preferences.scss` remain compatibility wrappers.
