---
layout: post
title: Events
description: Everything coming up for everyone you work with. Open an event to see every detail.
hide: true
show_reading_time: false
permalink: /business/events/
search_exclude: true
look: business
---
{%- comment -%}
  Events: a card for every upcoming event (See details opens every detail), then the month at a glance, where signed-in
  members add and edit events. assets/js/business/events.js, on the shared assets/js/kit-events/events.js.
{%- endcomment -%}
<!-- markdownlint-disable MD033 MD046 -->

<div id="business-app" markdown="1">

## Upcoming events

> The next six months, soonest first.

<div id="ev-list" aria-live="polite"></div>

## <span id="cal-title" aria-live="polite">This month</span>

> Pick a day to see what is planned. Signed-in members can add and edit events.

<div class="ocs__links">
    <button type="button" class="ocs__btn small" data-cal-prev aria-label="Previous month">&#8249; Previous</button>
    <button type="button" class="ocs__btn small accent" data-cal-today>Today</button>
    <button type="button" class="ocs__btn small" data-cal-next aria-label="Next month">Next &#8250;</button>
</div>

<div class="ocs__table-wrap">
    <table class="ocs__table" id="cal-grid" aria-labelledby="cal-title"></table>
</div>

<p class="ocs__callout" id="biz-note" hidden></p>

<section class="ocs__card" id="cal-panel" hidden>
    <h3 class="ocs__section-title" id="cal-day"></h3>
    <div id="cal-events"></div>
    <form id="cal-form">
        <h3 class="ocs__section-title" id="cal-form-title">New event</h3>
        <div class="ocs__field"><label class="ocs__label" for="cal-title-in">Title</label><input class="ocs__input" type="text" id="cal-title-in" maxlength="120" required></div>
        <div class="ocs__facts">
            <div class="ocs__field"><label class="ocs__label" for="cal-date">Date</label><input class="ocs__input" type="date" id="cal-date" required></div>
            <div class="ocs__field"><label class="ocs__label" for="cal-from">From</label><input class="ocs__input" type="time" id="cal-from"></div>
            <div class="ocs__field"><label class="ocs__label" for="cal-to">To</label><input class="ocs__input" type="time" id="cal-to"></div>
        </div>
        <p><label><input type="checkbox" id="cal-allday"> All day</label></p>
        <div class="ocs__field"><label class="ocs__label" for="cal-place">Where</label><input class="ocs__input" type="text" id="cal-place" maxlength="120"></div>
        <div class="ocs__field"><label class="ocs__label" for="cal-notes">Notes</label><textarea class="ocs__input" id="cal-notes" rows="3" maxlength="2000"></textarea></div>
        <div class="ocs__links">
            <button class="ocs__btn accent fill" type="submit" id="cal-save">Add event</button>
            <button class="ocs__btn" type="button" id="cal-cancel" hidden>Cancel</button>
            <button class="ocs__btn alert-red" type="button" id="cal-delete" hidden>Delete</button>
        </div>
    </form>
</section>

</div>

<!-- markdownlint-enable MD033 MD046 -->

{% include business-page-scripts.html script="events" %}
