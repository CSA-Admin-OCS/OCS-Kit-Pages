---
layout: opencs
title: Logout
permalink: /logout
search_exclude: True
---

<script type="module">
    // Signs out through the OCS Login session (assets/js/login/README.md): Flask, and Spring on a site that has it.
    import { baseurl, pythonURI, javaURI, fetchOptions, springEnabled } from '{{site.baseurl}}/assets/js/api/config.js';
    import { createBackends } from '{{site.baseurl}}/assets/js/login/backend.js';
    import { createSession } from '{{site.baseurl}}/assets/js/login/session.js';
    import { handleLogout } from '{{site.baseurl}}/assets/js/api/logout.js';
    import { safeReturnPath } from '{{site.baseurl}}/assets/js/api/login-return.js';
    await handleLogout(createSession(createBackends({ pythonURI, javaURI, fetchOptions, springEnabled })));
    // A kit's Sign out comes back to that kit (?returnTo=/business/); anything else goes to the login page.
    const back = safeReturnPath(new URLSearchParams(location.search).get('returnTo'), location.origin, baseurl);
    window.location.href = back || "{{site.baseurl}}/login";
</script>
