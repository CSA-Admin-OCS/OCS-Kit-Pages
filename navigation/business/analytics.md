---
layout: post
title: Analytics
description: See how the site is used, at a glance. For managers and admins.
hide: true
show_reading_time: false
permalink: /business/analytics/
search_exclude: true
look: business
---
<!-- markdownlint-disable MD033 MD046 -->

<div id="business-app" markdown="1">

## Time range

> Count the last week, two weeks or month.

<div class="ocs__links" id="range" role="group" aria-label="Time range">
    <button type="button" class="ocs__btn small pill" data-days="7">7 days</button>
    <button type="button" class="ocs__btn small pill" data-days="14">14 days</button>
    <button type="button" class="ocs__btn small pill" data-days="30">30 days</button>
</div>

<p class="ocs__callout" id="biz-note" hidden></p>

<div id="stats" hidden markdown="1">

<div class="ocs__stats" id="tiles"></div>

## Page views each day

> Most recent day first.

<div class="ocs__table-wrap"><table class="ocs__table" id="daily"></table></div>

## Most opened pages

> The pages people opened most.

<div class="ocs__table-wrap"><table class="ocs__table" id="pages"></table></div>

## Most active people

> Who opened the most pages.

<div class="ocs__table-wrap"><table class="ocs__table" id="people"></table></div>

<p class="ocs__callout">Counts pages opened by signed-in people. Only the page and the person are kept.</p>

</div>

</div>

<!-- markdownlint-enable MD033 MD046 -->

{% include business-page-scripts.html script="analytics" %}
