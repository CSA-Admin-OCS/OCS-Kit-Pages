---
layout: post
title: Profile
hide: true
show_reading_time: false
permalink: /vanilla/profile/
search_exclude: true
---
{%- comment -%}
  The signed-in user's profile card in Vanilla's look, from the Flask backend (GET /api/id), with shortcuts to the full
  profile editor (/profile), Preferences (/dashboard), search, the admin dashboard (Admins only) and sign out. Editing
  stays on /profile, which is unchanged. assets/js/vanilla/profile.js fills it in.
{%- endcomment -%}
{% include vanilla-page-head.html active="profile" eyebrow="Account" title="Your profile." lead="Who you are on this site, and the quickest ways to everything you can change." %}
<div class="ocs__vanilla-profile">
<section class="ocs__vanilla-panel" aria-live="polite" aria-busy="true" data-vanilla-profile>
<div class="ocs__vanilla-skeleton" aria-hidden="true"><i></i><i></i><i></i></div>
<p class="ocs__vanilla-sr">Loading your profile&hellip;</p>
</section>
<nav class="ocs__vanilla-panel" aria-label="Account shortcuts">
<p class="ocs__vanilla-label">Shortcuts</p>
<div class="ocs__vanilla-actions-list">
<a href="{{ site.baseurl }}/profile"><i aria-hidden="true"></i><span>Edit your profile<small>Name, email, picture and password</small></span></a>
<a href="{{ site.baseurl }}/dashboard"><i aria-hidden="true"></i><span>Preferences<small>Theme, accent colour, font and language</small></span></a>
<a href="{{ site.baseurl }}/vanilla/blog/"><i aria-hidden="true"></i><span>The blog<small>Posts and notebooks from this site</small></span></a>
<a href="{{ site.baseurl }}/admin/" data-feature-admin><i aria-hidden="true"></i><span>Admin dashboard<small>Kit, roles, users and features</small></span></a>
<a href="{{ site.baseurl }}/logout?returnTo={{ site.baseurl }}/vanilla/" data-vanilla-signout hidden><i aria-hidden="true"></i><span>Sign out<small>See you soon</small></span></a>
</div>
</nav>
</div>
{% include vanilla-page-foot.html script="profile" %}
