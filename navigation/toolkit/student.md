---
layout: opencs 
title: Student Toolkit
description: 
permalink: /student
---

{%- comment -%}
  Only tools this website has pages for (hall pass, presentation queue and submission buttons
  were dropped: there are no such pages). Buttons hide when their kit feature is off.
{%- endcomment -%}
<div class="toolkit-buttons">
  {%- include kit/url-feature.html url="/student/calendar" %}
  {%- unless kit_off %}
  <a href="{{site.baseurl}}/student/calendar" class="toolkit-button" data-feature="{{ kit_feature }}" data-description="Never lose track of your assignments again with the Slack Integrated Calendar!">
    <img src="{{site.baseurl}}/images/toolkit-nav-buttons/calendar.png" alt="Calendar" />
    <span class="button-name">Calendar</span>
    <div class="description">
      <p>View all slack announcements in one place.</p>
    </div>
  </a>
  {%- endunless %}
</div>

<link rel="stylesheet" href="{{ '/assets/css/pages/navigation/toolkit/student.css' | relative_url }}">