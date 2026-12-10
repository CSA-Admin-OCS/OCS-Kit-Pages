# Website

A free static website, such as a student portfolio or an organization's page. It needs no backend: no Flask, no
Spring, no database and no Docker.

This tree was constructed from OCS-in-a-Kit Pages (see `CONSTRUCTION.json` for the exact source commit). Improve the
shared pieces in Pages, not here: the next construction replaces this tree. A site you create from it is yours to
edit freely.

## Build and preview

```sh
bundle install
python3 scripts/apply_kit.py        # writes the generated kit files
bundle exec jekyll serve --config _config.yml,_config.kit.yml
```

## Before you publish

- [ ] Set `title`, `description`, `url` and `baseurl` in `_config.yml`. Use `baseurl: ""` for a custom domain or
      `<user>.github.io`, and `"/<repo-name>"` for a project site.
- [ ] Replace the homepage text in `index.md` and the logo in `images/`.
- [ ] Remove pages you do not want. A published page is public even when it is not in the menu.
- [ ] Add a `CNAME` file only if you own a custom domain, then set up its DNS and HTTPS.
