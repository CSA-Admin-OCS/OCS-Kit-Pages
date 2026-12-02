---
layout: post
title: Analytics
hide: true
show_reading_time: false
permalink: /business/analytics/
search_exclude: true
---
{% include business-page-head.html wide="true" active="analytics" eyebrow="Measure" title="Analytics" lead="See how the site is used, at a glance." %}
<div class="ocs__biz-range" id="range" role="group" aria-label="Time range">
<button type="button" class="ocs__biz-chip" data-days="7">7 days</button>
<button type="button" class="ocs__biz-chip" data-days="14">14 days</button>
<button type="button" class="ocs__biz-chip" data-days="30">30 days</button>
</div>
<p class="ocs__biz-note" id="biz-note" hidden></p>
<div id="stats" hidden>
<section class="ocs__biz-tiles" id="tiles"></section>
<section class="ocs__biz-card"><h2 class="ocs__biz-h2">Page views each day</h2><div id="chart"></div></section>
<div class="ocs__biz-two">
<section class="ocs__biz-card"><h2 class="ocs__biz-h2">Most opened pages</h2><ol class="ocs__biz-bars" id="pages"></ol></section>
<section class="ocs__biz-card"><h2 class="ocs__biz-h2">Most active people</h2><ol class="ocs__biz-bars" id="people"></ol></section>
</div>
<p class="ocs__biz-muted">Counts pages opened by signed-in people. Only the page and the person are kept.</p>
</div>
{% include business-page-foot.html script="analytics" %}
