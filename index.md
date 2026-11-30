---
layout: post 
title: Portfolio Home 
hide: true
show_reading_time: false
---
{% comment %}
  The front page. On every kit but Business it is OCS Vanilla, the Portfolio Home and the gateway to the other kits
  (_includes/vanilla-home.html, with the portfolio sections and "OCS in a Kit: Choose a kit"); on the Business kit it
  is the Business home (_includes/business-home.html). business-home.js swaps them when an Admin switches kits.
{% endcomment %}
{% assign build_kit = site.data.kit.kit | default: site.kit.name %}
{% include business-home.html %}
{% include vanilla-home.html %}

<script type="module" src="{{ site.baseurl }}/assets/js/business-home.js"></script>
