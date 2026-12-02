# Login (from the OCS website)

Sign-up, sign-in, sign-out and "who is signed in" for every page of this site, including all three kit sites.
These files are the OCS website's Login system, copied unchanged from
[`Open-Coding-Society/pages`](https://github.com/Open-Coding-Society/pages/tree/main/_projects/systems/login)
at commit `23090982` (2026-11-22). Don't edit them here: change them upstream and copy them again, so this site
keeps the same login as the OCS website.

| File here | Upstream source | What it is |
| --- | --- | --- |
| `assets/js/login/session.js` | `_projects/systems/login/js/session.js` | `FlaskSession`, `SpringSession`, `createSession` |
| `assets/js/login/backend.js` | `_projects/systems/login/js/backend.js` | `Backend`, `BackendError`, `createBackends` |
| `assets/js/api/logout.js` | `_projects/systems/login/js/logout.js` | `handleLogout(session)` |
| `assets/js/api/passwordRules.js` | `_projects/systems/login/js/password-rules.js` | the password rules and their checklist |
| `assets/js/api/passwordFields.js` | `_projects/systems/login/js/password-fields.js` | Show/Hide and the Caps Lock hint |
| `assets/js/api/login-return.js` | `assets/js/api/login-return.js` | `returnTo`: where to go after signing in |
| `_sass/open-coding/elements/forms/passwordvalidation.scss` | the same path | layout for the password fields |

## What this site adds on top

- **`kit-login-page.js`** (this folder) drives every sign-in page on this site: `/login`, `/signup`,
  `/business/login/` and `/education/login/` (Vanilla has no member accounts). Each page has its own look and the same markup hooks; the script does
  everything through the session above. It takes the place of the OCS website's `login-page.js`, whose sign-up asks
  students to verify with a Poway school Google account.
- **Flask only or Flask + Spring.** `springEnabled` in `assets/js/api/config.js` comes from `kit.spring` in
  `_config.yml` (default `true`). With Spring, sign-in and sign-up use a `SpringSession`; without, a `FlaskSession`.
  The Business kit always uses a `FlaskSession`, as the OCS website describes OCS for Business (Flask only).
- **Coming back to the right page.** Sign-in returns to `?returnTo=`, or else to the page that linked to it
  (`login-return.js`), or else to the kit's home. `/logout?returnTo=/business/` signs out and returns there.
