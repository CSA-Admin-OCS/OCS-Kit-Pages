---
layout: post
title: Events
hide: true
show_reading_time: false
permalink: /education/events/
search_exclude: true
---
{%- comment -%}
  The Education site's Events page, in the home page's dark look: a card for every upcoming event (click one for every
  detail), and a form where signed-in teachers and students add one. It reads the same events as the Business site
  (the Flask events API, the "calendar" feature). assets/js/education/events.js, on the shared assets/js/kit-events/events.js.
  Styles: _sass/open-coding/education/_page.scss.
{%- endcomment -%}
{% include education/page-head.html eyebrow="Plan" title="Events" lead="Class events, deadlines and school dates in one place. Click an event to see every detail." %}
<section class="edu-sheet edu-ev" aria-labelledby="edu-ev-upcoming">
<div class="edu-ev__bar">
<h2 class="edu-h3" id="edu-ev-upcoming">Upcoming events</h2>
<button type="button" class="edu-btn edu-btn--primary" data-ev-new hidden>Add an event</button>
</div>
<p class="edu-msg" role="status" data-ev-msg hidden></p>
<div class="edu-ev-list" data-ev-list aria-live="polite"></div>
</section>

<section class="edu-sheet edu-ev edu-ev--form" data-ev-panel hidden aria-labelledby="edu-ev-form-title">
<h2 class="edu-h3" id="edu-ev-form-title" data-ev-form-title>New event</h2>
<form class="edu-form" data-ev-form>
<label class="edu-field">Title<input type="text" name="title" maxlength="120" required></label>
<div class="edu-ev__row">
<label class="edu-field">Date<input type="date" name="date" required></label>
<label class="edu-field">From<input type="time" name="from"></label>
<label class="edu-field">To<input type="time" name="to"></label>
</div>
<label class="edu-ev__check"><input type="checkbox" name="allday"> All day</label>
<label class="edu-field">Where<input type="text" name="place" maxlength="120"></label>
<label class="edu-field">Details<textarea name="notes" rows="4" maxlength="2000"></textarea></label>
<div class="edu-actions">
<button type="submit" class="edu-btn edu-btn--primary" data-ev-save>Add event</button>
<button type="button" class="edu-btn edu-btn--slate" data-ev-cancel>Cancel</button>
<button type="button" class="edu-btn edu-btn--ghost" data-ev-delete hidden>Delete</button>
</div>
</form>
</section>
{% include education/page-foot.html script="events" %}
