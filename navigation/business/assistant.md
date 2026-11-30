---
layout: post
title: Assistant
hide: true
show_reading_time: false
permalink: /business/assistant/
search_exclude: true
---
{% include business-page-head.html active="assistant" eyebrow="Assist" title="AI assistant" lead="Quiet help whenever you need an answer." %}
<section class="ocs__biz-card ocs__biz-chat" id="biz-chat">
<div class="ocs__biz-log" id="biz-log" role="log" aria-live="polite"></div>
<p class="ocs__biz-note" id="biz-note" hidden></p>
<form class="ocs__biz-composer" id="biz-form">
<label class="ocs__biz-sr" for="biz-input">Your message</label>
<textarea id="biz-input" rows="2" maxlength="2000" placeholder="Ask anything&hellip;" required></textarea>
<button class="ocs__pearl-cta" type="submit">Send</button>
</form>
</section>
{% include business-page-foot.html script="assistant" %}
