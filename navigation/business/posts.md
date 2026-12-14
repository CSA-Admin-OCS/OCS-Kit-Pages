---
layout: post
title: Chat and posts
description: Share updates and talk with your team.
hide: true
show_reading_time: false
permalink: /business/posts/
search_exclude: true
look: business
---
<!-- markdownlint-disable MD033 MD046 -->

<div id="business-app" markdown="1">

<section class="ocs__card" id="biz-compose" hidden>
    <form id="biz-post-form">
        <div class="ocs__field">
            <label class="ocs__label" for="biz-post-input">New post</label>
            <textarea class="ocs__input" id="biz-post-input" rows="3" maxlength="280" placeholder="What is happening?" required></textarea>
            <small><span id="biz-count">280</span> characters left</small>
        </div>
        <div class="ocs__links">
            <button class="ocs__btn accent fill" type="submit">Post</button>
        </div>
    </form>
</section>

## Feed

> The newest posts first.

<p class="ocs__callout" id="biz-note" hidden></p>

<div id="biz-feed" aria-live="polite"></div>

</div>

<!-- markdownlint-enable MD033 MD046 -->

{% include business-page-scripts.html script="posts" %}
