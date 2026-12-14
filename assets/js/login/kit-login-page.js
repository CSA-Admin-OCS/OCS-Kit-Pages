// The sign-in page script for this site: /login, /signup and each kit's own sign-in page
// (/business/login/, /education/login/; Vanilla has no member accounts). Every page keeps its own look and shares these markup hooks; everything it does
// goes through the OCS Login session (session.js), the same FlaskSession or SpringSession the OCS website uses.
// Like the OCS website's login-page.js, it imports nothing: the page's starter passes in the session and helpers.
//
// Markup hooks:
//   [data-login-root data-home="/business/"]   the page; data-home is where to go when there is no return path
//   [data-login-tabs] [data-login-show="signin|signup"]   tab buttons (role="tab"), each aria-controls its panel
//   [data-login-panel="signin|signup"]                     the panels (role="tabpanel")
//   form[data-login-form="signin|signup"]                  inputs named uid, password, and for sign-up name, email,
//                                                          confirm, and optionally sid and a kasm checkbox
//   [data-login-message]                                   in each form: where results and errors are written
//   [data-login-status] [data-login-backend="flask|spring"]  in each form: one status per backend, as the OCS
//                                                          website's sign-up shows them (⏳ waiting, ✅ done,
//                                                          ❌ failed); Spring's is hidden on a Flask-only kit
//   [data-login-signed-in]                                 shown instead of the forms when someone is signed in, with
//                                                          [data-login-who] (their name) and [data-login-continue];
//                                                          the tabs, the panels and [data-login-signed-out] are hidden
// The tabs follow #signup; ?email= opens sign-up with the email filled in (the Education home's email boxes).
// After signing in: ?returnTo=, else the page that linked here (login-return.js), else data-home.
export function startKitLoginPage({
    root, session, baseurl, loginReturnPath, pythonURI, javaURI,
    attachPasswordChecklist, meetsSpringPasswordRules, SPRING_PASSWORD_RULES,
}) {
    if (!root) return;
    const home = root.dataset.home || `${baseurl}/`;
    const here = location.pathname;
    // Never "return" to a sign-in page (this one after a reload, or another kit's).
    const back = loginReturnPath(location.href, document.referrer, baseurl);
    const returnPath = back && !/\/login\/?$/.test(back.split(/[?#]/)[0]) && back.split(/[?#]/)[0] !== here ? back : null;
    const destination = returnPath || home;

    const signinForm = root.querySelector('form[data-login-form="signin"]');
    const signupForm = root.querySelector('form[data-login-form="signup"]');
    const show = startTabs(root);

    // ---------------------------------------------------------------- messages and busy buttons

    function say(form, text, kind, ...extra) {
        const box = form && form.querySelector('[data-login-message]');
        if (!box) return;
        box.replaceChildren(text, ...extra);
        box.dataset.kind = kind || '';
        box.hidden = !text && !extra.length;
    }
    function busy(form, on, label) {
        const button = form.querySelector('[type="submit"]');
        form.setAttribute('aria-busy', String(on));
        if (!button) return;
        if (!button.dataset.label) button.dataset.label = button.textContent;
        button.disabled = on;
        button.textContent = on ? label : button.dataset.label;
    }
    function link(href, label) {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = label;
        return a;
    }
    function values(form) {
        const out = {};
        new FormData(form).forEach((value, key) => { out[key] = String(value).trim(); });
        return out;
    }

    // ---------------------------------------------------------------- Flask and Spring, each with its status

    // A Flask-only kit (FlaskSession) has no Spring account, so its Spring status is not shown at all.
    root.querySelectorAll('[data-login-backend="spring"]').forEach((pill) => { pill.hidden = !session.usesSpring; });
    const NAMES = { flask: 'Flask', spring: 'Spring' };
    const ICONS = { pending: '⏳', good: '✅', bad: '❌' };
    const PILLS = { idle: 'neutral', pending: 'neutral', good: 'good', bad: 'bad' };
    function status(form, backend, state, note) {
        const pill = form && form.querySelector(`[data-login-backend="${backend}"]`);
        if (!pill) return;
        pill.className = `ocs__status-pill ocs__status-pill--${PILLS[state]}`;
        pill.dataset.state = state;
        pill.textContent = `${ICONS[state] ? `${ICONS[state]} ` : ''}${NAMES[backend]}${note ? `: ${note}` : ''}`;
    }
    function reset(form) { ['flask', 'spring'].forEach((backend) => status(form, backend, 'idle')); }
    const why = (error) => (!error || error.status === 0 ? 'not reachable' : `error ${error.status}`);

    // The session rejects with a BackendError: status 0 when no answer came back at all.
    function signInError(error) {
        if (!error || error.status === 0) return `Flask could not be reached${pythonURI ? ` at ${pythonURI}` : ''}. Start the Flask backend, then try again.`;
        const said = error.body && typeof error.body.message === 'string' ? error.body.message : '';
        if (error.status === 401) return "That username and password don't match.";
        if (error.status === 403) return said || 'This account cannot sign in right now.';
        return said || `Signing in failed (error ${error.status}).`;
    }
    function signUpError(error) {
        if (!error || error.status === 0) return `Flask could not be reached${pythonURI ? ` at ${pythonURI}` : ''}. Start the Flask backend, then try again.`;
        return error.message || `Creating the account failed (error ${error.status}).`;
    }

    // ---------------------------------------------------------------- sign in

    if (signinForm) signinForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (!signinForm.checkValidity()) { signinForm.reportValidity(); return; }
        const { uid, password } = values(signinForm);
        say(signinForm, '');
        busy(signinForm, true, 'Signing in…');
        status(signinForm, 'flask', 'pending');
        if (session.usesSpring) status(signinForm, 'spring', 'pending');
        try {
            const { flask, spring } = await session.signIn(uid, password);
            const guest = flask && flask.user && flask.user.limited;
            status(signinForm, 'flask', 'good', 'signed in');
            if (session.usesSpring) status(signinForm, 'spring', spring === false ? 'bad' : 'good', spring === false ? `not signed in${javaURI ? ` (${javaURI})` : ''}` : 'signed in');
            // Flask accepted, Spring refused: the navbar would say signed in while every Spring feature answers
            // 401, so say so (as the OCS website's /login does) and let them carry on.
            if (session.usesSpring && spring === false && !guest) {
                busy(signinForm, false);
                say(signinForm,
                    'Signed in, but the Spring server did not accept this login, so features that use Spring ' +
                    '(calendar, messages, announcements) will not work until it does. Your Spring password may differ. ',
                    'warn', link(destination, 'Continue anyway'));
                return;
            }
            say(signinForm, 'Signed in. Taking you back…', 'good');
            location.assign(destination);
        } catch (error) {
            busy(signinForm, false);
            status(signinForm, 'flask', 'bad', error && error.status === 401 ? 'wrong username or password' : why(error));
            status(signinForm, 'spring', 'idle');          // Flask refused, so whatever Spring said does not count
            say(signinForm, signInError(error), 'bad');
        }
    });

    // ---------------------------------------------------------------- sign up

    if (signupForm) {
        const password = signupForm.querySelector('[name="password"]');
        if (password) attachPasswordChecklist(password);

        signupForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (!signupForm.checkValidity()) { signupForm.reportValidity(); return; }
            const f = values(signupForm);
            if (!meetsSpringPasswordRules(f.password)) { say(signupForm, SPRING_PASSWORD_RULES, 'bad'); return; }
            if ('confirm' in f && f.confirm !== f.password) { say(signupForm, 'The two passwords do not match.', 'bad'); return; }

            const account = { name: f.name, uid: f.uid, email: f.email, password: f.password };
            if (f.sid) account.sid = f.sid;
            // /login's "Kasm Server Needed" switch (a checkbox named kasm), under both spellings the backends read
            if (signupForm.querySelector('[name="kasm"]')) {
                account.kasmServerNeeded = f.kasm === 'on';
                account.kasm_server_needed = f.kasm === 'on';
            }
            say(signupForm, '');
            busy(signupForm, true, 'Creating your account…');
            reset(signupForm);
            status(signupForm, 'flask', 'pending');
            const springToo = session.createsSpringAccount(account);
            if (springToo) status(signupForm, 'spring', 'pending');
            try {
                const { spring } = await session.signUp(account);   // rejects only when Flask refuses
                status(signupForm, 'flask', 'good', 'account created');
                const springResult = spring ? await spring : { created: true };
                if (springToo) status(signupForm, 'spring', springResult.created ? 'good' : 'bad', springResult.created ? 'account created' : (springResult.error || 'not created'));
                busy(signupForm, false);
                signupForm.reset();
                const springNote = springResult.created ? '' : ` Spring did not create its copy${springResult.error ? `: ${springResult.error}` : ''}, so features that use Spring may not work until it does.`;
                if (!signinForm) {                                 // a sign-up-only page (/signup): say so right here
                    say(signupForm, `Your account is ready.${springNote} `, springResult.created ? 'good' : 'warn', link(home, 'Sign in'));
                    return;
                }
                show('signin');
                if (signinForm) {
                    signinForm.querySelector('[name="uid"]').value = account.uid;
                    // the sign-up's result stays in view on the sign-in tab
                    status(signinForm, 'flask', 'good', 'account created');
                    if (springToo) status(signinForm, 'spring', springResult.created ? 'good' : 'bad', springResult.created ? 'account created' : 'not created');
                    if (springResult.created) say(signinForm, 'Your account is ready. Sign in to continue.', 'good');
                    else say(signinForm, `Your account is ready, but Spring did not create its copy${springResult.error ? `: ${springResult.error}` : ''}. ` +
                        'Features that use Spring may not work until it does. Sign in to continue.', 'warn');
                }
            } catch (error) {
                busy(signupForm, false);
                status(signupForm, 'flask', 'bad', why(error));
                if (springToo) status(signupForm, 'spring', 'idle', 'not tried');   // Spring only follows a Flask account
                say(signupForm, signUpError(error), 'bad');
            }
        });
    }

    // ---------------------------------------------------------------- already signed in

    session.currentUser().then((user) => {
        const box = root.querySelector('[data-login-signed-in]');
        if (!user || !box) return;
        const who = box.querySelector('[data-login-who]');
        if (who) who.textContent = user.name || user.uid;
        const go = box.querySelector('[data-login-continue]');
        if (go) go.href = destination;
        root.querySelectorAll('[data-login-panel], [data-login-tabs], [data-login-signed-out]').forEach((el) => { el.hidden = true; });
        box.hidden = false;
    });
}

