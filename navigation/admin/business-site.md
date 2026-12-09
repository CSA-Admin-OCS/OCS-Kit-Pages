---
layout: opencs
title: Edit public site
permalink: /admin/business-site/
hide: true
search_exclude: true
---

<link rel="stylesheet" href="{{ '/assets/css/business-site.css' | relative_url }}">
<section class="business-site">
  <h1>Edit public site</h1>
  <a href="{{ '/business-site/' | relative_url }}">View public site</a>
  <a href="{{ '/calendar/' | relative_url }}">Calendar</a>
  <p id="business-editor-status" role="status">Checking access…</p>
  <a id="business-editor-login" href="{{ '/login' | relative_url }}" hidden>Sign in</a>
  <form id="business-editor" hidden>
    <fieldset>
      <legend>Site appearance</legend>
      <label>Site name <input name="name" required maxlength="100"></label>
      <label>Introduction <textarea name="intro" maxlength="1200"></textarea></label>
      <label>Accent color <input name="accent" type="color"></label>
      <label><input name="ticker" type="checkbox"> Animate event announcements</label>
    </fieldset>
    <h2>Events</h2>
    <p>Times use your device’s time zone. Leave “Show from” blank to publish immediately. Photos appear for 90 days after a published event ends.</p>
    <div id="business-event-editor"></div>
    <button type="button" id="business-add-event">Add event</button>
    <button type="submit">Save changes</button>
  </form>
</section>

<template id="business-event-template">
  <fieldset class="business-event-editor">
    <legend>Event</legend>
    <label>Title <input data-field="title" maxlength="120" required></label>
    <label>Description <textarea data-field="description" maxlength="1600"></textarea></label>
    <label>Location <input data-field="location" maxlength="160"></label>
    <div class="business-dates">
      <label>Starts <input data-field="starts" type="datetime-local" step="1" required></label>
      <label>Ends <input data-field="ends" type="datetime-local" step="1" required></label>
      <label>Show from <input data-field="publish" type="datetime-local" step="1"></label>
    </div>
    <label><input data-field="published" type="checkbox"> Publish this event</label>
    <label><input data-field="shared" type="checkbox"> Show on the signed-in shared calendar</label>
    <div class="business-photos"></div>
    <button type="button" data-action="add-photo">Add photo</button>
    <button type="button" data-action="remove-event">Remove event</button>
  </fieldset>
</template>

<template id="business-photo-template">
  <div class="business-photo-editor">
    <label>Public HTTPS image URL <input data-photo="url" type="url" maxlength="2048" required></label>
    <label>Image description <input data-photo="alt" maxlength="180" required></label>
    <button type="button" data-action="remove-photo">Remove photo</button>
  </div>
</template>
<script type="module" src="{{ '/assets/js/pages/business-site/editor.js' | relative_url }}"></script>
