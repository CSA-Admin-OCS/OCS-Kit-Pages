---
layout: post
title: Calendar
hide: true
show_reading_time: false
permalink: /business/calendar/
search_exclude: true
---
{% include business-page-head.html wide="true" active="calendar" eyebrow="Plan" title="Calendar" lead="Dates and schedules for everyone you work with." %}
<section class="ocs__biz-card ocs__biz-cal" id="cal">
<div class="ocs__biz-cal-bar">
<button type="button" class="ocs__biz-iconbtn" data-cal-prev aria-label="Previous month">&#8249;</button>
<h2 class="ocs__biz-cal-title" id="cal-title" aria-live="polite"></h2>
<button type="button" class="ocs__biz-iconbtn" data-cal-next aria-label="Next month">&#8250;</button>
<button type="button" class="ocs__pearl-outline" data-cal-today>Today</button>
</div>
<div class="ocs__biz-cal-grid" id="cal-grid"></div>
</section>
<p class="ocs__biz-note" id="biz-note" hidden></p>
<section class="ocs__biz-card" id="cal-panel" hidden>
<h2 class="ocs__biz-h2" id="cal-day"></h2>
<div class="ocs__biz-events" id="cal-events"></div>
<form class="ocs__biz-form" id="cal-form">
<h3 class="ocs__biz-h3" id="cal-form-title">New event</h3>
<label class="ocs__biz-field">Title<input type="text" id="cal-title-in" maxlength="120" required></label>
<div class="ocs__biz-row">
<label class="ocs__biz-field is-date">Date<input type="date" id="cal-date" required></label>
<label class="ocs__biz-field">From<input type="time" id="cal-from"></label>
<label class="ocs__biz-field">To<input type="time" id="cal-to"></label>
</div>
<label class="ocs__biz-check"><input type="checkbox" id="cal-allday"> All day</label>
<label class="ocs__biz-field">Where<input type="text" id="cal-place" maxlength="120"></label>
<label class="ocs__biz-field">Notes<textarea id="cal-notes" rows="3" maxlength="2000"></textarea></label>
<div class="ocs__biz-actions">
<button class="ocs__pearl-cta" type="submit" id="cal-save">Add event</button>
<button class="ocs__pearl-outline" type="button" id="cal-cancel" hidden>Cancel</button>
<button class="ocs__biz-link" type="button" id="cal-delete" hidden>Delete</button>
</div>
</form>
</section>
{% include business-page-foot.html script="calendar" %}
