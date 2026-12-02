---
layout: page
title: Login
permalink: /login
search_exclude: true
show_reading_time: false
---
{%- comment -%}
  The site's own sign-in and sign-up page (Business and Education each have theirs: /business/login/ and
  /education/login/; Vanilla has no member accounts, so admins sign in here). Sign-in and sign-up are the OCS Login system (assets/js/login/README.md), started by
  _includes/login/starter.html; after signing in, people go back to the page that sent them, or else to /profile.
  Styles: _sass/open-coding/pages/navigation/authentication/login.scss.
{%- endcomment -%}
<link rel="stylesheet" href="{{ '/assets/css/pages/navigation/authentication/login.css' | relative_url }}">
<br>
<div class="login-container" data-login-root data-home="{{ site.baseurl }}/profile">
    <div class="login-card" data-login-signed-out>
        <h1 id="pythonTitle">User Login</h1>
        <hr>
        <form id="pythonForm" data-login-form="signin" novalidate>
            <div class="form-group">
                <input type="text" id="uid" name="uid" placeholder="GitHub ID" autocomplete="username" required>
            </div>
            <div class="form-group">
                <input type="password" id="password" name="password" placeholder="Password" autocomplete="current-password" required>
            </div>
            <p class="ocs__links" role="status" aria-label="Backends" data-login-status><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="flask">Flask</span><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="spring">Spring</span></p>
            <p class="login-message" id="message" role="status" data-login-message hidden></p>
            <p>
                <button type="submit" class="large primary submit-button">Login</button>
            </p>
        </form>
    </div>
    <div class="signup-card" data-login-signed-out>
        <h1 id="signupTitle">Sign Up</h1>
        <hr>
        <form id="signupForm" data-login-form="signup" novalidate>
            <div class="form-group">
                <input type="text" id="name" name="name" placeholder="Name" autocomplete="name" required>
            </div>
            <div class="form-group">
                <input type="text" id="signupUid" name="uid" placeholder="GitHub ID" autocomplete="username" required>
            </div>
            <div class="form-group">
                <input type="text" id="signupSid" name="sid" placeholder="Student ID" autocomplete="off" required>
            </div>
            <div class="form-group">
                <input type="email" id="signupEmail" name="email" placeholder="Email" autocomplete="email" required>
            </div>
            <div class="form-group">
                <input type="password" id="signupPassword" name="password" placeholder="Password" autocomplete="new-password" required>
            </div>
            <div class="form-group">
                <input type="password" id="confirmPassword" name="confirm" placeholder="Confirm Password" autocomplete="new-password" required>
            </div>
            <p>
                <label class="switch">
                    <span class="toggle">
                        <input type="checkbox" name="kasm" id="kasmNeeded">
                        <span class="slider"></span>
                    </span>
                    <span class="label-text">Kasm Server Needed</span>
                </label>
            </p>
            <p class="ocs__links" role="status" aria-label="Backends" data-login-status><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="flask">Flask</span><span class="ocs__status-pill ocs__status-pill--neutral" data-login-backend="spring">Spring</span></p>
            <p class="login-message" id="signupMessage" role="status" data-login-message hidden></p>
            <p>
                <button type="submit" class="large primary submit-button">Sign Up</button>
            </p>
        </form>
    </div>
    <div class="login-card login-signed-in" data-login-signed-in hidden>
        <h1>You're signed in as <span data-login-who></span>.</h1>
        <hr>
        <p>
            <a class="ocs__btn accent fill" href="{{ site.baseurl }}/profile" data-login-continue>Continue</a>
            <a class="ocs__btn" href="{{ site.baseurl }}/logout">Sign out</a>
        </p>
    </div>
</div>
{% include login/starter.html %}
