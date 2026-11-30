---
layout: post
title: Blog
hide: true
show_reading_time: false
permalink: /vanilla/blog/
search_exclude: true
---
{%- comment -%}
  The blog in Vanilla's look. Picks posts exactly as the blogs layout does (/blogs/ stays as it is): hidden posts are
  left out, sticky posts (sticky_rank) come first, then the newest; one card per canonical_id. Each card is an <li>, so
  assets/js/kit-features.js hides a card whose post belongs to a feature that is off. assets/js/vanilla/blog.js does
  the search box and the filters. Notebook posts are the ones converted from _notebooks (their file has _IPYNB_2_).
{%- endcomment -%}
{% include vanilla-page-head.html active="blog" eyebrow="Blog" title="Notes, posts and notebooks." lead="Everything written on this site, newest first. Markdown files and Jupyter notebooks both end up here." %}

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

<div class="ocs__vanilla-toolbar" data-vanilla-blog-tools>
<label class="ocs__vanilla-search">
<svg aria-hidden="true"><use href="#vanilla-i-search"/></svg>
<span class="ocs__vanilla-sr">Search posts</span>
<input type="search" placeholder="Search posts" autocomplete="off" data-vanilla-blog-search>
</label>
<div class="ocs__vanilla-filters" role="group" aria-label="Filter posts" data-vanilla-blog-filters>
<button type="button" data-filter="all" aria-pressed="true">All</button>
<button type="button" data-filter="type:notebook" aria-pressed="false">Notebooks</button>
{%- for c in categories limit: 8 %}
<button type="button" data-filter="cat:{{ c | downcase | escape }}" aria-pressed="false">{{ c | escape }}</button>
{%- endfor %}
</div>
<p class="ocs__vanilla-count" aria-live="polite" data-vanilla-blog-count>{{ posts.size }} posts</p>
</div>

{%- if posts.size > 0 %}
<ul class="ocs__vanilla-posts-grid" data-vanilla-blog-list>
{%- assign seen = '' | split: '' -%}
{%- for post in posts -%}
{%- if seen contains post.canonical_id or post.title contains "_content" -%}{%- continue -%}{%- endif -%}
{%- if post.canonical_id -%}{%- assign seen = seen | push: post.canonical_id -%}{%- endif -%}
{%- if post.path contains "_IPYNB_2_" or post.path contains ".ipynb" -%}{%- assign kind = "notebook" -%}{%- else -%}{%- assign kind = "post" -%}{%- endif %}
<li class="ocs__vanilla-postcard" data-kind="{{ kind }}" data-cats="{{ post.categories | join: '|' | downcase | escape }}" data-text="{{ post.title | append: ' ' | append: post.description | strip_html | downcase | escape }}">
<div class="ocs__vanilla-postcard-cover" aria-hidden="true">{% if post.image %}<img src="{{ post.image | relative_url }}" alt="" loading="lazy">{% endif %}</div>
<div class="ocs__vanilla-postcard-body">
<time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: date_format }}</time>
<h2><a href="{{ post.url | relative_url }}">{{ post.title | escape }}</a></h2>
{%- if post.description %}<p>{{ post.description | strip_html | truncate: 140 }}</p>{% endif %}
<div class="ocs__vanilla-tags">{% if kind == "notebook" %}<span>Notebook</span>{% endif %}{% for c in post.categories limit: 3 %}<span>{{ c | escape }}</span>{% endfor %}</div>
</div>
</li>
{%- endfor %}
</ul>
{%- endif %}
<div class="ocs__vanilla-empty" data-vanilla-blog-empty{% if posts.size > 0 %} hidden{% endif %}>
<h2>Nothing here yet.</h2>
<p>Add a Markdown file to <code>_posts</code> or a notebook to <code>_notebooks</code>, build the site, and it shows up here.</p>
</div>

{% include vanilla-page-foot.html script="blog" %}
