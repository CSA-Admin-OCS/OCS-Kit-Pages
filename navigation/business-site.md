---
layout: opencs
title: Public site
permalink: /business-site/
hide: true
---

<link rel="stylesheet" href="{{ '/assets/css/business-site.css' | relative_url }}">
<div class="business-site" id="business-site">
  <header class="business-hero">
    <h1 id="business-name">{{ site.kit.school_name | default: site.title | escape }}</h1>
    <p id="business-intro" hidden></p>
  </header>
  <a href="{{ '/calendar/' | relative_url }}">Calendar</a>
  <p id="business-status" role="status">Loading events…</p>
  <section id="business-stream" aria-label="Event announcements" hidden>
    <div class="business-stream-row">
      <div class="business-stream-window" aria-hidden="true"><div id="business-track"></div></div>
      <button type="button" id="business-pause" aria-pressed="false">Pause</button>
    </div>
  </section>
  <section aria-labelledby="business-events-title">
    <h2 id="business-events-title">Upcoming events</h2>
    <div id="business-events" class="business-grid"></div>
  </section>
  <section aria-labelledby="business-gallery-title">
    <h2 id="business-gallery-title">Recent event photos</h2>
    <div id="business-gallery"></div>
  </section>
</div>
<script type="module" src="{{ '/assets/js/pages/business-site/public.js' | relative_url }}"></script>
