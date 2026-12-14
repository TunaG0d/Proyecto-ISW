/* Módulo de taxonomía relacional de 5 ejes (Ulises), multilingüe (8 idiomas), sugeridor local y curaduría Mod/Owner */

(function () {
    const VALID_LANGS = ['es', 'en', 'zh', 'hi', 'fr', 'ar', 'pt', 'ru'];

    window.currentTaxonomyLang = localStorage.getItem('atlas_taxonomy_lang') || 'es';
    if (!VALID_LANGS.includes(window.currentTaxonomyLang)) window.currentTaxonomyLang = 'es';

    window.taxonomyCatalog = [];
    window.taxonomyByCode = new Map();
    window.taxonomyAxes = {
        eje1_relacion: [],
        eje2_mirada: [],
        eje3_escala: [],
        eje5_paisaje: [],
        eje5_tono: [],
        tematica: [],
    };
    window.isoLanguagesCatalog = [];
    window.selectedSubmissionTagCodes = new Set();

    let suggestDebounceTimer = null;
    let lastSuggestions = [];
    let thematicSearchTerm = '';

    function getUiStrings() {
        const tt = typeof window.t === 'function' ? window.t : (k) => k;
        return {
            eje1Title: tt('eje1Title'),
            eje2cTitle: tt('eje2cTitle'),
            eje3Title: tt('eje3Title'),
            eje5Title: tt('eje5Title'),
            eje5ToneTitle: tt('eje5ToneTitle'),
            thematicTitle: tt('thematicTitle'),
            thematicFilterPlaceholder: tt('thematicFilterPlaceholder'),
            suggestBtn: tt('suggestBtn'),
            suggestHint: tt('suggestHint'),
            defHintEmpty: tt('defHintEmpty'),
            noSuggestions: tt('noSuggestions'),
            suggestLoading: tt('suggestLoading'),
            closedRuleNote: tt('closedRuleNote'),
        };
    }

    function escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    window.getLocalizedTagLabel = function (tagOrCode) {
        const lang = window.currentTaxonomyLang || window.currentUiLang || 'es';
        if (typeof tagOrCode === 'string') {
            const found = window.taxonomyByCode.get(tagOrCode);
            if (!found) return tagOrCode;
            if (found.labels && found.labels[lang]) return found.labels[lang];
            return (lang === 'en' ? found.labelEn : (lang === 'pt' ? found.labelPt : found.labelEs)) || found.label;
        }
        if (!tagOrCode) return '';
        if (tagOrCode.labels && tagOrCode.labels[lang]) return tagOrCode.labels[lang];
        if (tagOrCode.code && window.taxonomyByCode.has(tagOrCode.code)) {
            const cat = window.taxonomyByCode.get(tagOrCode.code);
            if (cat && cat.labels && cat.labels[lang]) return cat.labels[lang];
            if (cat && cat.label) return cat.label;
        }
        return (lang === 'en' ? tagOrCode.labelEn : (lang === 'pt' ? tagOrCode.labelPt : tagOrCode.labelEs)) || tagOrCode.label || tagOrCode.code;
    };

    window.loadTaxonomyCatalog = async function (lang = window.currentTaxonomyLang) {
        const targetLang = VALID_LANGS.includes(lang) ? lang : 'es';
        try {
            const res = await fetch(`/api/tags?lang=${encodeURIComponent(targetLang)}`);
            if (!res.ok) return false;
            const data = await res.json();
            if (!data || !data.success) return false;

            window.taxonomyCatalog = Array.isArray(data.tags) ? data.tags : [];
            window.taxonomyByCode = new Map(window.taxonomyCatalog.map(t => [t.code, t]));
            window.taxonomyAxes = {
                eje1_relacion: (data.axes && data.axes.eje1_relacion) || [],
                eje2_mirada: (data.axes && data.axes.eje2_mirada) || [],
                eje3_escala: (data.axes && data.axes.eje3_escala) || [],
                eje5_paisaje: (data.axes && data.axes.eje5_paisaje) || [],
                eje5_tono: (data.axes && data.axes.eje5_tono) || [],
                tematica: (data.axes && data.axes.tematica) || [],
            };
            window.isoLanguagesCatalog = Array.isArray(data.languages) ? data.languages : [];

            populateIsoLanguageDropdown();
            renderAllSubmissionAxisPickers();
            if (typeof window.populateAdvancedFilterOptions === 'function') {
                window.populateAdvancedFilterOptions();
            }
            return true;
        } catch (_) {
            return false;
        }
    };

    window.setTaxonomyLang = async function (lang) {
        if (!VALID_LANGS.includes(lang)) return;
        window.currentTaxonomyLang = lang;
        localStorage.setItem('atlas_taxonomy_lang', lang);
        await window.loadTaxonomyCatalog(lang);
        if (lastSuggestions.length > 0) {
            renderTagSuggestionsList(lastSuggestions);
        }
        if (typeof window.getSelectedSongObject === 'function' && typeof window.selectSong === 'function') {
            const activeSong = window.getSelectedSongObject();
            if (activeSong) {
                window.selectSong(activeSong, false, false, { pushHistory: false });
            }
        }
    };

    function populateIsoLanguageDropdown() {
        const sel = document.getElementById('song-language');
        if (!sel || window.isoLanguagesCatalog.length === 0) return;
        const prev = sel.value;
        const lang = window.currentTaxonomyLang || 'es';
        const placeholder = lang === 'en' ? 'Select language (ISO 639)...' : (lang === 'pt' ? 'Selecione o idioma (ISO 639)...' : 'Selecciona el idioma (ISO 639)...');
        sel.innerHTML = `<option value="">${placeholder}</option>` + window.isoLanguagesCatalog.map(item => {
            const lbl = item[lang] || item.en || item.es;
            return `<option value="${escapeHtml(item.es)}" data-iso="${escapeHtml(item.code)}">${escapeHtml(lbl)} (${escapeHtml(item.code)})</option>`;
        }).join('');
        if (prev) sel.value = prev;
    }

    function updateAxisDefinitionPreview(axisKey, tagObj) {
        const previewEl = document.getElementById(`axis-def-${axisKey}`);
        if (!previewEl) return;
        const ui = getUiStrings();
        if (!tagObj) {
            previewEl.innerHTML = `<span class="axis-def-muted">${ui.defHintEmpty}</span>`;
            return;
        }
        const label = window.getLocalizedTagLabel(tagObj);
        const def = tagObj.definition || tagObj.defEs || '';
        previewEl.innerHTML = `<strong>${escapeHtml(label)}:</strong> ${escapeHtml(def)}`;
    }

    function syncEmotionToneVisibility() {
        const toneGroup = document.getElementById('axis-eje5-tone-group');
        if (!toneGroup) return;
        const hasEmotions = window.selectedSubmissionTagCodes.has('PAISAJE_EMOCIONES');
        toneGroup.classList.toggle('hidden', !hasEmotions);
        if (!hasEmotions) {
            for (const code of [...window.selectedSubmissionTagCodes]) {
                if (code.startsWith('TONO_')) {
                    window.selectedSubmissionTagCodes.delete(code);
                }
            }
        }
    }

    function toggleSubmissionTagCode(code) {
        if (!window.taxonomyByCode.has(code)) return;
        if (window.selectedSubmissionTagCodes.has(code)) {
            window.selectedSubmissionTagCodes.delete(code);
        } else {
            window.selectedSubmissionTagCodes.add(code);
        }
        syncEmotionToneVisibility();
        renderAllSubmissionAxisPickers();
        if (lastSuggestions.length > 0) {
            renderTagSuggestionsList(lastSuggestions);
        }
        if (typeof window.syncPanelStickyNav === 'function') {
            window.syncPanelStickyNav();
        }
    }

    function renderAxisChipGroup(axisKey, containerId, { filterText = '' } = {}) {
        const container = document.getElementById(containerId);
        if (!container) return;
        const items = window.taxonomyAxes[axisKey] || [];
        const normFilter = filterText.trim().toLowerCase();
        const visible = normFilter
            ? items.filter(t => window.getLocalizedTagLabel(t).toLowerCase().includes(normFilter) || (t.keywords || '').toLowerCase().includes(normFilter))
            : items;

        if (visible.length === 0) {
            container.innerHTML = '<span class="axis-empty-note">Sin etiquetas coincidentes en el catálogo cerrado.</span>';
            return;
        }

        container.innerHTML = visible.map(t => {
            const isSelected = window.selectedSubmissionTagCodes.has(t.code);
            const label = window.getLocalizedTagLabel(t);
            const def = t.definition || t.defEs || '';
            return `
                <button type="button"
                        class="axis-tag-chip ${isSelected ? 'is-selected' : ''}"
                        data-tag-code="${escapeHtml(t.code)}"
                        title="${escapeHtml(def)}"
                        aria-pressed="${isSelected ? 'true' : 'false'}">
                    <span>${escapeHtml(label)}</span>
                </button>
            `;
        }).join('');

        container.querySelectorAll('.axis-tag-chip').forEach(btn => {
            const code = btn.getAttribute('data-tag-code');
            const tagObj = window.taxonomyByCode.get(code);
            btn.addEventListener('mouseenter', () => updateAxisDefinitionPreview(axisKey, tagObj));
            btn.addEventListener('focus', () => updateAxisDefinitionPreview(axisKey, tagObj));
            btn.addEventListener('click', () => {
                updateAxisDefinitionPreview(axisKey, tagObj);
                toggleSubmissionTagCode(code);
            });
        });
    }

    function renderAllSubmissionAxisPickers() {
        const ui = getUiStrings();
        const mappings = [
            ['label-axis-eje1', ui.eje1Title],
            ['label-axis-eje2c', ui.eje2cTitle],
            ['label-axis-eje3', ui.eje3Title],
            ['label-axis-eje5', ui.eje5Title],
            ['label-axis-eje5-tone', ui.eje5ToneTitle],
            ['label-axis-thematic', ui.thematicTitle],
            ['btn-suggest-tags-label', ui.suggestBtn],
            ['suggest-tags-hint', ui.suggestHint],
            ['closed-tags-rule-note', ui.closedRuleNote],
        ];
        mappings.forEach(([id, txt]) => {
            const el = document.getElementById(id);
            if (el) el.textContent = txt;
        });

        const thematicSearchInp = document.getElementById('thematic-tag-filter-input');
        if (thematicSearchInp) thematicSearchInp.placeholder = ui.thematicFilterPlaceholder;

        syncEmotionToneVisibility();
        renderAxisChipGroup('eje1_relacion', 'axis-picker-eje1_relacion');
        renderAxisChipGroup('eje2_mirada', 'axis-picker-eje2_mirada');
        renderAxisChipGroup('eje3_escala', 'axis-picker-eje3_escala');
        renderAxisChipGroup('eje5_paisaje', 'axis-picker-eje5_paisaje');
        renderAxisChipGroup('eje5_tono', 'axis-picker-eje5_tono');
        renderAxisChipGroup('tematica', 'axis-picker-tematica', { filterText: thematicSearchTerm });

        const modShortcut = document.getElementById('btn-open-tag-curation-shortcut');
        if (modShortcut) {
            const isStaff = typeof window.isStaffUser === 'function' && window.isStaffUser();
            modShortcut.classList.toggle('hidden', !isStaff);
        }
    }

    function renderTagSuggestionsList(suggestions) {
        const box = document.getElementById('ml-tag-suggestions-box');
        if (!box) return;
        const ui = getUiStrings();
        if (!suggestions || suggestions.length === 0) {
            box.innerHTML = `<span class="axis-def-muted">${ui.noSuggestions}</span>`;
            box.classList.remove('hidden');
            return;
        }

        box.innerHTML = suggestions.map(s => {
            const isSelected = window.selectedSubmissionTagCodes.has(s.code);
            const label = window.getLocalizedTagLabel(s.code) || s.label || s.code;
            const pct = Math.min(99, Math.max(15, Math.round((s.confidence || 0.3) * 100)));
            const prefixIcon = isSelected
                ? '<i data-lucide="check" style="width:12px;height:12px;vertical-align:-2px;margin-right:3px;"></i>'
                : '+ ';
            return `
                <button type="button"
                        class="ml-suggest-chip ${isSelected ? 'is-selected' : ''}"
                        data-suggest-code="${escapeHtml(s.code)}"
                        title="${escapeHtml(s.reason || '')}">
                    <span class="ml-suggest-label">${prefixIcon}${escapeHtml(label)}</span>
                    <span class="ml-suggest-score">${pct}%</span>
                </button>
            `;
        }).join('');
        box.classList.remove('hidden');
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            lucide.createIcons();
        }

        box.querySelectorAll('.ml-suggest-chip').forEach(btn => {
            btn.addEventListener('click', () => {
                toggleSubmissionTagCode(btn.getAttribute('data-suggest-code'));
            });
        });
    }

    window.requestLocalTagSuggestions = async function ({ silent = false } = {}) {
        const box = document.getElementById('ml-tag-suggestions-box');
        const ui = getUiStrings();
        const payload = {
            lang: window.currentTaxonomyLang || window.currentUiLang || 'es',
            title: document.getElementById('song-title')?.value.trim() || '',
            locality: document.getElementById('song-locality')?.value.trim() || '',
            biome: '',
            terrain: document.getElementById('song-terrain')?.value.trim() || '',
            context: document.getElementById('song-context')?.value.trim() || '',
            pedagogicalUse: document.getElementById('song-pedagogical')?.value.trim() || '',
            personalReason: document.getElementById('song-personal-reason')?.value.trim() || '',
            lyrics: document.getElementById('song-lyrics')?.value.trim() || '',
            limit: 6,
        };

        const joined = `${payload.title} ${payload.context} ${payload.lyrics}`.trim();
        if (joined.length < 3) {
            if (!silent && box) {
                box.innerHTML = `<span class="axis-def-muted">${ui.noSuggestions}</span>`;
                box.classList.remove('hidden');
            }
            return;
        }

        if (!silent && box) {
            box.innerHTML = `<span class="axis-def-muted">${ui.suggestLoading}</span>`;
            box.classList.remove('hidden');
        }

        try {
            const res = await fetch('/api/tags/suggest', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            if (!res.ok) return;
            const data = await res.json();
            if (data && data.success) {
                lastSuggestions = Array.isArray(data.suggestions) ? data.suggestions : [];
                renderTagSuggestionsList(lastSuggestions);
            }
        } catch (_) {
            // Silencioso si hay error de red temporal
        }
    };

    window.resetSubmissionTaxonomyState = function () {
        window.selectedSubmissionTagCodes.clear();
        lastSuggestions = [];
        thematicSearchTerm = '';
        const filterInp = document.getElementById('thematic-tag-filter-input');
        if (filterInp) filterInp.value = '';
        const box = document.getElementById('ml-tag-suggestions-box');
        if (box) {
            box.innerHTML = '';
            box.classList.add('hidden');
        }
        renderAllSubmissionAxisPickers();
    };

    window.hasSubmissionTaxonomySelection = function () {
        return window.selectedSubmissionTagCodes.size > 0;
    };

    window.collectSubmissionRelationalPayload = function () {
        const codes = [...window.selectedSubmissionTagCodes];
        const eje1Count = codes.filter(c => c.startsWith('REL_')).length;
        const eje3Count = codes.filter(c => c.startsWith('ESCALA_')).length;

        const langSel = document.getElementById('song-language');
        const selectedOpt = langSel && langSel.selectedIndex >= 0 ? langSel.options[langSel.selectedIndex] : null;
        const languageIso = selectedOpt ? (selectedOpt.getAttribute('data-iso') || '') : '';

        const epochStartRaw = document.getElementById('song-epoch-start')?.value.trim() || '';
        const epochEndRaw = document.getElementById('song-epoch-end')?.value.trim() || '';
        const contrastType = document.getElementById('lived-contrast-type')?.value || '';
        const contrastComment = document.getElementById('lived-contrast-comment')?.value.trim() || '';
        const contrastPublic = Boolean(document.getElementById('lived-contrast-public')?.checked);

        return {
            tagCodes: codes,
            eje1Count,
            eje3Count,
            enforceClosedTags: true,
            authorCredits: document.getElementById('song-author-credits')?.value.trim() || '',
            languageIso,
            countryIso: document.getElementById('song-country-iso')?.value.trim().toUpperCase() || '',
            regionIso: document.getElementById('song-region-iso')?.value.trim().toUpperCase() || '',
            epochStart: epochStartRaw ? parseInt(epochStartRaw, 10) : null,
            epochEnd: epochEndRaw ? parseInt(epochEndRaw, 10) : null,
            decadeLabel: document.getElementById('song-decade')?.value.trim() || '',
            personalReason: document.getElementById('song-personal-reason')?.value.trim() || '',
            livedContrast: contrastType
                ? { contrastType, comment: contrastComment, isPublic: contrastPublic }
                : null,
        };
    };

    // --- Curaduría de Etiquetas y Candidatos Emergentes (Moderador / Owner) ---
    window.loadAndRenderAdminTags = async function () {
        const listEl = document.getElementById('admin-tags-list');
        const candEl = document.getElementById('admin-tag-candidates-list');
        if (!listEl || !candEl) return;
        if (typeof window.isStaffUser !== 'function' || !window.isStaffUser()) return;

        listEl.innerHTML = '<p style="color:var(--text-muted); font-size:0.8rem;">Cargando catálogo...</p>';
        candEl.innerHTML = '<p style="color:var(--text-muted); font-size:0.8rem;">Cargando candidatos...</p>';

        const tagsData = await window.apiRequest('/api/tags?includeInactive=1&lang=es');
        if (tagsData && tagsData.success) {
            const customOrAll = tagsData.tags || [];
            listEl.innerHTML = customOrAll.map(t => {
                const activeBadge = t.isActive
                    ? '<span class="badge approved">Activa</span>'
                    : '<span class="badge rejected">Desactivada</span>';
                const sysBadge = t.isSystem ? '<span class="badge">Base 5 Ejes</span>' : '<span class="badge">Curada</span>';
                return `
                    <div class="admin-song-card compact-tag-card">
                        <div class="admin-card-header">
                            <div>
                                <h4 class="admin-card-title">${escapeHtml(t.labelEs)} <small style="color:var(--text-muted);">(${escapeHtml(t.code)})</small></h4>
                                <span class="admin-card-artist">${escapeHtml(t.axis)} &bull; EN: ${escapeHtml(t.labelEn)} &bull; PT: ${escapeHtml(t.labelPt)}</span>
                            </div>
                            <div style="display:flex; gap:0.35rem; align-items:center;">
                                ${sysBadge} ${activeBadge}
                            </div>
                        </div>
                        <p style="font-size:0.76rem; color:var(--text-muted); margin:0.35rem 0;">${escapeHtml(t.defEs)}</p>
                        ${!t.isSystem ? `
                        <div class="admin-actions" style="margin-top:0.4rem;">
                            <button type="button" class="btn-mod-edit" onclick="toggleAdminTagActive(${t.id}, ${t.isActive ? 'false' : 'true'})">
                                ${t.isActive ? 'Desactivar' : 'Reactivar'}
                            </button>
                        </div>` : ''}
                    </div>
                `;
            }).join('');
        }

        const candData = await window.apiRequest('/api/tags/candidates?status=pending');
        if (candData && candData.success) {
            const cands = candData.candidates || [];
            if (cands.length === 0) {
                candEl.innerHTML = '<p style="color:var(--text-muted); font-size:0.8rem; padding:0.5rem 0;">No hay términos emergentes pendientes de revisión.</p>';
            } else {
                candEl.innerHTML = cands.map(c => `
                    <div class="admin-song-card compact-tag-card">
                        <div class="admin-card-header">
                            <div>
                                <h4 class="admin-card-title">${escapeHtml(c.displayTerm)}</h4>
                                <span class="admin-card-artist">Frecuencia: ${c.frequency} &bull; Eje sugerido: ${escapeHtml(c.suggestedAxis)}</span>
                            </div>
                            <span class="badge pending">Pendiente</span>
                        </div>
                        <div class="admin-actions" style="margin-top:0.45rem;">
                            <button type="button" class="btn-approve" onclick="reviewTagCandidate(${c.id}, 'approve')">
                                <i data-lucide="check"></i> Aprobar como etiqueta
                            </button>
                            <button type="button" class="btn-reject" onclick="reviewTagCandidate(${c.id}, 'reject')">
                                <i data-lucide="x"></i> Descartar
                            </button>
                        </div>
                    </div>
                `).join('');
            }
        }
        if (window.lucide) window.lucide.createIcons();
    };

    window.toggleAdminTagActive = async function (tagId, nextActive) {
        const actionLabel = nextActive ? 'reactivar' : 'desactivar';
        const ok = typeof window.askConfirmation === 'function'
            ? await window.askConfirmation({
                title: `¿Deseas ${actionLabel} esta etiqueta?`,
                message: nextActive
                    ? 'La etiqueta volverá a estar disponible para clasificar canciones.'
                    : 'La etiqueta dejará de ofrecerse al usuario en nuevas sumisiones.',
                confirmLabel: nextActive ? 'Reactivar' : 'Desactivar',
                variant: nextActive ? 'primary' : 'danger',
            })
            : { confirmed: window.confirm(`¿Deseas ${actionLabel} esta etiqueta?`) };
        if (!ok || !ok.confirmed) return;

        const res = await window.apiRequest(`/api/tags/${tagId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isActive: nextActive }),
        });
        if (res && res.success) {
            await window.loadTaxonomyCatalog(window.currentTaxonomyLang);
            await window.loadAndRenderAdminTags();
        }
    };

    window.reviewTagCandidate = async function (candId, action) {
        const isApprove = action === 'approve';
        const ok = typeof window.askConfirmation === 'function'
            ? await window.askConfirmation({
                title: isApprove ? '¿Aprobar candidato como etiqueta cerrada?' : '¿Descartar este candidato?',
                message: isApprove
                    ? 'Se agregará oficialmente al catálogo cerrado de etiquetas.'
                    : 'El candidato se marcará como descartado.',
                confirmLabel: isApprove ? 'Aprobar etiqueta' : 'Descartar',
                variant: isApprove ? 'primary' : 'danger',
            })
            : { confirmed: window.confirm('¿Confirmas esta acción sobre el candidato?') };
        if (!ok || !ok.confirmed) return;

        const res = await window.apiRequest(`/api/tags/candidates/${candId}/review`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action }),
        });
        if (res && res.success) {
            await window.loadTaxonomyCatalog(window.currentTaxonomyLang);
            await window.loadAndRenderAdminTags();
        }
    };

    function initAdminTagCreateForm() {
        const form = document.getElementById('admin-create-tag-form');
        if (!form) return;
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fb = document.getElementById('admin-create-tag-feedback');
            const payload = {
                axis: document.getElementById('admin-new-tag-axis')?.value || 'tematica',
                labelEs: document.getElementById('admin-new-tag-es')?.value.trim() || '',
                labelEn: document.getElementById('admin-new-tag-en')?.value.trim() || '',
                labelPt: document.getElementById('admin-new-tag-pt')?.value.trim() || '',
                defEs: document.getElementById('admin-new-tag-def')?.value.trim() || '',
                keywords: document.getElementById('admin-new-tag-kw')?.value.trim() || '',
            };
            const res = await window.apiRequest('/api/tags', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            if (fb) {
                fb.textContent = (res && res.success)
                    ? `Etiqueta cerrada creada: ${res.code} (${res.labelEs})`
                    : ((res && res.error) || 'No se pudo crear la etiqueta.');
                fb.className = (res && res.success) ? 'success' : 'error';
                fb.classList.remove('hidden');
            }
            if (res && res.success) {
                form.reset();
                await window.loadTaxonomyCatalog(window.currentTaxonomyLang);
                await window.loadAndRenderAdminTags();
            }
        });
    }

    window.initTaxonomyUI = function () {
        const thematicInp = document.getElementById('thematic-tag-filter-input');
        if (thematicInp) {
            thematicInp.addEventListener('input', () => {
                thematicSearchTerm = thematicInp.value || '';
                renderAxisChipGroup('tematica', 'axis-picker-tematica', { filterText: thematicSearchTerm });
            });
        }

        const suggestBtn = document.getElementById('btn-suggest-tags');
        if (suggestBtn) {
            suggestBtn.addEventListener('click', () => window.requestLocalTagSuggestions({ silent: false }));
        }

        ['song-title', 'song-context', 'song-lyrics'].forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('input', () => {
                clearTimeout(suggestDebounceTimer);
                suggestDebounceTimer = setTimeout(() => {
                    window.requestLocalTagSuggestions({ silent: true });
                }, 750);
            });
        });

        initAdminTagCreateForm();
        window.loadTaxonomyCatalog(window.currentTaxonomyLang);
    };
})();
