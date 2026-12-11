/**
 * NameEntry.js - Pre-game name entry modal
 *
 * Shows a modal prompting the user for their display name. Validates:
 *  - Length 2-20 characters
 *  - Only letters, numbers, spaces, underscores, hyphens
 *
 * The allowed-character regex naturally blocks the most problematic input
 * (symbols, HTML markup, URLs, etc.) without maintaining any word list.
 *
 * USAGE:
 *   NameEntry.show(name => { ... save name ... });
 */

const STORAGE_KEY = 'gategame_player_name';

class NameEntry {
    /**
     * Show the name entry modal.
     * @param {Function} onSubmit - called with the validated name string
     */
    static show(onSubmit) {
        console.log('[NameEntry] show() called');
        NameEntry._injectStyles();

        // Remove any existing modal (in case show() is called twice)
        document.getElementById('nameentry-overlay')?.remove();

        const overlay = document.createElement('div');
        overlay.id = 'nameentry-overlay';
        overlay.innerHTML = `
            <div class="ne-modal">
                <div class="ne-title">🎮 Welcome, Traveler</div>
                <div class="ne-subtitle">What should we call you on the leaderboard?</div>
                <input type="text" id="ne-input" class="ne-input" placeholder="Your name..." maxlength="20" autocomplete="off" />
                <div id="ne-error" class="ne-error"></div>
                <button type="button" id="ne-submit" class="ne-submit">Enter the Gate</button>
                <div class="ne-hint">2-20 characters · letters, numbers, spaces, _ and - only</div>
            </div>
        `;
        document.body.appendChild(overlay);

        const input    = document.getElementById('ne-input');
        const errorEl  = document.getElementById('ne-error');
        const submitBt = document.getElementById('ne-submit');

        if (!input || !errorEl || !submitBt) {
            console.error('[NameEntry] CRITICAL: one or more DOM elements missing. Aborting.');
            return;
        }

        // Stop keyboard events from reaching the game engine
        ['keydown', 'keyup', 'keypress'].forEach(evt => {
            input.addEventListener(evt, e => e.stopPropagation());
        });

        // Auto-focus the input
        setTimeout(() => {
            try { input.focus(); } catch (_) {}
        }, 100);

        const trySubmit = () => {
            const raw = input.value.trim();

            let result;
            try {
                result = NameEntry.validate(raw);
            } catch (err) {
                console.error('[NameEntry] validate() threw:', err);
                result = { ok: false, error: 'Validation error. Check console.' };
            }

            if (!result.ok) {
                errorEl.textContent = result.error;
                errorEl.style.display = 'block';
                input.classList.add('ne-invalid');
                setTimeout(() => input.classList.remove('ne-invalid'), 400);
                return;
            }

            try {
                localStorage.setItem(STORAGE_KEY, result.name);
            } catch (err) {
                console.warn('[NameEntry] localStorage.setItem failed:', err);
            }

            try {
                overlay.remove();
            } catch (err) {
                console.error('[NameEntry] overlay.remove() failed:', err);
            }

            if (typeof onSubmit === 'function') {
                try {
                    onSubmit(result.name);
                } catch (err) {
                    console.error('[NameEntry] onSubmit callback threw:', err);
                }
            }
        };

        // Attach click handler via addEventListener (more robust than onclick)
        submitBt.addEventListener('click', e => {
            e.preventDefault();
            e.stopPropagation();
            trySubmit();
        });

        // Enter key submits too
        input.addEventListener('keydown', e => {
            if (e.key === 'Enter') {
                e.preventDefault();
                trySubmit();
            }
        });
    }

    /**
     * Validate a name. Returns { ok: true, name } or { ok: false, error }.
     *
     * Validation is purely structural — length and allowed characters.
     * The allowed-character regex filters HTML markup, URLs, and most
     * problematic input automatically.
     */
    static validate(raw) {
        if (!raw || raw.length === 0) {
            return { ok: false, error: 'Please enter a name.' };
        }
        if (raw.length < 2) {
            return { ok: false, error: 'Name must be at least 2 characters.' };
        }
        if (raw.length > 20) {
            return { ok: false, error: 'Name must be 20 characters or fewer.' };
        }
        if (!/^[A-Za-z0-9 _-]+$/.test(raw)) {
            return { ok: false, error: 'Only letters, numbers, spaces, _ and - are allowed.' };
        }
        return { ok: true, name: raw };
    }

    static getSavedName() {
        try {
            return localStorage.getItem(STORAGE_KEY) || null;
        } catch (_) {
            return null;
        }
    }

    static clearSavedName() {
        try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    }

    static _injectStyles() {
        if (document.getElementById('nameentry-styles')) return;
    }
}

export default NameEntry;
