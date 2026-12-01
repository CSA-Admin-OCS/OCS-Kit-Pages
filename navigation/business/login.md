---
layout: post
title: Sign in
hide: true
show_reading_time: false
permalink: /business/login/
search_exclude: true
---
{%- comment -%}
  The Business site's sign-in and sign-up page: one glass card, two tabs (#signup opens the second). Sign-in and sign-up are
  the OCS Login system (assets/js/login/), on Flask alone as OCS for Business; after signing in, people go back to the
  page that sent them (?returnTo= or the referring page), or else to /business/.
  Styles: _sass/open-coding/business-auth.scss.
{%- endcomment -%}
{% include business-page-head.html active="login" eyebrow="Account" title="Welcome back" lead="Sign in to your organization, or create an account." %}
<div class="ocs__biz-auth" data-login-root data-home="{{ site.baseurl }}/business/">
<section class="ocs__biz-card">
<div class="ocs__biz-tabs" role="tablist" aria-label="Account" data-login-tabs>
<button type="button" role="tab" id="biz-tab-signin" aria-controls="biz-panel-signin" aria-selected="true" data-login-show="signin">Sign in</button>
<button type="button" role="tab" id="biz-tab-signup" aria-controls="biz-panel-signup" aria-selected="false" tabindex="-1" data-login-show="signup">Create account</button>
</div>
<div role="tabpanel" id="biz-panel-signin" aria-labelledby="biz-tab-signin" data-login-panel="signin">
<form class="ocs__biz-form" data-login-form="signin" novalidate>
<label class="ocs__biz-field">Username<input type="text" name="uid" autocomplete="username" required minlength="2"></label>
<label class="ocs__biz-field">Password<input type="password" name="password" autocomplete="current-password" required></label>
<p class="ocs__links" role="status" aria-label="Backends" data-login-status><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="flask">Flask</span><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="spring">Spring</span></p>
<p class="ocs__biz-note" role="status" data-login-message hidden></p>
<div class="ocs__biz-actions"><button class="ocs__pearl-cta" type="submit">Sign in</button></div>
</form>
</div>
<div role="tabpanel" id="biz-panel-signup" aria-labelledby="biz-tab-signup" data-login-panel="signup" hidden>
<form class="ocs__biz-form" data-login-form="signup" novalidate>
<label class="ocs__biz-field">Your name<input type="text" name="name" autocomplete="name" required minlength="2"></label>
<label class="ocs__biz-field">Username<input type="text" name="uid" autocomplete="username" required minlength="2" maxlength="39" pattern="[A-Za-z0-9][A-Za-z0-9._\-]{1,38}"><span class="ocs__biz-hint">Any username: letters, digits, dots, dashes or underscores.</span></label>
<label class="ocs__biz-field">Work email<input type="email" name="email" autocomplete="email" required></label>
<label class="ocs__biz-field">Password<input type="password" name="password" autocomplete="new-password" required></label>
<label class="ocs__biz-field">Confirm password<input type="password" name="confirm" autocomplete="new-password" required></label>
<p class="ocs__links" role="status" aria-label="Backends" data-login-status><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="flask">Flask</span><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="spring">Spring</span></p>
<p class="ocs__biz-note" role="status" data-login-message hidden></p>
<div class="ocs__biz-actions"><button class="ocs__pearl-cta" type="submit">Create account</button></div>
</form>
</div>
<div data-login-signed-in hidden>
<h2 class="ocs__biz-h2">You're signed in as <span data-login-who></span>.</h2>
<div class="ocs__biz-actions">
<a class="ocs__pearl-cta" href="{{ site.baseurl }}/business/" data-login-continue>Continue</a>
<a class="ocs__pearl-outline" href="{{ site.baseurl }}/logout?returnTo={{ site.baseurl }}/business/login/">Sign out</a>
</div>
</div>
</section>
</div>
{% include business-page-foot.html %}
{% include login/starter.html flask_only=true %}
