/**
 * Módulo de navegación principal (Opción B: Mapa / Biblioteca / Foro),
 * pantalla inicial de bienvenida y pop-up de preferencias en JSON local.
 */
(function () {
    const VALID_AREAS = ['map', 'library', 'forum'];
    let currentAppArea = 'map';
    let pendingAreaTarget = 'map';
    let pendingGuestFlag = false;

    window.getCurrentAppArea = function () {
        return currentAppArea;
    };

    window.switchAppArea = function (area, opts = {}) {
        const target = VALID_AREAS.includes(area) ? area : 'map';
        currentAppArea = target;

        const sidebar = document.getElementById('sidebar-dual');
        const mapArea = document.getElementById('area-map-stage');
        const libArea = document.getElementById('area-library');
        const forumArea = document.getElementById('area-forum');

        if (sidebar) sidebar.classList.toggle('area-hidden', target !== 'map');
        if (mapArea) mapArea.classList.toggle('area-hidden', target !== 'map');
        if (libArea) libArea.classList.toggle('hidden', target !== 'library');
        if (forumArea) forumArea.classList.toggle('hidden', target !== 'forum');

        document.querySelectorAll('.topbar-area-tab').forEach(btn => {
            const active = btn.getAttribute('data-area') === target;
            btn.classList.toggle('active', active);
            btn.setAttribute('aria-current', active ? 'page' : 'false');
        });

        if (window.AtlasPrefs && opts.saveArea !== false) {
            window.AtlasPrefs.update({ defaultArea: target });
        }

        if (target === 'map') {
            setTimeout(() => {
                if (typeof window.map !== 'undefined' && window.map && typeof window.map.invalidateSize === 'function') {
                    window.map.invalidateSize();
                } else if (typeof window.invalidateAtlasMapSize === 'function') {
                    window.invalidateAtlasMapSize();
                }
            }, 60);
        } else if (target === 'library' && typeof window.loadLibraryWorkspace === 'function') {
            window.loadLibraryWorkspace();
        } else if (target === 'forum' && typeof window.loadForumWorkspace === 'function') {
            window.loadForumWorkspace();
        }
    };

    window.refreshWelcomeAndWorkspaceLabels = function () {
        const sessionBanner = document.getElementById('welcome-session-banner');
        const sessionName = document.getElementById('welcome-session-name');
        const guestBlock = document.getElementById('welcome-guest-actions');
        const activeUser = typeof window.getCurrentAuthUser === 'function' ? window.getCurrentAuthUser() : null;

        if (sessionBanner && sessionName && guestBlock) {
            if (activeUser) {
                const pub = typeof window.getPublicUserName === 'function'
                    ? window.getPublicUserName(activeUser)
                    : activeUser.displayName;
                sessionName.textContent = pub;
                sessionBanner.classList.remove('hidden');
                guestBlock.classList.add('hidden');
            } else {
                sessionBanner.classList.add('hidden');
                guestBlock.classList.remove('hidden');
            }
        }

        const topAuthText = document.getElementById('topbar-auth-text');
        const topAuthBtn = document.getElementById('topbar-btn-auth');
        if (topAuthText && topAuthBtn) {
            topAuthBtn.classList.remove('role-owner', 'role-mod', 'role-user');
            if (activeUser) {
                const pub = typeof window.getPublicUserName === 'function'
                    ? window.getPublicUserName(activeUser)
                    : activeUser.displayName;
                topAuthText.textContent = pub;
                topAuthBtn.classList.add(activeUser.role === 'owner' ? 'role-owner' : (activeUser.role === 'moderator' ? 'role-mod' : 'role-user'));
            } else {
                const tt = typeof window.t === 'function' ? window.t : (k) => k;
                const prefs = window.AtlasPrefs ? window.AtlasPrefs.getAll() : {};
                topAuthText.textContent = prefs.guestMode ? 'Invitado' : tt('floating_auth');
            }
        }

        const notifWrap = document.getElementById('topbar-notif-wrap');
        if (notifWrap) {
            notifWrap.classList.toggle('hidden', !activeUser);
            if (activeUser && typeof window.refreshTopbarNotifications === 'function') {
                window.refreshTopbarNotifications();
            }
        }
    };

    function escNotif(val) {
        return String(val || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    let notifPollTimer = null;

    window.refreshTopbarNotifications = async function () {
        const wrap = document.getElementById('topbar-notif-wrap');
        const badge = document.getElementById('topbar-notif-badge');
        const listEl = document.getElementById('topbar-notif-list');
        const footerEl = document.getElementById('topbar-notif-footer');
        const activeUser = typeof window.getCurrentAuthUser === 'function' ? window.getCurrentAuthUser() : null;
        if (!wrap || !activeUser || typeof window.apiRequest !== 'function') {
            if (wrap) wrap.classList.add('hidden');
            return;
        }
        wrap.classList.remove('hidden');

        const res = await window.apiRequest('/api/notifications');
        if (!res || !res.success) return;

        const unread = Number(res.unreadCount || 0);
        if (badge) {
            badge.textContent = unread > 99 ? '99+' : String(unread);
            badge.classList.toggle('hidden', unread === 0);
        }

        if (footerEl) {
            footerEl.textContent = res.emailDeliveryMode === 'smtp'
                ? 'Notificaciones internas y envío por correo SMTP activos.'
                : 'Notificaciones internas gratuitas (correo SMTP opcional en .env).';
        }

        if (listEl) {
            const items = Array.isArray(res.notifications) ? res.notifications : [];
            if (items.length === 0) {
                listEl.innerHTML = '<div class="notif-empty-state">No tienes notificaciones por ahora.</div>';
            } else {
                listEl.innerHTML = items.map(n => `
                    <button type="button" class="notif-item-btn ${n.isRead ? '' : 'is-unread'}"
                        data-notif-id="${n.id}"
                        data-link-area="${escNotif(n.linkArea)}"
                        data-target-type="${escNotif(n.targetType)}"
                        data-target-id="${n.targetId || ''}">
                        <span class="notif-item-title">${escNotif(n.title)}</span>
                        ${n.message ? `<span class="notif-item-msg">${escNotif(n.message)}</span>` : ''}
                    </button>
                `).join('');
                listEl.querySelectorAll('.notif-item-btn').forEach(btn => {
                    btn.addEventListener('click', async () => {
                        const nid = btn.getAttribute('data-notif-id');
                        const area = btn.getAttribute('data-link-area') || 'map';
                        const ttype = btn.getAttribute('data-target-type') || '';
                        const tid = Number(btn.getAttribute('data-target-id') || 0);
                        await window.apiRequest(`/api/notifications/${nid}/read`, { method: 'POST' });
                        const pop = document.getElementById('topbar-notif-popover');
                        if (pop) pop.classList.add('hidden');
                        await window.refreshTopbarNotifications();
                        if (area === 'forum' && ttype === 'forum_thread' && tid && typeof window.openForumForSong === 'function') {
                            window.switchAppArea('forum');
                            window.openForumForSong(null, '', tid);
                        } else if (area === 'library' || area === 'forum') {
                            window.switchAppArea(area);
                        } else if (ttype === 'report' && typeof window.switchTab === 'function') {
                            window.switchAppArea('map');
                            const cur = window.getCurrentAuthUser();
                            if (cur && cur.role === 'owner') window.switchTab('owner');
                            else if (cur && cur.role === 'moderator') window.switchTab('admin');
                        } else if ((ttype === 'song' || ttype === 'song_comment') && tid && typeof window.jumpToSongFromForum === 'function') {
                            window.jumpToSongFromForum(tid);
                            if (ttype === 'song_comment' && typeof window.switchTab === 'function') {
                                setTimeout(() => window.switchTab('discussion'), 120);
                            }
                        } else {
                            window.switchAppArea(area);
                        }
                    });
                });
            }
        }
    };

    window.openWelcomeGate = function (step = 'setup') {
        const gate = document.getElementById('welcome-gate');
        const setupPane = document.getElementById('welcome-step-setup');
        const destPane = document.getElementById('welcome-step-destination');
        if (!gate || !setupPane || !destPane) return;

        window.refreshWelcomeAndWorkspaceLabels();
        if (typeof window.applyAccessibilityPreferences === 'function') {
            window.applyAccessibilityPreferences();
        }

        const showDest = step === 'destination';
        setupPane.classList.toggle('hidden', showDest);
        destPane.classList.toggle('hidden', !showDest);
        gate.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
    };

    window.closeWelcomeGate = function () {
        const gate = document.getElementById('welcome-gate');
        if (gate) gate.classList.add('hidden');
    };

    function openPrefsConsentPopup(areaTarget, isGuest) {
        pendingAreaTarget = VALID_AREAS.includes(areaTarget) ? areaTarget : 'map';
        pendingGuestFlag = Boolean(isGuest);
        const modal = document.getElementById('prefs-consent-modal');
        const summaryEl = document.getElementById('prefs-consent-summary');
        if (!modal) {
            finishEntryIntoWorkspace(pendingAreaTarget);
            return;
        }

        const prefs = window.AtlasPrefs ? window.AtlasPrefs.getAll() : {};
        if (summaryEl) {
            const themeMap = { dark: 'Oscuro', light: 'Claro', 'high-contrast': 'Alto Contraste' };
            const activeUser = typeof window.getCurrentAuthUser === 'function' ? window.getCurrentAuthUser() : null;
            const accessLabel = activeUser ? 'Cuenta iniciada' : 'Modo Invitado';
            summaryEl.innerHTML = `
                <span class="prefs-summary-pill">Idioma: <strong>${String(prefs.lang || 'es').toUpperCase()}</strong></span>
                <span class="prefs-summary-pill">Tema: <strong>${themeMap[prefs.theme] || prefs.theme}</strong></span>
                <span class="prefs-summary-pill">Texto: <strong>${prefs.fontScale || '100'}%</strong></span>
                <span class="prefs-summary-pill">Acceso: <strong>${accessLabel}</strong></span>
            `;
        }

        modal.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
    }

    function finishEntryIntoWorkspace(areaTarget) {
        const modal = document.getElementById('prefs-consent-modal');
        if (modal) modal.classList.add('hidden');
        window.closeWelcomeGate();
        window.switchAppArea(areaTarget);
        if (areaTarget === 'map' && typeof window.collapseSidebarForMobileIfNeeded === 'function') {
            window.collapseSidebarForMobileIfNeeded();
        }
        window.refreshWelcomeAndWorkspaceLabels();
    }

    function handleDestinationSelected(areaTarget) {
        const prefs = window.AtlasPrefs ? window.AtlasPrefs.getAll() : { remember: null };
        const activeUser = typeof window.getCurrentAuthUser === 'function' ? window.getCurrentAuthUser() : null;
        if (window.AtlasPrefs) {
            window.AtlasPrefs.update({
                defaultArea: areaTarget,
                guestMode: !activeUser,
            });
        }
        if (prefs.remember === null) {
            openPrefsConsentPopup(areaTarget, !activeUser);
        } else {
            finishEntryIntoWorkspace(areaTarget);
        }
    }

    window.onWelcomeAuthCompleted = function () {
        const gate = document.getElementById('welcome-gate');
        window.refreshWelcomeAndWorkspaceLabels();
        if (gate && !gate.classList.contains('hidden')) {
            window.openWelcomeGate('destination');
        }
    };

    window.initWelcomeAndWorkspaceUI = function () {
        const btnWelcomeOpen = document.getElementById('btn-open-welcome');
        const btnLogin = document.getElementById('welcome-btn-login');
        const btnRegister = document.getElementById('welcome-btn-register');
        const btnGuest = document.getElementById('welcome-btn-guest');
        const btnContinueSession = document.getElementById('welcome-btn-continue-session');
        const btnBackSetup = document.getElementById('welcome-btn-back-setup');
        const btnTopAuth = document.getElementById('topbar-btn-auth');
        const btnConsentAccept = document.getElementById('prefs-consent-accept');
        const btnConsentDecline = document.getElementById('prefs-consent-decline');

        document.querySelectorAll('.topbar-area-tab').forEach(btn => {
            btn.addEventListener('click', () => {
                window.switchAppArea(btn.getAttribute('data-area') || 'map');
            });
        });

        if (btnWelcomeOpen) {
            btnWelcomeOpen.addEventListener('click', () => window.openWelcomeGate('setup'));
        }
        if (btnTopAuth && typeof window.openAuthModal === 'function') {
            btnTopAuth.addEventListener('click', () => window.openAuthModal('login', 'user'));
        }
        if (btnLogin && typeof window.openAuthModal === 'function') {
            btnLogin.addEventListener('click', () => window.openAuthModal('login', 'user'));
        }
        if (btnRegister && typeof window.openAuthModal === 'function') {
            btnRegister.addEventListener('click', () => window.openAuthModal('register', 'user'));
        }
        document.querySelectorAll('[data-role-auth]').forEach(btn => {
            btn.addEventListener('click', () => {
                const raw = btn.getAttribute('data-role-auth') || 'login:user';
                const parts = raw.split(':');
                const mode = parts[0] === 'register' ? 'register' : 'login';
                const role = ['user', 'moderator', 'owner'].includes(parts[1]) ? parts[1] : 'user';
                if (typeof window.openAuthModal === 'function') {
                    window.openAuthModal(mode, role);
                }
            });
        });
        if (btnGuest) {
            btnGuest.addEventListener('click', () => {
                if (window.AtlasPrefs) window.AtlasPrefs.update({ guestMode: true });
                window.openWelcomeGate('destination');
            });
        }
        if (btnContinueSession) {
            btnContinueSession.addEventListener('click', () => window.openWelcomeGate('destination'));
        }
        if (btnBackSetup) {
            btnBackSetup.addEventListener('click', () => window.openWelcomeGate('setup'));
        }

        document.querySelectorAll('[data-welcome-area]').forEach(card => {
            card.addEventListener('click', () => {
                handleDestinationSelected(card.getAttribute('data-welcome-area') || 'map');
            });
        });

        if (btnConsentAccept) {
            btnConsentAccept.addEventListener('click', () => {
                if (window.AtlasPrefs) {
                    window.AtlasPrefs.update({
                        defaultArea: pendingAreaTarget,
                        guestMode: pendingGuestFlag,
                    });
                    window.AtlasPrefs.acceptRemember();
                }
                finishEntryIntoWorkspace(pendingAreaTarget);
            });
        }

        if (btnConsentDecline) {
            btnConsentDecline.addEventListener('click', () => {
                if (window.AtlasPrefs) {
                    window.AtlasPrefs.update({
                        defaultArea: pendingAreaTarget,
                        guestMode: pendingGuestFlag,
                    });
                    window.AtlasPrefs.declineRemember();
                }
                finishEntryIntoWorkspace(pendingAreaTarget);
            });
        }

        const btnNotif = document.getElementById('topbar-btn-notif');
        const notifPopover = document.getElementById('topbar-notif-popover');
        const btnNotifReadAll = document.getElementById('btn-notif-read-all');
        if (btnNotif && notifPopover) {
            btnNotif.addEventListener('click', async (e) => {
                e.stopPropagation();
                const opening = notifPopover.classList.contains('hidden');
                notifPopover.classList.toggle('hidden');
                btnNotif.setAttribute('aria-expanded', opening ? 'true' : 'false');
                if (opening) {
                    await window.refreshTopbarNotifications();
                }
            });
            document.addEventListener('click', (e) => {
                if (!notifPopover.classList.contains('hidden') && !e.target.closest('#topbar-notif-wrap')) {
                    notifPopover.classList.add('hidden');
                    btnNotif.setAttribute('aria-expanded', 'false');
                }
            });
        }
        if (btnNotifReadAll) {
            btnNotifReadAll.addEventListener('click', async () => {
                if (typeof window.apiRequest === 'function') {
                    await window.apiRequest('/api/notifications/read-all', { method: 'POST' });
                    await window.refreshTopbarNotifications();
                }
            });
        }
        if (!notifPollTimer) {
            notifPollTimer = setInterval(() => {
                const u = typeof window.getCurrentAuthUser === 'function' ? window.getCurrentAuthUser() : null;
                if (u && typeof window.refreshTopbarNotifications === 'function') {
                    window.refreshTopbarNotifications();
                }
            }, 30000);
        }

        // Mostrar pantalla de bienvenida al inicio si aún no se decidió guardar preferencias
        // ni hay una sesión o elección activa en la pestaña actual.
        const prefs = window.AtlasPrefs ? window.AtlasPrefs.getAll() : {};
        const activeUser = typeof window.getCurrentAuthUser === 'function' ? window.getCurrentAuthUser() : null;
        window.refreshWelcomeAndWorkspaceLabels();

        const shouldEnterDirectly = Boolean(activeUser) || (prefs.remember === true && prefs.guestMode) || prefs.remember === false;
        if (shouldEnterDirectly) {
            window.closeWelcomeGate();
            window.switchAppArea(prefs.defaultArea || 'map', { saveArea: false });
        } else {
            window.openWelcomeGate('setup');
        }
    };
})();
