/**
 * Módulos full-screen de Biblioteca de Investigaciones y Foro de Discusión.
 */
(function () {
    const LIBRARY_CATEGORIES = [
        'Investigación',
        'Artículo Académico',
        'Mapa / Infografía',
        'Guía Docente',
        'Tesis / Monografía',
    ];

    const FORUM_CATEGORIES = [
        'Docencia y Pedagogía',
        'Territorio y Paisaje',
        'Sugerencias del Atlas',
        'Debate Libre',
    ];

    let libFilterStatus = 'approved';
    let libFilterCat = 'all';
    let libQuery = '';
    let libShowUploadForm = false;
    let libFetchSeq = 0;

    let forumFilterCat = 'all';
    let forumSort = 'recent'; // 'recent' | 'popular' | 'pinned'
    let forumQuery = '';
    let forumRelatedSongId = null;
    let forumRelatedSongLabel = '';
    let forumDraftSeed = null;
    let activeThreadId = null;
    let forumShowNewThread = false;
    let forumFetchSeq = 0;
    const GUEST_PINS_KEY = 'atlas_guest_pinned_threads_v1';

    function getGuestPinnedThreadIds() {
        try {
            const raw = localStorage.getItem(GUEST_PINS_KEY) || sessionStorage.getItem(GUEST_PINS_KEY);
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr.map(Number).filter(Number.isFinite) : [];
        } catch (_err) {
            return [];
        }
    }

    function toggleGuestPinnedThreadId(threadId) {
        const idNum = Number(threadId);
        const set = new Set(getGuestPinnedThreadIds());
        if (set.has(idNum)) set.delete(idNum);
        else set.add(idNum);
        const list = Array.from(set);
        const payload = JSON.stringify(list);
        try {
            sessionStorage.setItem(GUEST_PINS_KEY, payload);
            const prefs = window.AtlasPrefs ? window.AtlasPrefs.getAll() : {};
            if (prefs.remember !== false) localStorage.setItem(GUEST_PINS_KEY, payload);
        } catch (_err) { }
        return set.has(idNum);
    }

    function resolveEffectiveUserPinned(thread, user) {
        if (user) return Boolean(thread.userPinned);
        return getGuestPinnedThreadIds().includes(Number(thread.id));
    }

    function esc(val) {
        return String(val || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function fmtSize(bytes) {
        if (!bytes) return '';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    function fmtDate(iso) {
        if (!iso) return '';
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return '';
        return d.toLocaleDateString('es-CL', { year: 'numeric', month: 'short', day: 'numeric' });
    }

    function getUser() {
        return typeof window.getCurrentAuthUser === 'function' ? window.getCurrentAuthUser() : null;
    }

    function isStaff() {
        const u = getUser();
        return Boolean(u && (u.role === 'moderator' || u.role === 'owner'));
    }

    // =========================================================================
    // Biblioteca de Investigaciones
    // =========================================================================

    window.loadLibraryWorkspace = async function ({ resultsOnly = false } = {}) {
        const root = document.getElementById('library-workspace-root');
        if (!root) return;

        const reqSeq = ++libFetchSeq;
        const user = getUser();
        const staff = isStaff();
        const params = new URLSearchParams();
        if (libFilterStatus === 'mine' && user) {
            params.set('mine', '1');
        } else {
            params.set('status', staff ? libFilterStatus : 'approved');
        }
        if (libFilterCat && libFilterCat !== 'all') params.set('category', libFilterCat);
        if (libQuery.trim()) params.set('q', libQuery.trim());

        const res = await window.apiRequest(`/api/library?${params.toString()}`);
        if (reqSeq !== libFetchSeq) return;
        const items = (res && res.success && Array.isArray(res.items)) ? res.items : [];

        const statusTabsHtml = staff ? `
            <div class="ws-pill-row">
                <button type="button" class="ws-filter-pill ${libFilterStatus === 'approved' ? 'active' : ''}" data-lib-status="approved">Publicadas</button>
                <button type="button" class="ws-filter-pill ${libFilterStatus === 'pending' ? 'active' : ''}" data-lib-status="pending">Pendientes revisión</button>
                <button type="button" class="ws-filter-pill ${libFilterStatus === 'hidden' ? 'active' : ''}" data-lib-status="hidden">Ocultas / Rechazadas</button>
                <button type="button" class="ws-filter-pill ${libFilterStatus === 'all' ? 'active' : ''}" data-lib-status="all">Todas</button>
            </div>
        ` : (user ? `
            <div class="ws-pill-row">
                <button type="button" class="ws-filter-pill ${libFilterStatus === 'approved' ? 'active' : ''}" data-lib-status="approved">Publicadas</button>
                <button type="button" class="ws-filter-pill ${libFilterStatus === 'mine' ? 'active' : ''}" data-lib-status="mine">Mis aportes</button>
            </div>
        ` : '');

        const uploadActionHtml = user
            ? `<button type="button" class="btn-primary ws-primary-btn" id="btn-toggle-lib-upload">
                   <i data-lucide="${libShowUploadForm ? 'x' : 'upload'}"></i>
                   ${libShowUploadForm ? 'Cerrar formulario' : 'Subir investigación'}
               </button>`
            : `<button type="button" class="btn-primary ws-primary-btn" onclick="openAuthModal('login')">
                   <i data-lucide="log-in"></i> Inicia sesión para subir
               </button>`;

        const uploadFormHtml = (user && libShowUploadForm) ? `
            <form id="library-upload-form" class="ws-card ws-form-card">
                <h3>Subir investigación a la Biblioteca</h3>
                <p class="ws-form-hint">Adjunta un PDF o imagen (máx. 12 MB) o comparte un enlace académico. ${staff ? 'Se publicará directamente.' : 'Pasará primero por revisión de Moderación.'}</p>
                <div class="ws-form-grid">
                    <div class="form-group">
                        <label for="lib-inp-title">Título *</label>
                        <input type="text" id="lib-inp-title" required minlength="3" placeholder="Ej: Paisaje sonoro y memoria en el norte chileno">
                    </div>
                    <div class="form-group">
                        <label for="lib-inp-authors">Autor(es) *</label>
                        <input type="text" id="lib-inp-authors" required value="${esc(user.publicName || user.displayName || '')}" placeholder="Nombres de autores">
                    </div>
                    <div class="form-group">
                        <label for="lib-inp-category">Categoría</label>
                        <select id="lib-inp-category">
                            ${LIBRARY_CATEGORIES.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="lib-inp-country">País o Región</label>
                        <input type="text" id="lib-inp-country" placeholder="Ej: Chile, Andes, América del Sur">
                    </div>
                </div>
                <div class="form-group">
                    <label for="lib-inp-summary">Resumen / Utilidad pedagógica *</label>
                    <textarea id="lib-inp-summary" rows="3" required minlength="10" placeholder="Describe brevemente el enfoque geográfico y educativo del documento..."></textarea>
                </div>
                <div class="ws-form-grid">
                    <div class="form-group">
                        <label for="lib-inp-file">Archivo PDF o Imagen (opcional, máx. 12 MB)</label>
                        <input type="file" id="lib-inp-file" accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*">
                    </div>
                    <div class="form-group">
                        <label for="lib-inp-url">o Enlace externo (Drive, SciELO, Repositorio U)</label>
                        <input type="url" id="lib-inp-url" placeholder="https://...">
                    </div>
                </div>
                <div class="form-group">
                    <label for="lib-inp-tags">Etiquetas temáticas (separadas por coma)</label>
                    <input type="text" id="lib-inp-tags" placeholder="Ej: Cordillera, Memoria, Trabajo docente">
                </div>
                <div id="lib-upload-feedback" class="auth-feedback-error hidden"></div>
                <div class="ws-form-actions">
                    <button type="submit" class="btn-primary ws-primary-btn">
                        <i data-lucide="send"></i> Publicar investigación
                    </button>
                </div>
            </form>
        ` : '';

        const cardsHtml = items.length === 0
            ? `<div class="ws-empty-box"><i data-lucide="book-open"></i><p>No hay publicaciones en esta vista todavía.</p></div>`
            : `<div class="ws-library-grid">
                ${items.map(item => renderLibraryCardHtml(item, user, staff)).join('')}
               </div>`;

        // Al escribir en el buscador solo se actualiza la grilla de tarjetas para no destruir el input ni perder el foco
        const existingResults = document.getElementById('lib-results-container');
        if (resultsOnly && existingResults) {
            existingResults.innerHTML = cardsHtml;
            if (window.lucide) lucide.createIcons();
            return;
        }

        const wasSearchFocused = Boolean(document.activeElement && document.activeElement.id === 'lib-search-input');
        const selStart = wasSearchFocused ? document.activeElement.selectionStart : null;
        const selEnd = wasSearchFocused ? document.activeElement.selectionEnd : null;

        root.innerHTML = `
            <div class="ws-header-row">
                <div>
                    <h2 class="ws-title">Biblioteca de Investigaciones</h2>
                    <p class="ws-subtitle">Artículos, guías docentes, mapas e infografías aportadas y curadas por la comunidad.</p>
                </div>
                <div class="ws-header-actions">
                    ${uploadActionHtml}
                </div>
            </div>

            <div class="ws-toolbar ws-card">
                <div class="ws-search-wrap">
                    <i data-lucide="search"></i>
                    <input type="text" id="lib-search-input" class="ws-search-input" value="${esc(libQuery)}" placeholder="Buscar por título, autor, país o tema...">
                </div>
                <select id="lib-cat-select" class="ws-select" aria-label="Filtrar categoría">
                    <option value="all" ${libFilterCat === 'all' ? 'selected' : ''}>Todas las categorías</option>
                    ${LIBRARY_CATEGORIES.map(c => `<option value="${esc(c)}" ${libFilterCat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
                </select>
                ${statusTabsHtml}
            </div>

            ${uploadFormHtml}
            <div id="lib-results-container">${cardsHtml}</div>
        `;

        bindLibraryEvents();
        if (wasSearchFocused) {
            const restoredInput = document.getElementById('lib-search-input');
            if (restoredInput) {
                restoredInput.focus();
                if (typeof selStart === 'number' && typeof selEnd === 'number') {
                    try { restoredInput.setSelectionRange(selStart, selEnd); } catch (_err) { }
                }
            }
        }
        if (window.lucide) lucide.createIcons();
    };

    function renderLibraryCardHtml(item, user, staff) {
        const typeLabel = item.resourceType === 'pdf'
            ? `PDF${item.fileSize ? ` · ${fmtSize(item.fileSize)}` : ''}`
            : (item.resourceType === 'image' ? `Imagen${item.fileSize ? ` · ${fmtSize(item.fileSize)}` : ''}` : 'Enlace externo');

        const statusBadge = item.status !== 'approved'
            ? `<span class="badge ${item.status === 'pending' ? 'pending' : 'rejected'}">${item.status === 'pending' ? 'Pendiente' : esc(item.status)}</span>`
            : '';

        const tagsHtml = Array.isArray(item.tags) && item.tags.length
            ? `<div class="ws-tags-row">${item.tags.slice(0, 5).map(t => `<span class="ws-tag">${esc(t)}</span>`).join('')}</div>`
            : '';

        const fileLinkHtml = item.hasFile
            ? `<a href="${esc(item.fileUrl)}" target="_blank" rel="noopener noreferrer" class="ws-btn-link">
                   <i data-lucide="${item.resourceType === 'image' ? 'image' : 'file-text'}"></i> Abrir archivo
               </a>`
            : '';

        const extLinkHtml = item.externalUrl
            ? `<a href="${esc(item.externalUrl)}" target="_blank" rel="noopener noreferrer" class="ws-btn-link">
                   <i data-lucide="external-link"></i> Ver enlace externo
               </a>`
            : '';

        const canManage = typeof window.canCurrentUserManageItem === 'function'
            ? window.canCurrentUserManageItem(item.submittedByUserId, item.submittedByRole || 'user')
            : (staff || (user && Number(user.id) === Number(item.submittedByUserId)));
        const modControls = [];
        if (staff && canManage && item.status !== 'approved') {
            modControls.push(`<button type="button" class="btn-mod-approve" onclick="moderateLibraryItemAction(${item.id}, 'approved')"><i data-lucide="check"></i> Aprobar</button>`);
        }
        if (staff && canManage && item.status === 'approved') {
            modControls.push(`<button type="button" class="btn-mod-hide" onclick="moderateLibraryItemAction(${item.id}, 'hidden')"><i data-lucide="eye-off"></i> Ocultar</button>`);
        }
        if (staff && canManage && item.status === 'pending') {
            modControls.push(`<button type="button" class="btn-mod-reject" onclick="moderateLibraryItemAction(${item.id}, 'rejected')"><i data-lucide="x"></i> Rechazar</button>`);
        }
        if (canManage) {
            modControls.push(`<button type="button" class="btn-mod-delete" onclick="deleteLibraryItemAction(${item.id})"><i data-lucide="trash-2"></i> Eliminar</button>`);
        }

        return `
            <article class="ws-card ws-lib-card">
                <div class="ws-lib-card-top">
                    <span class="ws-type-pill">${esc(typeLabel)}</span>
                    <div class="ws-lib-badges">
                        ${statusBadge}
                        <span class="ws-cat-pill">${esc(item.category)}</span>
                    </div>
                </div>
                <h3 class="ws-lib-title">${esc(item.title)}</h3>
                <div class="ws-lib-meta">
                    <span>${esc(item.authors)}</span>
                    ${item.country ? `<span>&bull; ${esc(item.country)}</span>` : ''}
                    ${item.createdAt ? `<span>&bull; ${fmtDate(item.createdAt)}</span>` : ''}
                </div>
                <p class="ws-lib-summary">${esc(item.summary)}</p>
                ${tagsHtml}
                <div class="ws-lib-actions">
                    ${fileLinkHtml}
                    ${extLinkHtml}
                </div>
                ${modControls.length ? `<div class="ws-mod-bar">${modControls.join('')}</div>` : ''}
            </article>
        `;
    }

    function bindLibraryEvents() {
        const toggleBtn = document.getElementById('btn-toggle-lib-upload');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                libShowUploadForm = !libShowUploadForm;
                window.loadLibraryWorkspace();
            });
        }

        const searchEl = document.getElementById('lib-search-input');
        if (searchEl) {
            let timer = null;
            searchEl.addEventListener('input', () => {
                libQuery = searchEl.value;
                clearTimeout(timer);
                timer = setTimeout(() => window.loadLibraryWorkspace({ resultsOnly: true }), 240);
            });
        }

        const catSel = document.getElementById('lib-cat-select');
        if (catSel) {
            catSel.addEventListener('change', () => {
                libFilterCat = catSel.value;
                window.loadLibraryWorkspace();
            });
        }

        document.querySelectorAll('[data-lib-status]').forEach(btn => {
            btn.addEventListener('click', () => {
                libFilterStatus = btn.getAttribute('data-lib-status') || 'approved';
                window.loadLibraryWorkspace();
            });
        });

        const form = document.getElementById('library-upload-form');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const fb = document.getElementById('lib-upload-feedback');
                if (fb) fb.classList.add('hidden');

                const fd = new FormData();
                fd.append('title', document.getElementById('lib-inp-title').value.trim());
                fd.append('authors', document.getElementById('lib-inp-authors').value.trim());
                fd.append('category', document.getElementById('lib-inp-category').value);
                fd.append('country', document.getElementById('lib-inp-country').value.trim());
                fd.append('summary', document.getElementById('lib-inp-summary').value.trim());
                fd.append('tags', document.getElementById('lib-inp-tags').value.trim());
                fd.append('externalUrl', document.getElementById('lib-inp-url').value.trim());
                const fileInput = document.getElementById('lib-inp-file');
                if (fileInput && fileInput.files && fileInput.files[0]) {
                    fd.append('file', fileInput.files[0]);
                }

                const token = localStorage.getItem('atlas_auth_token') || '';
                const headers = token ? { Authorization: `Bearer ${token}` } : {};
                let res = null;
                try {
                    const resp = await fetch('/api/library', { method: 'POST', headers, body: fd });
                    res = await resp.json();
                } catch (_err) {
                    res = { success: false, error: 'Error de conexión al subir la publicación.' };
                }

                if (!res || !res.success) {
                    if (fb) {
                        fb.textContent = (res && res.error) || 'No se pudo guardar la investigación.';
                        fb.classList.remove('hidden');
                    }
                    return;
                }

                libShowUploadForm = false;
                if (typeof window.showMapTopoBadge === 'function') {
                    window.showMapTopoBadge(res.message || 'Investigación registrada.', 3200);
                }
                window.loadLibraryWorkspace();
            });
        }
    }

    async function confirmWorkspaceAction(opts) {
        if (typeof window.askConfirmation === 'function') {
            const res = await window.askConfirmation(opts);
            return Boolean(res && res.confirmed);
        }
        return window.confirm(opts.message || opts.title || '¿Confirmas esta acción?');
    }

    window.moderateLibraryItemAction = async function (itemId, status) {
        const titles = {
            approved: '¿Aprobar esta publicación?',
            hidden: '¿Ocultar esta publicación?',
            rejected: '¿Rechazar esta publicación?',
        };
        const confirmed = await confirmWorkspaceAction({
            title: titles[status] || '¿Modificar estado de la publicación?',
            message: 'Se actualizará su visibilidad en la Biblioteca de Investigaciones.',
            confirmLabel: status === 'rejected' ? 'Rechazar' : (status === 'hidden' ? 'Ocultar' : 'Confirmar'),
            variant: status === 'rejected' ? 'danger' : 'primary',
        });
        if (!confirmed) return;

        const res = await window.apiRequest(`/api/library/${itemId}/moderate`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
        });
        if (res && res.success) {
            window.loadLibraryWorkspace();
        } else if (res && res.error && typeof window.showMapTopoBadge === 'function') {
            window.showMapTopoBadge(res.error, 3200);
        }
    };

    window.deleteLibraryItemAction = async function (itemId) {
        const confirmed = await confirmWorkspaceAction({
            title: '¿Eliminar publicación de la Biblioteca?',
            message: '¿Estás seguro de que deseas eliminar permanentemente esta publicación y su archivo adjunto?',
            confirmLabel: 'Sí, eliminar',
            variant: 'danger',
        });
        if (!confirmed) return;

        const res = await window.apiRequest(`/api/library/${itemId}`, { method: 'DELETE' });
        if (res && res.success) {
            window.loadLibraryWorkspace();
        } else if (res && res.error && typeof window.showMapTopoBadge === 'function') {
            window.showMapTopoBadge(res.error, 3200);
        }
    };

    // =========================================================================
    // Foro de Discusión Académico
    // =========================================================================

    window.loadForumWorkspace = async function ({ resultsOnly = false } = {}) {
        const root = document.getElementById('forum-workspace-root');
        if (!root) return;

        if (activeThreadId !== null) {
            await renderForumThreadDetailView(root, activeThreadId);
            return;
        }

        const reqSeq = ++forumFetchSeq;
        const user = getUser();
        const staff = isStaff();
        const params = new URLSearchParams();
        if (forumFilterCat && forumFilterCat !== 'all') params.set('category', forumFilterCat);
        if (forumRelatedSongId) params.set('songId', String(forumRelatedSongId));
        if (forumQuery.trim()) params.set('q', forumQuery.trim());
        params.set('sort', forumSort === 'popular' ? 'popular' : 'recent');
        if (staff) params.set('includeHidden', '1');

        const res = await window.apiRequest(`/api/forum/threads?${params.toString()}`);
        if (reqSeq !== forumFetchSeq) return;
        let threads = (res && res.success && Array.isArray(res.threads)) ? res.threads : [];
        threads = threads.map(t => ({ ...t, effectivePinned: resolveEffectiveUserPinned(t, user) }));
        if (forumSort === 'pinned') {
            threads = threads.filter(t => t.effectivePinned);
        } else if (!user) {
            threads.sort((a, b) => Number(b.effectivePinned) - Number(a.effectivePinned));
        }

        const newBtnHtml = user
            ? `<button type="button" class="btn-primary ws-primary-btn" id="btn-toggle-forum-new">
                   <i data-lucide="${forumShowNewThread ? 'x' : 'plus'}"></i>
                   ${forumShowNewThread ? 'Cerrar editor' : 'Nuevo tema de discusión'}
               </button>`
            : `<button type="button" class="btn-primary ws-primary-btn" onclick="openAuthModal('login')">
                   <i data-lucide="log-in"></i> Inicia sesión para participar
               </button>`;

        const draftCat = (forumDraftSeed && forumDraftSeed.category) ? forumDraftSeed.category : FORUM_CATEGORIES[0];
        const draftTitle = (forumDraftSeed && forumDraftSeed.title) ? forumDraftSeed.title : '';
        const draftBody = (forumDraftSeed && forumDraftSeed.body) ? forumDraftSeed.body : '';
        const draftSongBanner = (forumDraftSeed && forumDraftSeed.relatedSongId)
            ? `<div class="ws-draft-song-banner">
                   <span><i data-lucide="music"></i> Canción vinculada: <strong>${esc(forumDraftSeed.relatedSongTitle || ('Canción #' + forumDraftSeed.relatedSongId))}</strong>${forumDraftSeed.relatedSongArtist ? ` — ${esc(forumDraftSeed.relatedSongArtist)}` : ''}</span>
                   <button type="button" class="ws-filter-pill" onclick="clearForumDraftSong()">Desvincular</button>
               </div>`
            : '';

        const newFormHtml = (user && forumShowNewThread) ? `
            <form id="forum-new-thread-form" class="ws-card ws-form-card">
                <h3>Abrir nuevo hilo en el Foro</h3>
                ${draftSongBanner}
                <div class="ws-form-grid">
                    <div class="form-group">
                        <label for="forum-inp-title">Título del debate *</label>
                        <input type="text" id="forum-inp-title" required minlength="4" value="${esc(draftTitle)}" placeholder="Ej: Propuesta de uso en clases de Geografía Humana">
                    </div>
                    <div class="form-group">
                        <label for="forum-inp-cat">Categoría</label>
                        <select id="forum-inp-cat">
                            ${FORUM_CATEGORIES.map(c => `<option value="${esc(c)}" ${c === draftCat ? 'selected' : ''}>${esc(c)}</option>`).join('')}
                        </select>
                    </div>
                </div>
                <div class="form-group">
                    <label for="forum-inp-body">Mensaje inicial *</label>
                    <textarea id="forum-inp-body" rows="5" required minlength="10" placeholder="Plantea tu pregunta, análisis o propuesta para la comunidad...">${esc(draftBody)}</textarea>
                </div>
                <div id="forum-new-feedback" class="auth-feedback-error hidden"></div>
                <div class="ws-form-actions">
                    <button type="submit" class="btn-primary ws-primary-btn">
                        <i data-lucide="send"></i> Publicar hilo
                    </button>
                </div>
            </form>
        ` : '';

        const songFilterChipHtml = forumRelatedSongId ? `
            <div class="ws-song-filter-chip">
                <span><i data-lucide="music"></i> Debates sobre: <strong>${esc(forumRelatedSongLabel || ('Canción #' + forumRelatedSongId))}</strong></span>
                <button type="button" class="ws-filter-pill" onclick="clearForumSongFilter()">Ver todos los temas</button>
            </div>
        ` : '';

        const listHtml = threads.length === 0
            ? `<div class="ws-empty-box"><i data-lucide="messages-square"></i><p>${forumSort === 'pinned' ? 'Todavía no has fijado ningún hilo como favorito.' : 'No hay hilos con esos filtros todavía.'}</p></div>`
            : `<div class="ws-forum-list">
                ${threads.map(t => `
                    <article class="ws-card ws-forum-row ${t.status === 'hidden' ? 'is-hidden-thread' : ''}" onclick="openForumThread(${t.id})">
                        <div class="ws-forum-main">
                            <div class="ws-forum-badges">
                                ${t.effectivePinned ? '<span class="ws-pin-pill"><i data-lucide="pin"></i> Fijado por ti</span>' : ''}
                                ${t.isPopular ? '<span class="ws-popular-pill"><i data-lucide="flame"></i> Popular</span>' : ''}
                                <span class="ws-cat-pill">${esc(t.category)}</span>
                                ${t.relatedSongId ? `<button type="button" class="ws-song-link-pill" onclick="event.stopPropagation(); jumpToSongFromForum(${t.relatedSongId})" title="Abrir canción en el Mapa"><i data-lucide="music"></i> ${esc(t.relatedSongTitle || ('Canción #' + t.relatedSongId))}</button>` : ''}
                                ${t.status === 'hidden' ? '<span class="badge rejected">Oculto</span>' : ''}
                            </div>
                            <h3 class="ws-forum-title">${esc(t.title)}</h3>
                            <p class="ws-forum-excerpt">${esc(t.body.slice(0, 170))}${t.body.length > 170 ? '...' : ''}</p>
                            <div class="ws-forum-meta">
                                <span>Por <strong>${esc(t.authorName)}</strong></span>
                                <span>&bull; ${fmtDate(t.updatedAt || t.createdAt)}</span>
                            </div>
                        </div>
                        <div class="ws-forum-stats-col">
                            <button type="button" class="ws-forum-action-btn ${t.effectivePinned ? 'is-pinned' : ''}" onclick="event.stopPropagation(); toggleForumPinAction(${t.id})" title="${t.effectivePinned ? 'Quitar de tus fijados' : 'Fijar arriba según tu interés'}">
                                <i data-lucide="pin"></i>
                            </button>
                            <button type="button" class="ws-forum-action-btn ${t.userLiked ? 'is-liked' : ''}" onclick="event.stopPropagation(); toggleForumLikeAction(${t.id})" title="Apoyar hilo (cuenta para Popular)">
                                <i data-lucide="thumbs-up"></i>
                                <span>${t.likesCount || 0}</span>
                            </button>
                            <div class="ws-forum-replies-pill" title="Respuestas">
                                <i data-lucide="message-circle"></i>
                                <span>${t.replyCount}</span>
                            </div>
                        </div>
                    </article>
                `).join('')}
               </div>`;

        // Al buscar en el foro solo se reemplaza la lista de hilos para mantener intacto el cursor del input
        const existingForumResults = document.getElementById('forum-results-container');
        if (resultsOnly && existingForumResults) {
            existingForumResults.innerHTML = listHtml;
            if (window.lucide) lucide.createIcons();
            return;
        }

        const wasSearchFocused = Boolean(document.activeElement && document.activeElement.id === 'forum-search-input');
        const selStart = wasSearchFocused ? document.activeElement.selectionStart : null;
        const selEnd = wasSearchFocused ? document.activeElement.selectionEnd : null;

        root.innerHTML = `
            <div class="ws-header-row">
                <div>
                    <h2 class="ws-title">Foro de Discusión Académico</h2>
                    <p class="ws-subtitle">Intercambia experiencias docentes, propuestas musicales y análisis territoriales.</p>
                </div>
                <div class="ws-header-actions">${newBtnHtml}</div>
            </div>

            <div class="ws-toolbar ws-card">
                <div class="ws-search-wrap">
                    <i data-lucide="search"></i>
                    <input type="text" id="forum-search-input" class="ws-search-input" value="${esc(forumQuery)}" placeholder="Buscar temas o palabras clave...">
                </div>
                <div class="ws-pill-row" aria-label="Ordenar hilos">
                    <button type="button" class="ws-filter-pill ${forumSort === 'recent' ? 'active' : ''}" data-forum-sort="recent">Recientes</button>
                    <button type="button" class="ws-filter-pill ${forumSort === 'popular' ? 'active' : ''}" data-forum-sort="popular">Populares</button>
                    <button type="button" class="ws-filter-pill ${forumSort === 'pinned' ? 'active' : ''}" data-forum-sort="pinned">Mis fijados</button>
                </div>
                <div class="ws-pill-row">
                    <button type="button" class="ws-filter-pill ${forumFilterCat === 'all' ? 'active' : ''}" data-forum-cat="all">Todos</button>
                    ${FORUM_CATEGORIES.map(c => `<button type="button" class="ws-filter-pill ${forumFilterCat === c ? 'active' : ''}" data-forum-cat="${esc(c)}">${esc(c)}</button>`).join('')}
                </div>
            </div>

            ${songFilterChipHtml}
            ${newFormHtml}
            <div id="forum-results-container">${listHtml}</div>
        `;

        bindForumListEvents();
        if (wasSearchFocused) {
            const restoredInput = document.getElementById('forum-search-input');
            if (restoredInput) {
                restoredInput.focus();
                if (typeof selStart === 'number' && typeof selEnd === 'number') {
                    try { restoredInput.setSelectionRange(selStart, selEnd); } catch (_err) { }
                }
            }
        }
        if (window.lucide) lucide.createIcons();
    };

    async function renderForumThreadDetailView(root, threadId) {
        const res = await window.apiRequest(`/api/forum/threads/${threadId}`);
        if (!res || !res.success || !res.thread) {
            activeThreadId = null;
            window.loadForumWorkspace();
            return;
        }
        const t = res.thread;
        const posts = res.posts || [];
        const user = getUser();
        const staff = isStaff();
        const effectivePinned = resolveEffectiveUserPinned(t, user);
        const canManageThread = typeof window.canCurrentUserManageItem === 'function'
            ? window.canCurrentUserManageItem(t.authorUserId, t.authorRole || 'user')
            : (staff || (user && Number(user.id) === Number(t.authorUserId)));

        const userActionsHtml = `
            <button type="button" class="ws-forum-action-btn ${effectivePinned ? 'is-pinned' : ''}" onclick="toggleForumPinAction(${t.id})">
                <i data-lucide="pin"></i> ${effectivePinned ? 'Fijado para ti' : 'Fijar por interés'}
            </button>
            <button type="button" class="ws-forum-action-btn ${t.userLiked ? 'is-liked' : ''}" onclick="toggleForumLikeAction(${t.id})">
                <i data-lucide="thumbs-up"></i> Apoyar (${t.likesCount || 0})
            </button>
        `;

        const staffControls = (staff && canManageThread) ? `
            <button type="button" class="btn-mod-hide" onclick="moderateForumThreadAction(${t.id}, { status: '${t.status === 'hidden' ? 'approved' : 'hidden'}' })">
                <i data-lucide="${t.status === 'hidden' ? 'eye' : 'eye-off'}"></i> ${t.status === 'hidden' ? 'Mostrar' : 'Ocultar'}
            </button>
        ` : '';

        const deleteThreadBtn = canManageThread
            ? `<button type="button" class="btn-mod-delete" onclick="deleteForumThreadAction(${t.id})"><i data-lucide="trash-2"></i> Eliminar hilo</button>`
            : '';

        const replyBox = user ? `
            <form id="forum-reply-form" class="ws-card ws-form-card">
                <label for="forum-reply-text" style="font-weight:700; font-size:0.84rem;">Responder en este hilo</label>
                <textarea id="forum-reply-text" rows="3" required minlength="2" placeholder="Escribe tu aporte o respuesta..."></textarea>
                <div id="forum-reply-feedback" class="auth-feedback-error hidden"></div>
                <div class="ws-form-actions">
                    <button type="submit" class="btn-primary ws-primary-btn">
                        <i data-lucide="send"></i> Enviar respuesta
                    </button>
                </div>
            </form>
        ` : `
            <div class="ws-card ws-guest-cta">
                <span>Inicia sesión para responder en este debate.</span>
                <button type="button" class="btn-primary ws-primary-btn" onclick="openAuthModal('login')">Iniciar sesión</button>
            </div>
        `;

        root.innerHTML = `
            <div class="ws-thread-nav">
                <button type="button" class="btn-modal-secondary" id="btn-forum-back">
                    <i data-lucide="arrow-left"></i> Volver a los temas
                </button>
            </div>

            <article class="ws-card ws-thread-op">
                <div class="ws-forum-badges">
                    ${effectivePinned ? '<span class="ws-pin-pill"><i data-lucide="pin"></i> Fijado por ti</span>' : ''}
                    ${t.isPopular ? '<span class="ws-popular-pill"><i data-lucide="flame"></i> Popular</span>' : ''}
                    <span class="ws-cat-pill">${esc(t.category)}</span>
                    ${t.relatedSongId ? `<button type="button" class="ws-song-link-pill" onclick="jumpToSongFromForum(${t.relatedSongId})" title="Ver canción en el Mapa"><i data-lucide="music"></i> ${esc(t.relatedSongTitle || ('Canción #' + t.relatedSongId))}${t.relatedSongArtist ? ` — ${esc(t.relatedSongArtist)}` : ''}</button>` : ''}
                </div>
                <h2 class="ws-title" style="margin-top:0.5rem;">${esc(t.title)}</h2>
                <div class="ws-forum-meta" style="margin-bottom:0.75rem;">
                    <span>Publicado por <strong>${esc(t.authorName)}</strong></span>
                    <span>&bull; ${fmtDate(t.createdAt)}</span>
                </div>
                <div class="ws-thread-body">${esc(t.body)}</div>
                <div class="ws-mod-bar">${userActionsHtml}${staffControls}${deleteThreadBtn}</div>
            </article>

            <div class="ws-posts-section">
                <h3 class="ws-posts-heading">Respuestas (${posts.length})</h3>
                ${posts.length === 0 ? '<p class="ws-empty-inline">Aún no hay respuestas. Sé la primera persona en aportar.</p>' : posts.map(p => {
                    const canDelPost = typeof window.canCurrentUserManageItem === 'function'
                        ? window.canCurrentUserManageItem(p.authorUserId, p.authorRole || 'user')
                        : (staff || (user && Number(user.id) === Number(p.authorUserId)));
                    return `
                        <div class="ws-card ws-post-item">
                            <div class="ws-post-header">
                                <div>
                                    <strong>${esc(p.authorName)}</strong>
                                    <span class="ws-post-date">${fmtDate(p.createdAt)}</span>
                                </div>
                                ${canDelPost ? `<button type="button" class="ws-post-delete-btn" onclick="deleteForumPostAction(${p.id})" title="Eliminar respuesta" aria-label="Eliminar respuesta"><i data-lucide="trash-2"></i></button>` : ''}
                            </div>
                            <div class="ws-post-body">${esc(p.content)}</div>
                        </div>
                    `;
                }).join('')}
            </div>

            ${replyBox}
        `;

        const backBtn = document.getElementById('btn-forum-back');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                activeThreadId = null;
                window.loadForumWorkspace();
            });
        }

        const replyForm = document.getElementById('forum-reply-form');
        if (replyForm) {
            replyForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const content = document.getElementById('forum-reply-text').value.trim();
                const fb = document.getElementById('forum-reply-feedback');
                if (fb) fb.classList.add('hidden');
                const r = await window.apiRequest(`/api/forum/threads/${threadId}/posts`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ content }),
                });
                if (!r || !r.success) {
                    if (fb) {
                        fb.textContent = (r && r.error) || 'No se pudo publicar tu respuesta.';
                        fb.classList.remove('hidden');
                    }
                    return;
                }
                window.loadForumWorkspace();
            });
        }

        if (window.lucide) lucide.createIcons();
    }

    function bindForumListEvents() {
        const toggleBtn = document.getElementById('btn-toggle-forum-new');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                forumShowNewThread = !forumShowNewThread;
                window.loadForumWorkspace();
            });
        }

        const searchEl = document.getElementById('forum-search-input');
        if (searchEl) {
            let timer = null;
            searchEl.addEventListener('input', () => {
                forumQuery = searchEl.value;
                clearTimeout(timer);
                timer = setTimeout(() => window.loadForumWorkspace({ resultsOnly: true }), 240);
            });
        }

        document.querySelectorAll('[data-forum-sort]').forEach(btn => {
            btn.addEventListener('click', () => {
                forumSort = btn.getAttribute('data-forum-sort') || 'recent';
                window.loadForumWorkspace();
            });
        });

        document.querySelectorAll('[data-forum-cat]').forEach(btn => {
            btn.addEventListener('click', () => {
                forumFilterCat = btn.getAttribute('data-forum-cat') || 'all';
                window.loadForumWorkspace();
            });
        });

        const form = document.getElementById('forum-new-thread-form');
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const fb = document.getElementById('forum-new-feedback');
                if (fb) fb.classList.add('hidden');
                const payload = {
                    title: document.getElementById('forum-inp-title').value.trim(),
                    category: document.getElementById('forum-inp-cat').value,
                    body: document.getElementById('forum-inp-body').value.trim(),
                    relatedSongId: (forumDraftSeed && forumDraftSeed.relatedSongId) ? Number(forumDraftSeed.relatedSongId) : null,
                    relatedCommentId: (forumDraftSeed && forumDraftSeed.relatedCommentId) ? Number(forumDraftSeed.relatedCommentId) : null,
                };
                const res = await window.apiRequest('/api/forum/threads', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });
                if (!res || !res.success) {
                    if (fb) {
                        fb.textContent = (res && res.error) || 'No se pudo crear el hilo.';
                        fb.classList.remove('hidden');
                    }
                    return;
                }
                forumShowNewThread = false;
                forumDraftSeed = null;
                activeThreadId = res.threadId || null;
                window.loadForumWorkspace();
            });
        }
    }

    window.toggleForumPinAction = async function (threadId) {
        const user = getUser();
        if (!user) {
            toggleGuestPinnedThreadId(threadId);
            window.loadForumWorkspace();
            return;
        }
        const res = await window.apiRequest(`/api/forum/threads/${threadId}/pin`, { method: 'POST' });
        if (res && res.success) window.loadForumWorkspace();
    };

    window.toggleForumLikeAction = async function (threadId) {
        const user = getUser();
        if (!user) {
            if (typeof window.openAuthModal === 'function') window.openAuthModal('login');
            return;
        }
        const res = await window.apiRequest(`/api/forum/threads/${threadId}/like`, { method: 'POST' });
        if (res && res.success) window.loadForumWorkspace();
    };

    window.clearForumDraftSong = function () {
        if (forumDraftSeed) {
            forumDraftSeed.relatedSongId = null;
            forumDraftSeed.relatedCommentId = null;
        }
        window.loadForumWorkspace();
    };

    window.clearForumSongFilter = function () {
        forumRelatedSongId = null;
        forumRelatedSongLabel = '';
        window.loadForumWorkspace();
    };

    window.openForumFromSongComment = function (opts) {
        const songTitle = (opts && opts.songTitle) || 'esta canción';
        const author = (opts && opts.commentAuthor) || 'un participante';
        const text = (opts && opts.commentText) || '';
        const quote = text ? `> "${text}" — ${author}\n\n` : '';
        forumDraftSeed = {
            title: opts && opts.commentId
                ? `Debate sobre "${songTitle}" (aporte de ${author})`
                : `Debate sobre "${songTitle}"`,
            body: `${quote}Planteamiento en el foro:\n`,
            category: 'Territorio y Paisaje',
            relatedSongId: opts ? opts.songId : null,
            relatedSongTitle: songTitle,
            relatedSongArtist: (opts && opts.songArtist) || '',
            relatedCommentId: (opts && opts.commentId) || null,
        };
        activeThreadId = null;
        forumShowNewThread = true;
        forumRelatedSongId = null;
        if (typeof window.switchAppArea === 'function') {
            window.switchAppArea('forum');
        } else {
            window.loadForumWorkspace();
        }
    };

    window.openForumForSong = function (songId, songLabel = '', threadId = null) {
        forumRelatedSongId = Number(songId) || null;
        forumRelatedSongLabel = songLabel || '';
        forumShowNewThread = false;
        activeThreadId = threadId || null;
        if (typeof window.switchAppArea === 'function') {
            window.switchAppArea('forum');
        } else {
            window.loadForumWorkspace();
        }
    };

    window.jumpToSongFromForum = function (songId) {
        if (typeof window.switchAppArea === 'function') {
            window.switchAppArea('map');
        }
        if (typeof window.focusSongById === 'function') {
            setTimeout(() => window.focusSongById(songId), 90);
        }
    };

    window.openForumThread = function (threadId) {
        activeThreadId = threadId;
        window.loadForumWorkspace();
    };

    window.moderateForumThreadAction = async function (threadId, payload) {
        const willHide = payload && payload.status === 'hidden';
        const confirmed = await confirmWorkspaceAction({
            title: willHide ? '¿Ocultar este hilo del Foro?' : '¿Volver a mostrar este hilo?',
            message: willHide
                ? 'El tema dejará de mostrarse al público hasta que sea restaurado.'
                : 'El tema volverá a ser visible para la comunidad.',
            confirmLabel: willHide ? 'Ocultar hilo' : 'Mostrar hilo',
            variant: willHide ? 'danger' : 'primary',
        });
        if (!confirmed) return;

        const res = await window.apiRequest(`/api/forum/threads/${threadId}/moderate`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
        if (res && res.success) {
            window.loadForumWorkspace();
        } else if (res && res.error && typeof window.showMapTopoBadge === 'function') {
            window.showMapTopoBadge(res.error, 3200);
        }
    };

    window.deleteForumThreadAction = async function (threadId) {
        const confirmed = await confirmWorkspaceAction({
            title: '¿Eliminar este hilo de discusión?',
            message: '¿Estás seguro? Se eliminará el tema completo junto con todas sus respuestas.',
            confirmLabel: 'Sí, eliminar hilo',
            variant: 'danger',
        });
        if (!confirmed) return;

        const res = await window.apiRequest(`/api/forum/threads/${threadId}`, { method: 'DELETE' });
        if (res && res.success) {
            activeThreadId = null;
            window.loadForumWorkspace();
        } else if (res && res.error && typeof window.showMapTopoBadge === 'function') {
            window.showMapTopoBadge(res.error, 3200);
        }
    };

    window.deleteForumPostAction = async function (postId) {
        const confirmed = await confirmWorkspaceAction({
            title: '¿Eliminar esta respuesta?',
            message: '¿Estás seguro de que deseas eliminar esta respuesta del hilo?',
            confirmLabel: 'Sí, eliminar',
            variant: 'danger',
        });
        if (!confirmed) return;

        const res = await window.apiRequest(`/api/forum/posts/${postId}`, { method: 'DELETE' });
        if (res && res.success) {
            window.loadForumWorkspace();
        } else if (res && res.error && typeof window.showMapTopoBadge === 'function') {
            window.showMapTopoBadge(res.error, 3200);
        }
    };
})();
