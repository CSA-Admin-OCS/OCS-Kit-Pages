---
layout: post
title: AI assistant
description: Quiet help whenever you need an answer.
hide: true
show_reading_time: false
permalink: /business/assistant/
search_exclude: true
look: business
---
<!-- markdownlint-disable MD033 MD046 -->

<div id="business-app" markdown="1">

## Conversation

> The conversation stays on this page. Press Enter to send, Shift+Enter for a new line.

<div id="biz-log" role="log" aria-live="polite"></div>

<p class="ocs__callout" id="biz-note" hidden></p>

<form id="biz-form">
    <div class="ocs__field">
        <label class="ocs__label" for="biz-input">Your message</label>
        <textarea class="ocs__input" id="biz-input" rows="2" maxlength="2000" placeholder="Ask anything&hellip;" required></textarea>
    </div>
    <div class="ocs__links">
        <button class="ocs__btn accent fill" type="submit">Send</button>
    </div>
</form>

</div>

<!-- markdownlint-enable MD033 MD046 -->

{% include business-page-scripts.html script="assistant" %}
