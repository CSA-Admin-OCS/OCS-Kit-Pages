---
layout: post
title: Welcome back
description: Sign in to your organization, or create an account.
hide: true
show_reading_time: false
permalink: /business/login/
search_exclude: true
look: business
---
{%- comment -%}
  The Business site's sign-in and sign-up page: two tabs (#signup opens the second), as ocs__btn pills whose chosen one is
  accent fill (data-login-on). Sign-in and sign-up are the OCS Login system (assets/js/login/), on Flask alone as OCS for
  Business; after signing in, people go back to the page that sent them (?returnTo= or the referring page), or else to /business/.
{%- endcomment -%}
<!-- markdownlint-disable MD033 MD046 -->

<div id="business-app" data-login-root data-home="{{ site.baseurl }}/business/">

<div class="ocs__links" role="tablist" aria-label="Account" data-login-tabs>
    <button type="button" class="ocs__btn pill accent fill" role="tab" id="biz-tab-signin" aria-controls="biz-panel-signin" aria-selected="true" data-login-show="signin" data-login-on="accent fill">Sign in</button>
    <button type="button" class="ocs__btn pill" role="tab" id="biz-tab-signup" aria-controls="biz-panel-signup" aria-selected="false" tabindex="-1" data-login-show="signup" data-login-on="accent fill">Create account</button>
</div>

<section class="ocs__card" role="tabpanel" id="biz-panel-signin" aria-labelledby="biz-tab-signin" data-login-panel="signin">
    <form data-login-form="signin" novalidate>
        <div class="ocs__field"><label class="ocs__label" for="biz-in-uid">Username</label><input class="ocs__input" id="biz-in-uid" type="text" name="uid" autocomplete="username" required minlength="2"></div>
        <div class="ocs__field"><label class="ocs__label" for="biz-in-password">Password</label><input class="ocs__input" id="biz-in-password" type="password" name="password" autocomplete="current-password" required></div>
        <p class="ocs__links" role="status" aria-label="Backends" data-login-status><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="flask">Flask</span><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="spring">Spring</span></p>
        <p class="ocs__callout" role="status" data-login-message hidden></p>
        <div class="ocs__links"><button class="ocs__btn accent fill" type="submit">Sign in</button></div>
    </form>
</section>

<section class="ocs__card" role="tabpanel" id="biz-panel-signup" aria-labelledby="biz-tab-signup" data-login-panel="signup" hidden>
    <form data-login-form="signup" novalidate>
        <div class="ocs__field"><label class="ocs__label" for="biz-up-name">Your name</label><input class="ocs__input" id="biz-up-name" type="text" name="name" autocomplete="name" required minlength="2"></div>
        <div class="ocs__field"><label class="ocs__label" for="biz-up-uid">Username</label><input class="ocs__input" id="biz-up-uid" type="text" name="uid" autocomplete="username" required minlength="2" maxlength="39" pattern="[A-Za-z0-9][A-Za-z0-9._\-]{1,38}"><small>Any username: letters, digits, dots, dashes or underscores.</small></div>
        <div class="ocs__field"><label class="ocs__label" for="biz-up-email">Work email</label><input class="ocs__input" id="biz-up-email" type="email" name="email" autocomplete="email" required></div>
        <div class="ocs__field"><label class="ocs__label" for="biz-up-password">Password</label><input class="ocs__input" id="biz-up-password" type="password" name="password" autocomplete="new-password" required></div>
        <div class="ocs__field"><label class="ocs__label" for="biz-up-confirm">Confirm password</label><input class="ocs__input" id="biz-up-confirm" type="password" name="confirm" autocomplete="new-password" required></div>
        <p class="ocs__links" role="status" aria-label="Backends" data-login-status><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="flask">Flask</span><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="spring">Spring</span></p>
        <p class="ocs__callout" role="status" data-login-message hidden></p>
        <div class="ocs__links"><button class="ocs__btn accent fill" type="submit">Create account</button></div>
    </form>
</section>

<section class="ocs__card" data-login-signed-in hidden>
    <h3>You're signed in as <span data-login-who></span>.</h3>
    <div class="ocs__links">
        <a class="ocs__btn accent fill" href="{{ site.baseurl }}/business/" data-login-continue>Continue</a>
        <a class="ocs__btn" href="{{ site.baseurl }}/logout?returnTo={{ site.baseurl }}/business/login/">Sign out</a>
    </div>
</section>

</div>

<!-- markdownlint-enable MD033 MD046 -->

{% include business-page-scripts.html %}
{% include login/starter.html flask_only=true %}
