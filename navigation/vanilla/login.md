---
layout: post
title: Sign in
hide: true
show_reading_time: false
permalink: /vanilla/login/
search_exclude: true
---
{%- comment -%}
  Vanilla's sign-in and sign-up page. One page, two tabs (#signup opens the second). Sign-in and sign-up are the OCS Login system
  (assets/js/login/), started by _includes/login/starter.html. After signing in, people go back to the page that sent them
  (?returnTo= or the referring page), or else to /vanilla/.
  Styles: _sass/open-coding/vanilla/_auth.scss.
{%- endcomment -%}
{% include vanilla-page-head.html active="login" eyebrow="Account" title="Welcome in." lead="Sign in to your account, or make one in a minute." %}
<div class="ocs__vanilla-auth" data-login-root data-home="{{ site.baseurl }}/vanilla/">
<div class="ocs__vanilla-auth-card">
<div class="ocs__vanilla-auth-tabs" role="tablist" aria-label="Account" data-login-tabs>
<button type="button" role="tab" id="vanilla-tab-signin" aria-controls="vanilla-panel-signin" aria-selected="true" data-login-show="signin">Sign in</button>
<button type="button" role="tab" id="vanilla-tab-signup" aria-controls="vanilla-panel-signup" aria-selected="false" tabindex="-1" data-login-show="signup">Create account</button>
</div>

<div role="tabpanel" id="vanilla-panel-signin" aria-labelledby="vanilla-tab-signin" data-login-panel="signin">
<form class="ocs__vanilla-form" data-login-form="signin" novalidate>
<label class="ocs__vanilla-field">Username<input type="text" name="uid" autocomplete="username" required minlength="2"></label>
<label class="ocs__vanilla-field">Password<input type="password" name="password" autocomplete="current-password" required></label>
<p class="ocs__links" role="status" aria-label="Backends" data-login-status><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="flask">Flask</span><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="spring">Spring</span></p>
<p class="ocs__vanilla-form-msg" role="status" data-login-message hidden></p>
<button type="submit" class="ocs__vanilla-btn ocs__vanilla-btn--accent">Sign in</button>
</form>
</div>

<div role="tabpanel" id="vanilla-panel-signup" aria-labelledby="vanilla-tab-signup" data-login-panel="signup" hidden>
<form class="ocs__vanilla-form" data-login-form="signup" novalidate>
<label class="ocs__vanilla-field">Your name<input type="text" name="name" autocomplete="name" required minlength="2"></label>
<label class="ocs__vanilla-field">Username<input type="text" name="uid" autocomplete="username" required minlength="2"><small>This server checks it against GitHub, so use your GitHub username.</small></label>
<label class="ocs__vanilla-field">Email<input type="email" name="email" autocomplete="email" required></label>
<label class="ocs__vanilla-field">Password<input type="password" name="password" autocomplete="new-password" required></label>
<label class="ocs__vanilla-field">Confirm password<input type="password" name="confirm" autocomplete="new-password" required></label>
<p class="ocs__links" role="status" aria-label="Backends" data-login-status><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="flask">Flask</span><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="spring">Spring</span></p>
<p class="ocs__vanilla-form-msg" role="status" data-login-message hidden></p>
<button type="submit" class="ocs__vanilla-btn ocs__vanilla-btn--accent">Create account</button>
</form>
</div>

<div class="ocs__vanilla-auth-done" data-login-signed-in hidden>
<h2>You're signed in as <span data-login-who></span>.</h2>
<div class="ocs__vanilla-cta-row">
<a class="ocs__vanilla-btn ocs__vanilla-btn--accent" href="{{ site.baseurl }}/vanilla/" data-login-continue>Continue</a>
<a class="ocs__vanilla-btn" href="{{ site.baseurl }}/logout?returnTo={{ site.baseurl }}/vanilla/login/">Sign out</a>
</div>
</div>
</div>
</div>
{% include vanilla-page-foot.html %}
{% include login/starter.html %}
