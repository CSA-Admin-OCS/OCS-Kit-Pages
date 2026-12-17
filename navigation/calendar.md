---
layout: opencs
title: Calendar
permalink: /calendar/
hide: true
---

<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/fullcalendar@5.11.0/main.min.css">
<link rel="stylesheet" href="{{ '/assets/css/kit-calendar.css' | relative_url }}">
<main class="kit-calendar" id="kit-calendar" data-kit="business">
  <header class="kit-calendar-top">
    <div class="kit-calendar-heading">
      <div class="kit-calendar-title-row">
        <h1>Calendar</h1>
        <span class="kit-calendar-kit-badge" id="kit-calendar-kit-badge" hidden></span>
      </div>
      <nav class="kit-calendar-subnav" aria-label="Related calendar pages">
        <a data-feature="business-site" href="{{ '/business-site/' | relative_url }}">Public events</a>
        {% include kit/link.html url="/student/calendar" text="Classroom calendar" %}
      </nav>
    </div>
    <button type="button" class="kit-cal-btn kit-cal-btn--primary" id="kit-calendar-add" hidden>+ Schedule event</button>
  </header>

  <div class="kit-calendar-tools">
    <label class="kit-calendar-control">Calendar <select id="kit-calendar-source"><option value="">All calendars</option></select></label>
    <label class="kit-calendar-control">View <select id="kit-calendar-view">
      <option value="dayGridMonth">Month</option>
      <option value="dayGridWeek">Week</option>
      <option value="listMonth">Agenda</option>
    </select></label>
    <a class="kit-cal-btn kit-cal-btn--ghost" id="kit-calendar-login" href="{{ '/login' | relative_url }}?calendar=shared" hidden>Sign in for shared events</a>
  </div>

  <div class="kit-calendar-legend" id="kit-calendar-legend" aria-label="Filter by calendar source" hidden></div>
  <p id="kit-calendar-status" role="status"></p>
  <div class="kit-calendar-surface">
    <div id="kit-calendar-grid"></div>
  </div>

  <dialog id="kit-calendar-details" aria-labelledby="kit-calendar-detail-title">
    <div class="kit-calendar-dialog-head">
      <div>
        <span class="kit-calendar-source-pill" data-detail="source"></span>
        <h2 id="kit-calendar-detail-title"></h2>
      </div>
      <form method="dialog"><button class="kit-cal-btn kit-cal-btn--ghost" aria-label="Close">Close</button></form>
    </div>
    <dl class="kit-calendar-meta">
      <div><dt>When</dt><dd data-detail="when"></dd></div>
      <div data-detail-row="location" hidden><dt>Location</dt><dd data-detail="location"></dd></div>
      <div data-detail-row="period" hidden><dt>Class</dt><dd data-detail="period"></dd></div>
      <div data-detail-row="description" hidden><dt>Details</dt><dd data-detail="description"></dd></div>
    </dl>
    <p id="kit-calendar-detail-status" role="status"></p>
    <div class="kit-calendar-dialog-actions" id="kit-calendar-detail-actions" hidden>
      <button type="button" class="kit-cal-btn kit-cal-btn--secondary" id="kit-calendar-edit">Edit event</button>
      <button type="button" class="kit-cal-btn kit-cal-btn--danger" id="kit-calendar-delete">Delete event</button>
    </div>
  </dialog>

  <dialog id="kit-calendar-editor" aria-labelledby="kit-calendar-editor-title">
    <div class="kit-calendar-dialog-head">
      <h2 id="kit-calendar-editor-title">Schedule event</h2>
      <button type="button" class="kit-cal-btn kit-cal-btn--ghost" id="kit-calendar-close-x" aria-label="Close">Close</button>
    </div>
    <form id="kit-calendar-form">
      <label>Title <input name="title" maxlength="120" required></label>
      <label>Description <textarea name="description" rows="3" maxlength="1600"></textarea></label>
      <label id="kit-calendar-location-wrap">Location <input name="location" maxlength="160"></label>
      <p class="kit-calendar-hint">Times are in your device’s time zone.</p>
      <div class="kit-calendar-fields">
        <label>Starts <input name="starts" type="datetime-local" required></label>
        <label id="kit-calendar-ends-wrap">Ends <input name="ends" type="datetime-local" required></label>
        <label id="kit-calendar-audience-wrap">Calendar <select name="audience"></select></label>
        <label id="kit-calendar-period-wrap" hidden>Class / Period <select name="period">
          <option value="">All classes</option>
          <option value="CSA">CSA</option>
          <option value="CSP">CSP</option>
          <option value="CSSE">CSSE</option>
        </select></label>
        <label id="kit-calendar-publish" hidden>Publish at (optional) <input name="publish" type="datetime-local" disabled></label>
        <label id="kit-calendar-repeat-wrap">Repeat <select name="repeat">
          <option value="">Does not repeat</option>
          <option value="1">Daily</option>
          <option value="7">Weekly</option>
          <option value="14">Every two weeks</option>
        </select></label>
        <label id="kit-calendar-count" hidden>Occurrences <input name="count" type="number" value="2" min="2" max="52" required disabled></label>
      </div>
      <p id="kit-calendar-save-status" role="status"></p>
      <div class="kit-calendar-dialog-actions">
        <button type="submit" class="kit-cal-btn kit-cal-btn--primary" id="kit-calendar-submit">Schedule</button>
        <button type="button" class="kit-cal-btn kit-cal-btn--ghost" id="kit-calendar-cancel">Cancel</button>
      </div>
    </form>
  </dialog>
</main>
<script src="https://cdn.jsdelivr.net/npm/fullcalendar@5.11.0/main.min.js"></script>
<script type="module" src="{{ '/assets/js/pages/kit-calendar.js' | relative_url }}"></script>
