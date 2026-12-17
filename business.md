---
layout: post
title: Business
hide: true
show_reading_time: false
permalink: /business/
look: business
---
{% assign build_kit = site.data.kit.kit | default: site.kit.name %}
{% include business-home.html force=true %}

<script type="module" src="{{ site.baseurl }}/assets/js/business-home.js"></script>

[Business JumpStart]({{ '/business/jumpstart/' | relative_url }})
