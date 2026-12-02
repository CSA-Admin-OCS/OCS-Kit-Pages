---
layout: post
title: Posts
hide: true
show_reading_time: false
permalink: /business/posts/
search_exclude: true
---
{% include business-page-head.html active="posts" eyebrow="Connect" title="Chat and posts" lead="Share updates and talk with your team." %}
<section class="ocs__biz-card" id="biz-compose" hidden>
<form class="ocs__biz-composer" id="biz-post-form">
<label class="ocs__biz-sr" for="biz-post-input">New post</label>
<textarea id="biz-post-input" rows="3" maxlength="280" placeholder="What is happening?" required></textarea>
<div class="ocs__biz-composer-row">
<span class="ocs__biz-muted" id="biz-count">280</span>
<button class="ocs__pearl-cta" type="submit">Post</button>
</div>
</form>
</section>
<p class="ocs__biz-note" id="biz-note" hidden></p>
<section class="ocs__biz-feed" id="biz-feed" aria-live="polite"></section>
{% include business-page-foot.html script="posts" %}
