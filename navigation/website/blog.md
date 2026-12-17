---
layout: post
title: Blog
hide: true
show_reading_time: false
permalink: /website/blog/
search_exclude: true
look: website
---
{%- comment -%}
  The blog in Website's look, written in the OCS page grammar: a ## heading with a > note, an ocs__field search box, ocs__links
  filter buttons and an ocs__hub-grid of ocs__nav-card posts. Picks posts exactly as the blogs layout does (/blogs/ stays as it
  is): hidden posts are left out, sticky posts (sticky_rank) come first, then the newest; one card per canonical_id. Each card is
  an <li>, so assets/js/kit-features.js hides a card whose post belongs to a feature that is off. assets/js/website/blog.js does
  the search box and the filters. Notebook posts are the ones converted from _notebooks (their file has _IPYNB_2_).
{%- endcomment -%}
{%- assign shown = '' | split: '' -%}
{%- for post in site.posts -%}{%- if post.hide != true -%}{%- assign shown = shown | push: post -%}{%- endif -%}{%- endfor -%}
{%- assign groups = shown | group_by: "sticky_rank" | sort: "name", "last" -%}
{%- assign sticky = '' | split: '' -%}
{%- assign rest = '' | split: '' -%}
{%- for group in groups -%}
{%- if group.name == "" -%}{%- assign rest = group.items | sort: "date" | reverse -%}{%- else -%}{%- assign sticky = sticky | concat: group.items -%}{%- endif -%}
{%- endfor -%}
{%- assign sticky = sticky | sort: "sticky_rank", "last" -%}
{%- assign posts = sticky | concat: rest -%}
{%- assign categories = '' | split: '' -%}
{%- for post in posts -%}{%- for c in post.categories -%}{%- unless categories contains c -%}{%- assign categories = categories | push: c -%}{%- endunless -%}{%- endfor -%}{%- endfor -%}
{%- assign date_format = site.minima.date_format | default: "%b %-d, %Y" -%}

<!-- markdownlint-disable MD033 MD046 -->

## Notes, posts and notebooks

> Everything written on this site, newest first. Markdown files and Jupyter notebooks both end up here.

<div class="ocs__field" data-website-blog-tools>
    <label for="website-blog-search">Search posts</label>
    <input class="ocs__input" id="website-blog-search" type="search" placeholder="Search posts" autocomplete="off" data-website-blog-search>
</div>

<div class="ocs__links" role="group" aria-label="Filter posts" data-website-blog-filters>
    <button type="button" class="ocs__btn small pill" data-filter="all" aria-pressed="true">All</button>
    <button type="button" class="ocs__btn small pill" data-filter="type:notebook" aria-pressed="false">Notebooks</button>
    {%- for c in categories limit: 8 %}
    <button type="button" class="ocs__btn small pill" data-filter="cat:{{ c | downcase | escape }}" aria-pressed="false">{{ c | escape }}</button>
    {%- endfor %}
</div>

<p class="ocs__text" aria-live="polite" data-website-blog-count>{{ posts.size }} posts</p>

{%- if posts.size > 0 %}
<ul class="ocs__hub-grid" data-website-blog-list>
    {%- assign seen = '' | split: '' -%}
    {%- for post in posts -%}
    {%- if seen contains post.canonical_id or post.title contains "_content" -%}{%- continue -%}{%- endif -%}
    {%- if post.canonical_id -%}{%- assign seen = seen | push: post.canonical_id -%}{%- endif -%}
    {%- if post.path contains "_IPYNB_2_" or post.path contains ".ipynb" -%}{%- assign kind = "notebook" -%}{%- else -%}{%- assign kind = "post" -%}{%- endif %}
    <li data-kind="{{ kind }}" data-cats="{{ post.categories | join: '|' | downcase | escape }}" data-text="{{ post.title | append: ' ' | append: post.description | strip_html | downcase | escape }}">
        <a class="ocs__nav-card" href="{{ post.url | relative_url }}">
            <strong class="ocs__nav-card-title">{{ post.title | escape }}</strong>
            <p class="ocs__text"><time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: date_format }}</time>{% if post.description %} &middot; {{ post.description | strip_html | truncate: 140 }}{% endif %}</p>
            <span class="ocs__links">{% if kind == "notebook" %}<span class="ocs__badge">Notebook</span>{% endif %}{% for c in post.categories limit: 3 %}<span class="ocs__badge">{{ c | escape }}</span>{% endfor %}</span>
        </a>
    </li>
    {%- endfor %}
</ul>
{%- endif %}

<div class="ocs__callout" data-website-blog-empty{% if posts.size > 0 %} hidden{% endif %}>
    <strong>Nothing here yet.</strong>
    <p>Add a Markdown file to <code>_posts</code> or a notebook to <code>_notebooks</code>, build the site, and it shows up here.</p>
</div>

<script type="module" src="{{ '/assets/js/website/blog.js' | relative_url }}"></script>
