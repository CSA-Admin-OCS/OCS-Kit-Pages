---
layout: page 
title: Sign Up
permalink: /signup
search_exclude: true
---
{%- comment -%}
  A stand-alone sign-up page, linked from the Java toolkit menu. Sign-up is the OCS Login system
  (assets/js/login/README.md), started by _includes/login/starter.html, the same as /login and the kit sign-in pages.
  Styles: _sass/open-coding/pages/navigation/signup.scss.
{%- endcomment -%}

{% include nav/homejava.html %}

<link rel="stylesheet" href="{{ '/assets/css/pages/navigation/signup.css' | relative_url }}">

<div id="login-container" data-login-root data-home="{{ site.baseurl }}/login">
  <div class="signup-card" data-login-signed-out>
    <h1 id="signupTitle">Sign Up</h1>
    <form id="signupForm" data-login-form="signup" novalidate>
      <p>
        <label>
          Name:
          <input type="text" name="name" id="name" autocomplete="name" required>
        </label>
      </p>
      <p>
        <label>
          Github Id:
          <input type="text" name="uid" id="signupUid" autocomplete="username" required>
        </label>
      </p>
      <p>
        <label>
          SID:
          <input type="text" name="sid" id="sid" autocomplete="off" required>
        </label>
      </p>
      <p>
        <label>
          Email:
          <input type="email" name="email" id="email" autocomplete="email" required>
        </label>
      </p>
      <p>
        <label>
          Password:
          <input type="password" name="password" id="signupPassword" autocomplete="new-password" required>
        </label>
      </p>
      <p>
        <label>
          Confirm password:
          <input type="password" name="confirm" id="confirmPassword" autocomplete="new-password" required>
        </label>
      </p>
      <p class="ocs__links" role="status" aria-label="Backends" data-login-status><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="flask">Flask</span><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="spring">Spring</span></p>
      <p class="signup-message" id="signupMessage" role="status" data-login-message hidden></p>
      <p>
        <button type="submit" class="medium filledHighlight primary">Sign Up</button>
      </p>
      <p>Already have an account? <a href="{{ site.baseurl }}/login">Log in</a></p>
    </form>
  </div>
  <div class="signup-card" data-login-signed-in hidden>
    <h1>You're signed in as <span data-login-who></span>.</h1>
    <p><a href="{{ site.baseurl }}/profile" data-login-continue>Continue</a> or <a href="{{ site.baseurl }}/logout">sign out</a>.</p>
  </div>
</div>
{% include login/starter.html %}
