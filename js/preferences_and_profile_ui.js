/**
 * Módulo UI de temas visuales, accesibilidad, edición de perfil e ingreso con Google.
 * Complementa a app.js de manera desacoplada y sin dependencias externas obligatorias.
 */
(function () {
    const STORAGE_KEYS = {
        theme: 'atlas_ui_theme',
        scale: 'atlas_ui_font_scale',
        reducedMotion: 'atlas_ui_reduced_motion',
        enhancedFocus: 'atlas_ui_enhanced_focus',
    };

    const VALID_THEMES = ['dark', 'light', 'high-contrast'];
    const VALID_SCALES = ['100', '112', '125'];

    let googleAuthConfig = null;
    let googleScriptRequested = false;
    let googleRendered = false;

    function getPrefTheme() {
        const val = localStorage.getItem(STORAGE_KEYS.theme) || 'dark';
        return VALID_THEMES.includes(val) ? val : 'dark';
    }

    function getPrefScale() {
        const val = localStorage.getItem(STORAGE_KEYS.scale) || '100';
        return VALID_SCALES.includes(val) ? val : '100';
    }

    function getPrefBool(key) {
        return localStorage.getItem(key) === '1';
    }

    window.isReducedMotionEnabled = function () {
        return getPrefBool(STORAGE_KEYS.reducedMotion) ||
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
        const theme = getPrefTheme();
        const scale = getPrefScale();
        const reduced = getPrefBool(STORAGE_KEYS.reducedMotion);
        const enhancedFocus = getPrefBool(STORAGE_KEYS.enhancedFocus);

        const root = document.documentElement;
        root.setAttribute('data-theme', theme);
        root.setAttribute('data-reduced-motion', reduced ? 'true' : 'false');
        root.setAttribute('data-enhanced-focus', enhancedFocus ? 'true' : 'false');
        root.style.fontSize = `${scale}%`;
        root.style.colorScheme = theme === 'light' ? 'light' : 'dark';

        document.querySelectorAll('#a11y-theme-options .a11y-choice-btn').forEach(btn => {
            const active = btn.getAttribute('data-theme-choice') === theme;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        document.querySelectorAll('#a11y-scale-options .a11y-choice-btn').forEach(btn => {
            const active = btn.getAttribute('data-font-scale') === scale;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        const rmCheck = document.getElementById('a11y-reduced-motion');
        const efCheck = document.getElementById('a11y-enhanced-focus');
        if (rmCheck) rmCheck.checked = reduced;
        if (efCheck) efCheck.checked = enhancedFocus;
    }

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

    function initAccessibilityControls() {
        applyAccessibilityPreferences();

        const btnRail = document.getElementById('btn-open-accessibility');
        const btnFloat = document.getElementById('floating-btn-a11y');
        const btnClose = document.getElementById('btn-close-a11y-modal');
        const btnOk = document.getElementById('btn-close-a11y-ok');
        const btnReset = document.getElementById('btn-reset-a11y');
        const modal = document.getElementById('accessibility-modal');

        if (btnRail) btnRail.addEventListener('click', window.openAccessibilityModal);
        if (btnFloat) btnFloat.addEventListener('click', window.openAccessibilityModal);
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

        document.querySelectorAll('#a11y-theme-options .a11y-choice-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const choice = btn.getAttribute('data-theme-choice');
                if (VALID_THEMES.includes(choice)) {
                    localStorage.setItem(STORAGE_KEYS.theme, choice);
                    applyAccessibilityPreferences();
                }
            });
        });

        document.querySelectorAll('#a11y-scale-options .a11y-choice-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const scale = btn.getAttribute('data-font-scale');
                if (VALID_SCALES.includes(scale)) {
                    localStorage.setItem(STORAGE_KEYS.scale, scale);
                    applyAccessibilityPreferences();
                }
            });
        });

        const rmCheck = document.getElementById('a11y-reduced-motion');
        if (rmCheck) {
            rmCheck.addEventListener('change', () => {
                localStorage.setItem(STORAGE_KEYS.reducedMotion, rmCheck.checked ? '1' : '0');
                applyAccessibilityPreferences();
            });
        }

        const efCheck = document.getElementById('a11y-enhanced-focus');
        if (efCheck) {
            efCheck.addEventListener('change', () => {
                localStorage.setItem(STORAGE_KEYS.enhancedFocus, efCheck.checked ? '1' : '0');
                applyAccessibilityPreferences();
            });
        }

        if (btnReset) {
            btnReset.addEventListener('click', () => {
                localStorage.setItem(STORAGE_KEYS.theme, 'dark');
                localStorage.setItem(STORAGE_KEYS.scale, '100');
                localStorage.setItem(STORAGE_KEYS.reducedMotion, '0');
                localStorage.setItem(STORAGE_KEYS.enhancedFocus, '0');
                applyAccessibilityPreferences();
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
        const contribChk = document.getElementById('edit-profile-contributor');
        const fb = document.getElementById('profile-edit-feedback');

        if (nameInp) nameInp.value = user.displayName || '';
        if (countryInp) countryInp.value = user.country || '';
        if (typeSel && user.profileType) typeSel.value = user.profileType;
        if (modeSel) modeSel.value = user.nameDisplayMode === 'username' ? 'username' : 'display_name';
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

            const payload = {
                displayName: document.getElementById('edit-profile-display-name')?.value.trim() || '',
                country: document.getElementById('edit-profile-country')?.value.trim() || '',
                profileType: document.getElementById('edit-profile-type')?.value || 'Público General',
                nameDisplayMode: document.getElementById('edit-profile-name-mode')?.value || 'display_name',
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

    function renderGoogleSignInWidget() {
        const section = document.getElementById('google-signin-section');
        const slot = document.getElementById('google-signin-btn-slot');
        const note = document.getElementById('google-signin-status-note');
        if (!slot || !googleAuthConfig) return;

        if (!googleAuthConfig.googleEnabled || !googleAuthConfig.googleClientId) {
            if (section) section.classList.add('hidden');
            slot.innerHTML = '';
            if (note) note.textContent = '';
            return;
        }
        if (section) section.classList.remove('hidden');

        if (note) {
            note.textContent = 'Usa tu cuenta de Google institucional o personal (sin crear otra contraseña).';
        }

        if (window.google && window.google.accounts && window.google.accounts.id) {
            if (!googleRendered) {
                window.google.accounts.id.initialize({
                    client_id: googleAuthConfig.googleClientId,
                    callback: handleGoogleCredentialResponse,
                });
                slot.innerHTML = '';
                window.google.accounts.id.renderButton(slot, {
                    theme: getPrefTheme() === 'light' ? 'outline' : 'filled_black',
                    size: 'large',
                    width: 310,
                    text: 'continue_with',
                    locale: 'es',
                });
                googleRendered = true;
            }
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
                if (note) {
                    note.textContent = 'No se pudo cargar el script oficial de Google (revisa tu conexión).';
                }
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
                googleAuthConfig = { googleEnabled: false, googleClientId: '' };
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
