---
layout: post
title: Log in
hide: true
show_reading_time: false
permalink: /education/login/
search_exclude: true
---
{%- comment -%}
  The Education site's log-in and create-account page, in the home page's dark look. Two tabs (#signup or ?email= opens
  the second, which is where the home page's "start with your email" boxes send people). Sign-in and sign-up are the
  OCS Login system (assets/js/login/), on Flask and Spring; afterwards people go back to the page that sent them, or else
  to /education/, which then greets them and points them at their toolkit. Styles: _sass/open-coding/education/_page.scss.
{%- endcomment -%}
{% include education/page-head.html eyebrow="Account" title="Log in to your class" lead="Students and teachers use the same account across every lesson, game and tool." %}
<div class="edu-auth" data-login-root data-home="{{ site.baseurl }}/education/">
<section class="edu-sheet">
<div class="edu-tabs" role="tablist" aria-label="Account" data-login-tabs>
<button type="button" role="tab" id="edu-tab-signin" aria-controls="edu-panel-signin" aria-selected="true" data-login-show="signin">Log in</button>
<button type="button" role="tab" id="edu-tab-signup" aria-controls="edu-panel-signup" aria-selected="false" tabindex="-1" data-login-show="signup">Create account</button>
</div>
<div role="tabpanel" id="edu-panel-signin" aria-labelledby="edu-tab-signin" data-login-panel="signin">
<form class="edu-form" data-login-form="signin" novalidate>
<label class="edu-field">GitHub username<input type="text" name="uid" autocomplete="username" required minlength="2"></label>
<label class="edu-field">Password<input type="password" name="password" autocomplete="current-password" required></label>
<p class="ocs__links" role="status" aria-label="Backends" data-login-status><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="flask">Flask</span><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="spring">Spring</span></p>
<p class="edu-msg" role="status" data-login-message hidden></p>
<button type="submit" class="edu-btn edu-btn--primary">Log in</button>
</form>
</div>
<div role="tabpanel" id="edu-panel-signup" aria-labelledby="edu-tab-signup" data-login-panel="signup" hidden>
<form class="edu-form" data-login-form="signup" novalidate>
<label class="edu-field">Your name<input type="text" name="name" autocomplete="name" required minlength="2"></label>
<label class="edu-field">GitHub username<input type="text" name="uid" autocomplete="username" required minlength="2"><small>Your code and lessons are tied to your GitHub account.</small></label>
<label class="edu-field">School email<input type="email" name="email" autocomplete="email" required></label>
<label class="edu-field">Student ID<input type="text" name="sid" inputmode="numeric" autocomplete="off"><small>If your school gave you one. Teachers can leave this blank.</small></label>
<label class="edu-field">Password<input type="password" name="password" autocomplete="new-password" required></label>
<label class="edu-field">Confirm password<input type="password" name="confirm" autocomplete="new-password" required></label>
<p class="ocs__links" role="status" aria-label="Backends" data-login-status><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="flask">Flask</span><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="spring">Spring</span></p>
<p class="edu-msg" role="status" data-login-message hidden></p>
<button type="submit" class="edu-btn edu-btn--primary">Create account</button>
</form>
</div>
<div data-login-signed-in hidden>
<h2 class="edu-h3">You're logged in as <span data-login-who></span>.</h2>
<div class="edu-actions">
<a class="edu-btn edu-btn--primary" href="{{ site.baseurl }}/education/" data-login-continue>Continue</a>
<a class="edu-btn edu-btn--ghost" href="{{ site.baseurl }}/logout?returnTo={{ site.baseurl }}/education/login/">Log out</a>
</div>
</div>
</section>
</div>
{% include education/page-foot.html %}
{% include login/starter.html %}
