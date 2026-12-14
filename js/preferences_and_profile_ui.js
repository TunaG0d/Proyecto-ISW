/**
 * Módulo UI de preferencias en JSON local, temas visuales, accesibilidad,
 * edición de perfil e ingreso con Google Identity Services.
 */
(function () {
    const PREFS_JSON_KEY = 'atlas_user_preferences_v1';
    const SESSION_PREFS_KEY = 'atlas_session_prefs_v1';
    const LEGACY_KEYS = {
        theme: 'atlas_ui_theme',
        scale: 'atlas_ui_font_scale',
        reducedMotion: 'atlas_ui_reduced_motion',
        enhancedFocus: 'atlas_ui_enhanced_focus',
        lang: 'atlas_taxonomy_lang',
    };

    const VALID_THEMES = ['dark', 'light', 'high-contrast'];
    const VALID_SCALES = ['100', '112', '125'];
    const VALID_AREAS = ['map', 'library', 'forum'];

    let googleAuthConfig = null;
    let googleScriptRequested = false;

    function buildDefaultPrefs() {
        return {
            version: 1,
            remember: null, // null = aún no decide, true = guardar en JSON local, false = solo esta visita
            lang: (window.currentUiLang || 'es'),
            theme: 'dark',
            fontScale: '100',
            reducedMotion: false,
            enhancedFocus: false,
            guestMode: false,
            defaultArea: 'map',
            updatedAt: null,
        };
    }

    function readRawJson(storage, key) {
        try {
            const raw = storage.getItem(key);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' ? parsed : null;
        } catch (_err) {
            return null;
        }
    }

    function loadInitialPrefs() {
        const defaults = buildDefaultPrefs();
        const sessionSaved = readRawJson(sessionStorage, SESSION_PREFS_KEY);
        const localSaved = readRawJson(localStorage, PREFS_JSON_KEY);
        if (sessionSaved) {
            return sanitizePrefs({ ...defaults, ...sessionSaved });
        }
        if (localSaved && localSaved.remember === true) {
            return sanitizePrefs({ ...defaults, ...localSaved });
        }
        // Compatibilidad con claves previas si existían antes de la migración a JSON
        const legacyTheme = localStorage.getItem(LEGACY_KEYS.theme);
        const legacyScale = localStorage.getItem(LEGACY_KEYS.scale);
        const legacyLang = localStorage.getItem(LEGACY_KEYS.lang);
        if (legacyTheme || legacyScale || legacyLang) {
            return sanitizePrefs({
                ...defaults,
                theme: legacyTheme || defaults.theme,
                fontScale: legacyScale || defaults.fontScale,
                reducedMotion: localStorage.getItem(LEGACY_KEYS.reducedMotion) === '1',
                enhancedFocus: localStorage.getItem(LEGACY_KEYS.enhancedFocus) === '1',
                lang: legacyLang || defaults.lang,
            });
        }
        return defaults;
    }

    function sanitizePrefs(obj) {
        const base = buildDefaultPrefs();
        const out = { ...base, ...(obj || {}) };
        if (!VALID_THEMES.includes(out.theme)) out.theme = 'dark';
        if (!VALID_SCALES.includes(String(out.fontScale))) out.fontScale = '100';
        out.fontScale = String(out.fontScale);
        out.reducedMotion = Boolean(out.reducedMotion);
        out.enhancedFocus = Boolean(out.enhancedFocus);
        out.guestMode = Boolean(out.guestMode);
        if (!VALID_AREAS.includes(out.defaultArea)) out.defaultArea = 'map';
        if (out.remember !== true && out.remember !== false) out.remember = null;
        return out;
    }

    let currentPrefs = loadInitialPrefs();

    function persistPrefsState() {
        currentPrefs.updatedAt = new Date().toISOString();
        try {
            sessionStorage.setItem(SESSION_PREFS_KEY, JSON.stringify(currentPrefs));
        } catch (_err) { }

        if (currentPrefs.remember === true) {
            try {
                localStorage.setItem(PREFS_JSON_KEY, JSON.stringify(currentPrefs));
                localStorage.setItem(LEGACY_KEYS.theme, currentPrefs.theme);
                localStorage.setItem(LEGACY_KEYS.scale, currentPrefs.fontScale);
                localStorage.setItem(LEGACY_KEYS.reducedMotion, currentPrefs.reducedMotion ? '1' : '0');
                localStorage.setItem(LEGACY_KEYS.enhancedFocus, currentPrefs.enhancedFocus ? '1' : '0');
                localStorage.setItem(LEGACY_KEYS.lang, currentPrefs.lang);
            } catch (_err) { }
        } else if (currentPrefs.remember === false) {
            clearPersistentPrefsOnly();
        }
    }

    function clearPersistentPrefsOnly() {
        try {
            localStorage.removeItem(PREFS_JSON_KEY);
            Object.values(LEGACY_KEYS).forEach(k => localStorage.removeItem(k));
        } catch (_err) { }
    }

    window.AtlasPrefs = {
        getAll() {
            return { ...currentPrefs };
        },
        update(patch) {
            currentPrefs = sanitizePrefs({ ...currentPrefs, ...(patch || {}) });
            persistPrefsState();
            return this.getAll();
        },
        acceptRemember() {
            currentPrefs.remember = true;
            persistPrefsState();
            return this.getAll();
        },
        declineRemember() {
            currentPrefs.remember = false;
            persistPrefsState();
            return this.getAll();
        },
        forgetAll() {
            clearPersistentPrefsOnly();
            try {
                sessionStorage.removeItem(SESSION_PREFS_KEY);
            } catch (_err) { }
            currentPrefs = buildDefaultPrefs();
            applyAccessibilityPreferences();
            return this.getAll();
        },
        exportJsonFile() {
            const payload = JSON.stringify(this.getAll(), null, 2);
            const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'atlas-preferencias.json';
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        },
    };

    window.isReducedMotionEnabled = function () {
        return currentPrefs.reducedMotion ||
            (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    };

    window.getPublicUserName = function (user) {
        if (!user) return 'Visitante';
        if (user.nameDisplayMode === 'username' && user.username) {
            return `@${user.username}`;
        }
        return user.publicName || user.displayName || (user.username ? `@${user.username}` : 'Usuario');
    };

    function applyAccessibilityPreferences() {
        const theme = currentPrefs.theme;
        const scale = currentPrefs.fontScale;
        const reduced = currentPrefs.reducedMotion;
        const enhancedFocus = currentPrefs.enhancedFocus;

        const root = document.documentElement;
        root.setAttribute('data-theme', theme);
        root.setAttribute('data-reduced-motion', reduced ? 'true' : 'false');
        root.setAttribute('data-enhanced-focus', enhancedFocus ? 'true' : 'false');
        root.style.fontSize = `${scale}%`;
        root.style.colorScheme = theme === 'light' ? 'light' : 'dark';

        document.querySelectorAll('#a11y-theme-options .a11y-choice-btn, [data-welcome-theme]').forEach(btn => {
            const attr = btn.getAttribute('data-theme-choice') || btn.getAttribute('data-welcome-theme');
            const active = attr === theme;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        document.querySelectorAll('#a11y-scale-options .a11y-choice-btn, [data-welcome-scale]').forEach(btn => {
            const attr = btn.getAttribute('data-font-scale') || btn.getAttribute('data-welcome-scale');
            const active = attr === scale;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        const rmCheck = document.getElementById('a11y-reduced-motion');
        const efCheck = document.getElementById('a11y-enhanced-focus');
        const wRmCheck = document.getElementById('welcome-reduced-motion');
        const wEfCheck = document.getElementById('welcome-enhanced-focus');
        if (rmCheck) rmCheck.checked = reduced;
        if (efCheck) efCheck.checked = enhancedFocus;
        if (wRmCheck) wRmCheck.checked = reduced;
        if (wEfCheck) wEfCheck.checked = enhancedFocus;

        const statusBadge = document.getElementById('a11y-json-status');
        if (statusBadge) {
            statusBadge.textContent = currentPrefs.remember === true
                ? 'Guardadas en JSON local de este navegador.'
                : 'Modo temporal (solo para esta visita).';
        }
    }

    window.applyAccessibilityPreferences = applyAccessibilityPreferences;

    window.openAccessibilityModal = function () {
        const modal = document.getElementById('accessibility-modal');
        if (!modal) return;
        applyAccessibilityPreferences();
        modal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
    };

    function closeAccessibilityModal() {
        const modal = document.getElementById('accessibility-modal');
        if (modal) modal.classList.add('hidden');
    }

    function bindThemeAndScaleChoices() {
        document.querySelectorAll('#a11y-theme-options .a11y-choice-btn, [data-welcome-theme]').forEach(btn => {
            btn.addEventListener('click', () => {
                const choice = btn.getAttribute('data-theme-choice') || btn.getAttribute('data-welcome-theme');
                if (VALID_THEMES.includes(choice)) {
                    window.AtlasPrefs.update({ theme: choice });
                    applyAccessibilityPreferences();
                }
            });
        });

        document.querySelectorAll('#a11y-scale-options .a11y-choice-btn, [data-welcome-scale]').forEach(btn => {
            btn.addEventListener('click', () => {
                const scale = btn.getAttribute('data-font-scale') || btn.getAttribute('data-welcome-scale');
                if (VALID_SCALES.includes(scale)) {
                    window.AtlasPrefs.update({ fontScale: scale });
                    applyAccessibilityPreferences();
                }
            });
        });

        ['a11y-reduced-motion', 'welcome-reduced-motion'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('change', () => {
                    window.AtlasPrefs.update({ reducedMotion: el.checked });
                    applyAccessibilityPreferences();
                });
            }
        });

        ['a11y-enhanced-focus', 'welcome-enhanced-focus'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener('change', () => {
                    window.AtlasPrefs.update({ enhancedFocus: el.checked });
                    applyAccessibilityPreferences();
                });
            }
        });
    }

    function initAccessibilityControls() {
        applyAccessibilityPreferences();
        bindThemeAndScaleChoices();

        const btnFloat = document.getElementById('floating-btn-a11y');
        const btnTopbar = document.getElementById('topbar-btn-a11y');
        const btnClose = document.getElementById('btn-close-a11y-modal');
        const btnOk = document.getElementById('btn-close-a11y-ok');
        const btnReset = document.getElementById('btn-reset-a11y');
        const btnExportJson = document.getElementById('btn-export-prefs-json');
        const inpImportJson = document.getElementById('inp-import-prefs-json');
        const btnForgetPrefs = document.getElementById('btn-forget-prefs');
        const modal = document.getElementById('accessibility-modal');

        if (btnFloat) btnFloat.addEventListener('click', window.openAccessibilityModal);
        if (btnTopbar) btnTopbar.addEventListener('click', window.openAccessibilityModal);
        if (btnClose) btnClose.addEventListener('click', closeAccessibilityModal);
        if (btnOk) btnOk.addEventListener('click', closeAccessibilityModal);

        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) closeAccessibilityModal();
            });
        }

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
                closeAccessibilityModal();
            }
        });

        if (btnReset) {
            btnReset.addEventListener('click', () => {
                window.AtlasPrefs.update({
                    theme: 'dark',
                    fontScale: '100',
                    reducedMotion: false,
                    enhancedFocus: false,
                });
                applyAccessibilityPreferences();
            });
        }

        if (btnExportJson) {
            btnExportJson.addEventListener('click', () => window.AtlasPrefs.exportJsonFile());
        }

        if (inpImportJson) {
            inpImportJson.addEventListener('change', async () => {
                const file = inpImportJson.files && inpImportJson.files[0];
                if (!file) return;
                try {
                    const text = await file.text();
                    const parsed = JSON.parse(text);
                    const updated = window.AtlasPrefs.update({ ...parsed, remember: true });
                    applyAccessibilityPreferences();
                    if (updated.lang && typeof window.setAtlasLanguage === 'function') {
                        await window.setAtlasLanguage(updated.lang);
                    }
                    if (typeof window.showMapTopoBadge === 'function') {
                        window.showMapTopoBadge('Preferencias JSON importadas correctamente.', 2600);
                    }
                } catch (_err) {
                    if (typeof window.showMapTopoBadge === 'function') {
                        window.showMapTopoBadge('El archivo seleccionado no contiene un JSON válido.', 3000);
                    }
                } finally {
                    inpImportJson.value = '';
                }
            });
        }

        if (btnForgetPrefs) {
            btnForgetPrefs.addEventListener('click', () => {
                window.AtlasPrefs.forgetAll();
                closeAccessibilityModal();
                if (typeof window.openWelcomeGate === 'function') {
                    window.openWelcomeGate('setup');
                }
            });
        }
    }

    // --- Edición de Perfil e Identidad Pública ---
    window.syncProfileEditForm = function (user) {
        if (!user) return;
        const nameInp = document.getElementById('edit-profile-display-name');
        const countryInp = document.getElementById('edit-profile-country');
        const typeSel = document.getElementById('edit-profile-type');
        const modeSel = document.getElementById('edit-profile-name-mode');
        const recoveryInp = document.getElementById('edit-profile-recovery-email');
        const contribChk = document.getElementById('edit-profile-contributor');
        const fb = document.getElementById('profile-edit-feedback');

        if (nameInp) nameInp.value = user.displayName || '';
        if (countryInp) countryInp.value = user.country || '';
        if (typeSel && user.profileType) typeSel.value = user.profileType;
        if (modeSel) modeSel.value = user.nameDisplayMode === 'username' ? 'username' : 'display_name';
        if (recoveryInp) recoveryInp.value = user.recoveryEmail || '';
        if (contribChk) contribChk.checked = Boolean(user.isContributor);
        if (fb) fb.classList.add('hidden');
    };

    function initProfileEditForm() {
        const form = document.getElementById('profile-edit-form');
        if (!form) return;

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fb = document.getElementById('profile-edit-feedback');
            if (fb) fb.classList.add('hidden');

            const ok = typeof window.askConfirmation === 'function'
                ? await window.askConfirmation({
                    title: '¿Guardar cambios en tu perfil?',
                    message: 'Tu nombre público, país y cargo se actualizarán en toda la plataforma.',
                    confirmLabel: 'Guardar cambios',
                    variant: 'primary',
                })
                : { confirmed: window.confirm('¿Guardar cambios en tu perfil?') };
            if (!ok || !ok.confirmed) return;

            const payload = {
                displayName: document.getElementById('edit-profile-display-name')?.value.trim() || '',
                country: document.getElementById('edit-profile-country')?.value.trim() || '',
                profileType: document.getElementById('edit-profile-type')?.value || 'Público General',
                nameDisplayMode: document.getElementById('edit-profile-name-mode')?.value || 'display_name',
                recoveryEmail: document.getElementById('edit-profile-recovery-email')?.value.trim() || '',
                isContributor: Boolean(document.getElementById('edit-profile-contributor')?.checked),
            };

            const res = await window.apiRequest('/api/auth/profile', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (!res || !res.success || !res.user) {
                if (fb) {
                    fb.textContent = (res && res.error) || 'No se pudo actualizar tu perfil.';
                    fb.className = 'error';
                    fb.classList.remove('hidden');
                }
                return;
            }

            if (typeof window.applyUpdatedUserProfile === 'function') {
                await window.applyUpdatedUserProfile(res.user);
            }

            if (fb) {
                fb.textContent = `Perfil guardado. Ahora apareces públicamente como: ${window.getPublicUserName(res.user)}`;
                fb.className = 'success';
                fb.classList.remove('hidden');
            }
        });
    }

    // --- Inicio de Sesión con Google Identity Services ---
    async function handleGoogleCredentialResponse(response) {
        const errEl = document.getElementById('auth-google-error');
        if (errEl) errEl.classList.add('hidden');

        if (!response || !response.credential) {
            if (errEl) {
                errEl.textContent = 'Google no entregó una credencial válida.';
                errEl.classList.remove('hidden');
            }
            return;
        }

        const res = await window.apiRequest('/api/auth/google', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ credential: response.credential }),
        });

        if (res && res.success && res.token && res.user) {
            if (typeof window.completeExternalAuthSuccess === 'function') {
                await window.completeExternalAuthSuccess(res.token, res.user);
            }
        } else if (errEl) {
            errEl.textContent = (res && res.error) || 'No se pudo iniciar sesión con Google.';
            errEl.classList.remove('hidden');
        }
    }

    window.getAtlasAuthConfig = function () {
        return googleAuthConfig;
    };

    function renderGoogleSignInWidget() {

        const pairs = [
            {
                section: document.getElementById('google-signin-section'),
                slot: document.getElementById('google-signin-btn-slot'),
                note: document.getElementById('google-signin-status-note'),
            },
            {
                section: document.getElementById('welcome-google-section'),
                slot: document.getElementById('welcome-google-btn-slot'),
                note: document.getElementById('welcome-google-status-note'),
            },
        ];

        const enabled = Boolean(googleAuthConfig && googleAuthConfig.googleEnabled && googleAuthConfig.googleClientId);
        if (!enabled) {
            pairs.forEach(({ section, slot, note }) => {
                if (section) section.classList.add('hidden');
                if (slot) slot.innerHTML = '';
                if (note) note.textContent = '';
            });
            return;
        }

        pairs.forEach(({ section, note }) => {
            if (section) section.classList.remove('hidden');
            if (note) {
                note.textContent = 'Usa tu cuenta Google institucional o personal.';
            }
        });

        if (window.google && window.google.accounts && window.google.accounts.id) {
            window.google.accounts.id.initialize({
                client_id: googleAuthConfig.googleClientId,
                callback: handleGoogleCredentialResponse,
            });
            pairs.forEach(({ slot }) => {
                if (!slot) return;
                slot.innerHTML = '';
                window.google.accounts.id.renderButton(slot, {
                    theme: currentPrefs.theme === 'light' ? 'outline' : 'filled_black',
                    size: 'large',
                    width: 280,
                    text: 'continue_with',
                    locale: (window.currentUiLang || 'es'),
                });
            });
            return;
        }

        if (!googleScriptRequested) {
            googleScriptRequested = true;
            const s = document.createElement('script');
            s.src = 'https://accounts.google.com/gsi/client';
            s.async = true;
            s.defer = true;
            s.onload = () => renderGoogleSignInWidget();
            s.onerror = () => {
                pairs.forEach(({ note }) => {
                    if (note) note.textContent = 'No se pudo cargar el script oficial de Google.';
                });
            };
            document.head.appendChild(s);
        }
    }

    window.initGoogleAuthUI = async function () {
        if (!googleAuthConfig) {
            const cfg = await window.apiRequest('/api/auth/config');
            if (cfg && cfg.success) {
                googleAuthConfig = cfg;
            } else {
                googleAuthConfig = { googleEnabled: false, googleClientId: '', demoAuthEnabled: true };
            }
        }
        renderGoogleSignInWidget();
    };

    window.initPreferencesAndProfileUI = function () {
        initAccessibilityControls();
        initProfileEditForm();
        window.initGoogleAuthUI();
    };
})();