// Sign in / Create account tabs, following #signup (and ?email=, which also fills in the email field).
function startTabs(root) {
    const tabs = Array.from(root.querySelectorAll('[data-login-show]'));
    const panels = Array.from(root.querySelectorAll('[data-login-panel]')).map((panel) => panel.dataset.loginPanel);
    const show = (wanted, focus) => {
        const name = panels.includes(wanted) ? wanted : panels[0];   // a page with only one form always shows it
        tabs.forEach((tab) => {
            const on = tab.dataset.loginShow === name;
            tab.setAttribute('aria-selected', String(on));
            // data-login-on: classes the chosen tab wears (Business: "accent fill" on its ocs__btn pills)
            (tab.dataset.loginOn || '').split(' ').filter(Boolean).forEach((name) => tab.classList.toggle(name, on));
            tab.tabIndex = on ? 0 : -1;
            if (on && focus) tab.focus();
        });
        root.querySelectorAll('[data-login-panel]').forEach((panel) => { panel.hidden = panel.dataset.loginPanel !== name; });
        root.dataset.mode = name;
    };
    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => {
            show(tab.dataset.loginShow);
            history.replaceState(null, '', tab.dataset.loginShow === 'signup' ? '#signup' : location.pathname + location.search);
        });
        tab.addEventListener('keydown', (event) => {
            if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
            event.preventDefault();
            const next = tabs[(i + (event.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
            show(next.dataset.loginShow, true);
        });
    });
    const email = new URLSearchParams(location.search).get('email');
    const field = email && root.querySelector('form[data-login-form="signup"] [name="email"]');
    if (field) field.value = email;
    show(location.hash === '#signup' || field ? 'signup' : 'signin');
    window.addEventListener('hashchange', () => show(location.hash === '#signup' ? 'signup' : 'signin'));
    // A "Get started" or "Sign in" link to this very page (the kit's navbar) switches the tab and puts the cursor in the
    // form's first box, instead of doing nothing because the address is already that page.
    document.addEventListener('click', (event) => {
        const link = event.target.closest && event.target.closest('a[href]');
        if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const url = new URL(link.href, location.href);
        if (url.origin !== location.origin || url.pathname !== location.pathname || root.contains(link)) return;
        event.preventDefault();
        const name = url.hash === '#signup' ? 'signup' : 'signin';
        show(name);
        history.replaceState(null, '', name === 'signup' ? '#signup' : location.pathname + location.search);
        const form = root.querySelector(`form[data-login-form="${name}"]`);
        if (form) {
            form.scrollIntoView({ behavior: 'smooth', block: 'center' });
            const first = form.querySelector('input:not([type="hidden"]):not([type="checkbox"])');
            if (first) first.focus({ preventScroll: true });
        }
    });
    return show;
}
