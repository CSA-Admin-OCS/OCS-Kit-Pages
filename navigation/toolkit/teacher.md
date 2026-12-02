---
layout: post
title: Teacher Toolkit
description:
permalink: /teacher
menu: nav/homejava.html
show_reading_time: false
---

{%- comment -%}
  Student tracking lives in the Analytics Dashboard; the card hides when analytics is off.
{%- endcomment -%}
<div class="container">
    {%- include kit/url-feature.html url="/analytics-dashboard" %}
    {%- unless kit_off %}
    <div class="student-management glowOnHover" data-feature="{{ kit_feature }}"
        onclick="location.href='{{site.baseurl}}/analytics-dashboard';" style="cursor: pointer;">
        <div class="student-management-image">
            <img src="{{site.baseurl}}/images/toolkit-nav-buttons/studentmanagement.png" alt="student-management" />
        </div>
        <div class="student-management-details">
            <h3>Student Management</h3>
            <p>The Analytics Dashboard lets you:</p>
            <ul>
                <li>View students' GitHub activity: commits, issues and pull requests</li>
                <li>Track the progress of each student</li>
                <li>See predicted grades based on real contributions</li>
                <li>Follow skill growth over time</li>
            </ul>
        </div>
    </div>
    {%- endunless %}
</div>

<link rel="stylesheet" href="{{ '/assets/css/pages/navigation/toolkit/teacher.css' | relative_url }}">
