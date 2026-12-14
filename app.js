/* Cliente principal de Atlas Musical Geográfico: mapa, búsqueda, contribuciones, moderación y perfiles */

const API_BASE = '/api';

const initialSongs = [
    {
        id: 1,
        title: "Sube a Nacer Conmigo Hermano",
        artist: "Los Jaivas",
        locality: "Machu Picchu / Cusco, Perú",
        geomType: "point",
        lat: -13.1631,
        lng: -72.5450,
        coordinates: null,
        terrain: "Altiplano / Cordillera",
        biome: "Puna y Altiplano Andino",
        tags: ["Cordillera", "Puna", "Andino", "Pablo Neruda", "Charango", "Alturas"],
        context: "Obra fundamental que conecta la geografía andina con las alturas de Machu Picchu y la poesía de Pablo Neruda. Refleja la identidad territorial y la inmensidad de la cordillera de los Andes.",
        pedagogicalUse: "Enseñanza de pisos ecológicos andinos, geomorfología de alta montaña y el diálogo entre literatura y geografía musical.",
        ytLink: "https://www.youtube.com/watch?v=F3qE1Wb4gM0",
        status: "approved",
        moderationNote: "Validado con excelente contenido pedagógico."
    },
    {
        id: 2,
        title: "Río de los Pájaros Pintados (Ruta del Río Uruguay)",
        artist: "Aníbal Sampayo",
        locality: "Cuenca del Río Uruguay / Litoral Argentino-Uruguayo",
        geomType: "line",
        lat: -31.3900,
        lng: -58.0100,
        coordinates: [[-28.18, -54.95], [-29.72, -57.08], [-31.39, -58.01], [-32.48, -58.23], [-34.20, -58.35]],
        terrain: "Cuenca Fluvial / Ribera",
        biome: "Selva Paranaense y Espinal",
        tags: ["Río", "Cuenca Fluvial", "Litoral", "Pesca Artesanal", "Chamamé", "Biodiversidad"],
        context: "Retrata el trayecto del Río Uruguay ('río de los pájaros' en guaraní), la vida cotidiana de los pescadores artesanales y la flora ribereña que bordea la cuenca.",
        pedagogicalUse: "Estudio de hidrografía fluvial sudamericana, cuencas compartidas y la influencia de los cursos de agua en los ritmos litoraleños.",
        ytLink: "https://www.youtube.com/watch?v=kR2e_4o0Wqg",
        status: "approved",
        moderationNote: "Excelente representación de delimitación lineal (río/trayecto)."
    },
    {
        id: 3,
        title: "La Jardinera / Arriba Quemando el Sol",
        artist: "Violeta Parra",
        locality: "Pampa del Salitre / Desierto de Atacama, Chile",
        geomType: "polygon",
        lat: -21.8000,
        lng: -69.5000,
        coordinates: [[-20.10, -69.80], [-20.10, -69.20], [-23.50, -69.00], [-23.50, -70.10]],
        terrain: "Desierto Hiperárido / Pampa",
        biome: "Desierto de Atacama y Costa Árida",
        tags: ["Desierto", "Aridez", "Salitre", "Pampa", "Clima Extremo", "Resistencia"],
        context: "Crónica descarnada del sol abrasador y la sequedad extrema del Desierto de Atacama, contrastada con la historia social de las oficinas salitreras chilenas.",
        pedagogicalUse: "Comprensión de los climas áridos mundiales, la adaptación del ser humano en desiertos hiperáridos y la geografía económica del salitre.",
        ytLink: "https://www.youtube.com/watch?v=Bq3W2Z7t3-c",
        status: "approved",
        moderationNote: "Aprobado: ejemplo sobresaliente de delimitación por área territorial."
    },
    {
        id: 4,
        title: "Zamba de mi Esperanza",
        artist: "Jorge Cafrune",
        locality: "Valles Calchaquíes / Salta, Argentina",
        geomType: "point",
        lat: -24.7821,
        lng: -65.4232,
        coordinates: null,
        terrain: "Valles Calchaquíes",
        biome: "Gran Chaco y Espinal Seco",
        tags: ["Quebrada", "Valles", "Gaucho", "Zamba", "Secano", "Acústica de Valle"],
        context: "Expresión viva del paisaje montañoso y quebradas del noroeste argentino, retratando la relación íntima entre el gaucho, la soledad y la aridez del relieve andino-pampeano.",
        pedagogicalUse: "Geografía física del relieve de quebradas, valles transversales y su reflejo en la acústica de la zamba.",
        ytLink: "https://www.youtube.com/watch?v=0hK22Qn5oYk",
        status: "approved",
        moderationNote: "Validado."
    },
    {
        id: 5,
        title: "La Flor de la Canela",
        artist: "Chabuca Granda",
        locality: "Lima / Valle del Rímac, Perú",
        geomType: "point",
        lat: -12.0464,
        lng: -77.0428,
        coordinates: null,
        terrain: "Valle Costero",
        biome: "Desierto de Atacama y Costa Árida",
        tags: ["Costa", "Valle", "Río Rímac", "Vals Criollo", "Oasis Costero"],
        context: "Evoca la cuenca del río Rímac y los tradicionales puentes y alamedas de Lima. Describe la brisa costeña y la arquitectura tradicional del oasis fluvial en el desierto costero peruano.",
        pedagogicalUse: "Análisis de asentamientos humanos en cuencas áridas y desarrollo urbano junto a cursos de agua.",
        ytLink: "https://www.youtube.com/watch?v=nO_3Vq27m1g",
        status: "approved",
        moderationNote: "Validado."
    },
    {
        id: 6,
        title: "El Pescador",
        artist: "Totó la Momposina",
        locality: "Depresión Momposina / Río Magdalena, Colombia",
        geomType: "polygon",
        lat: 9.2400,
        lng: -74.4200,
        coordinates: [[9.15, -74.60], [9.35, -74.30], [9.10, -74.15], [8.90, -74.45]],
        terrain: "Humedal Fluvial / Ciénaga",
        biome: "Caribe, Depresión Momposina y Manglares",
        tags: ["Ciénaga", "Humedal", "Río Magdalena", "Cumbia", "Tambora", "Anfibio"],
        context: "Homenaje poético al pescador que navega las ciénagas y brazos del río Magdalena. Refleja la simbiosis entre el ecosistema anfibio, la luna y la cadencia de la cumbia tradicional.",
        pedagogicalUse: "Estudio de ecosistemas cenagosos, dinámica de inundaciones fluviales y culturas anfibias de Colombia.",
        ytLink: "https://www.youtube.com/watch?v=eZ2vVUXZg3I",
        status: "approved",
        moderationNote: "Área de ciénagas validada."
    },
    {
        id: 7,
        title: "Canción de cuna para despertar a un negrito",
        artist: "Inti-Illimani",
        locality: "Camagüey / Antillas, Cuba",
        geomType: "point",
        lat: 21.5218,
        lng: -77.7812,
        coordinates: null,
        terrain: "Costa / Antillas",
        biome: "Caribe, Depresión Momposina y Manglares",
        tags: ["Caribe", "Archipiélago", "Afrocaribeño", "Sincretismo", "Manglares"],
        context: "Muestra la influencia cultural afrocubana y su arraigo territorial en las antillas. Útil para enseñar sobre migraciones forzadas, paisajes caribeños y sincretismo.",
        pedagogicalUse: "Geografía insular del Caribe, historia de la diáspora africana y mestizaje sonoro.",
        ytLink: "https://www.youtube.com/watch?v=k4o9sFDBPzM",
        status: "pending",
        moderationNote: null
    },
    {
        id: 8,
        title: "Volver a los 17",
        artist: "Violeta Parra",
        locality: "San Carlos / Valle Central, Chile",
        geomType: "point",
        lat: -36.6067,
        lng: -72.1034,
        coordinates: null,
        terrain: "Valle Central / Secano",
        biome: "Valle Central y Secano",
        tags: ["Secano", "Valle Central", "Campesinado", "Clima Mediterráneo", "Guitarra Traspuesta"],
        context: "Composición nacida en el secano interior de la región de Ñuble, conectada con la flora campesina, las lomas de trigo y el sentir popular chileno.",
        pedagogicalUse: "Ecosistemas de clima mediterráneo y paisajes agrícolas del valle central chileno.",
        ytLink: "https://www.youtube.com/watch?v=s5e_U_6t5_Y",
        status: "approved",
        moderationNote: "Validado con relación geográfica confirmada."
    }
];

function formatCoordinate(val, maxDecimals = 4) {
    if (val === null || val === undefined || val === "" || isNaN(Number(val))) return '—';
    return Number(val).toFixed(maxDecimals);
}

function getStoredSongs() {
    const data = localStorage.getItem('atlas_musical_songs_v4');
    if (data) {
        try {
            return JSON.parse(data);
        } catch (e) {
            console.error("Error al leer canciones de localStorage:", e);
        }
    }
    localStorage.setItem('atlas_musical_songs_v4', JSON.stringify(initialSongs));
    return initialSongs;
}

function saveSongs(songs) {
    localStorage.setItem('atlas_musical_songs_v4', JSON.stringify(songs));
}

function createEmptyCategoryFilters() {
    return {
        genre: '',
        subgenre: '',
        artist: '',
        country: '',
        climate: '',
        language: '',
        rel_eje1: '',
        rel_eje2: '',
        rel_eje3: '',
        rel_eje5: '',
        rel_contrast: ''
    };
}

let songsDatabase = getStoredSongs();
let selectedSongId = null;
let currentActiveTab = 'search';
let currentSearchQuery = '';
let activeCategoryFilters = createEmptyCategoryFilters();
let activeSearchRadiusKm = null;
let lastPointedCoords = null;
let activeYearFrom = null;
let activeYearTo = null;
let activeYearUnknownOnly = false;
let activeFilterPopoverKey = null;
const lyricsTranslationCache = new Map();
const savedMapMode = localStorage.getItem('atlas_map_mode');
let currentMapMode = (savedMapMode === 'political' || savedMapMode === 'terrain') ? savedMapMode : 'political';
let previousNonTerrainMode = 'political';
let activeSongViewState = 'overview';
let currentAdminFilter = 'pending';
let topoBadgeTimeout = null;

// Mapa Leaflet, capas base, marcadores y límites políticos locales
let map = null;
let currentBaseLayer = null;
const tileLayers = {};
const markersMap = new Map();
const geometriesMap = new Map();
let pointedLocationMarker = null;

// Coordenadas interactivas temporales para formularios de contribución y edición
let tempShapeCoordinates = [];
let tempDraftLayer = null;

let politicalBordersLayer = null;
let politicalBordersCanvas = null;
let politicalBordersLoadingPromise = null;

const TILE_PROVIDERS = {
    political: {
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        options: {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }
    },
    terrain: {
        url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
        options: {
            maxZoom: 17,
            attribution: 'Topografía y Relieve: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (&copy; <a href="https://openstreetmap.org/copyright">OSM</a>)'
        }
    }
};

let authToken = localStorage.getItem('atlas_auth_token') || '';
let currentUser = null;
let currentAdminView = 'songs';
let currentOwnerView = 'moderators';

function isStaffUser() {
    return Boolean(currentUser && (currentUser.role === 'moderator' || currentUser.role === 'owner'));
}

function isOwnerUser() {
    return Boolean(currentUser && currentUser.role === 'owner');
}

// Regla jerárquica compartida: owner > moderator > user (cada cuenta siempre puede gestionar sus propios aportes)
window.canCurrentUserManageItem = function (targetUserId, targetRole = 'user') {
    if (!currentUser) return false;
    if (currentUser.role === 'owner') return true;
    if (targetUserId !== null && targetUserId !== undefined && Number(targetUserId) === Number(currentUser.id)) {
        return true;
    }
    if (currentUser.role !== 'moderator') return false;
    const rolePower = { user: 1, moderator: 2, owner: 3 };
    const targetLevel = rolePower[(targetRole || 'user').toLowerCase()] || 1;
    return rolePower.moderator > targetLevel;
};

function getRoleDisplayLabel(role) {
    if (role === 'owner') return 'Propietario (Owner)';
    if (role === 'moderator') return 'Moderador';
    if (role === 'user') return 'Usuario';
    return 'Visitante';
}

/* Cliente HTTP para la API del servidor */

async function apiRequest(endpoint, options = {}) {
    try {
        const headers = { ...(options.headers || {}) };
        if (authToken) {
            headers['Authorization'] = `Bearer ${authToken}`;
        }
        const res = await fetch(endpoint, { ...options, headers });
        let payload = null;
        try {
            payload = await res.json();
        } catch (_) {
            payload = null;
        }
        if (!res.ok) {
            return {
                success: false,
                status: res.status,
                error: (payload && payload.error) ? payload.error : `Error HTTP ${res.status}`
            };
        }
        return payload;
    } catch (err) {
        console.warn(`Backend offline o endpoint ${endpoint} inalcanzable:`, err.message);
        return null;
    }
}

async function syncWithBackend() {
    const querySuffix = isStaffUser() ? '?status=all' : '';
    const data = await apiRequest(`${API_BASE}/songs${querySuffix}`);
    if (data && data.success && Array.isArray(data.songs)) {
        songsDatabase = data.songs;
        saveSongs(songsDatabase);
        populateAdvancedFilterOptions();
        if (typeof refreshTimelineBoundsAndUI === 'function') {
            refreshTimelineBoundsAndUI(false);
        }
        applyActiveSearchFilters({ fitOverview: false });
        if (isStaffUser()) {
            renderAdminList();
            updatePendingBadge();
            refreshOpenReportsBadge();
        }
        if (isOwnerUser()) {
            refreshOwnerModReportsBadge();
        }
    }
}

/* Inicialización del mapa Leaflet y capas base */

function handleLeafletMapClick(e) {
    if (!e || !e.latlng) return;
    const lat = parseFloat(e.latlng.lat.toFixed(4));
    const lng = parseFloat(e.latlng.lng.toFixed(4));

    if (currentActiveTab === 'map') {
        reverseGeocodePoint(lat, lng, (placeName) => {
            pointLocationOnMap(lat, lng, placeName);
        });
    } else if (currentActiveTab === 'submit') {
        handleMapClickInSubmission(lat, lng);
    }
}

function initLeafletMap() {
    const mapContainer = document.getElementById('map-container');
    if (!mapContainer || typeof L === 'undefined') return;

    if (map) {
        map.remove();
        map = null;
    }

    mapContainer.innerHTML = '';

    map = L.map(mapContainer, {
        center: [15, 0],
        zoom: 2,
        minZoom: 2,
        worldCopyJump: true,
        zoomControl: false,
        attributionControl: true
    });

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    map.on('zoomend', updateResetViewButtonUI);

    tileLayers.political = L.tileLayer(TILE_PROVIDERS.political.url, TILE_PROVIDERS.political.options);
    tileLayers.terrain = L.tileLayer(TILE_PROVIDERS.terrain.url, TILE_PROVIDERS.terrain.options);

    if (!map.getPane('politicalBordersPane')) {
        const pane = map.createPane('politicalBordersPane');
        pane.style.zIndex = '350';
    }
    politicalBordersCanvas = L.canvas({ pane: 'politicalBordersPane', padding: 0.35 });

    setMapVisualMode(currentMapMode, false);

    map.on('click', handleLeafletMapClick);

    renderMapMarkers();
    pointLocationOnMap(-13.1631, -72.5450, "Cusco / Machu Picchu, Perú");

    setTimeout(() => {
        if (map) map.invalidateSize({ animate: false });
    }, 250);

    // Recalcula dimensiones del mapa ante cualquier cambio de tamaño del contenedor o ventana
    if (typeof ResizeObserver === 'function') {
        if (window._atlasMapResizeObserver) {
            window._atlasMapResizeObserver.disconnect();
        }
        let resizeRafId = 0;
        window._atlasMapResizeObserver = new ResizeObserver(() => {
            if (!map) return;
            if (resizeRafId) cancelAnimationFrame(resizeRafId);
            resizeRafId = requestAnimationFrame(() => {
                if (map) map.invalidateSize({ animate: false });
            });
        });
        window._atlasMapResizeObserver.observe(mapContainer);
    }
}

function orient2D(a, b, c) {
    return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
}

function pointOnSegment2D(p, a, b, eps = 1e-12) {
    return (
        p[0] <= Math.max(a[0], b[0]) + eps &&
        p[0] >= Math.min(a[0], b[0]) - eps &&
        p[1] <= Math.max(a[1], b[1]) + eps &&
        p[1] >= Math.min(a[1], b[1]) - eps
    );
}

function segmentsIntersect2D(a, b, c, d, eps = 1e-12) {
    if (
        Math.max(a[0], b[0]) < Math.min(c[0], d[0]) - eps ||
        Math.min(a[0], b[0]) > Math.max(c[0], d[0]) + eps ||
        Math.max(a[1], b[1]) < Math.min(c[1], d[1]) - eps ||
        Math.min(a[1], b[1]) > Math.max(c[1], d[1]) + eps
    ) {
        return false;
    }

    const o1 = orient2D(a, b, c);
    const o2 = orient2D(a, b, d);
    const o3 = orient2D(c, d, a);
    const o4 = orient2D(c, d, b);

    if (((o1 > eps && o2 < -eps) || (o1 < -eps && o2 > eps)) &&
        ((o3 > eps && o4 < -eps) || (o3 < -eps && o4 > eps))) {
        return true;
    }

    if (Math.abs(o1) <= eps && pointOnSegment2D(c, a, b, eps)) return true;
    if (Math.abs(o2) <= eps && pointOnSegment2D(d, a, b, eps)) return true;
    if (Math.abs(o3) <= eps && pointOnSegment2D(a, c, d, eps)) return true;
    if (Math.abs(o4) <= eps && pointOnSegment2D(b, c, d, eps)) return true;
    return false;
}

function untanglePolygonCoordinates(rawCoords) {
    if (!Array.isArray(rawCoords)) return [];
    const pts = [];
    for (const pt of rawCoords) {
        if (!Array.isArray(pt) || pt.length < 2) continue;
        const lat = Number(pt[0]);
        const lng = Number(pt[1]);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
        const duplicate = pts.some(p => Math.abs(p[0] - lat) < 1e-6 && Math.abs(p[1] - lng) < 1e-6);
        if (!duplicate) pts.push([lat, lng]);
    }
    if (pts.length <= 3) return pts;

    const avgLat = pts.reduce((sum, p) => sum + p[0], 0) / pts.length;
    const cosLat = Math.max(0.15, Math.cos((avgLat * Math.PI) / 180));
    const dist = (p, q) => Math.hypot(p[0] - q[0], (p[1] - q[1]) * cosLat);

    const n = pts.length;
    const maxPasses = n * n * 4;
    for (let pass = 0; pass < maxPasses; pass++) {
        let swapped = false;
        for (let i = 0; i < n && !swapped; i++) {
            const a = pts[i];
            const b = pts[(i + 1) % n];
            for (let j = i + 2; j < n; j++) {
                if (i === 0 && j === n - 1) continue;
                const c = pts[j];
                const d = pts[(j + 1) % n];
                if (!segmentsIntersect2D(a, b, c, d)) continue;

                const oldLen = dist(a, b) + dist(c, d);
                const newLen = dist(a, c) + dist(b, d);
                if (newLen < oldLen - 1e-12) {
                    let lo = i + 1;
                    let hi = j;
                    while (lo < hi) {
                        const tmp = pts[lo];
                        pts[lo] = pts[hi];
                        pts[hi] = tmp;
                        lo++;
                        hi--;
                    }
                    swapped = true;
                    break;
                }
            }
        }
        if (!swapped) break;
    }

    return pts;
}

function syncCoordsVertexUI() {
    const countEl = document.getElementById('coords-vertex-count');
    const undoBtn = document.getElementById('btn-undo-vertex');
    const coordsMulti = document.getElementById('song-coords-multi');
    const count = tempShapeCoordinates.length;

    if (countEl) {
        countEl.textContent = count === 1 ? '1 pt' : `${count} pts`;
    }
    if (undoBtn) {
        undoBtn.classList.toggle('hidden', count === 0);
    }
    if (coordsMulti) {
        coordsMulti.value = count > 0 ? JSON.stringify(tempShapeCoordinates) : '';
    }
}

function updateSubmissionReferenceLatLng(geomType) {
    const latInput = document.getElementById('song-lat');
    const lngInput = document.getElementById('song-lng');
    if (!latInput || !lngInput) return;

    if (tempShapeCoordinates.length === 0) {
        latInput.value = '';
        lngInput.value = '';
        return;
    }

    if (geomType === 'polygon') {
        const sumLat = tempShapeCoordinates.reduce((s, p) => s + p[0], 0);
        const sumLng = tempShapeCoordinates.reduce((s, p) => s + p[1], 0);
        latInput.value = (sumLat / tempShapeCoordinates.length).toFixed(4);
        lngInput.value = (sumLng / tempShapeCoordinates.length).toFixed(4);
    } else {
        latInput.value = tempShapeCoordinates[0][0];
        lngInput.value = tempShapeCoordinates[0][1];
    }
}

function createDraftVertexIcon(isOrigin = false) {
    return L.divIcon({
        className: `draft-vertex-handle${isOrigin ? ' is-origin' : ''}`,
        html: '<span class="draft-vertex-dot"></span>',
        iconSize: [20, 20],
        iconAnchor: [10, 10]
    });
}

function renderSubmissionDraftLayer() {
    if (!map) return;
    if (tempDraftLayer) {
        tempDraftLayer.remove();
        tempDraftLayer = null;
    }

    const geomTypeInput = document.getElementById('song-geom-type');
    const geomType = geomTypeInput ? geomTypeInput.value : 'point';
    const latInput = document.getElementById('song-lat');
    const lngInput = document.getElementById('song-lng');

    if (geomType === 'point') {
        const lat = latInput ? parseFloat(latInput.value) : NaN;
        const lng = lngInput ? parseFloat(lngInput.value) : NaN;
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
            const pointMarker = L.marker([lat, lng], {
                draggable: true,
                icon: createDraftVertexIcon(true),
                title: 'Arrastra para mover el punto'
            });
            pointMarker.on('click', (ev) => L.DomEvent.stopPropagation(ev));
            pointMarker.on('drag dragend', (ev) => {
                const pos = ev.target.getLatLng();
                if (latInput) latInput.value = parseFloat(pos.lat.toFixed(4));
                if (lngInput) lngInput.value = parseFloat(pos.lng.toFixed(4));
                syncPanelStickyNav();
            });
            tempDraftLayer = pointMarker.addTo(map);
        }
        return;
    }

    if (tempShapeCoordinates.length === 0) return;

    const group = L.layerGroup();
    let shapePreviewLayer = null;
    if (geomType === 'line' && tempShapeCoordinates.length >= 2) {
        shapePreviewLayer = L.polyline(tempShapeCoordinates, {
            color: '#A29BFE',
            weight: 4,
            dashArray: '4, 6'
        }).addTo(group);
    } else if (geomType === 'polygon') {
        if (tempShapeCoordinates.length >= 3) {
            shapePreviewLayer = L.polygon(tempShapeCoordinates, {
                color: '#6C5CE7',
                fillColor: '#6C5CE7',
                fillOpacity: 0.32,
                weight: 2.5
            }).addTo(group);
        } else if (tempShapeCoordinates.length === 2) {
            shapePreviewLayer = L.polyline(tempShapeCoordinates, {
                color: '#A29BFE',
                weight: 3,
                dashArray: '4, 6'
            }).addTo(group);
        }
    }

    tempShapeCoordinates.forEach((pt, idx) => {
        const vertexMarker = L.marker(pt, {
            draggable: true,
            icon: createDraftVertexIcon(idx === 0),
            title: `Vértice ${idx + 1} (arrastra para mover)`
        });

        vertexMarker.on('click', (ev) => L.DomEvent.stopPropagation(ev));
        vertexMarker.on('drag', (ev) => {
            const pos = ev.target.getLatLng();
            tempShapeCoordinates[idx] = [
                parseFloat(pos.lat.toFixed(4)),
                parseFloat(pos.lng.toFixed(4))
            ];
            if (shapePreviewLayer) {
                shapePreviewLayer.setLatLngs(tempShapeCoordinates);
            }
            syncCoordsVertexUI();
            updateSubmissionReferenceLatLng(geomType);
        });
        vertexMarker.on('dragend', () => {
            if (geomType === 'polygon' && tempShapeCoordinates.length >= 4) {
                tempShapeCoordinates = untanglePolygonCoordinates(tempShapeCoordinates);
            }
            syncCoordsVertexUI();
            updateSubmissionReferenceLatLng(geomType);
            syncPanelStickyNav();
            renderSubmissionDraftLayer();
        });

        vertexMarker.addTo(group);
    });

    tempDraftLayer = group.addTo(map);
}

window.removeLastSubmissionVertex = function () {
    if (tempShapeCoordinates.length === 0) return;
    const geomTypeInput = document.getElementById('song-geom-type');
    const geomType = geomTypeInput ? geomTypeInput.value : 'point';

    tempShapeCoordinates.pop();
    if (geomType === 'polygon' && tempShapeCoordinates.length >= 4) {
        tempShapeCoordinates = untanglePolygonCoordinates(tempShapeCoordinates);
    }
    syncCoordsVertexUI();
    updateSubmissionReferenceLatLng(geomType);
    renderSubmissionDraftLayer();
    syncPanelStickyNav();
};

function handleMapClickInSubmission(lat, lng) {
    const geomTypeInput = document.getElementById('song-geom-type');
    const geomType = geomTypeInput ? geomTypeInput.value : 'point';

    const latInput = document.getElementById('song-lat');
    const lngInput = document.getElementById('song-lng');

    if (geomType === 'point') {
        if (latInput) latInput.value = lat;
        if (lngInput) lngInput.value = lng;
        tempShapeCoordinates = [];
        syncCoordsVertexUI();
        renderSubmissionDraftLayer();
    } else {
        const duplicate = tempShapeCoordinates.some(p => Math.abs(p[0] - lat) < 1e-6 && Math.abs(p[1] - lng) < 1e-6);
        if (!duplicate) {
            tempShapeCoordinates.push([lat, lng]);
        }
        if (geomType === 'polygon' && tempShapeCoordinates.length >= 4) {
            tempShapeCoordinates = untanglePolygonCoordinates(tempShapeCoordinates);
        }
        syncCoordsVertexUI();
        updateSubmissionReferenceLatLng(geomType);
        renderSubmissionDraftLayer();
    }

    syncPanelStickyNav();

    // Autocompletar país / ISO 3166 si aún está vacío (no bloqueante)
    const countryEl = document.getElementById('song-country');
    const cIsoEl = document.getElementById('song-country-iso');
    const rIsoEl = document.getElementById('song-region-iso');
    if (countryEl && cIsoEl && (!countryEl.value.trim() || !cIsoEl.value.trim())) {
        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=8`)
            .then(r => r.json())
            .then(data => {
                const addr = data && data.address;
                if (!addr) return;
                if (!countryEl.value.trim() && addr.country) countryEl.value = addr.country;
                if (!cIsoEl.value.trim() && addr.country_code) cIsoEl.value = String(addr.country_code).toUpperCase();
                if (rIsoEl && !rIsoEl.value.trim() && addr['ISO3166-2-lvl4']) {
                    rIsoEl.value = String(addr['ISO3166-2-lvl4']).toUpperCase();
                }
            })
            .catch(() => {});
    }
}

/* Marcadores y geometrías en el mapa */

function extractVideoID(url) {
    if (!url) return null;
    const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
    return (match && match[2].length === 11) ? match[2] : null;
}

function createMusicPinIcon(isActive = false, geomType = 'point', timelineKind = null) {
    let iconSvg = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 18V5l12-2v13"></path>
            <circle cx="6" cy="18" r="3"></circle>
            <circle cx="18" cy="16" r="3"></circle>
        </svg>
    `;

    const tlClass = timelineKind ? ` pin-timeline-${timelineKind}` : '';

    return L.divIcon({
        className: 'custom-music-pin',
        html: `
            <div class="music-pin-wrapper ${isActive ? 'active' : ''} ${geomType !== 'point' ? 'geom-' + geomType : ''}${tlClass}">
                <div class="music-pin-shadow"></div>
                <div class="music-pin-body">
                    ${iconSvg}
                </div>
            </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 36],
        popupAnchor: [0, -36]
    });
}

function getTimelineAccentHex(timelineKind) {
    if (timelineKind === 'released') return '#10B981';
    if (timelineKind === 'referenced') return '#F59E0B';
    if (timelineKind === 'both') return '#EC4899';
    return null;
}

function renderMapMarkers(songsToRender = null) {
    if (!map) return;

    markersMap.forEach(marker => marker.remove());
    markersMap.clear();

    geometriesMap.forEach(layer => layer.remove());
    geometriesMap.clear();

    const approvedSongs = Array.isArray(songsToRender) ? songsToRender : getFilteredApprovedSongs();

    approvedSongs.forEach(song => {
        const isSelected = (song.id === selectedSongId);
        const geomType = song.geomType || 'point';
        const tlEval = timelineState.enabled ? evaluateSongTimelineMatch(song) : { matched: true, kind: null };
        const timelineKind = tlEval.kind;
        const tlHex = getTimelineAccentHex(timelineKind);

        // Dibuja la línea o polígono si la canción tiene geometría extendida
        if (song.coordinates && Array.isArray(song.coordinates) && song.coordinates.length > 1) {
            let shapeLayer = null;
            const baseStroke = tlHex || (isSelected ? '#A29BFE' : '#6C5CE7');
            const baseFill = tlHex || '#6C5CE7';
            if (geomType === 'line') {
                shapeLayer = L.polyline(song.coordinates, {
                    color: baseStroke,
                    weight: isSelected ? 5 : 3.5,
                    opacity: 0.88,
                    dashArray: '6, 6'
                }).addTo(map);
            } else if (geomType === 'polygon' || geomType === 'area') {
                const safePolyCoords = untanglePolygonCoordinates(song.coordinates);
                shapeLayer = L.polygon(safePolyCoords, {
                    color: baseStroke,
                    weight: isSelected ? 3 : 2,
                    fillColor: baseFill,
                    fillOpacity: isSelected ? 0.35 : 0.22
                }).addTo(map);
            }

            if (shapeLayer) {
                shapeLayer.on('click', () => {
                    selectSong(song, false);
                    switchTab('song');
                });
                geometriesMap.set(song.id, shapeLayer);
            }
        }

        // Marcador principal de la canción
        const marker = L.marker([song.lat, song.lng], {
            icon: createMusicPinIcon(isSelected, geomType, timelineKind),
            title: `${song.title} - ${song.artist}`
        }).addTo(map);

        const videoId = extractVideoID(song.ytLink);
        const embedHtml = videoId
            ? `<div class="video-container"><iframe src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe></div>`
            : `<p style="color:var(--danger); font-size:0.8rem;">Enlace no disponible</p>`;

        const geomBadge = geomType === 'line'
            ? `<span class="admin-badge-geom" style="margin-bottom:0.3rem;"><i data-lucide="git-commit"></i> Línea / Río</span>`
            : (geomType === 'polygon' ? `<span class="admin-badge-geom" style="margin-bottom:0.3rem;"><i data-lucide="hexagon"></i> Territorio Delimitado</span>` : '');

        let timelineBadgeHtml = '';
        if (timelineKind) {
            const modeTxt = timelineKind === 'both'
                ? `${_tr('timeline_legend_both', 'Lanzada y referencia')}`
                : (timelineKind === 'released'
                    ? `${_tr('timeline_legend_released', 'Lanzada en')}: ${song.releaseYear || '?'}`
                    : `${_tr('timeline_legend_referenced', 'Referencia el año')}: ${formatSongEpochLabel(song)}`);
            timelineBadgeHtml = `<p style="font-size:0.76rem; color:${tlHex}; font-weight:700; margin-bottom:0.25rem;">${modeTxt}</p>`;
        }

        const terrainHtml = song.terrain ? `<p style="font-size:0.8rem; color:#A29BFE; margin-bottom:0.2rem;"><strong>Relieve:</strong> ${song.terrain}</p>` : '';

        const popupContent = `
            <div class="popup-content">
                ${embedHtml}
                ${geomBadge}
                ${timelineBadgeHtml}
                <h3>${song.title}</h3>
                <p><strong>Artista:</strong> ${song.artist}</p>
                ${terrainHtml}
                <p>${song.context}</p>
            </div>
        `;

        marker.bindPopup(popupContent, {
            maxWidth: 320,
            className: 'custom-leaflet-popup'
        });

        marker.on('click', () => {
            selectSong(song, false);
            switchTab('song');
        });

        markersMap.set(song.id, marker);
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        lucide.createIcons();
    }
}

/* Buscador de localidades y cálculo de cercanía */

const mapLocationInput = document.getElementById('map-location-input');
const mapLocationSearchBtn = document.getElementById('map-location-search-btn');

function initMapLocationSearch() {
    if (!mapLocationSearchBtn || !mapLocationInput) return;

    const executeLocationSearch = () => {
        const query = mapLocationInput.value.trim();
        if (!query) return;

        geocodeLocation(query, (lat, lng, formattedAddress) => {
            if (lat !== null && lng !== null) {
                if (map) {
                    map.flyTo([lat, lng], 8, { duration: 1.5 });
                }
                pointLocationOnMap(lat, lng, formattedAddress);
            } else {
                alert(`No se pudo encontrar la localidad "${query}". Intenta apuntar directamente sobre el mapa.`);
            }
        });
    };

    mapLocationSearchBtn.addEventListener('click', executeLocationSearch);
    mapLocationInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            executeLocationSearch();
        }
    });
}

function geocodeLocation(query, callback) {
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`)
        .then(res => res.json())
        .then(data => {
            if (data && data.length > 0) {
                callback(parseFloat(data[0].lat), parseFloat(data[0].lon), data[0].display_name.split(',').slice(0, 3).join(', '));
            } else {
                callback(null, null, null);
            }
        })
        .catch(() => callback(null, null, null));
}

function reverseGeocodePoint(lat, lng, callback) {
    fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`)
        .then(res => res.json())
        .then(data => {
            if (data && data.address) {
                const addr = data.address;
                const city = addr.city || addr.town || addr.village || addr.county || addr.state || '';
                const country = addr.country || '';
                const name = (city && country) ? `${city}, ${country}` : (data.display_name ? data.display_name.split(',').slice(0, 2).join(',') : `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`);
                callback(name);
            } else {
                callback(`Punto: ${lat.toFixed(2)}°, ${lng.toFixed(2)}°`);
            }
        })
        .catch(() => callback(`Punto: ${lat.toFixed(2)}°, ${lng.toFixed(2)}°`));
}

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
}

function pointLocationOnMap(lat, lng, placeName) {
    lastPointedCoords = { lat, lng, name: placeName || 'Punto seleccionado' };
    const localityNameEl = document.getElementById('locality-name');
    const localityLatEl = document.getElementById('map-locality-lat');
    const localityLngEl = document.getElementById('map-locality-lng');
    const localityLatFill = document.getElementById('map-locality-lat-fill');
    const localityLngFill = document.getElementById('map-locality-lng-fill');

    if (localityNameEl) localityNameEl.textContent = placeName || "Punto seleccionado";
    if (localityLatEl) localityLatEl.textContent = `${formatCoordinate(lat)}°`;
    if (localityLngEl) localityLngEl.textContent = `${formatCoordinate(lng)}°`;

    const latPct = Math.min(100, Math.max(10, ((lat + 60) / 90) * 100));
    const lngPct = Math.min(100, Math.max(10, ((lng + 120) / 90) * 100));
    if (localityLatFill) localityLatFill.style.width = `${latPct}%`;
    if (localityLngFill) localityLngFill.style.width = `${lngPct}%`;

    if (map) {
        if (pointedLocationMarker) {
            pointedLocationMarker.remove();
        }
        const radarIcon = L.divIcon({
            className: 'pointed-location-radar',
            html: `
                <div class="radar-pulse-ring"></div>
                <div class="radar-center-dot"></div>
            `,
            iconSize: [28, 28],
            iconAnchor: [14, 14]
        });
        pointedLocationMarker = L.marker([lat, lng], {
            icon: radarIcon,
            interactive: false,
            zIndexOffset: -500
        }).addTo(map);
    }

    renderLocalityAssociatedSongs(lat, lng);
}

function renderLocalityAssociatedSongs(targetLat, targetLng) {
    const localitySongsList = document.getElementById('locality-songs-list');
    const localitySongsCount = document.getElementById('locality-songs-count');
    if (!localitySongsList) return;

    localitySongsList.innerHTML = '';
    const approved = songsDatabase.filter(s => s.status === 'approved');

    const withDistance = approved.map(song => ({
        ...song,
        distanceKm: calculateDistanceKm(targetLat, targetLng, song.lat, song.lng)
    })).sort((a, b) => a.distanceKm - b.distanceKm);

    const associated = withDistance.filter(s => s.distanceKm <= 850);

    if (localitySongsCount) {
        localitySongsCount.textContent = `${associated.length} encontradas`;
    }

    if (associated.length === 0) {
        localitySongsList.innerHTML = `
            <div class="locality-empty-state">
                <i data-lucide="map-pin"></i>
                <p>No hay canciones registradas en un radio cercano de esta posición.</p>
                <button class="btn-primary" style="margin-top:0.8rem; font-size:0.8rem;" onclick="prefillContributionCoordinates(${targetLat}, ${targetLng})">
                    <i data-lucide="plus"></i> Aportar canción aquí
                </button>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    associated.forEach(song => {
        const card = document.createElement('div');
        card.className = 'locality-song-card';
        const distLabel = song.distanceKm < 30 ? 'En esta localidad' : `Aprox. a ${song.distanceKm} km`;

        card.innerHTML = `
            <div class="locality-song-info">
                <h4>${escapeHtmlAttr(song.title)}</h4>
                <p class="locality-song-artist">${escapeHtmlAttr(song.artist)}</p>
                <span class="locality-song-distance">${escapeHtmlAttr(distLabel)} &bull; ${escapeHtmlAttr(song.terrain || song.country || 'Relieve')}</span>
            </div>
            <button class="btn-locality-fly" title="Ver detalle de canción">
                <i data-lucide="arrow-right"></i>
            </button>
        `;

        card.addEventListener('click', () => {
            selectSong(song, true);
            switchTab('song');
        });

        localitySongsList.appendChild(card);
    });

    lucide.createIcons();
}

window.prefillContributionCoordinates = (lat, lng) => {
    switchTab('submit');
    const latInput = document.getElementById('song-lat');
    const lngInput = document.getElementById('song-lng');
    const titleInput = document.getElementById('song-title');
    if (latInput) latInput.value = lat;
    if (lngInput) lngInput.value = lng;
    if (titleInput) titleInput.focus();
};

/* Búsqueda textual, filtros por categoría y normalización */

const searchInput = document.getElementById('song-search-input');
const searchClearBtn = document.getElementById('search-clear-btn');
const suggestionsDropdown = document.getElementById('search-suggestions');
const searchResultsStrip = document.getElementById('search-results-strip');
const songDetailContainer = document.getElementById('song-detail-container');

function normalizeText(str) {
    return String(str || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
}

function buildSongSearchHaystack(song) {
    const tagsStr = Array.isArray(song.tags) ? song.tags.join(' ') : (song.tags || '');
    return normalizeText(
        `${song.title || ''} ${song.artist || ''} ${song.genre || ''} ${song.subgenre || ''} ` +
        `${song.country || ''} ${song.climate || ''} ${song.language || ''} ${song.releaseYear || ''} ` +
        `${song.locality || ''} ${song.terrain || ''} ${tagsStr} ` +
        `${song.context || ''} ${song.pedagogicalUse || ''} ${song.lyrics || ''}`
    );
}

const SEARCH_CONNECTOR_WORDS = new Set([
    'y', 'o', 'e', 'u', 'and', 'or', 'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'en', 'con', 'por', 'para', 'al'
]);

function extractQueryKeywords(query) {
    const norm = normalizeText(query).trim();
    if (!norm) return [];
    const rawTokens = norm.split(/[\s,;+/|]+/).map(t => t.trim()).filter(Boolean);
    const meaningful = rawTokens.filter(t => t.length >= 2 && !SEARCH_CONNECTOR_WORDS.has(t));
    return meaningful.length > 0 ? meaningful : rawTokens;
}

function scoreSongQueryKeywords(song, query) {
    const keywords = extractQueryKeywords(query);
    if (keywords.length === 0) return 1;

    const haystack = buildSongSearchHaystack(song);
    let score = 0;

    keywords.forEach(kw => {
        if (haystack.includes(kw)) {
            score += 1;
        }
    });

    const fullNorm = normalizeText(query).trim();
    if (fullNorm.length >= 3 && haystack.includes(fullNorm)) {
        score += 2;
    }

    return score;
}

// Búsqueda inclusiva por palabras clave: basta con coincidir con cualquiera de las palabras clave
function songMatchesQuery(song, query) {
    const raw = String(query || '').trim();
    if (!raw) return true;
    return scoreSongQueryKeywords(song, raw) > 0;
}

function songMatchesDateRange(song) {
    if (activeYearUnknownOnly) {
        const year = Number(song.releaseYear);
        return !year || isNaN(year);
    }
    if (activeYearFrom === null && activeYearTo === null) return true;
    const year = Number(song.releaseYear);
    if (!year || isNaN(year)) return false;
    if (activeYearFrom !== null && year < activeYearFrom) return false;
    if (activeYearTo !== null && year > activeYearTo) return false;
    return true;
}

function hasAnyYearFilter() {
    return activeYearUnknownOnly || activeYearFrom !== null || activeYearTo !== null;
}

function formatActiveYearLabel() {
    if (activeYearUnknownOnly) return 'Sin año';
    if (activeYearFrom === null && activeYearTo === null) return '';
    if (activeYearFrom === null && activeYearTo === 1949) return 'Antes de 1950';
    if (activeYearFrom === null && activeYearTo !== null) return `Hasta ${activeYearTo}`;
    if (activeYearFrom !== null && activeYearTo === null) return `Desde ${activeYearFrom}`;
    if (activeYearFrom === activeYearTo) return `${activeYearFrom}`;
    return `${activeYearFrom}–${activeYearTo}`;
}

function hasAnyCategoryFilter() {
    return Object.values(activeCategoryFilters).some(v => v && v.trim() !== '');
}

function getActiveTagPredicates(song) {
    const preds = [];
    if (activeCategoryFilters.genre) {
        preds.push(normalizeText(normalizeCanonicalGenre(song.genre)) === normalizeText(activeCategoryFilters.genre));
    }
    if (activeCategoryFilters.subgenre) {
        preds.push(normalizeText(song.subgenre) === normalizeText(activeCategoryFilters.subgenre));
    }
    if (activeCategoryFilters.artist) {
        preds.push(normalizeText(song.artist) === normalizeText(activeCategoryFilters.artist));
    }
    if (activeCategoryFilters.country) {
        const songCountries = extractSongCountries(song).map(c => normalizeText(c));
        preds.push(songCountries.includes(normalizeText(activeCategoryFilters.country)));
    }
    if (activeCategoryFilters.climate) {
        preds.push(normalizeText(normalizeCanonicalClimate(song.climate)) === normalizeText(activeCategoryFilters.climate));
    }
    if (activeCategoryFilters.language) {
        const canonicalLang = normalizeCanonicalLanguage(song);
        preds.push(normalizeText(canonicalLang) === normalizeText(activeCategoryFilters.language));
    }
    const songCodes = Array.isArray(song.tagCodes) ? song.tagCodes : [];
    ['rel_eje1', 'rel_eje2', 'rel_eje3', 'rel_eje5'].forEach(key => {
        if (activeCategoryFilters[key]) {
            preds.push(songCodes.includes(activeCategoryFilters[key]));
        }
    });
    if (activeCategoryFilters.rel_contrast) {
        const summary = song.livedContrastSummary || {};
        preds.push(Number(summary[activeCategoryFilters.rel_contrast] || 0) > 0);
    }
    return preds;
}

function songMatchesLogicalTagFilters(song) {
    const preds = getActiveTagPredicates(song);
    if (preds.length === 0) return true;
    return preds.every(Boolean);
}

function songMatchesRadiusFilter(song) {
    if (!activeSearchRadiusKm || !lastPointedCoords) return true;
    const pts = [];
    if (Number.isFinite(Number(song.lat)) && Number.isFinite(Number(song.lng))) {
        pts.push([Number(song.lat), Number(song.lng)]);
    }
    if (Array.isArray(song.coordinates)) {
        song.coordinates.forEach(p => {
            if (Array.isArray(p) && p.length >= 2 && Number.isFinite(Number(p[0])) && Number.isFinite(Number(p[1]))) {
                pts.push([Number(p[0]), Number(p[1])]);
            }
        });
    }
    return pts.some(([pLat, pLng]) => calculateDistanceKm(lastPointedCoords.lat, lastPointedCoords.lng, pLat, pLng) <= activeSearchRadiusKm);
}

function getFilteredApprovedSongs() {
    const approved = songsDatabase.filter(s => s.status === 'approved');
    const filtered = approved.filter(song =>
        songMatchesLogicalTagFilters(song) &&
        (timelineState.enabled ? songMatchesTimeline(song) : songMatchesDateRange(song)) &&
        songMatchesRadiusFilter(song) &&
        songMatchesQuery(song, currentSearchQuery)
    );

    if (currentSearchQuery.trim()) {
        filtered.sort((a, b) => scoreSongQueryKeywords(b, currentSearchQuery) - scoreSongQueryKeywords(a, currentSearchQuery));
    }

    return filtered;
}

/* Búsqueda aproximada por similitud */

function levenshteinDistance(a, b) {
    const s = normalizeText(a);
    const t = normalizeText(b);
    if (s === t) return 0;
    if (!s.length) return t.length;
    if (!t.length) return s.length;

    const dp = Array.from({ length: s.length + 1 }, () => new Array(t.length + 1).fill(0));
    for (let i = 0; i <= s.length; i++) dp[i][0] = i;
    for (let j = 0; j <= t.length; j++) dp[0][j] = j;

    for (let i = 1; i <= s.length; i++) {
        for (let j = 1; j <= t.length; j++) {
            const cost = s[i - 1] === t[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost
            );
        }
    }
    return dp[s.length][t.length];
}

function tokenSimilarity(qToken, targetWord) {
    if (!qToken || !targetWord) return 0;
    if (targetWord.includes(qToken) || qToken.includes(targetWord)) return 0.92;
    const dist = levenshteinDistance(qToken, targetWord);
    const maxLen = Math.max(qToken.length, targetWord.length);
    return maxLen > 0 ? 1 - (dist / maxLen) : 0;
}

function findSimilarSongs(query, limit = 4) {
    const normQ = normalizeText(query).trim();
    if (normQ.length < 3) return [];

    const stopWords = new Set(['de', 'la', 'el', 'los', 'las', 'un', 'una', 'en', 'con', 'por', 'para', 'del', 'al', 'que', 'sobre', 'cancion', 'musica']);
    const qTokens = normQ.split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !stopWords.has(w));
    if (qTokens.length === 0) return [];

    const approved = songsDatabase.filter(s => s.status === 'approved');
    const scored = [];

    approved.forEach(song => {
        const titleArtistWords = normalizeText(`${song.title} ${song.artist} ${song.locality || ''} ${song.country || ''} ${song.genre || ''} ${song.subgenre || ''} ${song.biome || ''}`)
            .split(/[^a-z0-9]+/).filter(w => w.length >= 3);
        const descWords = normalizeText(`${song.context || ''} ${song.pedagogicalUse || ''} ${song.lyrics || ''} ${(song.tags || []).join(' ')}`)
            .split(/[^a-z0-9]+/).filter(w => w.length >= 3 && !stopWords.has(w));

        let score = 0;
        let matchedByTypo = false;
        let matchedByDesc = false;

        qTokens.forEach(qt => {
            let bestTA = 0;
            titleArtistWords.forEach(w => {
                const sim = tokenSimilarity(qt, w);
                if (sim > bestTA) bestTA = sim;
            });
            let bestDesc = 0;
            descWords.forEach(w => {
                const sim = tokenSimilarity(qt, w);
                if (sim > bestDesc) bestDesc = sim;
            });

            if (bestTA >= 0.62) {
                score += bestTA * 2.2;
                if (bestTA < 0.95) matchedByTypo = true;
            } else if (bestDesc >= 0.68) {
                score += bestDesc * 1.4;
                matchedByDesc = true;
            }
        });

        if (score >= 1.25) {
            scored.push({
                song,
                score,
                reason: matchedByTypo ? 'Similar ortográficamente' : (matchedByDesc ? 'Coincide con descripción' : 'Opción similar')
            });
        }
    });

    return scored.sort((a, b) => b.score - a.score).slice(0, limit);
}

/* Vista general del mapa */

function fitMapToOverview(songs = null) {
    if (!map) return;
    const list = Array.isArray(songs) ? songs : getFilteredApprovedSongs();
    map.closePopup();

    if (list.length === 0) {
        map.flyTo([15, 0], 2, { duration: 0.9 });
        return;
    }

    const latLngs = [];
    list.forEach(song => {
        if (typeof song.lat === 'number' && typeof song.lng === 'number' && !isNaN(song.lat) && !isNaN(song.lng)) {
            latLngs.push([song.lat, song.lng]);
        }
        if (Array.isArray(song.coordinates)) {
            song.coordinates.forEach(pt => {
                if (Array.isArray(pt) && pt.length >= 2) latLngs.push([pt[0], pt[1]]);
            });
        }
    });

    if (latLngs.length >= 2) {
        const bounds = L.latLngBounds(latLngs);
        map.fitBounds(bounds, { padding: [65, 65], maxZoom: 8, animate: true, duration: 0.9 });
    } else if (latLngs.length === 1) {
        map.flyTo(latLngs[0], 7, { duration: 0.9 });
    }
}

window.zoomOutToOverview = function () {
    activeSongViewState = 'overview';
    const matches = getFilteredApprovedSongs();
    if (map) map.closePopup();
    markersMap.forEach((marker, sId) => {
        const s = songsDatabase.find(item => item.id === sId);
        marker.setIcon(createMusicPinIcon(false, s ? s.geomType : 'point'));
    });
    fitMapToOverview(matches);
    syncSongCardActionToggles();
    showMapTopoBadge(`Área ajustada: ${matches.length} ${matches.length === 1 ? 'canción' : 'canciones'} en el mapa`, 2600);
};

/* Catálogos normalizados para filtros y formularios */

const CANONICAL_GENRES = [
    'Rock',
    'Pop',
    'Folclore y Tradicional',
    'Cantautor / Nueva Canción',
    'Tropical / Cumbia',
    'Jazz y Blues',
    'Hip-Hop y Urbano',
    'Electrónica',
    'Clásica y Académica',
    'Reggae y Ska',
    'Metal y Punk',
    'Fusión / Música del Mundo'
];

const CANONICAL_CLIMATES = [
    'Tropical Húmedo',
    'Tropical Seco / Insular',
    'Subtropical Húmedo',
    'Desértico / Árido',
    'Semiárido / Estepario',
    'Mediterráneo',
    'Templado / Oceánico',
    'Frío de Alta Montaña',
    'Polar / Subártico'
];

const CANONICAL_LANGUAGES = [
    'Español',
    'Inglés',
    'Portugués',
    'Francés',
    'Italiano',
    'Alemán',
    'Quechua',
    'Guaraní',
    'Aimara',
    'Mapudungun',
    'Japonés',
    'Coreano',
    'Árabe',
    'Chino',
    'Ruso',
    'Instrumental / Sin letra'
];

function normalizeCanonicalGenre(rawGenre) {
    const raw = String(rawGenre || '').trim();
    if (!raw) return '';
    const exact = CANONICAL_GENRES.find(g => normalizeText(g) === normalizeText(raw));
    if (exact) return exact;

    const n = normalizeText(raw);
    if (n.includes('metal') || n.includes('punk') || n.includes('hardcore')) return 'Metal y Punk';
    if (n.includes('rock') || n.includes('grunge') || n.includes('britpop')) return 'Rock';
    if (n.includes('nueva cancion') || n.includes('trova') || n.includes('cantautor') || n.includes('cancion social') || n.includes('protesta')) return 'Cantautor / Nueva Canción';
    if (n.includes('cumbia') || n.includes('salsa') || n.includes('bachata') || n.includes('merengue') || n.includes('vallenato') || n.includes('tropical') || n.includes('son cubano') || n.includes('samba') || n.includes('bossa')) return 'Tropical / Cumbia';
    if (n.includes('folclor') || n.includes('folk') || n.includes('crioll') || n.includes('zamba') || n.includes('chacarera') || n.includes('chamame') || n.includes('cueca') || n.includes('tonada') || n.includes('vals') || n.includes('tango') || n.includes('ranchera') || n.includes('tradicional') || n.includes('andino') || n.includes('andina')) return 'Folclore y Tradicional';
    if (n.includes('jazz') || n.includes('blues') || n.includes('soul') || n.includes('funk') || n.includes('r&b')) return 'Jazz y Blues';
    if (n.includes('hip hop') || n.includes('hip-hop') || n.includes('rap') || n.includes('trap') || n.includes('reggaeton') || n.includes('urbano')) return 'Hip-Hop y Urbano';
    if (n.includes('reggae') || n.includes('ska') || n.includes('dub') || n.includes('calipso')) return 'Reggae y Ska';
    if (n.includes('electr') || n.includes('house') || n.includes('techno') || n.includes('ambient') || n.includes('synth')) return 'Electrónica';
    if (n.includes('clasic') || n.includes('sinfon') || n.includes('opera') || n.includes('camara') || n.includes('academ')) return 'Clásica y Académica';
    if (n.includes('pop') || n.includes('indie') || n.includes('balada')) return 'Pop';
    return 'Fusión / Música del Mundo';
}

function normalizeCanonicalClimate(rawClimate) {
    const raw = String(rawClimate || '').trim();
    if (!raw) return '';
    const exact = CANONICAL_CLIMATES.find(c => normalizeText(c) === normalizeText(raw));
    if (exact) return exact;

    const n = normalizeText(raw);
    if (n.includes('subtropical')) return 'Subtropical Húmedo';
    if (n.includes('tropical') && (n.includes('seco') || n.includes('insular') || n.includes('sabana') || n.includes('estacional'))) return 'Tropical Seco / Insular';
    if (n.includes('tropical') || n.includes('ecuatorial') || n.includes('selvatico')) return 'Tropical Húmedo';
    if (n.includes('semiarido') || n.includes('estep')) return 'Semiárido / Estepario';
    if (n.includes('desert') || n.includes('arido') || n.includes('hiperarido')) return 'Desértico / Árido';
    if (n.includes('mediterr')) return 'Mediterráneo';
    if (n.includes('montana') || n.includes('andino') || n.includes('alpino') || n.includes('puna') || n.includes('altiplano')) return 'Frío de Alta Montaña';
    if (n.includes('polar') || n.includes('glacial') || n.includes('subartico') || n.includes('tundra') || n.includes('antart')) return 'Polar / Subártico';
    return 'Templado / Oceánico';
}

function normalizeCanonicalLanguage(song) {
    const raw = String((song && song.language) || resolveSongLanguage(song).explicitLabel || '').trim();
    if (!raw) return '';
    const exact = CANONICAL_LANGUAGES.find(l => normalizeText(l) === normalizeText(raw));
    if (exact) return exact;
    const n = normalizeText(raw);
    if (n.includes('aymara') || n.includes('aimara')) return 'Aimara';
    if (n.includes('instrumental') || n.includes('sin letra')) return 'Instrumental / Sin letra';
    return raw;
}

function extractSongCountries(song) {
    const raw = String((song && song.country) || '').trim();
    if (!raw) return [];
    return raw
        .split(/[\/,;]+/)
        .map(part => part.trim())
        .filter(Boolean);
}

const FILTER_DROPDOWN_CONFIG = {
    genre: {
        label: 'Género',
        title: 'Filtrar por Género',
        allLabel: 'Todos los géneros',
        closedList: CANONICAL_GENRES,
        getter: (s) => normalizeCanonicalGenre(s.genre)
    },
    subgenre: {
        label: 'Subgénero',
        title: 'Filtrar por Subgénero',
        allLabel: 'Todos los subgéneros',
        getter: (s) => s.subgenre
    },
    year: {
        label: 'Año',
        title: 'Filtrar por Año',
        allLabel: 'Todos los años'
    },
    country: {
        label: 'País',
        title: 'Filtrar por País',
        allLabel: 'Todos los países',
        multiGetter: (s) => extractSongCountries(s)
    },
    artist: {
        label: 'Artista',
        title: 'Filtrar por Artista',
        allLabel: 'Todos los artistas',
        getter: (s) => s.artist
    },
    climate: {
        label: 'Clima',
        title: 'Filtrar por Clima',
        allLabel: 'Todos los climas',
        closedList: CANONICAL_CLIMATES,
        getter: (s) => normalizeCanonicalClimate(s.climate)
    },
    language: {
        label: 'Idioma',
        title: 'Filtrar por Idioma',
        allLabel: 'Todos los idiomas',
        closedList: CANONICAL_LANGUAGES,
        getter: (s) => normalizeCanonicalLanguage(s)
    },
    rel_eje1: {
        label: 'Relación',
        title: 'Eje 1 · Tipo de relación con el lugar',
        allLabel: 'Todas las relaciones',
        isTaxonomyCode: true,
        axisKey: 'eje1_relacion'
    },
    rel_eje2: {
        label: 'Mirada',
        title: 'Eje 2c · Mirada temporal',
        allLabel: 'Todas las miradas',
        isTaxonomyCode: true,
        axisKey: 'eje2_mirada'
    },
    rel_eje3: {
        label: 'Escala',
        title: 'Eje 3 · Escala territorial',
        allLabel: 'Todas las escalas',
        isTaxonomyCode: true,
        axisKey: 'eje3_escala'
    },
    rel_eje5: {
        label: 'Paisaje',
        title: 'Eje 5 · Paisajes de interiorización',
        allLabel: 'Todos los paisajes',
        isTaxonomyCode: true,
        axisKey: 'eje5_paisaje'
    },
    rel_contrast: {
        label: 'Contraste',
        title: 'Eje 4b · Contraste con lugares vividos (agregado)',
        allLabel: 'Todos los contrastes',
        isContrastFilter: true
    }
};

const YEAR_FILTER_PRESETS = [
    { id: 'all', label: 'Todos los años', from: null, to: null, unknownOnly: false },
    { id: 'before-1950', label: 'Antes de 1950 (Antiguas / Tradicional)', from: null, to: 1949, unknownOnly: false },
    { id: '1950-1969', label: '1950 – 1969', from: 1950, to: 1969, unknownOnly: false },
    { id: '1970-1989', label: '1970 – 1989', from: 1970, to: 1989, unknownOnly: false },
    { id: '1990-2009', label: '1990 – 2009', from: 1990, to: 2009, unknownOnly: false },
    { id: '2010-plus', label: '2010 en adelante', from: 2010, to: null, unknownOnly: false },
    { id: 'unknown', label: 'Sin año registrado', from: null, to: null, unknownOnly: true }
];

function escapeHtmlAttr(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function safeHttpUrl(raw) {
    const val = String(raw || '').trim();
    if (!val) return '';
    try {
        const parsed = new URL(val, window.location.origin);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return parsed.href;
        }
    } catch (_err) {
        return '';
    }
    return '';
}

function getCategoryOptionsWithCounts(catKey) {
    const cfg = FILTER_DROPDOWN_CONFIG[catKey];
    if (!cfg) return [];
    const approved = songsDatabase.filter(s => s.status === 'approved');

    if (cfg.isTaxonomyCode) {
        const axisTags = [
            ...((window.taxonomyAxes && window.taxonomyAxes[cfg.axisKey]) || []),
            ...(cfg.axisKey === 'eje5_paisaje' && window.taxonomyAxes && window.taxonomyAxes.eje5_tono ? window.taxonomyAxes.eje5_tono : [])
        ];
        return axisTags.map(t => {
            const count = approved.filter(s => Array.isArray(s.tagCodes) && s.tagCodes.includes(t.code)).length;
            const label = typeof window.getLocalizedTagLabel === 'function' ? window.getLocalizedTagLabel(t) : t.labelEs;
            return { value: t.code, label, count };
        });
    }

    if (cfg.isContrastFilter) {
        const items = [
            { value: 'SIMILAR', label: 'Se parece a lugares vividos' },
            { value: 'CONTRASTA', label: 'Contrasta con lugares vividos' },
            { value: 'AMBAS', label: 'Ambas (parece y contrasta)' }
        ];
        return items.map(it => ({
            value: it.value,
            label: it.label,
            count: approved.filter(s => Number((s.livedContrastSummary && s.livedContrastSummary[it.value]) || 0) > 0).length
        }));
    }

    if (!cfg.getter && !cfg.multiGetter) return [];
    const counts = new Map();

    if (Array.isArray(cfg.closedList)) {
        cfg.closedList.forEach(item => counts.set(item, 0));
    }

    approved.forEach(song => {
        const vals = cfg.multiGetter
            ? cfg.multiGetter(song)
            : [String(cfg.getter(song) || '').trim()].filter(Boolean);
        vals.forEach(raw => {
            if (!raw) return;
            counts.set(raw, (counts.get(raw) || 0) + 1);
        });
    });

    if (Array.isArray(cfg.closedList)) {
        const withSongs = [];
        const withoutSongs = [];
        counts.forEach((count, value) => {
            if (count > 0) withSongs.push({ value, count });
            else withoutSongs.push({ value, count: 0 });
        });
        withSongs.sort((a, b) => (b.count - a.count) || a.value.localeCompare(b.value, 'es'));
        return [...withSongs, ...withoutSongs];
    }

    return [...counts.entries()]
        .sort((a, b) => a[0].localeCompare(b[0], 'es'))
        .map(([value, count]) => ({ value, count }));
}

function countSongsForYearPreset(preset) {
    const approved = songsDatabase.filter(s => s.status === 'approved');
    if (preset.id === 'all') return approved.length;
    if (preset.unknownOnly) {
        return approved.filter(s => !Number(s.releaseYear)).length;
    }
    return approved.filter(s => {
        const y = Number(s.releaseYear);
        if (!y || isNaN(y)) return false;
        if (preset.from !== null && y < preset.from) return false;
        if (preset.to !== null && y > preset.to) return false;
        return true;
    }).length;
}

function isYearPresetActive(preset) {
    if (preset.id === 'all') return !hasAnyYearFilter();
    if (preset.unknownOnly) return activeYearUnknownOnly;
    return !activeYearUnknownOnly && activeYearFrom === preset.from && activeYearTo === preset.to;
}

function closeFilterPopover() {
    const popover = document.getElementById('filter-dropdown-popover');
    if (popover) popover.classList.add('hidden');
    activeFilterPopoverKey = null;
    document.querySelectorAll('.filter-dropdown-trigger').forEach(btn => {
        btn.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
    });
}

function positionFilterPopover(triggerBtn) {
    const wrapper = document.getElementById('filter-dropdowns-wrapper');
    const popover = document.getElementById('filter-dropdown-popover');
    if (!wrapper || !popover || !triggerBtn) return;

    const wrapperWidth = wrapper.clientWidth || 340;
    const targetWidth = Math.min(290, Math.max(220, wrapperWidth));
    popover.style.width = `${targetWidth}px`;

    const topPos = triggerBtn.offsetTop + triggerBtn.offsetHeight + 8;
    let leftPos = triggerBtn.offsetLeft;
    const maxLeft = Math.max(0, wrapperWidth - targetWidth);
    if (leftPos > maxLeft) leftPos = maxLeft;
    if (leftPos < 0) leftPos = 0;

    popover.style.top = `${topPos}px`;
    popover.style.left = `${leftPos}px`;
}

function renderFilterPopoverContent(catKey) {
    const titleEl = document.getElementById('filter-popover-title');
    const bodyEl = document.getElementById('filter-popover-body');
    const cfg = FILTER_DROPDOWN_CONFIG[catKey];
    if (!titleEl || !bodyEl || !cfg) return;

    titleEl.textContent = cfg.title;

    if (catKey === 'year') {
        const presetsHtml = YEAR_FILTER_PRESETS.map(preset => {
            const active = isYearPresetActive(preset);
            const count = countSongsForYearPreset(preset);
            return `
                <button type="button" class="filter-popover-option ${active ? 'is-selected' : ''}" data-year-preset="${preset.id}">
                    <span class="filter-option-text">${preset.label}</span>
                    <span class="filter-option-right">
                        <span class="filter-option-count">${count}</span>
                        ${active ? '<i data-lucide="check" class="filter-option-check"></i>' : ''}
                    </span>
                </button>
            `;
        }).join('');

        const fromVal = (!activeYearUnknownOnly && activeYearFrom !== null) ? activeYearFrom : '';
        const toVal = (!activeYearUnknownOnly && activeYearTo !== null) ? activeYearTo : '';

        bodyEl.innerHTML = `
            <div class="filter-popover-list">
                ${presetsHtml}
            </div>
            <div class="filter-popover-year-custom">
                <span class="filter-popover-custom-label">Rango o límite personalizado</span>
                <p class="filter-popover-custom-hint">Deja "Desde" vacío para filtrar canciones anteriores al año indicado en "Hasta".</p>
                <div class="filter-popover-year-inputs">
                    <input type="number" id="popover-year-from" placeholder="Desde (ej. 1900)" min="1000" max="2030" value="${fromVal}">
                    <span class="date-sep">—</span>
                    <input type="number" id="popover-year-to" placeholder="Hasta (ej. 1950)" min="1000" max="2030" value="${toVal}">
                </div>
                <div class="filter-popover-year-actions">
                    <button type="button" class="btn-popover-clear" id="popover-year-clear">Limpiar</button>
                    <button type="button" class="btn-popover-apply" id="popover-year-apply">Aplicar</button>
                </div>
            </div>
        `;

        bodyEl.querySelectorAll('[data-year-preset]').forEach(btn => {
            btn.addEventListener('click', () => {
                const presetId = btn.getAttribute('data-year-preset');
                const preset = YEAR_FILTER_PRESETS.find(p => p.id === presetId);
                if (!preset) return;
                activeYearFrom = preset.from;
                activeYearTo = preset.to;
                activeYearUnknownOnly = Boolean(preset.unknownOnly);
                closeFilterPopover();
                updateAdvancedFiltersBadgeAndChips();
                applyActiveSearchFilters({ fitOverview: true });
            });
        });

        const applyCustomYear = () => {
            const fromEl = document.getElementById('popover-year-from');
            const toEl = document.getElementById('popover-year-to');
            const parsedFrom = fromEl && fromEl.value.trim() !== '' ? parseInt(fromEl.value, 10) : null;
            const parsedTo = toEl && toEl.value.trim() !== '' ? parseInt(toEl.value, 10) : null;
            activeYearUnknownOnly = false;
            activeYearFrom = !isNaN(parsedFrom) ? parsedFrom : null;
            activeYearTo = !isNaN(parsedTo) ? parsedTo : null;
            closeFilterPopover();
            updateAdvancedFiltersBadgeAndChips();
            applyActiveSearchFilters({ fitOverview: true });
        };

        const applyBtn = document.getElementById('popover-year-apply');
        const clearBtn = document.getElementById('popover-year-clear');
        const fromInput = document.getElementById('popover-year-from');
        const toInput = document.getElementById('popover-year-to');

        if (applyBtn) applyBtn.addEventListener('click', applyCustomYear);
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                activeYearFrom = null;
                activeYearTo = null;
                activeYearUnknownOnly = false;
                closeFilterPopover();
                updateAdvancedFiltersBadgeAndChips();
                applyActiveSearchFilters({ fitOverview: true });
            });
        }
        [fromInput, toInput].forEach(inp => {
            if (inp) {
                inp.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        applyCustomYear();
                    }
                });
            }
        });
    } else {
        const options = getCategoryOptionsWithCounts(catKey);
        const currentVal = activeCategoryFilters[catKey] || '';
        const totalApproved = songsDatabase.filter(s => s.status === 'approved').length;

        const allOptionHtml = `
            <button type="button" class="filter-popover-option ${currentVal === '' ? 'is-selected' : ''}" data-opt-val="">
                <span class="filter-option-text">${cfg.allLabel}</span>
                <span class="filter-option-right">
                    <span class="filter-option-count">${totalApproved}</span>
                    ${currentVal === '' ? '<i data-lucide="check" class="filter-option-check"></i>' : ''}
                </span>
            </button>
        `;

        const hasPopulated = options.some(o => o.count > 0);
        const hasEmpty = options.some(o => o.count === 0);
        let dividerInserted = false;

        const optionsHtml = options.map(opt => {
            const selected = normalizeText(currentVal) === normalizeText(opt.value);
            const isZero = opt.count === 0;
            const displayLabel = opt.label || opt.value;
            let prefix = '';
            if (isZero && hasPopulated && hasEmpty && !dividerInserted) {
                dividerInserted = true;
                prefix = `<div class="filter-popover-divider">Otras categorías reconocidas</div>`;
            }
            return `${prefix}
                <button type="button" class="filter-popover-option ${selected ? 'is-selected' : ''} ${isZero ? 'is-zero' : ''}" data-opt-val="${escapeHtmlAttr(opt.value)}">
                    <span class="filter-option-text">${displayLabel}</span>
                    <span class="filter-option-right">
                        <span class="filter-option-count">${opt.count}</span>
                        ${selected ? '<i data-lucide="check" class="filter-option-check"></i>' : ''}
                    </span>
                </button>
            `;
        }).join('');

        bodyEl.innerHTML = `
            <div class="filter-popover-list">
                ${allOptionHtml}
                ${optionsHtml || '<p class="filter-popover-empty">Aún no hay valores registrados en esta categoría.</p>'}
            </div>
        `;

        bodyEl.querySelectorAll('[data-opt-val]').forEach(btn => {
            btn.addEventListener('click', () => {
                const val = btn.getAttribute('data-opt-val') || '';
                activeCategoryFilters[catKey] = val;
                closeFilterPopover();
                updateAdvancedFiltersBadgeAndChips();
                applyActiveSearchFilters({ fitOverview: true });
            });
        });
    }

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        lucide.createIcons();
    }
}

function openFilterPopover(catKey, triggerBtn) {
    const popover = document.getElementById('filter-dropdown-popover');
    if (!popover || !triggerBtn) return;

    if (activeFilterPopoverKey === catKey && !popover.classList.contains('hidden')) {
        closeFilterPopover();
        return;
    }

    activeFilterPopoverKey = catKey;
    document.querySelectorAll('.filter-dropdown-trigger').forEach(btn => {
        const isCurrent = btn === triggerBtn;
        btn.classList.toggle('is-open', isCurrent);
        btn.setAttribute('aria-expanded', String(isCurrent));
    });

    renderFilterPopoverContent(catKey);
    popover.classList.remove('hidden');
    positionFilterPopover(triggerBtn);
}

function resolveFilterDisplayValue(catKey, val) {
    const cfg = FILTER_DROPDOWN_CONFIG[catKey];
    if (!cfg || !val) return val;
    if (cfg.isTaxonomyCode && typeof window.getLocalizedTagLabel === 'function') {
        return window.getLocalizedTagLabel(val);
    }
    if (cfg.isContrastFilter) {
        const labels = { SIMILAR: 'Se parece', CONTRASTA: 'Contrasta', AMBAS: 'Ambas' };
        return labels[val] || val;
    }
    return val;
}

function _tr(key, fallback, vars = null) {
    if (typeof window.t === 'function') return window.t(key, vars);
    return fallback;
}

function getFilterLabel(catKey, cfg) {
    const mapKey = `filter_${catKey}`;
    const translated = _tr(mapKey, '');
    return (translated && translated !== mapKey) ? translated : (cfg ? cfg.label : catKey);
}

function updateFilterTriggersUI() {
    document.querySelectorAll('.filter-dropdown-trigger[data-filter-cat]').forEach(btn => {
        const cat = btn.getAttribute('data-filter-cat');
        const cfg = FILTER_DROPDOWN_CONFIG[cat];
        if (!cfg) return;
        const cfgLabel = getFilterLabel(cat, cfg);
        const labelEl = btn.querySelector('.filter-trigger-label');

        if (cat === 'year') {
            const yearLabel = formatActiveYearLabel();
            const isActive = Boolean(yearLabel);
            btn.classList.toggle('is-active', isActive);
            if (labelEl) {
                labelEl.textContent = isActive ? `${cfgLabel}: ${yearLabel}` : cfgLabel;
            }
            btn.title = isActive ? `${cfgLabel}: ${yearLabel}` : cfg.title;
        } else {
            const val = activeCategoryFilters[cat] || '';
            const displayVal = resolveFilterDisplayValue(cat, val);
            const isActive = Boolean(val);
            btn.classList.toggle('is-active', isActive);
            if (labelEl) {
                const shortVal = displayVal.length > 16 ? `${displayVal.slice(0, 15)}…` : displayVal;
                labelEl.textContent = isActive ? `${cfgLabel}: ${shortVal}` : cfgLabel;
            }
            btn.title = isActive ? `${cfgLabel}: ${displayVal}` : cfg.title;
        }
    });
}

function populateAdvancedFilterOptions() {
    updateFilterTriggersUI();
    if (activeFilterPopoverKey) {
        renderFilterPopoverContent(activeFilterPopoverKey);
    }
}

function updateAdvancedFiltersBadgeAndChips() {
    updateFilterTriggersUI();

    const chipsBar = document.getElementById('active-filter-chips-bar');
    const chips = [];

    Object.entries(activeCategoryFilters).forEach(([key, val]) => {
        if (val && FILTER_DROPDOWN_CONFIG[key]) {
            const displayVal = resolveFilterDisplayValue(key, val);
            chips.push({ key, label: `${FILTER_DROPDOWN_CONFIG[key].label}: ${displayVal}` });
        }
    });

    const yearLabel = formatActiveYearLabel();
    if (yearLabel) {
        chips.push({ key: 'year', label: `Año: ${yearLabel}` });
    }
    if (activeSearchRadiusKm) {
        chips.push({ key: 'radius', label: `Radio: ${activeSearchRadiusKm} km` });
    }

    if (chipsBar) {
        if (chips.length === 0) {
            chipsBar.innerHTML = '';
            chipsBar.classList.add('hidden');
        } else {
            chipsBar.classList.remove('hidden');
            const clearAllHtml = chips.length >= 2
                ? `<button type="button" class="active-chip-clear-all" id="btn-clear-all-filter-chips">Limpiar filtros</button>`
                : '';

            chipsBar.innerHTML = chips.map(c => `
                <span class="active-chip">
                    ${c.label}
                    <button type="button" data-clear-key="${c.key}" title="Quitar filtro">&times;</button>
                </span>
            `).join('') + clearAllHtml;

            chipsBar.querySelectorAll('button[data-clear-key]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const k = btn.getAttribute('data-clear-key');
                    if (k === 'year') {
                        activeYearFrom = null;
                        activeYearTo = null;
                        activeYearUnknownOnly = false;
                    } else if (k === 'radius') {
                        activeSearchRadiusKm = null;
                        const radSel = document.getElementById('search-radius-km');
                        if (radSel) radSel.value = '';
                    } else if (k in activeCategoryFilters) {
                        activeCategoryFilters[k] = '';
                    }
                    updateAdvancedFiltersBadgeAndChips();
                    applyActiveSearchFilters({ fitOverview: true });
                });
            });

            const clearAllBtn = document.getElementById('btn-clear-all-filter-chips');
            if (clearAllBtn) {
                clearAllBtn.addEventListener('click', () => {
                    activeCategoryFilters = createEmptyCategoryFilters();
                    activeYearFrom = null;
                    activeYearTo = null;
                    activeYearUnknownOnly = false;
                    activeSearchRadiusKm = null;
                    const radSel = document.getElementById('search-radius-km');
                    if (radSel) radSel.value = '';
                    closeFilterPopover();
                    updateAdvancedFiltersBadgeAndChips();
                    applyActiveSearchFilters({ fitOverview: true });
                });
            }
        }
    }
}

window.applyCategoryTagFilter = function (category, value) {
    if (!value) return;
    if (category === 'year') {
        const y = parseInt(value, 10);
        if (!isNaN(y)) {
            activeYearUnknownOnly = false;
            activeYearFrom = y;
            activeYearTo = y;
        }
    } else if (category in activeCategoryFilters) {
        let normalizedVal = value;
        if (category === 'genre') normalizedVal = normalizeCanonicalGenre(value);
        else if (category === 'climate') normalizedVal = normalizeCanonicalClimate(value);
        else if (category === 'country') normalizedVal = extractSongCountries({ country: value })[0] || value;

        activeCategoryFilters[category] = normalizedVal;
    }

    closeFilterPopover();
    updateAdvancedFiltersBadgeAndChips();
    applyActiveSearchFilters({ fitOverview: true });
    if (typeof switchTab === 'function') switchTab('search');
};

function initAdvancedFiltersUI() {
    const triggers = document.querySelectorAll('.filter-dropdown-trigger[data-filter-cat]');
    const popover = document.getElementById('filter-dropdown-popover');
    const closeBtn = document.getElementById('filter-popover-close');
    const wrapper = document.getElementById('filter-dropdowns-wrapper');

    triggers.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const cat = btn.getAttribute('data-filter-cat');
            if (cat) openFilterPopover(cat, btn);
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            closeFilterPopover();
        });
    }

    if (popover) {
        popover.addEventListener('click', (e) => e.stopPropagation());
    }

    document.addEventListener('click', (e) => {
        if (!activeFilterPopoverKey) return;
        if (wrapper && !wrapper.contains(e.target)) {
            closeFilterPopover();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && activeFilterPopoverKey) {
            closeFilterPopover();
        }
    });

    window.addEventListener('resize', () => {
        if (!activeFilterPopoverKey) return;
        const activeBtn = document.querySelector(`.filter-dropdown-trigger[data-filter-cat="${activeFilterPopoverKey}"]`);
        if (activeBtn) positionFilterPopover(activeBtn);
    });

    const radiusSelect = document.getElementById('search-radius-km');
    if (radiusSelect) {
        radiusSelect.addEventListener('change', () => {
            const val = radiusSelect.value.trim();
            activeSearchRadiusKm = val ? Number(val) : null;
            updateAdvancedFiltersBadgeAndChips();
            applyActiveSearchFilters({ fitOverview: true });
        });
    }

    populateAdvancedFilterOptions();
    updateAdvancedFiltersBadgeAndChips();
}

function repositionActiveFilterPopover() {
    if (!activeFilterPopoverKey) return;
    const activeBtn = document.querySelector(`.filter-dropdown-trigger[data-filter-cat="${activeFilterPopoverKey}"]`);
    if (activeBtn) positionFilterPopover(activeBtn);
}

function clearSearchQueryUI() {
    currentSearchQuery = '';
    if (searchInput) searchInput.value = '';
    if (searchClearBtn) searchClearBtn.classList.add('hidden');
    hideSuggestions();
}

window.applyFilterToSearch = function (tagOrQuery) {
    if (!searchInput) return;

    if (!tagOrQuery || tagOrQuery === 'all') {
        clearSearchQueryUI();
    } else {
        currentSearchQuery = tagOrQuery;
        searchInput.value = tagOrQuery;
        if (searchClearBtn) searchClearBtn.classList.remove('hidden');
        hideSuggestions();
    }

    applyActiveSearchFilters({ fitOverview: true });
    if (typeof switchTab === 'function') switchTab('search');
};

window.resetSearchFilters = function () {
    activeCategoryFilters = createEmptyCategoryFilters();
    activeYearFrom = null;
    activeYearTo = null;
    activeYearUnknownOnly = false;
    activeSearchRadiusKm = null;
    const radSel = document.getElementById('search-radius-km');
    if (radSel) radSel.value = '';

    closeFilterPopover();
    clearSearchQueryUI();
    updateAdvancedFiltersBadgeAndChips();
    applyActiveSearchFilters({ fitOverview: true });
    if (typeof switchTab === 'function') switchTab('search');
};

function formatActiveFilterContextHtml() {
    const parts = [];
    if (currentSearchQuery.trim()) parts.push(`para <strong>"${currentSearchQuery.trim()}"</strong>`);
    if (hasAnyCategoryFilter()) {
        const activeVals = Object.values(activeCategoryFilters).filter(Boolean);
        parts.push(`(<strong>${activeVals.join(', ')}</strong>)`);
    }
    const yearLabel = formatActiveYearLabel();
    if (yearLabel) {
        parts.push(`año <strong>${yearLabel}</strong>`);
    }
    return parts.length > 0 ? parts.join(' ') : 'disponibles';
}

function renderSearchResultsStrip(matches) {
    if (!searchResultsStrip) return;

    const isFiltered = currentSearchQuery.trim() !== '' || hasAnyCategoryFilter() || hasAnyYearFilter();
    const contextLabel = formatActiveFilterContextHtml();
    const countText = matches.length === 1 ? '1 canción' : `${matches.length} canciones`;

    const overviewBtnHtml = `
        <button type="button" class="btn-overview-map" id="btn-map-overview" onclick="zoomOutToOverview()" title="Ajustar mapa al cuadro de área que incluye todas las canciones visibles">
            <i data-lucide="maximize-2"></i> ${_tr('btn_fit_overview', 'Ajustar')}
        </button>
    `;

    const resetBtnHtml = isFiltered
        ? `<button type="button" class="btn-reset-filter" onclick="resetSearchFilters()">${_tr('btn_clear_filters', 'Limpiar')}</button>`
        : '';

    let listHtml = '';
    if (matches.length > 0) {
        listHtml = `
            <div class="search-results-list">
                ${matches.map(song => {
                    const isActive = song.id === selectedSongId;
                    const geomLabel = song.geomType === 'line' ? _tr('geom_line', 'Línea') : (song.geomType === 'polygon' ? _tr('geom_polygon', 'Área') : _tr('geom_point', 'Punto'));
                    const yearTag = song.releaseYear ? ` (${song.releaseYear})` : '';
                    return `
                        <button type="button" class="search-result-item ${isActive ? 'active' : ''}" data-song-id="${song.id}">
                            <div class="search-result-meta">
                                <div class="search-result-title">${escapeHtmlAttr(song.title)}${yearTag}</div>
                                <div class="search-result-sub">${escapeHtmlAttr(song.artist)} &bull; ${escapeHtmlAttr(song.genre || song.terrain || song.country || 'América Latina')}</div>
                            </div>
                            <span class="search-result-badge">${geomLabel}</span>
                        </button>
                    `;
                }).join('')}
            </div>
        `;
    }

    searchResultsStrip.innerHTML = `
        <div class="search-results-header">
            <span class="search-results-count"><strong>${countText}</strong> ${contextLabel}</span>
            <div class="search-results-actions">
                ${overviewBtnHtml}
                ${resetBtnHtml}
            </div>
        </div>
        ${listHtml}
    `;

    searchResultsStrip.querySelectorAll('.search-result-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = Number(btn.getAttribute('data-song-id'));
            const song = songsDatabase.find(s => s.id === id);
            if (song) {
                selectSong(song, true);
            }
        });
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        lucide.createIcons();
    }
}

function syncSearchResultsActiveItem(songId) {
    if (!searchResultsStrip) return;
    searchResultsStrip.querySelectorAll('.search-result-item').forEach(btn => {
        btn.classList.toggle('active', Number(btn.getAttribute('data-song-id')) === songId);
    });
}

function renderEmptySearchState() {
    if (!songDetailContainer) return;

    const filterSummary = formatActiveFilterContextHtml();
    const similar = currentSearchQuery.trim() ? findSimilarSongs(currentSearchQuery, 4) : [];

    let similarHtml = '';
    if (similar.length > 0) {
        similarHtml = `
            <div class="fuzzy-suggestions-box">
                <div class="fuzzy-suggestions-title">
                    <i data-lucide="sparkles"></i>
                    <span>¿Quisiste decir alguna de estas opciones similares?</span>
                </div>
                <div class="fuzzy-suggestion-list">
                    ${similar.map(item => `
                        <button type="button" class="fuzzy-suggestion-btn" data-fuzzy-song-id="${item.song.id}">
                            <span><strong>${escapeHtmlAttr(item.song.title)}</strong> — ${escapeHtmlAttr(item.song.artist)}</span>
                            <span class="fuzzy-reason-tag">${escapeHtmlAttr(item.reason)}</span>
                        </button>
                    `).join('')}
                </div>
            </div>
        `;
    }

    songDetailContainer.innerHTML = `
        <div class="empty-state">
            <i data-lucide="search-x" class="empty-icon"></i>
            <p><strong>Sin resultados exactos ${filterSummary}</strong></p>
            <p style="margin-top:0.35rem;">Todavía no hay canciones aprobadas que cumplan exactamente este criterio.</p>
            ${similarHtml}
            <div class="empty-state-actions">
                <button type="button" class="btn-empty-action" onclick="resetSearchFilters()">
                    <i data-lucide="rotate-ccw"></i> Ver todas las canciones
                </button>
                <button type="button" class="btn-empty-action secondary" onclick="switchTab('submit')">
                    <i data-lucide="plus-circle"></i> Aportar canción
                </button>
            </div>
        </div>
    `;

    songDetailContainer.querySelectorAll('.fuzzy-suggestion-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = Number(btn.getAttribute('data-fuzzy-song-id'));
            const song = songsDatabase.find(s => s.id === id);
            if (song) selectSong(song, true);
        });
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        lucide.createIcons();
    }
}

function renderSelectSongPrompt(count) {
    if (!songDetailContainer) return;

    const label = formatActiveFilterContextHtml();

    songDetailContainer.innerHTML = `
        <div class="empty-state">
            <i data-lucide="music" class="empty-icon"></i>
            <p>Se encontraron <strong>${count}</strong> ${count === 1 ? 'canción' : 'canciones'} ${label}.</p>
            <p style="margin-top:0.35rem;">Selecciona una canción de la lista superior o un marcador en el mapa para hacer zoom y ver su detalle y letra.</p>
        </div>
    `;

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        lucide.createIcons();
    }
}

function applyActiveSearchFilters({ fitOverview = false } = {}) {
    const matches = getFilteredApprovedSongs();

    renderMapMarkers(matches);

    if (typeof refreshTimelineStatusUI === 'function') {
        refreshTimelineStatusUI(matches.length);
    }

    if (fitOverview) {
        fitMapToOverview(matches);
    }

    if (matches.length === 0) {
        selectedSongId = null;
        if (map) map.closePopup();
        renderSearchResultsStrip(matches);
        renderEmptySearchState();
        return;
    }

    const currentStillMatches = selectedSongId !== null && matches.some(s => s.id === selectedSongId);
    if (!currentStillMatches) {
        selectedSongId = null;
        if (map) map.closePopup();
        renderSearchResultsStrip(matches);
        renderSelectSongPrompt(matches.length);
    } else {
        renderSearchResultsStrip(matches);
    }
}

function initSearchFeature() {
    initAdvancedFiltersUI();
    initDiscussionSearch();

    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        currentSearchQuery = e.target.value.trim();
        if (searchClearBtn) {
            searchClearBtn.classList.toggle('hidden', currentSearchQuery === '');
        }
        renderSuggestions(currentSearchQuery);
        applyActiveSearchFilters({ fitOverview: false });
    });

    if (searchClearBtn) {
        searchClearBtn.addEventListener('click', () => {
            clearSearchQueryUI();
            applyActiveSearchFilters({ fitOverview: false });
            searchInput.focus();
        });
    }

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-wrapper')) {
            hideSuggestions();
        }
    });
}

function renderSuggestions(query) {
    if (!suggestionsDropdown) return;

    if (!query) {
        hideSuggestions();
        return;
    }

    const matches = getFilteredApprovedSongs();
    suggestionsDropdown.innerHTML = '';

    if (matches.length === 0) {
        const similar = findSimilarSongs(query, 4);
        if (similar.length > 0) {
            const header = document.createElement('div');
            header.className = 'suggestion-item empty';
            header.style.fontWeight = '600';
            header.style.color = 'var(--primary-light)';
            header.textContent = `Sin coincidencia exacta para "${query}" — opciones similares:`;
            suggestionsDropdown.appendChild(header);

            similar.forEach(({ song, reason }) => {
                const item = document.createElement('div');
                item.className = 'suggestion-item';
                item.innerHTML = `
                    <div class="suggestion-info">
                        <h4>${escapeHtmlAttr(song.title)}</h4>
                        <p>${escapeHtmlAttr(song.artist)} &bull; ${escapeHtmlAttr(song.locality || song.country || 'América Latina')}</p>
                    </div>
                    <span class="fuzzy-reason-tag">${escapeHtmlAttr(reason)}</span>
                `;
                item.addEventListener('click', () => {
                    selectSong(song, true);
                    hideSuggestions();
                });
                suggestionsDropdown.appendChild(item);
            });
        } else {
            suggestionsDropdown.innerHTML = `<div class="suggestion-item empty">No se encontraron canciones para "${escapeHtmlAttr(query)}"</div>`;
        }
        suggestionsDropdown.classList.remove('hidden');
        return;
    }

    matches.forEach(song => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';

        const geomLabel = song.geomType === 'line' ? 'Línea' : (song.geomType === 'polygon' ? 'Área' : 'Punto');

        item.innerHTML = `
            <div class="suggestion-info">
                <h4>${escapeHtmlAttr(song.title)}</h4>
                <p>${escapeHtmlAttr(song.artist)} &bull; ${escapeHtmlAttr(song.genre || song.locality || song.terrain || 'América Latina')}</p>
            </div>
            <span class="badge approved" style="font-size:0.68rem;">${geomLabel}</span>
        `;

        item.addEventListener('click', () => {
            selectSong(song, true);
            hideSuggestions();
        });

        suggestionsDropdown.appendChild(item);
    });

    suggestionsDropdown.classList.remove('hidden');
}

function hideSuggestions() {
    if (suggestionsDropdown) suggestionsDropdown.classList.add('hidden');
}

/* Ficha de canción, reproductor y espacio de discusión */

function selectSong(song, shouldFlyTo = true, openSongPanel = true, { pushHistory = true } = {}) {
    // Si se selecciona una canción que no estaba visible por un filtro activo (ej. desde Explorador del Mapa o sugerencia difusa),
    // aseguramos que su marcador exista en el mapa restableciendo filtros incompatibles.
    if (map && !markersMap.has(song.id)) {
        activeCategoryFilters = createEmptyCategoryFilters();
        activeYearFrom = null;
        activeYearTo = null;
        activeYearUnknownOnly = false;
        activeSearchRadiusKm = null;
        const radSel = document.getElementById('search-radius-km');
        if (radSel) radSel.value = '';
        closeFilterPopover();
        clearSearchQueryUI();
        updateAdvancedFiltersBadgeAndChips();
        const allApproved = getFilteredApprovedSongs();
        renderMapMarkers(allApproved);
        renderSearchResultsStrip(allApproved);
    }

    if (pushHistory && currentActiveTab === 'song' && selectedSongId !== null && selectedSongId !== song.id) {
        pushNavSnapshot();
    }

    selectedSongId = song.id;
    syncSearchResultsActiveItem(song.id);
    syncPanelStickyNav();

    if (shouldFlyTo && map) {
        focusSongOnMap(song.id);
    }

    const videoId = extractVideoID(song.ytLink);
    const embedHtml = videoId
        ? `<div class="video-container"><iframe src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe></div>`
        : `<p style="color:var(--danger); font-size:0.85rem; padding:0.5rem 0;">Enlace de YouTube no válido</p>`;

    const latPercent = Math.min(100, Math.max(10, ((song.lat + 60) / 90) * 100));
    const lngPercent = Math.min(100, Math.max(10, ((song.lng + 120) / 90) * 100));

    // Badges de Geometría
    let geomBadgeHtml = '';
    if (song.geomType === 'line') {
        geomBadgeHtml = `<span class="admin-badge-geom"><i data-lucide="git-commit"></i> Delimitación Lineal (Ruta/Río)</span>`;
    } else if (song.geomType === 'polygon' || song.geomType === 'area') {
        geomBadgeHtml = `<span class="admin-badge-geom"><i data-lucide="hexagon"></i> Área Territorial Delimitada</span>`;
    } else {
        geomBadgeHtml = `<span class="admin-badge-geom"><i data-lucide="map-pin"></i> Ubicación Puntual</span>`;
    }

    // Clasificación de etiquetas (localizadas en los 8 idiomas)
    const escAttr = (val) => String(val || '').replace(/'/g, "\\'");
    const songLangInfo = resolveSongLanguage(song);
    const classifiedChips = [];
    if (song.genre) classifiedChips.push(`<span class="classified-tag tag-cat-genre" onclick="applyCategoryTagFilter('genre','${escAttr(song.genre)}')" title="${_tr('card_genre', 'Género')}"><strong>${_tr('card_genre', 'Género')}:</strong> ${song.genre}</span>`);
    if (song.subgenre) classifiedChips.push(`<span class="classified-tag tag-cat-subgenre" onclick="applyCategoryTagFilter('subgenre','${escAttr(song.subgenre)}')" title="${_tr('card_subgenre', 'Subgénero')}"><strong>${_tr('card_subgenre', 'Subgénero')}:</strong> ${song.subgenre}</span>`);
    if (song.artist) classifiedChips.push(`<span class="classified-tag tag-cat-artist" onclick="applyCategoryTagFilter('artist','${escAttr(song.artist)}')" title="${_tr('card_artist', 'Artista')}"><strong>${_tr('card_artist', 'Artista')}:</strong> ${song.artist}</span>`);
    if (song.country) classifiedChips.push(`<span class="classified-tag tag-cat-country" onclick="applyCategoryTagFilter('country','${escAttr(song.country)}')" title="${_tr('card_country', 'País')}"><strong>${_tr('card_country', 'País')}:</strong> ${song.country}</span>`);
    if (song.climate) classifiedChips.push(`<span class="classified-tag tag-cat-climate" onclick="applyCategoryTagFilter('climate','${escAttr(song.climate)}')" title="${_tr('card_climate', 'Clima')}"><strong>${_tr('card_climate', 'Clima')}:</strong> ${song.climate}</span>`);
    if (songLangInfo.explicitLabel) classifiedChips.push(`<span class="classified-tag tag-cat-language" onclick="applyCategoryTagFilter('language','${escAttr(songLangInfo.explicitLabel)}')" title="${_tr('card_language', 'Idioma')}"><strong>${_tr('card_language', 'Idioma')}:</strong> ${songLangInfo.explicitLabel}</span>`);
    if (song.releaseYear) classifiedChips.push(`<span class="classified-tag tag-cat-year" onclick="applyCategoryTagFilter('year','${song.releaseYear}')" title="${_tr('card_year', 'Año')}"><strong>${_tr('card_year', 'Año')}:</strong> ${song.releaseYear}</span>`);
    if (song.epochStart || song.epochEnd) {
        const epText = song.epochStart && song.epochEnd ? `${song.epochStart}–${song.epochEnd}` : (song.epochStart || song.epochEnd);
        classifiedChips.push(`<span class="classified-tag"><strong>${_tr('card_epoch', 'Época descrita')}:</strong> ${epText}</span>`);
    }

    // Ejes relacionales de Ulises (localizados en los 8 idiomas)
    const relAxes = song.axes || {};
    const axisLabelsMap = [
        ['eje1_relacion', 'rel_eje1', _tr('card_rel', 'Relación')],
        ['eje2_mirada', 'rel_eje2', _tr('card_time', 'Mirada')],
        ['eje3_escala', 'rel_eje3', _tr('card_scale', 'Escala')],
        ['eje5_paisaje', 'rel_eje5', _tr('card_landscape', 'Paisaje')],
        ['eje5_tono', 'rel_eje5', _tr('card_tone', 'Tono')]
    ];
    axisLabelsMap.forEach(([axisKey, filterKey, prefix]) => {
        const list = Array.isArray(relAxes[axisKey]) ? relAxes[axisKey] : [];
        list.forEach(t => {
            const lbl = typeof window.getLocalizedTagLabel === 'function' ? window.getLocalizedTagLabel(t) : (t.labelEs || t.code);
            classifiedChips.push(`<span class="classified-tag tag-cat-axis" onclick="applyCategoryTagFilter('${filterKey}','${escAttr(t.code)}')" title="${prefix}"><strong>${prefix}:</strong> ${lbl}</span>`);
        });
    });

    const contrastSum = song.livedContrastSummary || {};
    if (Number(contrastSum.total || 0) > 0) {
        const cParts = [];
        if (contrastSum.SIMILAR) cParts.push(`${contrastSum.SIMILAR} similar`);
        if (contrastSum.CONTRASTA) cParts.push(`${contrastSum.CONTRASTA} contrasta`);
        if (contrastSum.AMBAS) cParts.push(`${contrastSum.AMBAS} ambas`);
        classifiedChips.push(`<span class="classified-tag tag-cat-contrast" title="Estadística agregada (datos privados protegidos)"><strong>${_tr('card_lived', 'Lugares vividos')}:</strong> ${cParts.join(' · ')}</span>`);
    }

    const classifiedHtml = classifiedChips.length > 0
        ? `<div class="classified-tags-grid">${classifiedChips.join('')}</div>`
        : '';

    // Etiquetas de la canción (prioriza códigos localizados al idioma actual)
    const relCodes = Array.isArray(song.tagCodes) ? song.tagCodes : [];
    let tagsHtml = '';
    if (relCodes.length > 0 && typeof window.getLocalizedTagLabel === 'function') {
        tagsHtml = `<div class="tags-container">
            ${relCodes.map(c => {
                const lbl = window.getLocalizedTagLabel(c);
                return `<span class="tag-pill" onclick="applyFilterToSearch('${escapeHtmlAttr(lbl)}')">#${escapeHtmlAttr(lbl)}</span>`;
            }).join('')}
        </div>`;
    } else {
        let tagsList = Array.isArray(song.tags) ? song.tags : (song.tags ? song.tags.split(',') : []);
        if (tagsList.length > 0) {
            tagsHtml = `<div class="tags-container">
                ${tagsList.map(t => `<span class="tag-pill" onclick="applyFilterToSearch('${escapeHtmlAttr(t.trim())}')">#${escapeHtmlAttr(t.trim())}</span>`).join('')}
               </div>`;
        }
    }

    // Utilidad pedagógica
    const pedagogicalHtml = song.pedagogicalUse
        ? `<div class="admin-pedagogical-box">
             <strong>${_tr('card_pedagogy', 'Utilidad Pedagógica')}:</strong> ${escapeHtmlAttr(song.pedagogicalUse)}
           </div>`
        : '';

    // Mostrar subcategorías contextuales (Ficha y Traductor) en la barra lateral izquierda
    const railSongSubnav = document.getElementById('rail-song-subnav');
    const songRailTooltip = document.getElementById('song-rail-tooltip');
    const translateTooltip = document.getElementById('translate-rail-tooltip');
    if (railSongSubnav) {
        railSongSubnav.classList.remove('hidden');
    }
    if (songRailTooltip) {
        songRailTooltip.textContent = `${_tr('nav_song', 'Ficha')}: ${song.title}`;
    }
    if (translateTooltip) {
        translateTooltip.textContent = `${_tr('nav_translate', 'Letra y Traductor')}: ${song.title}`;
    }

    const hasLyrics = Boolean(song.lyrics && song.lyrics.trim() !== '');

    songDetailContainer.innerHTML = `
        <div class="selected-song-card">
            <div class="song-card-header">
                <div>
                    <h3 class="song-card-title">${escapeHtmlAttr(song.title)}</h3>
                    <span class="song-card-artist">${escapeHtmlAttr(song.artist)}${song.releaseYear ? ` &bull; ${escapeHtmlAttr(song.releaseYear)}` : ''}</span>
                    ${song.submittedByName ? `
                        <div class="song-contributor-meta">
                            <span>${_tr('contrib_by', 'Aporte de')} ${escapeHtmlAttr(song.submittedByName)}</span>
                            ${song.submittedByIsContributor ? `<span class="badge badge-contributor">${_tr('badge_contributor', 'Contribuyente')}</span>` : ''}
                            ${song.submittedByCountry ? `<span class="badge badge-country">${escapeHtmlAttr(song.submittedByCountry)}</span>` : ''}
                        </div>
                    ` : ''}
                </div>
                <div class="song-card-header-right">
                    ${geomBadgeHtml}
                </div>
            </div>

            ${embedHtml}

            <div style="display:flex; align-items:center; gap:0.5rem; margin:0.6rem 0; flex-wrap:wrap;">
                ${song.terrain ? `<span class="badge" style="background:rgba(162,155,254,0.15); color:var(--primary-light);"><i data-lucide="mountain"></i> ${escapeHtmlAttr(song.terrain)}</span>` : ''}
            </div>

            ${classifiedHtml}
            ${tagsHtml}

            <div class="mini-bars-container">
                <div class="mini-bar mini-bar-lat">
                    <span class="mini-bar-label"><i data-lucide="navigation"></i> ${_tr('card_lat', 'Latitud')}</span>
                    <span class="mini-bar-value">${formatCoordinate(song.lat)}°</span>
                    <div class="mini-bar-track">
                        <div class="mini-bar-fill" style="width: ${latPercent}%;"></div>
                    </div>
                </div>

                <div class="mini-bar mini-bar-lng">
                    <span class="mini-bar-label"><i data-lucide="globe"></i> ${_tr('card_lng', 'Longitud')}</span>
                    <span class="mini-bar-value">${formatCoordinate(song.lng)}°</span>
                    <div class="mini-bar-track">
                        <div class="mini-bar-fill" style="width: ${lngPercent}%;"></div>
                    </div>
                </div>
            </div>

            <div class="context-box">
                <div class="context-box-header">
                    <i data-lucide="book-open"></i>
                    <span>${_tr('card_context', 'Contexto Territorial y Cultural')}</span>
                </div>
                <p class="context-box-text">${escapeHtmlAttr(song.context)}</p>
            </div>

            ${pedagogicalHtml}

            <div class="song-card-actions">
                <button type="button" class="btn-focus-song btn-action-zoom" id="btn-song-zoom-${song.id}" onclick="toggleSongFocusZoom(${song.id})" aria-pressed="false">
                    <i data-lucide="zoom-in"></i> <span>${_tr('btn_zoom_song', 'Acercar Canción')}</span>
                </button>
                <button type="button" class="btn-focus-song btn-action-overview" id="btn-song-overview-${song.id}" onclick="zoomOutToOverview()" aria-pressed="false" title="${_tr('btn_adjust', 'Ajustar')}">
                    <i data-lucide="maximize-2"></i> <span>${_tr('btn_adjust', 'Ajustar')}</span>
                </button>
                <button type="button" class="btn-focus-song btn-action-relief" id="btn-song-relief-${song.id}" onclick="toggleSongRelief(${song.id})" aria-pressed="false">
                    <i data-lucide="mountain-snow"></i> <span>${_tr('btn_relief', 'Relieve')}</span>
                </button>
            </div>

            <!-- Accesos rápidos a las secciones dedicadas del menú lateral -->
            <div class="song-card-shortcuts">
                <button type="button" class="song-shortcut-btn shortcut-translate" onclick="switchTab('translate')">
                    <div class="shortcut-icon-wrap">
                        <i data-lucide="languages"></i>
                    </div>
                    <div class="shortcut-text">
                        <strong>${_tr('shortcut_translate', 'Letra y Traductor')}</strong>
                        <span>${hasLyrics ? `${_tr('trans_original', 'Original')}: ${songLangInfo.label}` : _tr('trans_no_lyrics', 'Sin letra registrada')}</span>
                    </div>
                    <i data-lucide="chevron-right" class="shortcut-arrow"></i>
                </button>

                <button type="button" class="song-shortcut-btn shortcut-discussion" onclick="switchTab('discussion')">
                    <div class="shortcut-icon-wrap">
                        <i data-lucide="message-square"></i>
                    </div>
                    <div class="shortcut-text">
                        <strong>${_tr('shortcut_discussion', 'Comentarios y Discusión')}</strong>
                        <span id="card-comments-count-${song.id}">...</span>
                    </div>
                    <i data-lucide="chevron-right" class="shortcut-arrow"></i>
                </button>

                <button type="button" class="song-shortcut-btn shortcut-report" onclick="openSongReport(${song.id})" title="${_tr('shortcut_report', 'Reportar canción')}">
                    <div class="shortcut-icon-wrap">
                        <i data-lucide="alert-triangle"></i>
                    </div>
                    <div class="shortcut-text">
                        <strong>${_tr('shortcut_report', 'Reportar canción')}</strong>
                        <span>${_tr('shortcut_report_sub', 'Contenido inapropiado, error o problema')}</span>
                    </div>
                    <i data-lucide="chevron-right" class="shortcut-arrow"></i>
                </button>

                ${window.canCurrentUserManageItem(song.submittedByUserId, song.submittedByRole || 'user') ? `
                    <div style="display:flex; gap:0.5rem; margin-top:0.2rem;">
                        <button type="button" class="btn-mod-edit" style="flex:1; justify-content:center;" onclick="openEditSongModal(${song.id})">
                            <i data-lucide="edit-3"></i> Editar canción
                        </button>
                        <button type="button" class="btn-mod-delete" style="flex:1; justify-content:center;" onclick="deleteSongPermanentAction(${song.id})">
                            <i data-lucide="trash-2"></i> Eliminar canción
                        </button>
                    </div>
                ` : ''}
            </div>
        </div>
    `;

    isDiscussionHubMode = false;
    renderTranslatePanel(song);
    renderDiscussionPanel(song);

    lucide.createIcons();
    syncSongCardActionToggles();

    if (openSongPanel && typeof switchTab === 'function') {
        switchTab('song');
        const panelEl = document.getElementById('category-panel');
        if (panelEl) panelEl.scrollTop = 0;
    }
}

function getSelectedSongObject() {
    if (selectedSongId === null) return null;
    return songsDatabase.find(s => s.id === selectedSongId) || null;
}

function buildPanelSongSwitcherHtml(currentSongId, targetTab) {
    const approved = songsDatabase.filter(s => s.status === 'approved');
    if (approved.length <= 1) return '';
    return `
        <div class="panel-song-switcher">
            <label for="switcher-${targetTab}">Cambiar canción:</label>
            <select id="switcher-${targetTab}" class="panel-song-select" onchange="switchSongFromPanel(this.value, '${targetTab}')">
                ${approved.map(s => `<option value="${s.id}" ${s.id === currentSongId ? 'selected' : ''}>${s.title} — ${s.artist}</option>`).join('')}
            </select>
        </div>
    `;
}

window.switchSongFromPanel = function (songIdStr, stayOnTab) {
    const id = parseInt(songIdStr, 10);
    const song = songsDatabase.find(s => s.id === id);
    if (!song) return;
    selectSong(song, true, false);
    if (stayOnTab) switchTab(stayOnTab);
};

/* Enlaces externos autorizados para revisar o editar la letra sin infringir derechos de autor */
function buildLyricsExternalSearchUrls(song) {
    const baseQuery = `${(song && song.title) || ''} ${(song && song.artist) || ''}`.trim();
    return {
        geniusUrl: `https://genius.com/search?q=${encodeURIComponent(baseQuery)}`,
        webUrl: `https://www.google.com/search?q=${encodeURIComponent(`${baseQuery} lyrics letra`.trim())}`
    };
}

function buildLyricsLookupActionsHtml(song) {
    if (!song) return '';
    const { geniusUrl, webUrl } = buildLyricsExternalSearchUrls(song);
    const editBtnHtml = isStaffUser()
        ? `<button type="button" class="btn-lyrics-lookup btn-lyrics-edit" onclick="openEditSongModal(${song.id}, true)">
                <i data-lucide="edit-3"></i> ${_tr('trans_edit_lyrics', 'Pegar / editar letra')}
           </button>`
        : '';
    return `
        <div class="lyrics-lookup-box">
            <p class="lyrics-lookup-hint">
                <i data-lucide="external-link"></i>
                <span>${_tr('trans_lookup_hint', 'Consulta la letra en fuentes externas para verificarla antes de aprobar o edita un extracto permitido.')}</span>
            </p>
            <div class="lyrics-lookup-actions">
                <a href="${geniusUrl}" target="_blank" rel="noopener noreferrer" class="btn-lyrics-lookup">
                    <i data-lucide="search"></i> ${_tr('trans_lookup_genius', 'Buscar en Genius')}
                </a>
                <a href="${webUrl}" target="_blank" rel="noopener noreferrer" class="btn-lyrics-lookup">
                    <i data-lucide="globe"></i> ${_tr('trans_lookup_web', 'Buscar letra en la web')}
                </a>
                ${editBtnHtml}
            </div>
        </div>
    `;
}

function renderTranslatePanel(song) {
    const container = document.getElementById('translate-panel-content');
    if (!container) return;

    if (!song) {
        container.innerHTML = `
            <div class="empty-state">
                <i data-lucide="languages" class="empty-icon"></i>
                <p>${_tr('trans_empty', 'Selecciona una canción en el mapa o en el buscador para consultar su letra y traducirla.')}</p>
            </div>
        `;
        if (window.lucide) lucide.createIcons();
        return;
    }

    const songLangInfo = resolveSongLanguage(song);
    const hasLyrics = Boolean(song.lyrics && song.lyrics.trim() !== '');
    const targetOptionsHtml = buildTranslatorTargetOptionsHtml(songLangInfo);

    container.innerHTML = `
        <div class="dedicated-song-banner">
            <div class="dedicated-song-banner-top">
                <div class="dedicated-song-info">
                    <span class="dedicated-song-kicker">${_tr('trans_selected', 'Canción seleccionada')}</span>
                    <h4>${song.title}</h4>
                    <p>${song.artist}${song.releaseYear ? ` &bull; ${song.releaseYear}` : ''}${song.country ? ` &bull; ${song.country}` : ''}</p>
                </div>
                <button type="button" class="btn-back-to-song" onclick="switchTab('song')" title="Volver a la ficha de la canción">
                    <i data-lucide="arrow-left"></i> ${_tr('disc_sheet', 'Ficha')}
                </button>
            </div>
            ${buildPanelSongSwitcherHtml(song.id, 'translate')}
        </div>

        <div class="song-lyrics-section dedicated-lyrics-card">
            <div class="lyrics-header">
                <div class="lyrics-title-group">
                    <span class="lyrics-title">
                        <i data-lucide="file-text"></i> ${_tr('trans_lyrics_title', 'Letra de la Canción')}
                    </span>
                    <span class="lyrics-original-lang-badge">${_tr('trans_original', 'Original')}: ${songLangInfo.label}</span>
                </div>
                ${hasLyrics ? `
                <div class="lyrics-translate-controls">
                    <select class="lyrics-lang-select" id="lyrics-lang-${song.id}">
                        ${targetOptionsHtml}
                    </select>
                    <button type="button" class="btn-translate-lyrics" id="btn-translate-${song.id}" onclick="translateSongLyrics(${song.id})">
                        <i data-lucide="languages"></i> ${_tr('trans_btn', 'Traducir')}
                    </button>
                </div>` : ''}
            </div>
            <div class="lyrics-status hidden" id="lyrics-status-${song.id}"></div>
            <div class="lyrics-body dedicated-lyrics-body" id="lyrics-body-${song.id}">${hasLyrics ? escapeHtmlAttr(song.lyrics) : _tr('trans_no_lyrics', 'Esta canción aún no cuenta con letra registrada.')}</div>
            ${buildLyricsLookupActionsHtml(song)}
        </div>
    `;

    if (window.lucide) lucide.createIcons();
}

let discussionSearchQuery = '';
let isDiscussionHubMode = false;

function getDiscussionMatchingSongs(query) {
    const approved = songsDatabase.filter(s => s.status === 'approved');
    const q = String(query || '').trim();
    if (!q) return approved;
    return approved
        .filter(s => songMatchesQuery(s, q))
        .sort((a, b) => scoreSongQueryKeywords(b, q) - scoreSongQueryKeywords(a, q));
}

function clearDiscussionSearch() {
    discussionSearchQuery = '';
    const inp = document.getElementById('discussion-search-input');
    const clearBtn = document.getElementById('discussion-search-clear');
    const resultsBox = document.getElementById('discussion-search-results');
    if (inp) inp.value = '';
    if (clearBtn) clearBtn.classList.add('hidden');
    if (resultsBox) {
        resultsBox.innerHTML = '';
        resultsBox.classList.add('hidden');
    }
}

window.openDiscussionSongList = function ({ pushHistory = true } = {}) {
    if (pushHistory && currentActiveTab === 'discussion' && !isDiscussionHubMode) {
        pushNavSnapshot();
    }
    isDiscussionHubMode = true;
    renderDiscussionPanel(null);
    syncPanelStickyNav();
};

window.selectSongForDiscussion = function (songIdStr) {
    isDiscussionHubMode = false;
    clearDiscussionSearch();
    switchSongFromPanel(songIdStr, 'discussion');
};

function renderDiscussionSearchDropdown() {
    const resultsBox = document.getElementById('discussion-search-results');
    if (!resultsBox) return;

    const q = discussionSearchQuery.trim();
    const activeSong = isDiscussionHubMode ? null : getSelectedSongObject();

    // Si estamos viendo la lista completa (sin canción activa), la búsqueda filtra directamente esa lista
    if (!activeSong) {
        resultsBox.innerHTML = '';
        resultsBox.classList.add('hidden');
        renderDiscussionPanel(null);
        return;
    }

    if (!q) {
        resultsBox.innerHTML = '';
        resultsBox.classList.add('hidden');
        return;
    }

    const matches = getDiscussionMatchingSongs(q);
    resultsBox.classList.remove('hidden');

    if (matches.length === 0) {
        resultsBox.innerHTML = `
            <div class="discussion-search-empty">
                No se encontraron canciones para <strong>"${escapeHtmlAttr(q)}"</strong>.
            </div>
        `;
        return;
    }

    resultsBox.innerHTML = `
        <div class="discussion-search-count">
            ${matches.length === 1 ? '1 canción encontrada' : `${matches.length} canciones encontradas`}
        </div>
        ${matches.map(s => `
            <button type="button" class="discussion-search-result-item ${s.id === activeSong.id ? 'is-current' : ''}" onclick="selectSongForDiscussion('${s.id}')">
                <div class="discussion-picker-info">
                    <strong>${s.title}</strong>
                    <span>${s.artist}${s.country ? ` &bull; ${s.country}` : ''}${s.releaseYear ? ` &bull; ${s.releaseYear}` : ''}</span>
                </div>
                <span class="discussion-result-tag">${s.id === activeSong.id ? 'Activa' : 'Abrir'}</span>
            </button>
        `).join('')}
    `;
}

function initDiscussionSearch() {
    const inp = document.getElementById('discussion-search-input');
    const clearBtn = document.getElementById('discussion-search-clear');
    if (!inp) return;

    inp.addEventListener('input', () => {
        discussionSearchQuery = inp.value || '';
        if (clearBtn) clearBtn.classList.toggle('hidden', discussionSearchQuery.trim() === '');
        renderDiscussionSearchDropdown();
    });

    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            clearDiscussionSearch();
            if (isDiscussionHubMode || !getSelectedSongObject()) {
                renderDiscussionPanel(null);
            }
            inp.focus();
        });
    }
}

function renderDiscussionPanel(song) {
    const container = document.getElementById('discussion-panel-content');
    if (!container) return;

    const effectiveSong = isDiscussionHubMode ? null : song;

    if (!effectiveSong) {
        const allApproved = songsDatabase.filter(s => s.status === 'approved');
        const matches = getDiscussionMatchingSongs(discussionSearchQuery);
        const q = discussionSearchQuery.trim();

        if (allApproved.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i data-lucide="message-square" class="empty-icon"></i>
                    <p>Aún no hay canciones aprobadas para discutir.</p>
                </div>
            `;
        } else if (matches.length === 0) {
            container.innerHTML = `
                <div class="discussion-hub-empty">
                    <p>No se encontraron canciones para <strong>"${escapeHtmlAttr(q)}"</strong>.</p>
                    <button type="button" class="btn-reset-filter" onclick="document.getElementById('discussion-search-clear').click()">Ver todas las canciones</button>
                </div>
            `;
        } else {
            const countMeta = q
                ? `${matches.length} / ${allApproved.length} — "${escapeHtmlAttr(q)}"`
                : _tr('disc_choose', `Elige una canción (${allApproved.length} disponibles) para abrir su hilo de comentarios:`, { count: allApproved.length });

            container.innerHTML = `
                <div class="discussion-hub-intro">
                    <p>${countMeta}</p>
                </div>
                <div class="discussion-song-picker">
                    ${matches.map(s => `
                        <button type="button" class="discussion-picker-item ${s.id === selectedSongId ? 'is-current' : ''}" onclick="selectSongForDiscussion('${s.id}')">
                            <div class="discussion-picker-info">
                                <strong>${escapeHtmlAttr(s.title)}</strong>
                                <span>${escapeHtmlAttr(s.artist)}${s.country ? ` &bull; ${escapeHtmlAttr(s.country)}` : ''}${s.releaseYear ? ` &bull; ${escapeHtmlAttr(s.releaseYear)}` : ''}</span>
                            </div>
                            <i data-lucide="message-square" class="discussion-picker-icon"></i>
                        </button>
                    `).join('')}
                </div>
            `;
        }
        if (window.lucide) lucide.createIcons();
        return;
    }

    const activePubName = (typeof window.getPublicUserName === 'function' && currentUser) ? window.getPublicUserName(currentUser) : (currentUser ? currentUser.displayName : '');
    const composerHtml = currentUser ? `
            <form class="comment-new-form" id="comment-form-${effectiveSong.id}">
                <div class="comment-identity-bar">
                    <i data-lucide="user-check"></i>
                    <span><strong>${escapeHtmlAttr(activePubName)}</strong> &bull; ${escapeHtmlAttr(currentUser.profileType)}</span>
                </div>
                <textarea class="comment-textarea" rows="3" placeholder="${_tr('disc_placeholder', 'Aporta una observación pedagógica, detalle geográfico o cultural...')}" required></textarea>
                <div class="comment-form-feedback hidden" id="comment-feedback-${effectiveSong.id}"></div>
                <button type="submit" class="btn-send-comment">
                    <i data-lucide="send"></i> ${_tr('disc_publish', 'Publicar Comentario')}
                </button>
            </form>
    ` : `
            <div class="discussion-auth-gate">
                <p><i data-lucide="lock"></i> ${_tr('disc_auth_gate', 'Inicia sesión con tu cuenta para publicar comentarios en esta discusión.')}</p>
                <div class="discussion-auth-gate-actions">
                    <button type="button" class="btn-send-comment" onclick="openAuthModal('login')">
                        <i data-lucide="log-in"></i> ${_tr('btn_login', 'Iniciar Sesión')}
                    </button>
                    <button type="button" class="btn-back-to-song" onclick="openAuthModal('register')">
                        ${_tr('btn_register', 'Crear Cuenta')}
                    </button>
                </div>
            </div>
    `;

    container.innerHTML = `
        <div class="dedicated-song-banner">
            <div class="dedicated-song-banner-top">
                <div class="dedicated-song-info">
                    <span class="dedicated-song-kicker">${_tr('disc_active', 'Discusión activa')}</span>
                    <h4>${escapeHtmlAttr(effectiveSong.title)}</h4>
                    <p>${escapeHtmlAttr(effectiveSong.artist)}${effectiveSong.releaseYear ? ` &bull; ${escapeHtmlAttr(effectiveSong.releaseYear)}` : ''}${effectiveSong.country ? ` &bull; ${escapeHtmlAttr(effectiveSong.country)}` : ''}</p>
                </div>
                <div class="dedicated-banner-actions">
                    <button type="button" class="btn-back-to-song" onclick="openDiscussionSongList()">
                        <i data-lucide="list"></i> ${_tr('disc_all', 'Todas')}
                    </button>
                    <button type="button" class="btn-back-to-song" onclick="switchTab('song')">
                        <i data-lucide="arrow-left"></i> ${_tr('disc_sheet', 'Ficha')}
                    </button>
                </div>
            </div>
        </div>

        <div class="song-discussion-section dedicated-discussion-card">
            <div class="discussion-header">
                <span class="discussion-title">
                    <i data-lucide="message-square"></i> ${_tr('disc_space', 'Espacio de Discusión')}
                </span>
                <span class="badge approved" id="comments-count-${effectiveSong.id}">...</span>
            </div>

            <div class="song-forum-bridge hidden" id="song-forum-bridge-${effectiveSong.id}"></div>

            <div class="discussion-comments-list" id="comments-list-${effectiveSong.id}">
                <p style="font-size:0.75rem; color:var(--text-muted); padding:0.5rem 0;">Cargando aportes comunitarios...</p>
            </div>

            ${composerHtml}
        </div>
    `;

    if (window.lucide) lucide.createIcons();
    if (currentUser) setupCommentForm(effectiveSong.id);
    loadSongComments(effectiveSong.id);
}

async function loadSongComments(songId) {
    const listEl = document.getElementById(`comments-list-${songId}`);
    const countEl = document.getElementById(`comments-count-${songId}`);
    const cardCountEl = document.getElementById(`card-comments-count-${songId}`);
    const railBadgeEl = document.getElementById('discussion-count-badge');

    let comments = [];
    const data = await apiRequest(`${API_BASE}/songs/${songId}/comments`);
    if (data && data.success && Array.isArray(data.comments)) {
        comments = data.comments;
    }

    const labelText = comments.length === 1 ? '1 aporte' : `${comments.length} aportes`;
    if (countEl) countEl.textContent = labelText;
    if (cardCountEl) cardCountEl.textContent = labelText;
    if (railBadgeEl && selectedSongId === songId) {
        railBadgeEl.textContent = String(comments.length);
        railBadgeEl.classList.toggle('hidden', comments.length === 0);
    }

    refreshSongForumBridge(songId);
    if (!listEl) return;

    if (comments.length === 0) {
        listEl.innerHTML = `<p style="font-size:0.76rem; color:var(--text-muted); padding:0.6rem 0;">Sé el primero en iniciar la discusión pedagógica sobre esta canción.</p>`;
        return;
    }

    listEl.innerHTML = comments.map(c => {
        const isAuthor = Boolean(currentUser && c.userId && c.userId === currentUser.id);
        const canDelete = window.canCurrentUserManageItem(c.userId, c.authorSystemRole || 'user');
        const editBtnHtml = isAuthor
            ? `<button type="button" class="btn-edit-comment" onclick="startEditComment(${c.id}, ${songId})" title="Editar mi comentario"><i data-lucide="edit-2"></i></button>`
            : '';
        const delBtnHtml = canDelete
            ? `<button type="button" class="btn-delete-comment" onclick="deleteCommentAction(${c.id}, ${songId})" title="Eliminar comentario"><i data-lucide="trash-2"></i></button>`
            : '';
        const verifiedHtml = c.authorVerified
            ? `<span class="verified-badge-icon" title="Cuenta verificada por el Propietario"><i data-lucide="badge-check"></i></span>`
            : '';
        const contributorHtml = c.authorIsContributor
            ? `<span class="badge badge-contributor badge-inline-xs">Contribuyente</span>`
            : '';
        const countryHtml = c.authorCountry
            ? `<span class="badge badge-country badge-inline-xs">${escapeHtmlAttr(c.authorCountry)}</span>`
            : '';
        const editedBadgeHtml = c.editedAt
            ? `<span class="comment-edited-tag" title="Editado el ${formatFullDateTime(c.editedAt)}">(editado)</span>`
            : '';
        const excerptEsc = escapeHtmlAttr(String(c.content || '').slice(0, 120));
        const authorEsc = escapeHtmlAttr(c.author || 'Usuario');
        const sysRoleEsc = escapeHtmlAttr(c.authorSystemRole || 'user');
        const reportBtnHtml = `
            <button type="button" class="btn-report-flag btn-report-flag-sm"
                data-comment-id="${c.id}"
                data-song-id="${songId}"
                data-author="${authorEsc}"
                data-user-id="${c.userId || ''}"
                data-sys-role="${sysRoleEsc}"
                data-excerpt="${excerptEsc}"
                onclick="openCommentReportFromBtn(this)"
                title="Reportar comentario o conducta">
                <i data-lucide="alert-triangle"></i>
            </button>
        `;
        return `
            <div class="discussion-comment-item" id="comment-card-${c.id}">
                <div class="comment-meta">
                    <div class="comment-author-wrap">
                        <span class="comment-author">${authorEsc}</span>
                        ${verifiedHtml}
                        ${contributorHtml}
                        ${countryHtml}
                        <span class="comment-role">${escapeHtmlAttr(c.role || 'Usuario')}</span>
                        ${editedBadgeHtml}
                    </div>
                    <div class="comment-meta-right">
                        <span class="comment-date">${formatFullDateTime(c.createdAt)}</span>
                        ${reportBtnHtml}
                        ${editBtnHtml}
                        ${delBtnHtml}
                    </div>
                </div>
                <p class="comment-body" id="comment-body-${c.id}">${escapeHtmlAttr(c.content)}</p>
                <div class="comment-forum-footer">
                    <button type="button" class="btn-comment-to-forum"
                        data-comment-id="${c.id}"
                        data-author="${authorEsc}"
                        data-excerpt="${escapeHtmlAttr(String(c.content || ''))}"
                        onclick="startForumFromCommentBtn(this, ${songId})"
                        title="Iniciar un debate en el Foro citando este comentario">
                        <i data-lucide="messages-square"></i> Debatir en el Foro
                    </button>
                </div>
            </div>
        `;
    }).join('');

    if (window.lucide) lucide.createIcons();
}

async function refreshSongForumBridge(songId) {
    const bridgeEl = document.getElementById(`song-forum-bridge-${songId}`);
    if (!bridgeEl) return;
    const song = songsDatabase.find(s => s.id === songId);
    const songLabel = song ? `${song.title} — ${song.artist}` : '';

    const res = await apiRequest(`${API_BASE}/forum/threads?songId=${songId}`);
    const threads = (res && res.success && Array.isArray(res.threads)) ? res.threads : [];

    bridgeEl.classList.remove('hidden');

    if (threads.length === 0) {
        bridgeEl.innerHTML = `
            <span class="song-forum-bridge-label"><i data-lucide="messages-square"></i> Sin hilos vinculados en el Foro</span>
            <button type="button" class="btn-forum-bridge-action" onclick="startForumForSong(${songId})">
                Abrir debate en el Foro
            </button>
        `;
    } else {
        const countWord = threads.length === 1 ? '1 debate en el Foro' : `${threads.length} debates en el Foro`;
        bridgeEl.innerHTML = `
            <span class="song-forum-bridge-label"><i data-lucide="messages-square"></i> ${countWord} sobre esta canción</span>
            <button type="button" class="btn-forum-bridge-action" onclick="openForumForSong(${songId}, '${escapeHtmlAttr(songLabel)}', ${threads.length === 1 ? threads[0].id : 'null'})">
                ${threads.length === 1 ? 'Ir al hilo' : 'Ver debates'}
            </button>
        `;
    }
    if (window.lucide) lucide.createIcons();
}

window.startForumForSong = function (songId) {
    if (!currentUser) {
        openAuthModal('login');
        return;
    }
    const song = songsDatabase.find(s => s.id === songId);
    if (!song || typeof window.openForumFromSongComment !== 'function') return;
    window.openForumFromSongComment({
        songId: song.id,
        songTitle: song.title,
        songArtist: song.artist,
        commentId: null,
        commentAuthor: '',
        commentText: ''
    });
};

window.startForumFromCommentBtn = function (btnEl, songId) {
    if (!currentUser) {
        openAuthModal('login');
        return;
    }
    if (!btnEl || typeof window.openForumFromSongComment !== 'function') return;
    const song = songsDatabase.find(s => s.id === songId);
    window.openForumFromSongComment({
        songId: song ? song.id : songId,
        songTitle: song ? song.title : `Canción #${songId}`,
        songArtist: song ? song.artist : '',
        commentId: parseInt(btnEl.getAttribute('data-comment-id') || '0', 10) || null,
        commentAuthor: btnEl.getAttribute('data-author') || 'Usuario',
        commentText: btnEl.getAttribute('data-excerpt') || ''
    });
};

window.focusSongById = function (songId) {
    const id = parseInt(songId, 10);
    const song = songsDatabase.find(s => s.id === id);
    if (!song) return;
    selectSong(song, true, true);
};

window.startEditComment = (commentId, songId) => {
    const bodyEl = document.getElementById(`comment-body-${commentId}`);
    if (!bodyEl || document.getElementById(`comment-edit-box-${commentId}`)) return;
    const currentText = bodyEl.textContent || '';
    bodyEl.classList.add('hidden');

    const editBox = document.createElement('div');
    editBox.id = `comment-edit-box-${commentId}`;
    editBox.className = 'comment-inline-edit-box';
    editBox.innerHTML = `
        <textarea class="comment-textarea comment-inline-textarea" id="comment-edit-input-${commentId}" rows="3"></textarea>
        <div class="comment-inline-edit-actions">
            <button type="button" class="btn-back-to-song" onclick="cancelEditComment(${commentId})">Cancelar</button>
            <button type="button" class="btn-send-comment" onclick="saveEditedComment(${commentId}, ${songId})">
                <i data-lucide="check"></i> Guardar cambios
            </button>
        </div>
    `;
    bodyEl.insertAdjacentElement('afterend', editBox);
    const ta = document.getElementById(`comment-edit-input-${commentId}`);
    if (ta) {
        ta.value = currentText;
        ta.focus();
    }
    if (window.lucide) lucide.createIcons();
};

window.cancelEditComment = (commentId) => {
    const box = document.getElementById(`comment-edit-box-${commentId}`);
    const bodyEl = document.getElementById(`comment-body-${commentId}`);
    if (box) box.remove();
    if (bodyEl) bodyEl.classList.remove('hidden');
};

window.saveEditedComment = async (commentId, songId) => {
    const ta = document.getElementById(`comment-edit-input-${commentId}`);
    const newContent = ta ? ta.value.trim() : '';
    if (!newContent) return;

    const ok = await askConfirmation({
        title: '¿Guardar edición del comentario?',
        message: 'Se actualizará el comentario y la versión original quedará registrada en tu historial con fecha y hora.',
        confirmLabel: 'Guardar cambios',
        variant: 'primary'
    });
    if (!ok.confirmed) return;

    const res = await apiRequest(`${API_BASE}/comments/${commentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newContent })
    });
    if (res && res.success) {
        showMapTopoBadge('Comentario editado (original conservado en historial).', 2800);
        loadSongComments(songId);
    } else if (res && res.error) {
        showMapTopoBadge(res.error, 3500);
    }
};

window.deleteCommentAction = async (commentId, songId) => {
    const ok = await askConfirmation({
        title: '¿Eliminar este comentario?',
        message: 'El comentario dejará de verse públicamente, pero quedará respaldado en el historial de auditoría con fecha y hora para poder revertirse en caso de apelación.',
        confirmLabel: 'Sí, eliminar',
        variant: 'danger'
    });
    if (!ok.confirmed) return;

    const res = await apiRequest(`${API_BASE}/comments/${commentId}`, { method: 'DELETE' });
    if (res && res.success) {
        showMapTopoBadge('Comentario eliminado (guardado en historial y reversible).', 3000);
        loadSongComments(songId);
    } else if (res && res.error) {
        showMapTopoBadge(res.error, 3500);
    }
};

function setupCommentForm(songId) {
    const form = document.getElementById(`comment-form-${songId}`);
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentUser) {
            openAuthModal('login');
            return;
        }
        const textarea = form.querySelector('.comment-textarea');
        const feedbackEl = document.getElementById(`comment-feedback-${songId}`);
        const content = textarea ? textarea.value.trim() : '';

        if (!content) return;

        const res = await apiRequest(`${API_BASE}/songs/${songId}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content })
        });

        if (!res || !res.success) {
            if (feedbackEl) {
                feedbackEl.textContent = (res && res.error) ? res.error : 'No se pudo publicar el comentario.';
                feedbackEl.classList.remove('hidden');
            }
            return;
        }

        if (feedbackEl) feedbackEl.classList.add('hidden');
        form.reset();
        loadSongComments(songId);
    });
}

function syncSongCardActionToggles() {
    const isReliefActive = (currentMapMode === 'terrain');
    const isZoomFocused = (activeSongViewState === 'focus' && selectedSongId !== null);
    const isOverviewActive = (activeSongViewState === 'overview');

    document.querySelectorAll('.song-card-actions .btn-action-zoom').forEach(btn => {
        btn.classList.toggle('is-active', isZoomFocused);
        btn.setAttribute('aria-pressed', String(isZoomFocused));
        btn.title = isZoomFocused
            ? 'Vista acercada activa (haz clic de nuevo para ajustar al área)'
            : 'Acercar mapa a la ubicación de la canción';
    });

    document.querySelectorAll('.song-card-actions .btn-action-overview, #btn-map-overview').forEach(btn => {
        btn.classList.toggle('is-active', isOverviewActive);
        btn.setAttribute('aria-pressed', String(isOverviewActive));
    });

    document.querySelectorAll('.song-card-actions .btn-action-relief').forEach(btn => {
        btn.classList.toggle('is-active', isReliefActive);
        btn.setAttribute('aria-pressed', String(isReliefActive));
        btn.title = isReliefActive
            ? 'Relieve topográfico activo (haz clic de nuevo para desactivarlo)'
            : 'Activar capa de relieve topográfico y acercar';
        const span = btn.querySelector('span');
        if (span) span.textContent = isReliefActive ? 'Relieve (Activo)' : 'Relieve';
    });
}

window.toggleSongFocusZoom = (id) => {
    if (activeSongViewState === 'focus' && selectedSongId === id && map && map.getZoom() >= 6) {
        zoomOutToOverview();
    } else {
        focusSongOnMap(id);
    }
};

window.toggleSongRelief = (songId) => {
    if (currentMapMode === 'terrain') {
        setMapVisualMode('political', true);
        syncSongCardActionToggles();
        return;
    }
    focusSongTerrainTopography(songId);
};

window.focusSongOnMap = (id) => {
    const song = songsDatabase.find(s => s.id === id);
    if (!song || !map) return;

    activeSongViewState = 'focus';

    // Si tiene geometría de línea o polígono, encuadrar la delimitación
    const shape = geometriesMap.get(id);
    if (shape) {
        map.fitBounds(shape.getBounds(), { padding: [60, 60], maxZoom: 12 });
    } else {
        map.flyTo([song.lat, song.lng], 8, { duration: 1.5 });
    }

    markersMap.forEach((marker, sId) => {
        marker.setIcon(createMusicPinIcon(sId === song.id, song.geomType));
    });

    const marker = markersMap.get(song.id);
    if (marker) {
        setTimeout(() => marker.openPopup(), 600);
    }

    syncSongCardActionToggles();
};

/* Modos visuales del mapa (Mapa Político estándar OSM + fronteras nítidas y Físico / Relieve vía Leaflet sin APIs) */

const BORDER_DEFAULT_STYLE = {
    fillColor: '#6C5CE7',
    fillOpacity: 0,
    color: '#4338ca',
    weight: 1.5,
    opacity: 0.72,
};

const BORDER_HOVER_STYLE = {
    fillColor: '#6C5CE7',
    fillOpacity: 0.08,
    color: '#5b21b6',
    weight: 2.4,
    opacity: 0.95,
};

async function syncPoliticalBordersOverlay(enable) {
    if (!map) return;
    if (!enable) {
        if (politicalBordersLayer && map.hasLayer(politicalBordersLayer)) {
            map.removeLayer(politicalBordersLayer);
        }
        return;
    }

    if (!politicalBordersLayer) {
        if (!politicalBordersLoadingPromise) {
            politicalBordersLoadingPromise = fetch('countries.json?v=20261210-osm-borders')
                .then(r => (r.ok ? r.json() : null))
                .then(geojson => {
                    if (!geojson || !geojson.features) return null;
                    politicalBordersLayer = L.geoJSON(geojson, {
                        pane: 'politicalBordersPane',
                        renderer: politicalBordersCanvas || undefined,
                        style: BORDER_DEFAULT_STYLE,
                        onEachFeature: (feature, layer) => {
                            const props = (feature && feature.properties) || {};
                            const labelEs = props.name || props.nameEn || '';
                            const labelEn = props.nameEn || props.name || '';
                            const iso2 = (props.iso2 && props.iso2 !== '-99') ? ` (${props.iso2})` : '';
                            if (labelEs || labelEn) {
                                layer.bindTooltip(() => {
                                    const disp = (window.currentUiLang === 'en') ? labelEn : labelEs;
                                    return `<span class="country-tooltip-name">${disp}</span>${iso2}`;
                                }, {
                                    sticky: true,
                                    direction: 'top',
                                    offset: [0, -8],
                                    className: 'country-border-tooltip',
                                });
                            }
                            layer.on({
                                mouseover: (ev) => {
                                    ev.target.setStyle(BORDER_HOVER_STYLE);
                                },
                                mouseout: (ev) => {
                                    if (politicalBordersLayer) {
                                        politicalBordersLayer.resetStyle(ev.target);
                                    }
                                },
                                click: (ev) => {
                                    if (typeof handleLeafletMapClick === 'function') {
                                        L.DomEvent.stopPropagation(ev);
                                        handleLeafletMapClick(ev);
                                    }
                                },
                            });
                        },
                    });
                    return politicalBordersLayer;
                })
                .catch(() => null);
        }
        await politicalBordersLoadingPromise;
    }

    if (currentMapMode === 'political' && politicalBordersLayer && !map.hasLayer(politicalBordersLayer)) {
        politicalBordersLayer.addTo(map);
    }
}

function setMapVisualMode(mode, showFeedback = true) {
    const validModes = ['political', 'terrain'];
    const targetMode = validModes.includes(mode) ? mode : 'political';
    if (targetMode !== 'terrain') {
        previousNonTerrainMode = targetMode;
    }
    currentMapMode = targetMode;
    localStorage.setItem('atlas_map_mode', targetMode);

    if (map && tileLayers[targetMode]) {
        if (currentBaseLayer && map.hasLayer(currentBaseLayer)) {
            map.removeLayer(currentBaseLayer);
        }
        currentBaseLayer = tileLayers[targetMode];
        map.addLayer(currentBaseLayer);
    }

    syncPoliticalBordersOverlay(targetMode === 'political');

    document.querySelectorAll('.map-type-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-map-mode') === targetMode);
    });

    const floatingBtnPolitical = document.getElementById('floating-btn-political');
    const floatingPoliticalText = document.getElementById('floating-political-text');
    const floatingBtnTopo = document.getElementById('floating-btn-topo');
    const floatingTopoText = document.getElementById('floating-topo-text');

    if (floatingBtnPolitical) floatingBtnPolitical.classList.toggle('active', targetMode === 'political');
    if (floatingPoliticalText) {
        floatingPoliticalText.textContent = targetMode === 'political' ? 'Político (Activo)' : 'Mapa Político';
    }

    if (targetMode === 'terrain') {
        if (floatingBtnTopo) floatingBtnTopo.classList.add('active');
        if (floatingTopoText) floatingTopoText.textContent = 'Físico / Relieve (Activo)';
        if (showFeedback) showMapTopoBadge('Mapa Físico (Relieve): Curvas de nivel y topografía activas');
    } else {
        if (floatingBtnTopo) floatingBtnTopo.classList.remove('active');
        if (floatingTopoText) floatingTopoText.textContent = 'Físico / Relieve';
        if (showFeedback) {
            showMapTopoBadge('Mapa Político Activo: fronteras, países y territorios');
        }
    }

    lucide.createIcons();
    syncSongCardActionToggles();
}

function showMapTopoBadge(text, duration = 3500) {
    const badge = document.getElementById('map-topo-badge');
    const badgeText = document.getElementById('map-topo-badge-text');
    if (!badge || !badgeText) return;

    badgeText.textContent = text;
    badge.classList.remove('hidden');
    lucide.createIcons();

    clearTimeout(topoBadgeTimeout);
    topoBadgeTimeout = setTimeout(() => {
        badge.classList.add('hidden');
    }, duration);
}

function updateTerrainInsightCard(name, elevation, description, terrainType, acousticImpact) {
    const nameEl = document.getElementById('terrain-active-name');
    const elevEl = document.getElementById('terrain-active-elevation');
    const descEl = document.getElementById('terrain-active-desc');
    const typeEl = document.getElementById('terrain-metric-type');
    const acousticEl = document.getElementById('terrain-metric-acoustic');

    if (nameEl) nameEl.textContent = name;
    if (elevEl) elevEl.textContent = elevation;
    if (descEl) descEl.textContent = description;
    if (typeEl) typeEl.textContent = terrainType;
    if (acousticEl) acousticEl.textContent = acousticImpact;
}

window.focusSongTerrainTopography = (songId) => {
    const song = songsDatabase.find(s => s.id === songId);
    if (!song) return;

    activeSongViewState = 'focus';
    setMapVisualMode('terrain', false);

    if (map) {
        map.flyTo([song.lat, song.lng], 10, { duration: 1.5 });
        const marker = markersMap.get(song.id);
        if (marker) setTimeout(() => marker.openPopup(), 700);
    }

    syncSongCardActionToggles();
    showMapTopoBadge(`Relieve: ${song.terrain || 'Topografía'} — ${song.title}`);
    updateTerrainInsightCard(
        `${song.terrain || 'Terreno Geográfico'} — ${song.locality}`,
        `Coordenadas: ${formatCoordinate(song.lat)}°, ${formatCoordinate(song.lng)}°`,
        song.context,
        song.terrain || 'Relieve Local',
        `${song.title} (${song.artist})`
    );
};

function initTerrainFeature() {
    document.querySelectorAll('.map-type-btn[data-map-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            setMapVisualMode(btn.getAttribute('data-map-mode'));
        });
    });

    const floatingBtnPolitical = document.getElementById('floating-btn-political');
    if (floatingBtnPolitical) {
        floatingBtnPolitical.addEventListener('click', () => {
            setMapVisualMode(currentMapMode === 'political' ? 'terrain' : 'political');
        });
    }

    const floatingBtnTopo = document.getElementById('floating-btn-topo');
    if (floatingBtnTopo) {
        floatingBtnTopo.addEventListener('click', () => {
            setMapVisualMode(currentMapMode === 'terrain' ? 'political' : 'terrain');
        });
    }
}

const latinAmericaTerrainPresets = [
    {
        id: "altiplano",
        name: "Altiplano y Cordillera de los Andes",
        elevation: "3.200 - 4.800 m.s.n.m.",
        region: "Cusco, Machu Picchu, Titicaca (Perú / Bolivia)",
        terrainType: "Altiplano / Cordillera",
        acousticImpact: "Ecos de montaña, sikus y zampoñas de viento",
        center: { lat: -13.1631, lng: -72.5450 },
        zoom: 9,
        description: "Meseta de altura y serranías andinas. El relieve agreste y la baja densidad sonora inspiraron melodías pentatónicas de viento (quenas, zampoñas) y cantos ceremoniales de devoción a la Pachamama y los Apus.",
        songTitle: "Sube a Nacer Conmigo Hermano"
    },
    {
        id: "valles-calchaquies",
        name: "Valles Calchaquíes y Quebradas",
        elevation: "1.200 - 2.800 m.s.n.m.",
        region: "Salta, Cafayate, Cachi, Tucumán (Argentina)",
        terrainType: "Valles Calchaquíes",
        acousticImpact: "Coplas de garganta profunda y caja chayera",
        center: { lat: -24.7821, lng: -65.4232 },
        zoom: 9,
        description: "Profundas quebradas de areniscas rojizas y valles serranos áridos. El eco resonante entre paredones rocosos acompaña la zamba y la copla bagualera, expresando la soledad del gaucho y la inmensidad del paisaje.",
        songTitle: "Zamba de mi Esperanza"
    },
    {
        id: "atacama",
        name: "Desierto de Atacama y Pampa Salitrera",
        elevation: "0 - 2.400 m.s.n.m.",
        region: "Tarapacá y Antofagasta (Chile)",
        terrainType: "Desierto Hiperárido",
        acousticImpact: "Silencio absoluto, bronces de La Tirana y bandas de cofradía",
        center: { lat: -21.8000, lng: -69.5000 },
        zoom: 8,
        description: "El desierto más árido del planeta. La aridez extrema y la historia de las salitreras forjaron la música de protesta social y las grandes comparsas de bronces devocionales.",
        songTitle: "La Jardinera / Arriba Quemando el Sol"
    },
    {
        id: "rio-uruguay",
        name: "Cuenca Fluvial del Río Uruguay",
        elevation: "0 - 150 m.s.n.m.",
        region: "Litoral Fluvial (Argentina / Uruguay / Brasil)",
        terrainType: "Cuenca Fluvial / Ribera",
        acousticImpact: "Sonido del agua, chamamé y guarania en guitarra y acordeón",
        center: { lat: -31.3900, lng: -58.0100 },
        zoom: 8,
        description: "Rutas fluviales vitales que conectan pueblos ribereños. La canoa, la pesca y la corriente moldean ritmos ondulantes en compás de 6/8.",
        songTitle: "Río de los Pájaros Pintados"
    },
    {
        id: "cienegas-magdalena",
        name: "Ciénagas y Depresión Momposina",
        elevation: "10 - 80 m.s.n.m.",
        region: "Bolívar, Magdalena (Colombia)",
        terrainType: "Humedal / Ciénaga",
        acousticImpact: "Polirritmia de tamboras, llamador y gaitas de cardón",
        center: { lat: 9.2400, lng: -74.4200 },
        zoom: 9,
        description: "Ecosistema anfibio de llanuras aluviales inundables. La cadencia del agua y la noche sobre la ciénaga inspiraron el nacimiento de la cumbia original.",
        songTitle: "El Pescador"
    },
    {
        id: "valle-costero",
        name: "Valle Costero y Desierto del Rímac",
        elevation: "0 - 450 m.s.n.m.",
        region: "Lima, Cuenca del Río Rímac (Perú)",
        terrainType: "Valle Costero",
        acousticImpact: "Guitarras criollas, cajón de madera y marinera",
        center: { lat: -12.0464, lng: -77.0428 },
        zoom: 10,
        description: "Planicie aluvial y oasis costero regado por el río Rímac que baja veloz de la cordillera. Inspiró el florecimiento del vals criollo, la lírica de alamedas y puentes virreinales.",
        songTitle: "La Flor de la Canela"
    }
];

function renderTerrainPresets() {
    const container = document.getElementById('terrain-presets-list');
    if (!container) return;

    container.innerHTML = '';

    latinAmericaTerrainPresets.forEach(preset => {
        const card = document.createElement('div');
        card.className = 'terrain-preset-card';
        card.id = `preset-${preset.id}`;

        card.innerHTML = `
            <div class="terrain-preset-top">
                <span class="terrain-preset-name">
                    <i data-lucide="mountain"></i>
                    <span>${preset.name}</span>
                </span>
                <span class="terrain-preset-elev" title="Altitud (metros sobre el nivel del mar)">Altitud: ${preset.elevation}</span>
            </div>
            <span class="terrain-preset-region">${preset.region}</span>
            <div class="terrain-preset-songs">
                <span>Canción: <strong>${preset.songTitle}</strong></span>
                <span class="terrain-preset-cta">Explorar relieve &rarr;</span>
            </div>
        `;

        card.addEventListener('click', () => {
            document.querySelectorAll('.terrain-preset-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');

            setMapVisualMode('terrain', false);
            if (map) {
                map.flyTo([preset.center.lat, preset.center.lng], preset.zoom, { duration: 1.5 });
            }

            updateTerrainInsightCard(
                preset.name,
                `Elevación: ${preset.elevation}`,
                preset.description,
                preset.terrainType,
                preset.acousticImpact
            );

            showMapTopoBadge(`Explorando relieve: ${preset.name}`);
        });

        container.appendChild(card);
    });

    lucide.createIcons();
}

/* Navegación y barra lateral */

const railBtns = document.querySelectorAll('.rail-btn[data-tab]');
const panelSections = document.querySelectorAll('.panel-section');
const sidebarDual = document.getElementById('sidebar-dual');
const btnToggleSidebar = document.getElementById('btn-toggle-sidebar');
const btnToggleDock = document.getElementById('btn-toggle-dock');
const btnToggleExpand = document.getElementById('btn-toggle-expand');
const sidebarResizer = document.getElementById('sidebar-resizer');
const categoryPanel = document.getElementById('category-panel');
const appContainer = document.querySelector('.app-container');

function updateSidebarButtonsUI() {
    const isDockRight = appContainer && appContainer.classList.contains('dock-right');
    const isCollapsed = sidebarDual && sidebarDual.classList.contains('collapsed');
    const currentWidth = categoryPanel ? (categoryPanel.offsetWidth || 380) : 380;
    const isExpanded = currentWidth >= 500;

    if (btnToggleDock) {
        btnToggleDock.classList.toggle('active', isDockRight);
        const dockTitle = isDockRight ? "Mover menú a la izquierda" : "Mover menú a la derecha";
        btnToggleDock.title = dockTitle;
        const dockLabel = document.getElementById('dock-option-label');
        if (dockLabel) dockLabel.textContent = dockTitle;
    }

    if (btnToggleExpand) {
        btnToggleExpand.classList.toggle('active', isExpanded);
        const expandTitle = isExpanded ? "Contraer ancho del menú" : "Expandir ancho del menú";
        btnToggleExpand.title = expandTitle;
        const expandIcon = isExpanded ? 'minimize-2' : 'maximize-2';
        const expandLabel = document.getElementById('expand-option-label');
        if (expandLabel) expandLabel.textContent = expandTitle;
        const oldExpIcon = document.getElementById('toggle-expand-icon');
        if (oldExpIcon) {
            const fresh = document.createElement('i');
            fresh.id = 'toggle-expand-icon';
            fresh.setAttribute('data-lucide', expandIcon);
            oldExpIcon.replaceWith(fresh);
        }
    }

    if (btnToggleSidebar) {
        btnToggleSidebar.classList.toggle('active', isCollapsed);
        const collapseTitle = isCollapsed ? "Mostrar menú lateral" : "Ocultar menú lateral";
        btnToggleSidebar.title = collapseTitle;
        const collapseIcon = isDockRight
            ? (isCollapsed ? 'panel-right-open' : 'panel-right-close')
            : (isCollapsed ? 'panel-left-open' : 'panel-left-close');
        btnToggleSidebar.innerHTML = `<i data-lucide="${collapseIcon}"></i><span class="rail-tooltip" id="collapse-tooltip">${collapseTitle}</span>`;
    }

    lucide.createIcons();
}

function toggleSidebarCollapse() {
    if (!sidebarDual) return;
    sidebarDual.classList.toggle('collapsed');
    updateSidebarButtonsUI();
    setTimeout(() => {
        if (map) map.invalidateSize();
    }, 280);
}

function toggleSidebarDock() {
    if (!appContainer) return;
    const isDockRight = !appContainer.classList.contains('dock-right');
    appContainer.classList.toggle('dock-right', isDockRight);
    localStorage.setItem('atlas_dock_right', isDockRight ? 'true' : 'false');
    updateSidebarButtonsUI();
    setTimeout(() => {
        if (map) map.invalidateSize();
    }, 280);
}

function toggleSidebarWidth() {
    if (!categoryPanel) return;
    const currentWidth = categoryPanel.offsetWidth || 380;
    const targetWidth = currentWidth >= 500 ? 380 : 560;
    applySidebarWidth(targetWidth, true);
}

function applySidebarWidth(widthPx, smooth = true, persist = true) {
    if (!categoryPanel) return;
    const railEl = document.querySelector('.icon-rail');
    const railWidth = railEl ? railEl.offsetWidth : 68;
    const isSmallViewport = window.innerWidth <= 680;
    const minAllowed = isSmallViewport ? 220 : 260;
    const reserveMapPx = isSmallViewport ? 24 : 160;
    const maxAllowed = Math.max(minAllowed, Math.min(window.innerWidth - railWidth - reserveMapPx, 850));
    const clampedWidth = Math.max(minAllowed, Math.min(widthPx, maxAllowed));

    categoryPanel.style.transition = smooth ? 'width 0.25s cubic-bezier(0.16, 1, 0.3, 1)' : 'none';
    categoryPanel.style.width = `${clampedWidth}px`;
    if (persist) {
        localStorage.setItem('atlas_sidebar_width', clampedWidth);
    }
    if (map) {
        setTimeout(() => map.invalidateSize({ animate: false }), smooth ? 260 : 20);
    }

    updateSidebarButtonsUI();
    repositionActiveFilterPopover();
}

function updateResetViewButtonUI() {
    const btnResetView = document.getElementById('btn-reset-map-view');
    if (map) {
        const z = map.getZoom();
        if (z <= 4 && activeSongViewState === 'focus') {
            activeSongViewState = 'overview';
        }
        syncSongCardActionToggles();
    }
    if (!btnResetView || !map) return;

    const isZoomedIn = map.getZoom() > 2;
    btnResetView.classList.toggle('hidden', !isZoomedIn);
    if (isZoomedIn) {
        btnResetView.innerHTML = `<i data-lucide="maximize-2"></i> Ajustar vista al área`;
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            lucide.createIcons();
        }
    }
}

function initNavigation() {
    const viewMenuBtn = document.getElementById('btn-rail-view-menu');
    const viewPopover = document.getElementById('rail-view-popover');
    const toggleLabelsBtn = document.getElementById('btn-toggle-rail-labels');
    let railLabelsExpanded = false;

    const applyRailLabelsUI = () => {
        if (sidebarDual) {
            sidebarDual.classList.toggle('is-rail-hovered', railLabelsExpanded);
        }
        if (toggleLabelsBtn) {
            toggleLabelsBtn.classList.toggle('active', railLabelsExpanded);
            toggleLabelsBtn.setAttribute('aria-pressed', railLabelsExpanded ? 'true' : 'false');
            const labelKey = railLabelsExpanded ? 'nav_rail_labels_hide' : 'nav_rail_labels_show';
            const labelText = _tr(labelKey, railLabelsExpanded ? 'Contraer nombres' : 'Expandir nombres');
            const textEl = document.getElementById('rail-labels-option-text');
            if (textEl) {
                textEl.setAttribute('data-i18n', labelKey);
                textEl.textContent = labelText;
            }
            const oldIcon = document.getElementById('rail-labels-icon');
            if (oldIcon) {
                const freshIcon = document.createElement('i');
                freshIcon.id = 'rail-labels-icon';
                freshIcon.setAttribute('data-lucide', railLabelsExpanded ? 'chevrons-left' : 'chevrons-right');
                oldIcon.replaceWith(freshIcon);
                if (window.lucide && typeof window.lucide.createIcons === 'function') {
                    lucide.createIcons();
                }
            }
        }
    };

    window.refreshRailViewUI = applyRailLabelsUI;
    applyRailLabelsUI();

    if (viewMenuBtn && viewPopover) {
        viewMenuBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const isOpen = !viewPopover.classList.contains('hidden');
            viewPopover.classList.toggle('hidden', isOpen);
            viewMenuBtn.classList.toggle('active', !isOpen);
            viewMenuBtn.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
        });
        document.addEventListener('click', (e) => {
            if (!viewPopover.classList.contains('hidden') && !viewPopover.contains(e.target) && !viewMenuBtn.contains(e.target)) {
                viewPopover.classList.add('hidden');
                viewMenuBtn.classList.remove('active');
                viewMenuBtn.setAttribute('aria-expanded', 'false');
            }
        });
    }

    if (toggleLabelsBtn) {
        toggleLabelsBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            railLabelsExpanded = !railLabelsExpanded;
            applyRailLabelsUI();
        });
    }

    railBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            if (railLabelsExpanded) {
                railLabelsExpanded = false;
                applyRailLabelsUI();
            }
            switchTab(tabId);
        });
    });

    if (btnToggleSidebar) {
        btnToggleSidebar.addEventListener('click', (e) => {
            e.preventDefault();
            toggleSidebarCollapse();
        });
    }

    if (btnToggleDock) {
        btnToggleDock.addEventListener('click', (e) => {
            e.preventDefault();
            toggleSidebarDock();
        });
    }

    try {
        const isDockRight = localStorage.getItem('atlas_dock_right') === 'true';
        if (isDockRight && appContainer) appContainer.classList.add('dock-right');
    } catch (e) { }

    if (btnToggleExpand) {
        btnToggleExpand.addEventListener('click', (e) => {
            e.preventDefault();
            toggleSidebarWidth();
        });
    }

    const syncResponsiveViewportLayout = () => {
        try {
            const savedWidth = localStorage.getItem('atlas_sidebar_width');
            if (savedWidth) {
                const parsedWidth = parseInt(savedWidth, 10);
                if (Number.isFinite(parsedWidth)) {
                    applySidebarWidth(parsedWidth, false, false);
                }
            }
        } catch (e) { }
        if (map) {
            requestAnimationFrame(() => {
                if (map) map.invalidateSize({ animate: false });
            });
        }
    };

    syncResponsiveViewportLayout();
    window.addEventListener('resize', syncResponsiveViewportLayout);

    // En móvil, iniciar con el panel contraído para dejar el mapa visible tras entrar o iniciar sesión
    window.collapseSidebarForMobileIfNeeded = () => {
        if (window.innerWidth <= 768 && sidebarDual) {
            sidebarDual.classList.add('collapsed');
            updateSidebarButtonsUI();
            if (map) {
                setTimeout(() => map.invalidateSize({ animate: false }), 160);
            }
        }
    };
    if (window.innerWidth <= 768 && sidebarDual) {
        sidebarDual.classList.add('collapsed');
    }

    if (sidebarResizer && categoryPanel) {
        let isDragging = false;
        let willCollapseOnDrop = false;
        const railEl = document.querySelector('.icon-rail');
        const resizerBadge = document.getElementById('resizer-live-badge');

        const onPointerDown = (e) => {
            if (e.button !== undefined && e.button !== 0) return;
            e.preventDefault();
            isDragging = true;
            willCollapseOnDrop = false;
            document.body.classList.add('is-resizing');
            sidebarResizer.classList.add('resizing');
            sidebarResizer.classList.remove('will-collapse');
            categoryPanel.classList.add('no-transition');
        };

        const onPointerMove = (e) => {
            if (!isDragging) return;
            e.preventDefault();
            const railWidth = railEl ? railEl.offsetWidth : 68;
            const isDockRight = appContainer && appContainer.classList.contains('dock-right');
            const targetWidth = isDockRight
                ? window.innerWidth - e.clientX - railWidth
                : e.clientX - railWidth;
            const minAllowed = window.innerWidth <= 680 ? 220 : 260;
            const collapseThreshold = Math.max(85, minAllowed - 65);

            if (targetWidth < collapseThreshold) {
                willCollapseOnDrop = true;
                sidebarResizer.classList.add('will-collapse');
                categoryPanel.style.opacity = '0.42';
                categoryPanel.style.width = `${Math.max(44, Math.round(targetWidth))}px`;
                if (resizerBadge) {
                    resizerBadge.textContent = isDockRight ? 'Soltar para contraer →' : '← Soltar para contraer';
                }
                return;
            }

            willCollapseOnDrop = false;
            sidebarResizer.classList.remove('will-collapse');
            categoryPanel.style.opacity = '';
            applySidebarWidth(targetWidth, false, false);

            if (resizerBadge) {
                const currentW = Math.round(parseFloat(categoryPanel.style.width) || targetWidth);
                resizerBadge.textContent = `↔ ${currentW}px`;
            }
        };

        const onPointerUp = (e) => {
            if (!isDragging) return;
            isDragging = false;
            document.body.classList.remove('is-resizing');
            sidebarResizer.classList.remove('resizing', 'will-collapse');
            categoryPanel.classList.remove('no-transition');
            categoryPanel.style.opacity = '';

            if (resizerBadge) resizerBadge.textContent = '↔ Ajustar ancho';

            if (willCollapseOnDrop && sidebarDual) {
                willCollapseOnDrop = false;
                let restoreW = 380;
                try {
                    const saved = parseInt(localStorage.getItem('atlas_sidebar_width') || '', 10);
                    if (Number.isFinite(saved) && saved >= 220) restoreW = saved;
                } catch (_err) { }
                applySidebarWidth(restoreW, false, false);
                sidebarDual.classList.add('collapsed');
                updateSidebarButtonsUI();
                if (map) {
                    setTimeout(() => map.invalidateSize({ animate: false }), 280);
                }
                return;
            }

            applySidebarWidth(categoryPanel.offsetWidth || 380, true, true);
            if (map) map.invalidateSize({ animate: false });
        };

        sidebarResizer.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);

        sidebarResizer.addEventListener('dblclick', (e) => {
            e.preventDefault();
            toggleSidebarWidth();
        });
    }

    const brandLogo = document.getElementById('brand-logo');
    if (brandLogo) {
        brandLogo.addEventListener('click', () => switchTab('search'));
    }

    const btnResetView = document.getElementById('btn-reset-map-view');
    if (btnResetView) {
        btnResetView.addEventListener('click', () => {
            zoomOutToOverview();
        });
    }

    updateResetViewButtonUI();
    updateSidebarButtonsUI();
    syncPanelStickyNav();
}

const navHistoryStack = [];

function getCurrentNavSnapshot() {
    return {
        tab: currentActiveTab,
        adminView: currentAdminView,
        ownerView: currentOwnerView,
        discussionHub: isDiscussionHubMode,
        songId: selectedSongId
    };
}

function isSameNavSnapshot(a, b) {
    if (!a || !b) return false;
    return a.tab === b.tab &&
        a.adminView === b.adminView &&
        a.ownerView === b.ownerView &&
        a.discussionHub === b.discussionHub &&
        a.songId === b.songId;
}

function pushNavSnapshot() {
    if (!currentActiveTab) return;
    const snap = getCurrentNavSnapshot();
    const top = navHistoryStack[navHistoryStack.length - 1];
    if (!isSameNavSnapshot(top, snap)) {
        navHistoryStack.push(snap);
        if (navHistoryStack.length > 30) {
            navHistoryStack.shift();
        }
    }
}

function hasSubmissionDraftContent() {
    if (tempShapeCoordinates.length > 0 || tempDraftLayer) return true;
    if (typeof window.hasSubmissionTaxonomySelection === 'function' && window.hasSubmissionTaxonomySelection()) return true;
    const geomInput = document.getElementById('song-geom-type');
    if (geomInput && geomInput.value && geomInput.value !== 'point') return true;
    if (!songForm) return false;

    const fields = songForm.querySelectorAll('input:not([type="hidden"]), select, textarea');
    for (const el of fields) {
        if (el.type === 'checkbox' && el.checked) return true;
        if (el.type !== 'checkbox' && el.value && el.value.trim() !== '') return true;
    }
    return false;
}

function syncPanelStickyNav() {
    const backBtn = document.getElementById('btn-panel-back-global');
    const cancelBtn = document.getElementById('btn-panel-cancel-contribution');

    if (cancelBtn) {
        const showCancel = currentActiveTab === 'submit' && Boolean(currentUser) && hasSubmissionDraftContent();
        cancelBtn.classList.toggle('hidden', !showCancel);
    }
    if (backBtn) {
        const isRootSearch = navHistoryStack.length === 0 && currentActiveTab === 'search';
        backBtn.disabled = false;
        backBtn.title = isRootSearch ? 'Contraer menú lateral' : 'Volver al menú o función anterior';
        backBtn.setAttribute('aria-label', backBtn.title);
    }
}

function switchTab(tabId, { pushHistory = true } = {}) {
    if (tabId === 'admin' && !isStaffUser()) {
        openAuthModal('login');
        return;
    }
    if (tabId === 'owner' && !isOwnerUser()) {
        openAuthModal('login');
        return;
    }

    if (pushHistory && currentActiveTab && currentActiveTab !== tabId) {
        pushNavSnapshot();
    }

    currentActiveTab = tabId;

    if (sidebarDual && sidebarDual.classList.contains('collapsed')) {
        sidebarDual.classList.remove('collapsed');
        updateSidebarButtonsUI();
    }

    railBtns.forEach(b => {
        b.classList.toggle('active', b.getAttribute('data-tab') === tabId);
    });

    panelSections.forEach(section => {
        section.classList.toggle('active', section.id === `section-${tabId}`);
    });

    if (tabId === 'admin') {
        switchAdminView(currentAdminView);
    } else if (tabId === 'owner') {
        switchOwnerView(currentOwnerView);
    } else if (tabId === 'terrain') {
        renderTerrainPresets();
        setMapVisualMode('terrain', true);
    } else if (tabId === 'discussion') {
        renderDiscussionPanel(getSelectedSongObject());
    } else if (tabId === 'translate') {
        renderTranslatePanel(getSelectedSongObject());
    } else if (tabId === 'search') {
        setTimeout(() => searchInput && searchInput.focus(), 150);
    }

    syncPanelStickyNav();
}

window.switchTab = switchTab;

window.goBackTab = function () {
    const current = getCurrentNavSnapshot();
    while (navHistoryStack.length > 0) {
        const prev = navHistoryStack.pop();
        if (!prev || isSameNavSnapshot(prev, current)) continue;
        if (prev.tab === 'admin' && !isStaffUser()) continue;
        if (prev.tab === 'owner' && !isOwnerUser()) continue;

        if (prev.songId && prev.songId !== selectedSongId) {
            const prevSong = songsDatabase.find(s => s.id === prev.songId);
            if (prevSong) {
                selectSong(prevSong, false, false, { pushHistory: false });
            }
        }
        if (prev.tab === 'admin' && prev.adminView) {
            currentAdminView = prev.adminView;
        }
        if (prev.tab === 'owner' && prev.ownerView) {
            currentOwnerView = prev.ownerView;
        }
        if (prev.tab === 'discussion') {
            isDiscussionHubMode = Boolean(prev.discussionHub);
        }

        switchTab(prev.tab, { pushHistory: false });
        return;
    }

    if (currentActiveTab !== 'search') {
        switchTab('search', { pushHistory: false });
    } else if (sidebarDual && !sidebarDual.classList.contains('collapsed')) {
        sidebarDual.classList.add('collapsed');
        updateSidebarButtonsUI();
        if (map) {
            setTimeout(() => map.invalidateSize({ animate: false }), 280);
        }
    } else {
        syncPanelStickyNav();
    }
};

/* Formulario de contribuciones */

const songForm = document.getElementById('song-form');
const formMessage = document.getElementById('form-message');
const adminCardsList = document.getElementById('admin-cards-list');
const pendingCountBadge = document.getElementById('pending-count-badge');

const GEOM_TYPE_HINTS = {
    point: 'Representación puntual de una ciudad, poblado o sitio específico.',
    line: 'Trazado continuo que representa un río, trayecto migratorio o ruta cultural.',
    polygon: 'Área o polígono cerrado para cuencas hidrográficas, valles o zonas territoriales.'
};

function applySubmissionGeomType(gType) {
    const geomBtns = document.querySelectorAll('.geom-btn');
    const geomInput = document.getElementById('song-geom-type');
    const geomHint = document.getElementById('geom-hint-text');
    const coordsMultiGroup = document.getElementById('coords-multi-group');
    const targetType = GEOM_TYPE_HINTS[gType] ? gType : 'point';

    geomBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-geom') === targetType));
    if (geomInput) geomInput.value = targetType;
    if (geomHint) geomHint.textContent = GEOM_TYPE_HINTS[targetType];
    if (coordsMultiGroup) coordsMultiGroup.classList.toggle('hidden', targetType === 'point');

    if (targetType === 'polygon' && tempShapeCoordinates.length >= 4) {
        tempShapeCoordinates = untanglePolygonCoordinates(tempShapeCoordinates);
        syncCoordsVertexUI();
        updateSubmissionReferenceLatLng(targetType);
    }
    if (map) {
        renderSubmissionDraftLayer();
    }
}

function clearSubmissionDraftState() {
    if (songForm) songForm.reset();
    tempShapeCoordinates = [];
    syncCoordsVertexUI();
    applySubmissionGeomType('point');
    if (tempDraftLayer) {
        tempDraftLayer.remove();
        tempDraftLayer = null;
    }
    if (typeof window.resetSubmissionTaxonomyState === 'function') {
        window.resetSubmissionTaxonomyState();
    }
    syncPanelStickyNav();
}

window.cancelSongContribution = function () {
    clearSubmissionDraftState();
    if (formMessage) {
        formMessage.textContent = 'Contribución cancelada. Se anuló el proceso y se limpiaron las marcas del mapa.';
        formMessage.className = 'cancelled';
        formMessage.classList.remove('hidden');
        setTimeout(() => formMessage.classList.add('hidden'), 4200);
    }
    if (typeof showMapTopoBadge === 'function') {
        showMapTopoBadge('Contribución cancelada', 2200);
    }
};

function initSubmissionForm() {
    if (!songForm) return;

    const geomBtns = document.querySelectorAll('.geom-btn');
    const geomInput = document.getElementById('song-geom-type');

    geomBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            applySubmissionGeomType(btn.getAttribute('data-geom'));
            syncPanelStickyNav();
        });
    });

    songForm.addEventListener('input', syncPanelStickyNav);
    songForm.addEventListener('change', syncPanelStickyNav);

    const coordsMultiInput = document.getElementById('song-coords-multi');
    if (coordsMultiInput) {
        coordsMultiInput.addEventListener('change', () => {
            const geomType = geomInput ? geomInput.value : 'point';
            if (geomType === 'point') return;
            const raw = coordsMultiInput.value.trim();
            if (!raw) {
                tempShapeCoordinates = [];
                syncCoordsVertexUI();
                renderSubmissionDraftLayer();
                syncPanelStickyNav();
                return;
            }
            try {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) {
                    const valid = parsed.filter(pt => Array.isArray(pt) && pt.length >= 2 && Number.isFinite(Number(pt[0])) && Number.isFinite(Number(pt[1])))
                        .map(pt => [Number(pt[0]), Number(pt[1])]);
                    tempShapeCoordinates = geomType === 'polygon'
                        ? untanglePolygonCoordinates(valid)
                        : valid;
                    syncCoordsVertexUI();
                    updateSubmissionReferenceLatLng(geomType);
                    renderSubmissionDraftLayer();
                    syncPanelStickyNav();
                }
            } catch (_) {
                // La validación de JSON se informa al enviar
            }
        });
    }

    songForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const geomType = geomInput ? geomInput.value : 'point';
        const coordsMultiVal = document.getElementById('song-coords-multi') ? document.getElementById('song-coords-multi').value.trim() : '';

        let parsedCoordinates = null;
        if (geomType !== 'point') {
            if (!coordsMultiVal) {
                const minMsg = geomType === 'polygon'
                    ? 'Un área o polígono necesita al menos 3 vértices marcados en el mapa.'
                    : 'Una línea o río necesita al menos 2 vértices marcados en el mapa.';
                if (formMessage) {
                    formMessage.textContent = minMsg;
                    formMessage.className = 'error';
                    formMessage.classList.remove('hidden');
                }
                return;
            }
            try {
                parsedCoordinates = JSON.parse(coordsMultiVal);
            } catch (err) {
                alert("Las coordenadas del trazado deben ser un arreglo JSON válido (ej: [[-31.39, -58.01], [-32.48, -58.23]]). Haz clic sobre el mapa para capturarlas automáticamente.");
                return;
            }
            if (!Array.isArray(parsedCoordinates)) {
                alert("Las coordenadas deben ser un arreglo JSON válido de puntos [[lat, lng], ...].");
                return;
            }
            if (geomType === 'line' && parsedCoordinates.length < 2) {
                if (formMessage) {
                    formMessage.textContent = 'Una línea o río necesita al menos 2 vértices en el mapa.';
                    formMessage.className = 'error';
                    formMessage.classList.remove('hidden');
                }
                return;
            }
            if (geomType === 'polygon') {
                parsedCoordinates = untanglePolygonCoordinates(parsedCoordinates);
                if (parsedCoordinates.length < 3) {
                    if (formMessage) {
                        formMessage.textContent = 'Un área o polígono necesita al menos 3 vértices distintos en el mapa.';
                        formMessage.className = 'error';
                        formMessage.classList.remove('hidden');
                    }
                    return;
                }
                tempShapeCoordinates = parsedCoordinates;
                syncCoordsVertexUI();
            }
        }

        const taxonomyPayload = (typeof window.collectSubmissionRelationalPayload === 'function')
            ? window.collectSubmissionRelationalPayload()
            : { tagCodes: [], eje1Count: 0, eje3Count: 0, enforceClosedTags: true };

        if (!taxonomyPayload.eje1Count || taxonomyPayload.eje1Count < 1) {
            formMessage.textContent = 'Selecciona al menos una etiqueta en el Eje 1 (Relación con el lugar) antes de enviar.';
            formMessage.className = 'error';
            formMessage.classList.remove('hidden');
            return;
        }
        if (!taxonomyPayload.eje3Count || taxonomyPayload.eje3Count < 1) {
            formMessage.textContent = 'Selecciona al menos una escala geográfica en el Eje 3 antes de enviar.';
            formMessage.className = 'error';
            formMessage.classList.remove('hidden');
            return;
        }

        const tagCodes = Array.isArray(taxonomyPayload.tagCodes) ? taxonomyPayload.tagCodes : [];
        const tagsArray = tagCodes.map(c => (typeof window.getLocalizedTagLabel === 'function' ? window.getLocalizedTagLabel(c) : c));

        const yearVal = document.getElementById('song-year') ? document.getElementById('song-year').value.trim() : '';
        const newSong = {
            title: document.getElementById('song-title').value.trim(),
            artist: document.getElementById('song-artist').value.trim(),
            authorCredits: taxonomyPayload.authorCredits || '',
            locality: document.getElementById('song-locality') ? document.getElementById('song-locality').value.trim() : '',
            geomType: geomType,
            lat: parseFloat(document.getElementById('song-lat').value),
            lng: parseFloat(document.getElementById('song-lng').value),
            coordinates: parsedCoordinates,
            terrain: document.getElementById('song-terrain').value.trim(),
            biome: '',
            genre: document.getElementById('song-genre') ? document.getElementById('song-genre').value.trim() : '',
            subgenre: document.getElementById('song-subgenre') ? document.getElementById('song-subgenre').value.trim() : '',
            country: document.getElementById('song-country') ? document.getElementById('song-country').value.trim() : '',
            countryIso: taxonomyPayload.countryIso || '',
            regionIso: taxonomyPayload.regionIso || '',
            climate: document.getElementById('song-climate') ? document.getElementById('song-climate').value.trim() : '',
            language: document.getElementById('song-language') ? document.getElementById('song-language').value.trim() : '',
            languageIso: taxonomyPayload.languageIso || '',
            releaseYear: yearVal ? parseInt(yearVal, 10) : null,
            epochStart: taxonomyPayload.epochStart,
            epochEnd: taxonomyPayload.epochEnd,
            decadeLabel: taxonomyPayload.decadeLabel || '',
            lyrics: document.getElementById('song-lyrics') ? document.getElementById('song-lyrics').value.trim() : '',
            tags: tagsArray,
            tagCodes: tagCodes,
            enforceClosedTags: taxonomyPayload.enforceClosedTags !== false,
            context: document.getElementById('song-context').value.trim(),
            pedagogicalUse: document.getElementById('song-pedagogical') ? document.getElementById('song-pedagogical').value.trim() : '',
            personalReason: taxonomyPayload.personalReason || '',
            livedContrast: taxonomyPayload.livedContrast || null,
            ytLink: document.getElementById('yt-link').value.trim(),
            status: 'pending'
        };

        if (!currentUser) {
            openAuthModal('login');
            return;
        }

        // Enviar al Backend REST
        const apiResult = await apiRequest(`${API_BASE}/songs`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newSong)
        });

        if (!apiResult || !apiResult.success) {
            formMessage.textContent = (apiResult && apiResult.error) ? apiResult.error : 'No se pudo enviar la propuesta. Verifica tu sesión.';
            formMessage.className = 'error';
            formMessage.classList.remove('hidden');
            return;
        }

        newSong.id = apiResult.songId || Date.now();
        if (Array.isArray(apiResult.tagCodes)) {
            newSong.tagCodes = apiResult.tagCodes;
        }
        newSong.submittedByUserId = currentUser.id;
        newSong.submittedByName = `${currentUser.displayName} (${currentUser.profileType})`;

        if (isStaffUser()) {
            songsDatabase.unshift(newSong);
            saveSongs(songsDatabase);
            updatePendingBadge();
        }

        formMessage.textContent = '¡Propuesta enviada con éxito! Queda en revisión por moderación antes de publicarse en el mapa oficial.';
        formMessage.className = 'success';
        formMessage.classList.remove('hidden');

        clearSubmissionDraftState();

        setTimeout(() => formMessage.classList.add('hidden'), 5500);
    });
}

function updatePendingBadge() {
    if (!isStaffUser()) {
        if (pendingCountBadge) pendingCountBadge.classList.add('hidden');
        return;
    }

    const pendingCount = songsDatabase.filter(s => s.status === 'pending').length;
    if (pendingCountBadge) {
        if (pendingCount > 0) {
            pendingCountBadge.textContent = pendingCount;
            pendingCountBadge.classList.remove('hidden');
        } else {
            pendingCountBadge.classList.add('hidden');
        }
    }

    const countPendingEl = document.getElementById('admin-count-pending');
    const countApprovedEl = document.getElementById('admin-count-approved');
    const countHiddenEl = document.getElementById('admin-count-hidden');
    const countRejectedEl = document.getElementById('admin-count-rejected');
    const countDeletedEl = document.getElementById('admin-count-deleted');

    if (countPendingEl) countPendingEl.textContent = songsDatabase.filter(s => s.status === 'pending').length;
    if (countApprovedEl) countApprovedEl.textContent = songsDatabase.filter(s => s.status === 'approved').length;
    if (countHiddenEl) countHiddenEl.textContent = songsDatabase.filter(s => s.status === 'hidden').length;
    if (countRejectedEl) countRejectedEl.textContent = songsDatabase.filter(s => s.status === 'rejected').length;
    if (countDeletedEl) countDeletedEl.textContent = songsDatabase.filter(s => s.status === 'deleted').length;
}

/* Panel de moderación y administración */

function switchAdminView(viewName, { pushHistory = false } = {}) {
    const nextView = viewName || 'songs';
    if (pushHistory && currentActiveTab === 'admin' && currentAdminView !== nextView) {
        pushNavSnapshot();
    }
    currentAdminView = nextView;
    document.querySelectorAll('.admin-section-tab').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-admin-view') === currentAdminView);
    });

    const songsView = document.getElementById('admin-view-songs');
    const reportsView = document.getElementById('admin-view-reports');
    const usersView = document.getElementById('admin-view-users');
    const tagsView = document.getElementById('admin-view-tags');

    if (songsView) songsView.classList.toggle('hidden', currentAdminView !== 'songs');
    if (reportsView) reportsView.classList.toggle('hidden', currentAdminView !== 'reports');
    if (usersView) usersView.classList.toggle('hidden', currentAdminView !== 'users');
    if (tagsView) tagsView.classList.toggle('hidden', currentAdminView !== 'tags');

    if (currentAdminView === 'songs') {
        renderAdminList();
    } else if (currentAdminView === 'reports') {
        loadAndRenderAdminReports();
    } else if (currentAdminView === 'users') {
        loadAndRenderAdminUsers();
    } else if (currentAdminView === 'tags') {
        if (typeof window.loadAndRenderAdminTags === 'function') {
            window.loadAndRenderAdminTags();
        }
    }
    syncPanelStickyNav();
}

function initAdminFilterBar() {
    document.querySelectorAll('.admin-section-tab').forEach(btn => {
        btn.addEventListener('click', () => {
            switchAdminView(btn.getAttribute('data-admin-view') || 'songs', { pushHistory: true });
        });
    });

    const filterTabs = document.querySelectorAll('.admin-tab-btn');
    filterTabs.forEach(btn => {
        btn.addEventListener('click', () => {
            filterTabs.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentAdminFilter = btn.getAttribute('data-status');
            renderAdminList();
        });
    });

    const adminUserSearch = document.getElementById('admin-user-search');
    const adminUserCat = document.getElementById('admin-user-category-filter');
    if (adminUserSearch) {
        adminUserSearch.addEventListener('input', () => loadAndRenderAdminUsers());
    }
    if (adminUserCat) {
        adminUserCat.addEventListener('change', () => loadAndRenderAdminUsers());
    }
}

function renderAdminList() {
    if (!adminCardsList) return;
    if (!isStaffUser()) {
        adminCardsList.innerHTML = '';
        return;
    }
    adminCardsList.innerHTML = '';

    const statusLabelsEs = {
        pending: 'Pendiente',
        approved: 'Publicada',
        hidden: 'En Revisión / Oculta',
        rejected: 'Rechazada',
        deleted: 'Eliminada (Reversible)'
    };
    const filterLabelsEs = {
        pending: 'Pendientes',
        approved: 'Publicadas',
        hidden: 'En Revisión / Ocultas',
        rejected: 'Rechazadas',
        deleted: 'Eliminadas',
        all: 'Todas'
    };

    let filtered = [...songsDatabase];
    if (currentAdminFilter !== 'all') {
        filtered = filtered.filter(s => s.status === currentAdminFilter);
    } else {
        filtered = filtered.filter(s => s.status !== 'deleted');
    }

    if (filtered.length === 0) {
        const labelEs = filterLabelsEs[currentAdminFilter] || currentAdminFilter;
        adminCardsList.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:2rem 0;">No hay propuestas en la categoría "${labelEs}".</p>`;
        updatePendingBadge();
        return;
    }

    filtered.forEach(song => {
        const canManageSong = window.canCurrentUserManageItem(song.submittedByUserId, song.submittedByRole || 'user');
        const isPending = song.status === 'pending';
        const isApproved = song.status === 'approved';
        const isHidden = song.status === 'hidden';
        const isDeleted = song.status === 'deleted';
        const statusTextEs = statusLabelsEs[song.status] || song.status;
        const card = document.createElement('div');
        card.className = 'admin-song-card';

        const geomLabel = song.geomType === 'line'
            ? `<span class="admin-badge-geom"><i data-lucide="git-commit"></i> Línea / Río</span>`
            : (song.geomType === 'polygon' ? `<span class="admin-badge-geom"><i data-lucide="hexagon"></i> Área</span>` : `<span class="admin-badge-geom"><i data-lucide="map-pin"></i> Punto</span>`);

        const approveLabel = (isHidden || isDeleted) ? 'Restaurar' : (song.status === 'rejected' ? 'Re-aprobar' : 'Aprobar');
        const modButtons = [];
        if (canManageSong && !isApproved) {
            modButtons.push(`
                <button type="button" class="btn-mod-approve" onclick="moderateSongAction(${song.id}, 'approved')">
                    <i data-lucide="${(isHidden || isDeleted) ? 'rotate-ccw' : 'check'}"></i> ${approveLabel}
                </button>
            `);
        }
        if (canManageSong && isApproved) {
            modButtons.push(`
                <button type="button" class="btn-mod-hide" onclick="moderateSongAction(${song.id}, 'hidden')" title="Ocultar del mapa público sin eliminar la contribución">
                    <i data-lucide="eye-off"></i> Ocultar (Revisión)
                </button>
            `);
        }
        if (canManageSong && !isDeleted) {
            modButtons.push(`
                <button type="button" class="btn-mod-edit" onclick="openEditSongModal(${song.id})" title="Editar metadatos, coordenadas o letra">
                    <i data-lucide="edit-3"></i> Editar
                </button>
            `);
        }
        if (canManageSong && (isPending || isHidden)) {
            modButtons.push(`
                <button type="button" class="btn-mod-reject" onclick="moderateSongAction(${song.id}, 'rejected')">
                    <i data-lucide="x"></i> Rechazar
                </button>
            `);
        }
        if (canManageSong && !isDeleted) {
            modButtons.push(`
                <button type="button" class="btn-mod-delete" onclick="deleteSongPermanentAction(${song.id})" title="Eliminar contribución (queda registrada en el log y es reversible)">
                    <i data-lucide="trash-2"></i> Eliminar
                </button>
            `);
        }

        const statusHint = isApproved
            ? 'Publicada en el mapa oficial'
            : (isDeleted ? 'Eliminada (respaldada en Auditoría y recuperable)' : (isHidden ? 'Oculta del mapa público (en revisión sin eliminar)' : (isPending ? 'Esperando validación' : 'Rechazada por moderación')));

        const statusClass = isApproved ? 'is-approved' : (isHidden ? 'is-hidden-review' : (isPending ? 'is-pending' : 'is-rejected'));
        const statusIcon = isApproved ? 'check-circle' : (isDeleted ? 'trash-2' : (isHidden ? 'eye-off' : (isPending ? 'clock' : 'x-circle')));

        const hasLyrics = Boolean(song.lyrics && song.lyrics.trim() !== '');
        const { geniusUrl } = buildLyricsExternalSearchUrls(song);

        const safeYt = safeHttpUrl(song.ytLink);
        card.innerHTML = `
            <div class="admin-card-header">
                <div class="admin-card-title-group">
                    <h4 class="admin-card-title">${escapeHtmlAttr(song.title)}</h4>
                    <span class="admin-card-artist">${escapeHtmlAttr(song.artist)}${song.submittedByName ? ` &bull; Aporte de ${escapeHtmlAttr(song.submittedByName)}` : ''}</span>
                </div>
                <div class="admin-card-badges">
                    ${geomLabel}
                    <span class="badge ${song.status === 'hidden' ? 'status-hidden' : song.status}">${statusTextEs}</span>
                </div>
            </div>

            <div class="admin-card-meta-line">
                <span><strong>Localidad:</strong> ${escapeHtmlAttr(song.locality || 'No especificada')}</span>
                <span class="meta-dot">&bull;</span>
                <span><strong>Relieve:</strong> ${escapeHtmlAttr(song.terrain || '—')}</span>
            </div>

            <div class="admin-card-details">${escapeHtmlAttr(song.context)}</div>

            ${song.pedagogicalUse ? `<div class="admin-pedagogical-box"><strong>Pedagogía:</strong> ${escapeHtmlAttr(song.pedagogicalUse)}</div>` : ''}

            <div class="admin-card-footer-row">
                <span class="admin-coords-pill" title="Latitud: ${formatCoordinate(song.lat)}°, Longitud: ${formatCoordinate(song.lng)}°">
                    <i data-lucide="map-pin"></i>
                    <span>${formatCoordinate(song.lat)}°, ${formatCoordinate(song.lng)}°</span>
                </span>
                <span class="admin-lyrics-pill ${hasLyrics ? 'has-lyrics' : 'no-lyrics'}">
                    <i data-lucide="file-text"></i>
                    <span>${hasLyrics ? _tr('admin_lyrics_ok', 'Con letra') : _tr('admin_lyrics_missing', 'Sin letra')}</span>
                </span>
                <a href="${escapeHtmlAttr(geniusUrl)}" target="_blank" rel="noopener noreferrer" class="admin-yt-link admin-lyrics-link" title="${escapeHtmlAttr(_tr('trans_lookup_genius', 'Buscar en Genius'))}">
                    <i data-lucide="external-link"></i>
                    <span>${_tr('admin_lookup_lyrics', 'Buscar letra')}</span>
                </a>
                ${safeYt ? `<a href="${escapeHtmlAttr(safeYt)}" target="_blank" rel="noopener noreferrer" class="admin-yt-link">
                    <i data-lucide="play-circle"></i>
                    <span>Ver en YouTube</span>
                </a>` : ''}
            </div>

            <div class="admin-status-footer ${statusClass}">
                <div class="admin-status-line">
                    <i data-lucide="${statusIcon}"></i>
                    <span>${statusHint}</span>
                </div>
                ${song.moderationNote ? `<div class="admin-status-note">${escapeHtmlAttr(song.moderationNote)}</div>` : ''}
            </div>

            <div class="moderation-action-row">
                <input type="text" class="moderation-note-input" id="mod-note-${song.id}" value="${escapeHtmlAttr(song.moderationNote || '')}" placeholder="Nota de moderación / motivo de revisión...">
                <div class="moderation-action-buttons">
                    ${modButtons.join('')}
                </div>
            </div>
        `;

        adminCardsList.appendChild(card);
    });

    lucide.createIcons();
    updatePendingBadge();
}

window.moderateSongAction = async (id, status) => {
    if (!isStaffUser()) return;
    const song = songsDatabase.find(s => s.id === id);
    const noteInput = document.getElementById(`mod-note-${id}`);
    const note = noteInput ? noteInput.value.trim() : '';

    const actionTitles = {
        approved: '¿Aprobar y publicar contribución?',
        hidden: '¿Ocultar contribución en revisión?',
        rejected: '¿Rechazar esta contribución?',
        pending: '¿Devolver a pendientes?'
    };
    const ok = await askConfirmation({
        title: actionTitles[status] || 'Confirmar cambio de estado',
        message: `Canción: "${song ? song.title : '#' + id}". El cambio quedará registrado en tu historial de moderación y podrá revertirse si el usuario apela.`,
        confirmLabel: status === 'rejected' ? 'Rechazar' : (status === 'hidden' ? 'Ocultar' : 'Confirmar'),
        variant: status === 'rejected' ? 'danger' : 'primary'
    });
    if (!ok.confirmed) return;

    const res = await apiRequest(`${API_BASE}/songs/${id}/moderate`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, note })
    });

    if (!res || !res.success) {
        showMapTopoBadge((res && res.error) || 'No se pudo actualizar la contribución.', 3500);
        return;
    }

    if (song) {
        song.status = status;
        song.moderationNote = note;
    }
    saveSongs(songsDatabase);
    populateAdvancedFilterOptions();
    renderAdminList();
    applyActiveSearchFilters({ fitOverview: false });
    updatePendingBadge();
    showMapTopoBadge(res.message || 'Estado actualizado.', 2800);
};

window.deleteSongPermanentAction = async (id) => {
    const song = songsDatabase.find(s => s.id === id);
    if (!song) return;
    if (!window.canCurrentUserManageItem(song.submittedByUserId, song.submittedByRole || 'user')) {
        showMapTopoBadge('No tienes permisos jerárquicos para eliminar esta contribución.', 3200);
        return;
    }

    const ok = await askConfirmation({
        title: `¿Eliminar "${song.title}"?`,
        message: 'La canción desaparecerá del mapa público, pero quedará guardada en la pestaña "Eliminadas" y en el registro de Auditoría para poder recuperarla en cualquier momento.',
        confirmLabel: 'Sí, eliminar',
        variant: 'danger'
    });
    if (!ok.confirmed) return;

    const res = await apiRequest(`${API_BASE}/songs/${id}`, { method: 'DELETE' });
    if (!res || !res.success) {
        showMapTopoBadge((res && res.error) || 'No se pudo eliminar.', 3500);
        return;
    }

    song.status = 'deleted';
    if (selectedSongId === id) {
        selectedSongId = null;
        const railSub = document.getElementById('rail-song-subnav');
        if (railSub) railSub.classList.add('hidden');
        if (currentActiveTab === 'song') {
            switchTab('search', { pushHistory: false });
        }
    }
    saveSongs(songsDatabase);
    populateAdvancedFilterOptions();
    renderAdminList();
    applyActiveSearchFilters({ fitOverview: false });
    updatePendingBadge();
    showMapTopoBadge('Contribución eliminada (recuperable desde Eliminadas o Auditoría).', 3200);
};

async function refreshOpenReportsBadge() {
    const badge = document.getElementById('admin-open-reports-badge');
    if (!badge || !isStaffUser()) {
        if (badge) badge.classList.add('hidden');
        return;
    }
    const res = await apiRequest(`${API_BASE}/reports?scope=community`);
    if (res && res.success && Array.isArray(res.reports)) {
        const openCount = res.reports.filter(r => r.status === 'open').length;
        badge.textContent = String(openCount);
        badge.classList.toggle('hidden', openCount === 0);
    }
}

function buildReportCardHtml(r, isOwnerConfidentialView = false) {
    const isResolved = r.status === 'resolved';
    const isDismissed = r.status === 'dismissed';
    const isClosed = isResolved || isDismissed;
    const statusLabel = isResolved ? 'Resuelto' : (isDismissed ? 'Desestimado' : 'Abierto');
    const statusBadgeClass = isResolved ? 'approved' : (isDismissed ? 'rejected' : 'pending');

    const targetTypeLabels = {
        comment: 'Comentario',
        song: 'Contribución / Canción',
        moderator: 'Moderador / Sanción',
        user: 'Usuario',
        general: 'General'
    };

    const quickActions = [];
    if (r.targetType === 'comment' && r.targetId) {
        quickActions.push(`
            <button type="button" class="btn-mod-delete" onclick="reportQuickDeleteComment(${r.targetId}, ${r.id}, ${isOwnerConfidentialView})">
                <i data-lucide="trash-2"></i> Borrar comentario
            </button>
        `);
    }
    if (r.targetType === 'song' && r.targetId) {
        quickActions.push(`
            <button type="button" class="btn-mod-hide" onclick="reportQuickHideSong(${r.targetId}, ${r.id})">
                <i data-lucide="eye-off"></i> Ocultar canción
            </button>
        `);
    }
    if (r.reportedUserId) {
        if (isOwnerConfidentialView && isOwnerUser() && r.reportedUserRole === 'moderator') {
            quickActions.push(`
                <button type="button" class="btn-mod-edit" onclick="changeUserRoleAction(${r.reportedUserId}, 'user')">
                    <i data-lucide="shield-off"></i> Quitar Moderador
                </button>
            `);
            quickActions.push(`
                <button type="button" class="btn-mod-reject" onclick="toggleUserBanAction(${r.reportedUserId}, true)">
                    <i data-lucide="user-x"></i> Suspender Mod
                </button>
            `);
        } else if (r.reportedUserRole === 'user' || (isOwnerUser() && r.reportedUserRole !== 'owner')) {
            quickActions.push(`
                <button type="button" class="btn-mod-reject" onclick="toggleUserBanAction(${r.reportedUserId}, true)">
                    <i data-lucide="user-x"></i> Suspender usuario
                </button>
            `);
        }
    }

    quickActions.push(`
        <button type="button" class="${isClosed ? 'btn-mod-edit' : 'btn-mod-approve'}" onclick="toggleReportStatusAction(${r.id}, '${isClosed ? 'open' : 'resolved'}', ${isOwnerConfidentialView})">
            <i data-lucide="${isClosed ? 'rotate-ccw' : 'check'}"></i> ${isClosed ? 'Reabrir' : 'Resolver'}
        </button>
    `);
    if (!isClosed) {
        quickActions.push(`
            <button type="button" class="btn-mod-edit" onclick="toggleReportStatusAction(${r.id}, 'dismissed', ${isOwnerConfidentialView})">
                <i data-lucide="minus-circle"></i> Desestimar
            </button>
        `);
    }

    return `
        <div class="admin-song-card admin-report-card ${isClosed ? 'is-resolved' : ''} ${r.ownerOnly ? 'is-confidential-report' : ''}">
            <div class="admin-card-header">
                <div class="admin-card-title-group">
                    <h4 class="admin-card-title">${escapeHtmlAttr(r.issueType || 'Reporte comunitario')}</h4>
                    <span class="admin-card-artist">
                        ${escapeHtmlAttr(targetTypeLabels[r.targetType] || r.section || 'General')} &bull; Reportado por ${escapeHtmlAttr(r.reporterName || 'Visitante')} &bull; ${r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ''}
                    </span>
                </div>
                <div class="admin-card-badges">
                    ${r.ownerOnly ? '<span class="badge role-badge-owner">Solo Owner</span>' : ''}
                    <span class="badge ${statusBadgeClass}">${statusLabel}</span>
                </div>
            </div>
            ${r.reportedUserName ? `<div class="admin-card-meta-line"><strong>Implicado:</strong> ${escapeHtmlAttr(r.reportedUserName)}${r.reportedUserRole ? ` (${escapeHtmlAttr(getRoleDisplayLabel(r.reportedUserRole))})` : ''}</div>` : ''}
            ${r.targetLabel ? `<div class="admin-pedagogical-box"><strong>Referencia:</strong> ${escapeHtmlAttr(r.targetLabel)}</div>` : ''}
            <div class="admin-card-details">${escapeHtmlAttr(r.description || 'Sin descripción adicional.')}</div>
            ${r.contact ? `<div class="admin-card-meta-line"><strong>Contacto:</strong> ${escapeHtmlAttr(r.contact)}</div>` : ''}
            <div class="moderation-action-buttons" style="margin-top:0.55rem;">
                ${quickActions.join('')}
            </div>
        </div>
    `;
}

async function loadAndRenderAdminReports() {
    const listEl = document.getElementById('admin-reports-list');
    if (!listEl || !isStaffUser()) return;

    listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:1.5rem 0;">Cargando reportes comunitarios...</p>`;
    const res = await apiRequest(`${API_BASE}/reports?scope=community`);
    if (!res || !res.success) {
        listEl.innerHTML = `<p style="text-align:center; color:var(--danger); padding:1.5rem 0;">${(res && res.error) || 'Error al cargar reportes.'}</p>`;
        return;
    }

    const reports = res.reports || [];
    const openCount = reports.filter(r => r.status === 'open').length;
    const badge = document.getElementById('admin-open-reports-badge');
    if (badge) {
        badge.textContent = String(openCount);
        badge.classList.toggle('hidden', openCount === 0);
    }

    if (reports.length === 0) {
        listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:2rem 0;">No hay reportes comunitarios pendientes.</p>`;
        return;
    }

    listEl.innerHTML = reports.map(r => buildReportCardHtml(r, false)).join('');
    if (window.lucide) lucide.createIcons();
}

window.toggleReportStatusAction = async (reportId, nextStatus, isOwnerView = false) => {
    const res = await apiRequest(`${API_BASE}/reports/${reportId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
    });
    if (res && res.success) {
        if (isOwnerView) {
            loadAndRenderOwnerModReports();
            refreshOwnerModReportsBadge();
        } else {
            loadAndRenderAdminReports();
        }
    } else if (res && res.error) {
        showMapTopoBadge(res.error, 3500);
    }
};

window.reportQuickDeleteComment = async (commentId, reportId, isOwnerView = false) => {
    const ok = await askConfirmation({
        title: '¿Eliminar comentario reportado?',
        message: 'Se ocultará el comentario en la discusión, se marcará el reporte como resuelto y quedará registrado en auditoría para poder revertirse si hay apelación.',
        confirmLabel: 'Eliminar y resolver',
        variant: 'danger'
    });
    if (!ok.confirmed) return;

    const del = await apiRequest(`${API_BASE}/comments/${commentId}`, { method: 'DELETE' });
    if (del && del.success) {
        await apiRequest(`${API_BASE}/reports/${reportId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'resolved' })
        });
        showMapTopoBadge('Comentario eliminado y reporte marcado como resuelto.', 3000);
        if (selectedSongId) loadSongComments(selectedSongId);
        if (isOwnerView) loadAndRenderOwnerModReports();
        else loadAndRenderAdminReports();
    } else {
        showMapTopoBadge((del && del.error) || 'El comentario ya no existe o no se pudo eliminar.', 3200);
    }
};

window.reportQuickHideSong = async (songId, reportId) => {
    const ok = await askConfirmation({
        title: '¿Ocultar contribución en revisión?',
        message: 'La canción saldrá temporalmente del mapa público sin eliminarse y el reporte quedará resuelto.',
        confirmLabel: 'Ocultar y resolver',
        variant: 'primary'
    });
    if (!ok.confirmed) return;

    const res = await apiRequest(`${API_BASE}/songs/${songId}/moderate`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'hidden', note: 'Oculta en revisión tras reporte comunitario.' })
    });
    if (res && res.success) {
        await apiRequest(`${API_BASE}/reports/${reportId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'resolved' })
        });
        await syncWithBackend();
        loadAndRenderAdminReports();
        showMapTopoBadge('Contribución ocultada en revisión y reporte resuelto.', 3200);
    }
};

function buildUserDirectoryCardHtml(u, options = {}) {
    const { showOwnerControls = false } = options;
    const isSelf = currentUser && u.id === currentUser.id;
    const roleBadgeClass = u.role === 'owner' ? 'role-badge-owner' : (u.role === 'moderator' ? 'role-badge-mod' : 'role-badge-user');
    const roleLabel = getRoleDisplayLabel(u.role);
    const verifiedBadge = u.isVerified
        ? `<span class="badge badge-verified"><i data-lucide="badge-check"></i> Verificado</span>`
        : '';

    const actions = [];

    // Botón para consultar el historial completo y categorizado de este usuario/moderador
    const safeDisplayName = escapeHtmlAttr(u.displayName);
    actions.push(`
        <button type="button" class="btn-mod-history" onclick="openUserActivityHistory(${u.id}, '${safeDisplayName}')" title="Ver historial completo de comentarios, ediciones, borrados, contribuciones y reportes">
            <i data-lucide="history"></i> Historial
        </button>
    `);

    if (showOwnerControls && isOwnerUser() && u.role !== 'owner') {
        actions.push(`
            <button type="button" class="${u.isVerified ? 'btn-mod-hide' : 'btn-mod-approve'}" onclick="toggleUserVerifyAction(${u.id}, ${!u.isVerified})">
                <i data-lucide="badge-check"></i> ${u.isVerified ? 'Quitar verificado' : 'Verificar'}
            </button>
        `);
    }

    if (showOwnerControls && isOwnerUser() && !isSelf) {
        if (u.role === 'owner') {
            actions.push(`
                <button type="button" class="btn-mod-hide" onclick="changeUserRoleAction(${u.id}, 'moderator')" title="Relevar a Moderador si existe otro Dueño activo">
                    <i data-lucide="shield-off"></i> Quitar rol Dueño
                </button>
            `);
        } else {
            const targetRole = u.role === 'moderator' ? 'user' : 'moderator';
            actions.push(`
                <button type="button" class="btn-mod-edit" onclick="changeUserRoleAction(${u.id}, '${targetRole}')">
                    <i data-lucide="${u.role === 'moderator' ? 'shield-off' : 'shield-plus'}"></i>
                    ${u.role === 'moderator' ? 'Quitar Moderador' : 'Hacer Moderador'}
                </button>
            `);
            if (!u.isBanned) {
                actions.push(`
                    <button type="button" class="btn-mod-approve" onclick="promoteOwnerAction(${u.id}, '${escapeHtmlAttr(u.displayName)}')" title="Nombrar también Propietario (Owner) con control total">
                        <i data-lucide="crown"></i> Nombrar Dueño
                    </button>
                `);
                actions.push(`
                    <button type="button" class="btn-mod-reject" onclick="transferOwnershipAction(${u.id}, '${escapeHtmlAttr(u.displayName)}')" title="Ceder el rol de Dueño único y pasar tu cuenta a Moderador">
                        <i data-lucide="arrow-right-left"></i> Transferir propiedad
                    </button>
                `);
            }
        }
    }

    const canToggleBan = !isSelf && u.role !== 'owner' && (isOwnerUser() || u.role === 'user');
    if (canToggleBan) {
        actions.push(`
            <button type="button" class="${u.isBanned ? 'btn-mod-approve' : 'btn-mod-reject'}" onclick="toggleUserBanAction(${u.id}, ${!u.isBanned})">
                <i data-lucide="${u.isBanned ? 'user-check' : 'user-x'}"></i>
                ${u.isBanned ? 'Reactivar' : 'Suspender'}
            </button>
        `);
    }

    const protectedNote = actions.length === 0
        ? `<span class="user-protected-hint">${isSelf ? 'Tu sesión actual' : 'Jerarquía protegida'}</span>`
        : '';

    return `
        <div class="admin-song-card admin-user-card ${u.isBanned ? 'is-banned' : ''}">
            <div class="admin-card-header">
                <div class="admin-card-title-group">
                    <h4 class="admin-card-title">${safeDisplayName} ${isSelf ? '<span class="self-tag">(Tú)</span>' : ''}</h4>
                    <span class="admin-card-artist">@${escapeHtmlAttr(u.username)} &bull; ${escapeHtmlAttr(u.profileType)}</span>
                </div>
                <div class="admin-card-badges">
                    <span class="badge ${roleBadgeClass}">${roleLabel}</span>
                    ${verifiedBadge}
                    ${u.isBanned ? '<span class="badge rejected">Suspendido</span>' : '<span class="badge approved">Activo</span>'}
                </div>
            </div>
            ${u.isBanned && u.banReason ? `<div class="admin-status-note" style="margin-top:0.35rem;">Motivo: ${u.banReason}</div>` : ''}
            <div class="moderation-action-buttons" style="margin-top:0.55rem;">
                ${actions.join('')}
                ${protectedNote}
            </div>
        </div>
    `;
}

async function loadAndRenderAdminUsers() {
    const listEl = document.getElementById('admin-users-list');
    const noteEl = document.getElementById('admin-hierarchy-note');
    if (!listEl || !isStaffUser()) return;

    if (noteEl) {
        noteEl.innerHTML = isOwnerUser()
            ? `<i data-lucide="users"></i> <span><strong>Directorio de Usuarios:</strong> Busca usuarios por nombre o categoría. Para revisar y verificar <strong>Moderadores</strong>, usa tu <strong>Panel del Owner</strong> (ícono de corona).</span>`
            : `<i data-lucide="shield"></i> <span><strong>Búsqueda de Usuarios (Moderador):</strong> Puedes buscar por categoría y suspender/reactivar cuentas de usuarios estándar.</span>`;
    }

    const q = (document.getElementById('admin-user-search')?.value || '').trim();
    const profileType = (document.getElementById('admin-user-category-filter')?.value || '').trim();
    const params = new URLSearchParams({ role: 'user' });
    if (q) params.set('q', q);
    if (profileType) params.set('profileType', profileType);

    listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:1.2rem 0;">Buscando usuarios...</p>`;
    const res = await apiRequest(`${API_BASE}/users?${params.toString()}`);
    if (!res || !res.success) {
        listEl.innerHTML = `<p style="text-align:center; color:var(--danger); padding:1.5rem 0;">${(res && res.error) || 'No se pudieron cargar los usuarios.'}</p>`;
        return;
    }

    const users = res.users || [];
    if (users.length === 0) {
        listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:1.6rem 0;">No se encontraron usuarios con esos filtros.</p>`;
        return;
    }

    listEl.innerHTML = users.map(u => buildUserDirectoryCardHtml(u, { showOwnerControls: isOwnerUser() })).join('');
    if (window.lucide) lucide.createIcons();
}

window.toggleUserVerifyAction = async (userId, isVerified) => {
    if (!isOwnerUser()) return;
    const ok = await askConfirmation({
        title: isVerified ? '¿Verificar esta cuenta?' : '¿Retirar insignia de verificación?',
        message: isVerified
            ? 'La cuenta mostrará la insignia de Verificado en comentarios, perfil y directorios.'
            : 'Se retirará la insignia de verificación de esta cuenta (acción reversible en auditoría).',
        confirmLabel: isVerified ? 'Verificar cuenta' : 'Retirar verificación',
        variant: 'primary'
    });
    if (!ok.confirmed) return;

    const res = await apiRequest(`${API_BASE}/users/${userId}/verify`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isVerified })
    });
    if (res && res.success) {
        showMapTopoBadge(res.message || 'Verificación actualizada.', 2800);
        if (currentActiveTab === 'owner') switchOwnerView(currentOwnerView);
        if (currentActiveTab === 'admin' && currentAdminView === 'users') loadAndRenderAdminUsers();
    } else {
        showMapTopoBadge((res && res.error) || 'Solo el Owner puede verificar cuentas.', 3500);
    }
};

window.changeUserRoleAction = async (userId, newRole) => {
    if (!isOwnerUser()) return;
    const labelMap = {
        moderator: 'Moderador',
        user: 'Usuario estándar',
        owner: 'Propietario (Owner)'
    };
    const ok = await askConfirmation({
        title: `¿Cambiar rol a ${labelMap[newRole] || newRole}?`,
        message: newRole === 'moderator'
            ? 'Esta cuenta podrá moderar canciones, Biblioteca, Foro y suspender usuarios estándar.'
            : (newRole === 'owner'
                ? 'Esta cuenta obtendrá control total del Atlas Musical (Panel del Owner, gestión de roles, auditoría y moderación).'
                : 'Esta cuenta volverá a ser un Usuario estándar. El cambio quedará registrado en la Auditoría.'),
        confirmLabel: 'Confirmar cambio',
        variant: newRole === 'user' ? 'danger' : 'primary'
    });
    if (!ok.confirmed) return;

    const res = await apiRequest(`${API_BASE}/users/${userId}/role`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole })
    });
    if (res && res.success) {
        showMapTopoBadge(res.message || 'Rol actualizado.', 3000);
        if (currentActiveTab === 'owner') switchOwnerView(currentOwnerView);
        if (currentActiveTab === 'admin' && currentAdminView === 'users') loadAndRenderAdminUsers();
    } else {
        showMapTopoBadge((res && res.error) || 'No se pudo cambiar el rol.', 3500);
    }
};

window.promoteOwnerAction = async (userId, displayName) => {
    await window.changeUserRoleAction(userId, 'owner');
};

window.transferOwnershipAction = async (userId, displayName) => {
    if (!isOwnerUser()) return;
    const ok = await askConfirmation({
        title: `¿Transferir propiedad total a ${displayName}?`,
        message: `${displayName} adquirirá control total como Propietario (Owner) del Atlas, y tu cuenta pasará automáticamente a Moderador para completar el traspaso de entrega.`,
        confirmLabel: 'Transferir propiedad',
        variant: 'danger'
    });
    if (!ok.confirmed) return;

    const res = await apiRequest(`${API_BASE}/users/${userId}/transfer-owner`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ demoteSelfTo: 'moderator' })
    });
    if (res && res.success) {
        if (currentUser) {
            currentUser.role = res.demotedSelfTo || 'moderator';
        }
        applyRoleUI();
        await syncWithBackend();
        showMapTopoBadge(res.message || 'Propiedad transferida correctamente.', 4000);
    } else {
        showMapTopoBadge((res && res.error) || 'No se pudo transferir la propiedad.', 3500);
    }
};

window.toggleUserBanAction = async (userId, shouldBan) => {
    if (!isStaffUser()) return;
    const ok = await askConfirmation({
        title: shouldBan ? '¿Suspender esta cuenta?' : '¿Reactivar esta cuenta?',
        message: shouldBan
            ? 'El usuario perderá acceso inmediato a su sesión y no podrá comentar ni contribuir hasta ser reactivado (acción reversible en auditoría).'
            : 'La cuenta volverá a tener acceso normal al Atlas Musical.',
        confirmLabel: shouldBan ? 'Suspender cuenta' : 'Reactivar cuenta',
        variant: shouldBan ? 'danger' : 'primary',
        showReason: shouldBan,
        defaultReason: 'Incumplimiento de normas comunitarias'
    });
    if (!ok.confirmed) return;

    const res = await apiRequest(`${API_BASE}/users/${userId}/ban`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isBanned: shouldBan, reason: ok.reason || '' })
    });
    if (res && res.success) {
        showMapTopoBadge(res.message || 'Estado de usuario actualizado.', 3000);
        if (currentActiveTab === 'owner') switchOwnerView(currentOwnerView);
        if (currentActiveTab === 'admin' && currentAdminView === 'users') loadAndRenderAdminUsers();
    } else {
        showMapTopoBadge((res && res.error) || 'Acción denegada por jerarquía.', 3800);
    }
};

/* Panel del propietario: moderadores, usuarios y reportes confidenciales */

function switchOwnerView(viewName, { pushHistory = false } = {}) {
    if (!isOwnerUser()) return;
    const nextView = viewName || 'moderators';
    if (pushHistory && currentActiveTab === 'owner' && currentOwnerView !== nextView) {
        pushNavSnapshot();
    }
    currentOwnerView = nextView;
    document.querySelectorAll('#owner-section-tabs .admin-section-tab').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-owner-view') === currentOwnerView);
    });

    const modsView = document.getElementById('owner-view-moderators');
    const usersView = document.getElementById('owner-view-users');
    const reportsView = document.getElementById('owner-view-mod-reports');

    if (modsView) modsView.classList.toggle('hidden', currentOwnerView !== 'moderators');
    if (usersView) usersView.classList.toggle('hidden', currentOwnerView !== 'users');
    if (reportsView) reportsView.classList.toggle('hidden', currentOwnerView !== 'mod-reports');

    if (currentOwnerView === 'moderators') loadAndRenderOwnerModerators();
    else if (currentOwnerView === 'users') loadAndRenderOwnerUsers();
    else if (currentOwnerView === 'mod-reports') loadAndRenderOwnerModReports();
    syncPanelStickyNav();
}

function initOwnerPanel() {
    document.querySelectorAll('#owner-section-tabs .admin-section-tab').forEach(btn => {
        btn.addEventListener('click', () => {
            switchOwnerView(btn.getAttribute('data-owner-view') || 'moderators', { pushHistory: true });
        });
    });

    const modSearch = document.getElementById('owner-mod-search');
    const modStatus = document.getElementById('owner-mod-status-filter');
    if (modSearch) modSearch.addEventListener('input', () => loadAndRenderOwnerModerators());
    if (modStatus) modStatus.addEventListener('change', () => loadAndRenderOwnerModerators());

    const userSearch = document.getElementById('owner-user-search');
    const userCat = document.getElementById('owner-user-category-filter');
    if (userSearch) userSearch.addEventListener('input', () => loadAndRenderOwnerUsers());
    if (userCat) userCat.addEventListener('change', () => loadAndRenderOwnerUsers());
}

async function loadAndRenderOwnerModerators() {
    const listEl = document.getElementById('owner-mods-list');
    if (!listEl || !isOwnerUser()) return;

    const q = (document.getElementById('owner-mod-search')?.value || '').trim();
    const statusFilter = (document.getElementById('owner-mod-status-filter')?.value || '').trim();
    const params = new URLSearchParams({ role: 'moderator,owner' });
    if (q) params.set('q', q);

    listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:1.2rem 0;">Buscando moderadores...</p>`;
    const res = await apiRequest(`${API_BASE}/users?${params.toString()}`);
    if (!res || !res.success) {
        listEl.innerHTML = `<p style="text-align:center; color:var(--danger); padding:1.5rem 0;">${(res && res.error) || 'Error al cargar moderadores.'}</p>`;
        return;
    }

    let mods = res.users || [];
    if (statusFilter === 'verified') mods = mods.filter(m => m.isVerified);
    else if (statusFilter === 'unverified') mods = mods.filter(m => !m.isVerified);
    else if (statusFilter === 'banned') mods = mods.filter(m => m.isBanned);

    if (mods.length === 0) {
        listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:1.6rem 0;">No se encontraron moderadores con esos criterios.</p>`;
        return;
    }

    listEl.innerHTML = mods.map(m => buildUserDirectoryCardHtml(m, { showOwnerControls: true })).join('');
    if (window.lucide) lucide.createIcons();
}

async function loadAndRenderOwnerUsers() {
    const listEl = document.getElementById('owner-users-list');
    if (!listEl || !isOwnerUser()) return;

    const q = (document.getElementById('owner-user-search')?.value || '').trim();
    const profileType = (document.getElementById('owner-user-category-filter')?.value || '').trim();
    const params = new URLSearchParams({ role: 'user' });
    if (q) params.set('q', q);
    if (profileType) params.set('profileType', profileType);

    listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:1.2rem 0;">Buscando usuarios...</p>`;
    const res = await apiRequest(`${API_BASE}/users?${params.toString()}`);
    if (!res || !res.success) {
        listEl.innerHTML = `<p style="text-align:center; color:var(--danger); padding:1.5rem 0;">${(res && res.error) || 'Error al cargar usuarios.'}</p>`;
        return;
    }

    const users = res.users || [];
    if (users.length === 0) {
        listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:1.6rem 0;">No se encontraron usuarios en esa categoría.</p>`;
        return;
    }

    listEl.innerHTML = users.map(u => buildUserDirectoryCardHtml(u, { showOwnerControls: true })).join('');
    if (window.lucide) lucide.createIcons();
}

async function refreshOwnerModReportsBadge() {
    const railBadge = document.getElementById('owner-reports-badge');
    const tabBadge = document.getElementById('owner-open-mod-reports-badge');
    if (!isOwnerUser()) {
        if (railBadge) railBadge.classList.add('hidden');
        if (tabBadge) tabBadge.classList.add('hidden');
        return;
    }
    const res = await apiRequest(`${API_BASE}/reports?scope=owner`);
    if (res && res.success && Array.isArray(res.reports)) {
        const openCount = res.reports.filter(r => r.status === 'open').length;
        [railBadge, tabBadge].forEach(b => {
            if (!b) return;
            b.textContent = String(openCount);
            b.classList.toggle('hidden', openCount === 0);
        });
    }
}

async function loadAndRenderOwnerModReports() {
    const listEl = document.getElementById('owner-mod-reports-list');
    if (!listEl || !isOwnerUser()) return;

    listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:1.2rem 0;">Cargando quejas confidenciales...</p>`;
    const res = await apiRequest(`${API_BASE}/reports?scope=owner`);
    if (!res || !res.success) {
        listEl.innerHTML = `<p style="text-align:center; color:var(--danger); padding:1.5rem 0;">${(res && res.error) || 'Error al cargar quejas.'}</p>`;
        return;
    }

    const reports = res.reports || [];
    const openCount = reports.filter(r => r.status === 'open').length;
    const railBadge = document.getElementById('owner-reports-badge');
    const tabBadge = document.getElementById('owner-open-mod-reports-badge');
    [railBadge, tabBadge].forEach(b => {
        if (!b) return;
        b.textContent = String(openCount);
        b.classList.toggle('hidden', openCount === 0);
    });

    if (reports.length === 0) {
        listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:1.8rem 0;">No hay quejas confidenciales contra moderadores ni apelaciones de sanciones.</p>`;
        return;
    }

    listEl.innerHTML = reports.map(r => buildReportCardHtml(r, true)).join('');
    if (window.lucide) lucide.createIcons();
}

/* Modal unificado de reportes */

const REPORT_REASONS_BY_KIND = {
    technical: [
        'Ubicación o coordenadas inexactas',
        'Enlace de YouTube no disponible / caído',
        'Error en letra, idioma o traducción',
        'Contexto geográfico o cultural con error',
        'Error visual o técnico en el mapa',
        'Sugerencia o propuesta de mejora'
    ],
    conduct: [
        'Comentario ofensivo / Discurso de odio (Hate speech)',
        'Contenido inapropiado o engañoso',
        'Acoso o comportamiento disruptivo',
        'Nombre de usuario o perfil inapropiado',
        'Spam o autopromoción'
    ],
    moderator: [
        'Conducta indebida de un moderador',
        'Sanción o suspensión injusta (Apelación)',
        'Decisión de moderación inadecuada'
    ]
};

let activeUnifiedReportKind = 'technical';

function setUnifiedReportKind(kind, preferredReason = null) {
    const validKind = REPORT_REASONS_BY_KIND[kind] ? kind : 'technical';
    activeUnifiedReportKind = validKind;

    document.querySelectorAll('#report-kind-selector .report-kind-pill').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-report-kind') === validKind);
    });

    const reasonSel = document.getElementById('report-issue-type');
    if (reasonSel) {
        const opts = REPORT_REASONS_BY_KIND[validKind];
        reasonSel.innerHTML = opts.map(o => `<option value="${escapeHtmlAttr(o)}">${o}</option>`).join('');
        if (preferredReason && opts.includes(preferredReason)) {
            reasonSel.value = preferredReason;
        }
    }

    const personGroup = document.getElementById('report-target-person-group');
    const personLabel = document.getElementById('report-target-person-label');
    const personInput = document.getElementById('report-reported-user-name');
    if (personGroup) {
        personGroup.classList.toggle('hidden', validKind === 'technical');
    }
    if (personLabel) {
        personLabel.textContent = validKind === 'moderator'
            ? 'Moderador implicado (Opcional)'
            : 'Usuario implicado (Opcional)';
    }
    if (personInput && !personInput.value) {
        personInput.placeholder = validKind === 'moderator'
            ? 'Ej: Moderador Curatorial o @moderador'
            : 'Ej: nombre o @usuario implicado';
    }

    const roleHidden = document.getElementById('report-reported-user-role')?.value || '';
    const isOwnerOnly = validKind === 'moderator' || roleHidden === 'moderator' || roleHidden === 'owner';
    const banner = document.getElementById('report-confidential-banner');
    if (banner) banner.classList.toggle('hidden', !isOwnerOnly);
}

window.openContentReportModal = function (opts = {}) {
    const modal = document.getElementById('report-modal');
    if (!modal) return;

    const inferredKind = opts.kind || (
        opts.targetType === 'moderator' || opts.reportedUserRole === 'moderator' || opts.reportedUserRole === 'owner'
            ? 'moderator'
            : (opts.targetType === 'comment' || opts.targetType === 'song' || opts.targetType === 'user' ? 'conduct' : 'technical')
    );

    document.getElementById('report-target-type').value = opts.targetType || 'general';
    document.getElementById('report-target-id').value = opts.targetId ?? '';
    document.getElementById('report-target-label').value = opts.targetLabel || '';
    document.getElementById('report-reported-user-id').value = opts.reportedUserId ?? '';
    document.getElementById('report-reported-user-name').value = opts.reportedUserName || '';
    document.getElementById('report-reported-user-role').value = opts.reportedUserRole || '';
    document.getElementById('report-section-origin').value = opts.section || 'General';

    const ctxBox = document.getElementById('report-context-box');
    if (ctxBox) {
        if (opts.summaryHtml) {
            ctxBox.innerHTML = opts.summaryHtml;
            ctxBox.classList.remove('hidden');
        } else {
            ctxBox.innerHTML = '';
            ctxBox.classList.add('hidden');
        }
    }

    const fb = document.getElementById('report-feedback');
    if (fb) fb.classList.add('hidden');
    const desc = document.getElementById('report-description');
    if (desc) desc.value = '';

    setUnifiedReportKind(inferredKind, opts.defaultReason || null);
    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
    setTimeout(() => desc && desc.focus(), 120);
};

window.openSongReport = function (songId) {
    const song = songsDatabase.find(s => s.id === songId);
    if (!song) return;
    openContentReportModal({
        kind: 'conduct',
        targetType: 'song',
        targetId: song.id,
        targetLabel: `${song.title} — ${song.artist}`,
        reportedUserId: song.submittedByUserId || '',
        reportedUserName: song.submittedByName || '',
        reportedUserRole: 'user',
        section: 'Ficha de Canción',
        defaultReason: 'Contenido inapropiado o engañoso',
        summaryHtml: `<strong>Contribución:</strong> ${song.title} (${song.artist})`
    });
};

window.openCommentReportFromBtn = function (btn) {
    if (!btn) return;
    const commentId = parseInt(btn.getAttribute('data-comment-id'), 10);
    const author = btn.getAttribute('data-author') || 'Usuario';
    const userId = btn.getAttribute('data-user-id') || '';
    const sysRole = btn.getAttribute('data-sys-role') || 'user';
    const excerpt = btn.getAttribute('data-excerpt') || '';
    const isMod = sysRole === 'moderator' || sysRole === 'owner';

    openContentReportModal({
        kind: isMod ? 'moderator' : 'conduct',
        targetType: 'comment',
        targetId: isNaN(commentId) ? '' : commentId,
        targetLabel: `"${excerpt}"`,
        reportedUserId: userId,
        reportedUserName: author,
        reportedUserRole: sysRole,
        section: 'Comentarios y Discusión',
        defaultReason: isMod
            ? 'Conducta indebida de un moderador'
            : 'Comentario ofensivo / Discurso de odio (Hate speech)',
        summaryHtml: `<strong>Comentario de ${author}:</strong> "${excerpt}"`
    });
};

window.openModeratorAppealReport = function () {
    openContentReportModal({
        kind: 'moderator',
        targetType: 'moderator',
        targetLabel: 'Queja sobre moderación o apelación de sanción',
        reportedUserRole: 'moderator',
        section: 'Gobernanza / Moderación',
        defaultReason: 'Conducta indebida de un moderador'
    });
};

/* Modal de edición de contribuciones */

window.openEditSongModal = function (songId, focusLyrics = false) {
    if (!isStaffUser()) return;
    const song = songsDatabase.find(s => s.id === songId);
    const modal = document.getElementById('edit-song-modal');
    if (!song || !modal) return;

    document.getElementById('edit-song-id').value = song.id;
    document.getElementById('edit-song-title').value = song.title || '';
    document.getElementById('edit-song-artist').value = song.artist || '';
    document.getElementById('edit-song-locality').value = song.locality || '';
    document.getElementById('edit-song-yt').value = song.ytLink || '';
    document.getElementById('edit-song-lat').value = song.lat ?? '';
    document.getElementById('edit-song-lng').value = song.lng ?? '';
    document.getElementById('edit-song-genre').value = normalizeCanonicalGenre(song.genre) || '';
    document.getElementById('edit-song-subgenre').value = song.subgenre || '';
    document.getElementById('edit-song-terrain').value = song.terrain || '';
    document.getElementById('edit-song-country').value = song.country || '';
    document.getElementById('edit-song-climate').value = normalizeCanonicalClimate(song.climate) || '';
    document.getElementById('edit-song-language').value = song.language || '';
    document.getElementById('edit-song-year').value = song.releaseYear ?? '';
    const epStartEl = document.getElementById('edit-song-epoch-start');
    const epEndEl = document.getElementById('edit-song-epoch-end');
    if (epStartEl) epStartEl.value = song.epochStart ?? '';
    if (epEndEl) epEndEl.value = song.epochEnd ?? '';
    document.getElementById('edit-song-tags').value = Array.isArray(song.tags) ? song.tags.join(', ') : (song.tags || '');
    document.getElementById('edit-song-context').value = song.context || '';
    document.getElementById('edit-song-pedagogical').value = song.pedagogicalUse || '';
    document.getElementById('edit-song-lyrics').value = song.lyrics || '';

    const fb = document.getElementById('edit-song-feedback');
    if (fb) fb.classList.add('hidden');
    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
    if (focusLyrics) {
        const lyricsInput = document.getElementById('edit-song-lyrics');
        if (lyricsInput) {
            lyricsInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => lyricsInput.focus(), 60);
        }
    }
};

function initEditSongModal() {
    const modal = document.getElementById('edit-song-modal');
    const form = document.getElementById('edit-song-form');
    const btnClose = document.getElementById('btn-close-edit-modal');
    const btnCancel = document.getElementById('btn-cancel-edit-song');
    if (!modal || !form) return;

    const close = () => modal.classList.add('hidden');
    if (btnClose) btnClose.addEventListener('click', close);
    if (btnCancel) btnCancel.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) close();
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const ok = await askConfirmation({
            title: '¿Guardar cambios en la contribución?',
            message: 'Los cambios se aplicarán y la versión anterior quedará guardada en la Auditoría para poder revertirse en cualquier momento.',
            confirmLabel: 'Guardar cambios',
            variant: 'primary'
        });
        if (!ok.confirmed) return;

        const id = parseInt(document.getElementById('edit-song-id').value, 10);
        const fb = document.getElementById('edit-song-feedback');
        const payload = {
            title: document.getElementById('edit-song-title').value.trim(),
            artist: document.getElementById('edit-song-artist').value.trim(),
            locality: document.getElementById('edit-song-locality').value.trim(),
            ytLink: document.getElementById('edit-song-yt').value.trim(),
            lat: parseFloat(document.getElementById('edit-song-lat').value),
            lng: parseFloat(document.getElementById('edit-song-lng').value),
            genre: document.getElementById('edit-song-genre').value,
            subgenre: document.getElementById('edit-song-subgenre').value.trim(),
            terrain: document.getElementById('edit-song-terrain').value.trim(),
            country: document.getElementById('edit-song-country').value.trim(),
            climate: document.getElementById('edit-song-climate').value,
            language: document.getElementById('edit-song-language').value,
            releaseYear: document.getElementById('edit-song-year').value ? parseInt(document.getElementById('edit-song-year').value, 10) : null,
            epochStart: document.getElementById('edit-song-epoch-start')?.value ? parseInt(document.getElementById('edit-song-epoch-start').value, 10) : null,
            epochEnd: document.getElementById('edit-song-epoch-end')?.value ? parseInt(document.getElementById('edit-song-epoch-end').value, 10) : null,
            tags: document.getElementById('edit-song-tags').value.split(',').map(t => t.trim()).filter(Boolean),
            context: document.getElementById('edit-song-context').value.trim(),
            pedagogicalUse: document.getElementById('edit-song-pedagogical').value.trim(),
            lyrics: document.getElementById('edit-song-lyrics').value.trim()
        };

        const res = await apiRequest(`${API_BASE}/songs/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!res || !res.success) {
            if (fb) {
                fb.textContent = (res && res.error) || 'No se pudieron guardar los cambios.';
                fb.classList.remove('hidden');
            }
            return;
        }

        close();
        await syncWithBackend();
        if (selectedSongId === id) {
            const updated = songsDatabase.find(s => s.id === id);
            if (updated) selectSong(updated, false, false);
        }
        showMapTopoBadge('Contribución actualizada correctamente.', 2800);
    });
}

/* Autenticación, perfil y permisos de interfaz */

function applyRoleUI() {
    const adminTabBtn = document.getElementById('tab-btn-admin');
    const adminTooltip = document.getElementById('admin-rail-tooltip');
    const adminTitle = document.getElementById('admin-panel-title');
    const submitGate = document.getElementById('submit-auth-gate');
    const floatingAuthBtn = document.getElementById('floating-btn-auth');
    const floatingAuthText = document.getElementById('floating-auth-text');

    // Visibilidad de paneles según rol
    const ownerTabBtn = document.getElementById('tab-btn-owner');
    if (adminTabBtn) {
        adminTabBtn.classList.toggle('hidden', !isStaffUser());
    }
    if (ownerTabBtn) {
        ownerTabBtn.classList.toggle('hidden', !isOwnerUser());
    }
    if (adminTooltip) {
        adminTooltip.textContent = 'Moderación';
    }
    if (adminTitle) {
        adminTitle.textContent = 'Moderación Curatorial';
    }

    // Si estaba en admin/owner y perdió permisos, volver a búsqueda
    if ((currentActiveTab === 'admin' && !isStaffUser()) || (currentActiveTab === 'owner' && !isOwnerUser())) {
        switchTab('search');
    }

    // Bloqueo del formulario de contribuciones para visitantes
    if (submitGate && songForm) {
        submitGate.classList.toggle('hidden', Boolean(currentUser));
        songForm.classList.toggle('hidden', !currentUser);
    }
    syncPanelStickyNav();

    // Estado de sesión en botón flotante de mapa
    const publicLabel = currentUser
        ? (typeof window.getPublicUserName === 'function' ? window.getPublicUserName(currentUser) : currentUser.displayName)
        : '';

    if (floatingAuthBtn) {
        floatingAuthBtn.classList.remove('role-owner', 'role-mod', 'role-user');
        if (currentUser) {
            floatingAuthBtn.classList.add(currentUser.role === 'owner' ? 'role-owner' : (currentUser.role === 'moderator' ? 'role-mod' : 'role-user'));
        }
    }
    if (floatingAuthText) {
        floatingAuthText.textContent = currentUser
            ? `${getRoleDisplayLabel(currentUser.role)}: ${publicLabel}`
            : _tr('floating_auth', 'Iniciar sesión');
    }

    // Actualiza la vista de discusión y de letra si hay una canción abierta
    const activeSong = getSelectedSongObject();
    if (activeSong || currentActiveTab === 'discussion') {
        renderDiscussionPanel(activeSong);
    }
    if (activeSong || currentActiveTab === 'translate') {
        renderTranslatePanel(activeSong);
    }
    if (typeof window.refreshWelcomeAndWorkspaceLabels === 'function') {
        window.refreshWelcomeAndWorkspaceLabels();
    }
    if (typeof window.getCurrentAppArea === 'function') {
        const area = window.getCurrentAppArea();
        if (area === 'library' && typeof window.loadLibraryWorkspace === 'function') window.loadLibraryWorkspace();
        if (area === 'forum' && typeof window.loadForumWorkspace === 'function') window.loadForumWorkspace();
    }

    updatePendingBadge();
    if (window.lucide) lucide.createIcons();
}

window.getCurrentAuthUser = function () {
    return currentUser;
};

let selectedLoginRole = 'user';
let selectedRegisterRole = 'user';

function setLoginRole(role = 'user') {
    selectedLoginRole = ['user', 'moderator', 'owner'].includes(role) ? role : 'user';
    document.querySelectorAll('#login-role-picker [data-login-role]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-login-role') === selectedLoginRole);
    });
    const hints = {
        user: 'Acceso estándar: explora, comenta y aporta canciones o documentos.',
        moderator: 'Acceso curatorial: aprueba canciones, biblioteca y reportes.',
        owner: 'Acceso de Dueño: gestión total de roles, administración y propiedad.'
    };
    const labels = { user: 'Usuario', moderator: 'Moderador', owner: 'Dueño' };
    const hintEl = document.getElementById('login-role-hint');
    const submitBtn = document.getElementById('btn-submit-login');
    if (hintEl) hintEl.textContent = hints[selectedLoginRole];
    if (submitBtn) submitBtn.innerHTML = `<i data-lucide="log-in"></i> Entrar como ${labels[selectedLoginRole]}`;
    if (window.lucide) lucide.createIcons();
}

function setRegisterRole(role = 'user') {
    selectedRegisterRole = ['user', 'moderator', 'owner'].includes(role) ? role : 'user';
    document.querySelectorAll('#register-role-picker [data-register-role]').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-register-role') === selectedRegisterRole);
    });
    const codeGroup = document.getElementById('reg-role-code-group');
    const codeInput = document.getElementById('reg-role-code');
    const cfg = typeof window.getAtlasAuthConfig === 'function' ? window.getAtlasAuthConfig() : null;
    const isProd = Boolean(cfg && cfg.appEnv === 'production');
    const isCodeConfigured = Boolean(
        cfg && (
            (selectedRegisterRole === 'moderator' && cfg.modInviteConfigured) ||
            (selectedRegisterRole === 'owner' && cfg.ownerInviteConfigured)
        )
    );
    const requiresCode = selectedRegisterRole !== 'user' && (isProd || isCodeConfigured);

    if (codeGroup) codeGroup.classList.toggle('hidden', selectedRegisterRole === 'user');
    if (codeInput) codeInput.required = requiresCode;

    const hints = {
        user: 'Registro abierto para explorar, comentar y enviar aportes.',
        moderator: requiresCode
            ? 'Requiere el código institucional de Moderador configurado en .env.'
            : 'Registro de Moderador (en servidor en producción requiere clave .env o ascenso del Dueño).',
        owner: requiresCode
            ? 'Requiere el código institucional de Dueño configurado en .env.'
            : 'Registro de Dueño (en servidor en producción requiere clave .env).'
    };
    const labels = { user: 'Usuario', moderator: 'Moderador', owner: 'Dueño' };
    const hintEl = document.getElementById('register-role-hint');
    const submitBtn = document.getElementById('btn-submit-register');
    if (hintEl) hintEl.textContent = hints[selectedRegisterRole];
    if (submitBtn) submitBtn.innerHTML = `<i data-lucide="user-plus"></i> Crear Cuenta de ${labels[selectedRegisterRole]}`;
    if (window.lucide) lucide.createIcons();
}

function setAuthModalMode(mode, role = null) {
    const loginForm = document.getElementById('auth-login-form');
    const regForm = document.getElementById('auth-register-form');
    const resetForm = document.getElementById('auth-reset-form');
    const modeTabs = document.querySelector('.auth-mode-tabs');
    const googleBox = document.getElementById('google-signin-section');
    const isReset = mode === 'reset';

    document.querySelectorAll('.auth-mode-tab').forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-auth-mode') === mode);
    });
    if (modeTabs) modeTabs.classList.toggle('hidden', isReset);
    if (googleBox) {
        const cfg = typeof window.getAtlasAuthConfig === 'function' ? window.getAtlasAuthConfig() : null;
        googleBox.classList.toggle('hidden', isReset || !(cfg && cfg.googleEnabled && cfg.googleClientId));
    }
    if (loginForm) loginForm.classList.toggle('hidden', mode !== 'login');
    if (regForm) regForm.classList.toggle('hidden', mode !== 'register');
    if (resetForm) resetForm.classList.toggle('hidden', !isReset);

    if (mode === 'register') {
        setRegisterRole(role || selectedRegisterRole);
    } else if (mode === 'login') {
        setLoginRole(role || selectedLoginRole);
    } else if (isReset) {
        const smtpNotice = document.getElementById('auth-reset-smtp-notice');
        const cfg = typeof window.getAtlasAuthConfig === 'function' ? window.getAtlasAuthConfig() : null;
        if (smtpNotice) {
            if (cfg && cfg.smtpEnabled === false) {
                smtpNotice.textContent = 'Aviso: El envío automático SMTP no está activo aún en este servidor (SMTP_ENABLED=false). Para enviar códigos reales al correo de respaldo, el administrador debe activar una cuenta Gmail/Brevo gratuita en .env.';
                smtpNotice.classList.remove('hidden');
            } else {
                smtpNotice.classList.add('hidden');
            }
        }
    }

    const errL = document.getElementById('auth-login-error');
    const errR = document.getElementById('auth-register-error');
    const fbReset = document.getElementById('auth-reset-feedback');
    if (errL) errL.classList.add('hidden');
    if (errR) errR.classList.add('hidden');
    if (fbReset) fbReset.classList.add('hidden');
    if (window.lucide) lucide.createIcons();
}

async function renderProfileModalView() {
    const summaryEl = document.getElementById('profile-summary-card');
    const permsEl = document.getElementById('profile-permissions-box');
    const mySongsEl = document.getElementById('profile-my-songs-list');
    if (!currentUser || !summaryEl) return;

    const publicLabel = typeof window.getPublicUserName === 'function' ? window.getPublicUserName(currentUser) : currentUser.displayName;
    const initials = (currentUser.displayName || currentUser.username || 'U').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const roleClass = currentUser.role === 'owner' ? 'role-badge-owner' : (currentUser.role === 'moderator' ? 'role-badge-mod' : 'role-badge-user');

    summaryEl.innerHTML = `
        <div class="profile-avatar ${roleClass}">${escapeHtmlAttr(initials)}</div>
        <div class="profile-meta">
            <h4>${escapeHtmlAttr(publicLabel)}</h4>
            <p>${escapeHtmlAttr(currentUser.displayName)} (@${escapeHtmlAttr(currentUser.username)}) &bull; ${escapeHtmlAttr(currentUser.profileType)}${currentUser.country ? ` &bull; ${escapeHtmlAttr(currentUser.country)}` : ''}</p>
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap; align-items:center;">
                <span class="badge ${roleClass}">${getRoleDisplayLabel(currentUser.role)}</span>
                ${currentUser.isVerified ? '<span class="badge badge-verified"><i data-lucide="badge-check"></i> Verificado</span>' : ''}
                ${currentUser.isContributor ? '<span class="badge badge-contributor">Contribuyente</span>' : ''}
                ${currentUser.authProvider === 'google' ? '<span class="badge badge-google">Google</span>' : ''}
            </div>
        </div>
    `;

    if (typeof window.syncProfileEditForm === 'function') {
        window.syncProfileEditForm(currentUser);
    }

    const permLines = {
        user: 'Explorar, traducir, comentar (y borrar tus comentarios) y enviar nuevas contribuciones a moderación.',
        moderator: 'Todo lo de Usuario + aprobar, rechazar, editar u ocultar contribuciones en revisión, borrar comentarios, gestionar reportes y suspender usuarios estándar.',
        owner: 'Autoridad máxima: todo lo de Moderador + nombrar o transferir propiedad (Owner), otorgar/revocar permisos de Moderador, suspender o reactivar cuentas y eliminar contribuciones permanentemente.'
    };
    if (permsEl) {
        permsEl.innerHTML = `<strong>Permisos activos:</strong> ${permLines[currentUser.role] || permLines.user}`;
    }

    if (mySongsEl) {
        mySongsEl.innerHTML = `<p style="font-size:0.76rem; color:var(--text-muted);">Cargando tus aportes...</p>`;
        const res = await apiRequest(`${API_BASE}/songs?mine=1`);
        const mine = (res && res.success && Array.isArray(res.songs)) ? res.songs : [];
        if (mine.length === 0) {
            mySongsEl.innerHTML = `<p style="font-size:0.76rem; color:var(--text-muted);">Todavía no has enviado contribuciones con esta cuenta.</p>`;
        } else {
            const mapEs = { pending: 'Pendiente', approved: 'Publicada', hidden: 'En Revisión', rejected: 'Rechazada' };
            mySongsEl.innerHTML = mine.map(s => `
                <div class="profile-song-row">
                    <div>
                        <strong>${escapeHtmlAttr(s.title)}</strong>
                        <span>${escapeHtmlAttr(s.artist)}</span>
                    </div>
                    <span class="badge ${s.status === 'hidden' ? 'status-hidden' : s.status}">${mapEs[s.status] || escapeHtmlAttr(s.status)}</span>
                </div>
            `).join('');
        }
    }
}

window.openAuthModal = function (mode = 'login', role = null) {
    const modal = document.getElementById('auth-modal');
    const guestView = document.getElementById('auth-guest-view');
    const profileView = document.getElementById('auth-profile-view');
    const titleEl = document.getElementById('auth-modal-title');
    const subtitleEl = document.getElementById('auth-modal-subtitle');
    if (!modal) return;

    if (currentUser) {
        if (guestView) guestView.classList.add('hidden');
        if (profileView) profileView.classList.remove('hidden');
        if (titleEl) titleEl.textContent = 'Mi Perfil y Permisos';
        if (subtitleEl) subtitleEl.textContent = `Sesión activa como ${getRoleDisplayLabel(currentUser.role)}`;
        renderProfileModalView();
    } else {
        if (guestView) guestView.classList.remove('hidden');
        if (profileView) profileView.classList.add('hidden');
        if (titleEl) titleEl.textContent = 'Acceso al Atlas Musical';
        if (subtitleEl) subtitleEl.textContent = 'Inicia sesión o regístrate para comentar, contribuir o moderar';
        setAuthModalMode(mode, role);
    }

    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
};

function closeAuthModal() {
    const modal = document.getElementById('auth-modal');
    if (modal) modal.classList.add('hidden');
}

async function handleAuthSuccess(token, user) {
    authToken = token;
    currentUser = user;
    localStorage.setItem('atlas_auth_token', token);
    if (window.AtlasPrefs) {
        window.AtlasPrefs.update({ guestMode: false });
    }
    closeAuthModal();
    applyRoleUI();
    await syncWithBackend();
    if (typeof window.collapseSidebarForMobileIfNeeded === 'function') {
        window.collapseSidebarForMobileIfNeeded();
    }
    if (typeof window.onWelcomeAuthCompleted === 'function') {
        window.onWelcomeAuthCompleted();
    }
    const pubLabel = typeof window.getPublicUserName === 'function' ? window.getPublicUserName(user) : user.displayName;
    showMapTopoBadge(`Sesión iniciada: ${pubLabel} (${getRoleDisplayLabel(user.role)})`, 3200);
}

window.completeExternalAuthSuccess = handleAuthSuccess;

window.applyUpdatedUserProfile = async function (updatedUser) {
    if (!updatedUser) return;
    currentUser = updatedUser;
    applyRoleUI();
    await renderProfileModalView();
    await syncWithBackend();
    const activeSong = getSelectedSongObject();
    if (activeSong) {
        selectSong(activeSong, false, false, { pushHistory: false });
    }
    if (window.lucide) lucide.createIcons();
};

async function restoreAuthSession() {
    if (!authToken) {
        currentUser = null;
        return;
    }
    const res = await apiRequest(`${API_BASE}/auth/me`);
    if (res && res.success && res.user) {
        currentUser = res.user;
    } else {
        authToken = '';
        currentUser = null;
        localStorage.removeItem('atlas_auth_token');
    }
}

function initAuthSystem() {
    const modal = document.getElementById('auth-modal');
    const btnClose = document.getElementById('btn-close-auth-modal');
    const btnOk = document.getElementById('btn-close-profile-ok');
    const btnLogout = document.getElementById('btn-logout');
    const floatingAuthBtn = document.getElementById('floating-btn-auth');
    const loginForm = document.getElementById('auth-login-form');
    const regForm = document.getElementById('auth-register-form');

    if (floatingAuthBtn) floatingAuthBtn.addEventListener('click', () => openAuthModal('login'));
    if (btnClose) btnClose.addEventListener('click', closeAuthModal);
    if (btnOk) btnOk.addEventListener('click', closeAuthModal);

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeAuthModal();
        });
    }

    document.querySelectorAll('.auth-mode-tab').forEach(tab => {
        tab.addEventListener('click', () => setAuthModalMode(tab.getAttribute('data-auth-mode')));
    });

    document.querySelectorAll('#login-role-picker [data-login-role]').forEach(btn => {
        btn.addEventListener('click', () => {
            setLoginRole(btn.getAttribute('data-login-role') || 'user');
            const userInput = document.getElementById('login-username');
            if (userInput) userInput.focus();
        });
    });

    document.querySelectorAll('#register-role-picker [data-register-role]').forEach(btn => {
        btn.addEventListener('click', () => {
            setRegisterRole(btn.getAttribute('data-register-role') || 'user');
        });
    });

    setLoginRole('user');
    setRegisterRole('user');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const errEl = document.getElementById('auth-login-error');
            if (errEl) errEl.classList.add('hidden');
            const username = document.getElementById('login-username').value.trim();
            const password = document.getElementById('login-password').value;

            const res = await apiRequest(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            if (res && res.success && res.token && res.user) {
                loginForm.reset();
                await handleAuthSuccess(res.token, res.user);
            } else if (errEl) {
                errEl.textContent = (res && res.error) || 'Usuario o contraseña incorrectos.';
                errEl.classList.remove('hidden');
            }
        });
    }

    if (regForm) {
        regForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const errEl = document.getElementById('auth-register-error');
            if (errEl) errEl.classList.add('hidden');
            const displayName = document.getElementById('reg-display-name').value.trim();
            const username = document.getElementById('reg-username').value.trim();
            const email = document.getElementById('reg-email') ? document.getElementById('reg-email').value.trim() : '';
            const recoveryEmail = document.getElementById('reg-recovery-email') ? document.getElementById('reg-recovery-email').value.trim() : '';
            const profileType = document.getElementById('reg-profile-type').value;
            const country = document.getElementById('reg-country') ? document.getElementById('reg-country').value.trim() : '';
            const roleCode = document.getElementById('reg-role-code') ? document.getElementById('reg-role-code').value.trim() : '';
            const password = document.getElementById('reg-password').value;

            const res = await apiRequest(`${API_BASE}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    displayName,
                    username,
                    email,
                    recoveryEmail,
                    profileType,
                    country,
                    role: selectedRegisterRole,
                    roleCode,
                    password
                })
            });

            if (res && res.success && res.token && res.user) {
                regForm.reset();
                setRegisterRole('user');
                await handleAuthSuccess(res.token, res.user);
            } else if (errEl) {
                errEl.textContent = (res && res.error) || 'No se pudo completar el registro.';
                errEl.classList.remove('hidden');
            }
        });
    }

    const btnForgot = document.getElementById('btn-forgot-password');
    const btnBackToLogin = document.getElementById('btn-back-to-login');
    const btnRequestResetCode = document.getElementById('btn-request-reset-code');
    const resetForm = document.getElementById('auth-reset-form');

    if (btnForgot) {
        btnForgot.addEventListener('click', () => {
            const loginUser = document.getElementById('login-username')?.value.trim() || '';
            const resetIdInput = document.getElementById('reset-identifier');
            if (resetIdInput && loginUser && !resetIdInput.value) {
                resetIdInput.value = loginUser;
            }
            setAuthModalMode('reset');
        });
    }

    if (btnBackToLogin) {
        btnBackToLogin.addEventListener('click', () => setAuthModalMode('login'));
    }

    if (btnRequestResetCode) {
        btnRequestResetCode.addEventListener('click', async () => {
            const fb = document.getElementById('auth-reset-feedback');
            const identifier = document.getElementById('reset-identifier')?.value.trim() || '';
            if (fb) fb.classList.add('hidden');
            if (identifier.length < 3) {
                if (fb) {
                    fb.textContent = 'Ingresa tu nombre de usuario o correo para enviar el código.';
                    fb.className = 'auth-feedback-error';
                    fb.classList.remove('hidden');
                }
                return;
            }
            btnRequestResetCode.disabled = true;
            const res = await apiRequest(`${API_BASE}/auth/password-reset/request`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier })
            });
            btnRequestResetCode.disabled = false;
            if (fb) {
                fb.textContent = (res && (res.message || res.error)) || 'No se pudo procesar la solicitud.';
                fb.className = (res && res.success) ? 'auth-feedback-success' : 'auth-feedback-error';
                fb.classList.remove('hidden');
            }
        });
    }

    if (resetForm) {
        resetForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const fb = document.getElementById('auth-reset-feedback');
            if (fb) fb.classList.add('hidden');
            const identifier = document.getElementById('reset-identifier')?.value.trim() || '';
            const code = document.getElementById('reset-code')?.value.trim() || '';
            const newPassword = document.getElementById('reset-new-password')?.value || '';
            const confirmPassword = document.getElementById('reset-new-password-confirm')?.value || '';

            if (newPassword !== confirmPassword) {
                if (fb) {
                    fb.textContent = 'Las contraseñas nuevas no coinciden.';
                    fb.className = 'auth-feedback-error';
                    fb.classList.remove('hidden');
                }
                return;
            }

            const res = await apiRequest(`${API_BASE}/auth/password-reset/confirm`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier, code, newPassword })
            });
            if (res && res.success) {
                resetForm.reset();
                setAuthModalMode('login');
                const loginInput = document.getElementById('login-username');
                if (loginInput && identifier) loginInput.value = identifier;
                showMapTopoBadge('Contraseña actualizada. Inicia sesión con tu nueva clave.', 3600);
            } else if (fb) {
                fb.textContent = (res && res.error) || 'No se pudo restablecer la contraseña.';
                fb.className = 'auth-feedback-error';
                fb.classList.remove('hidden');
            }
        });
    }

    if (btnLogout) {
        btnLogout.addEventListener('click', async () => {
            await apiRequest(`${API_BASE}/auth/logout`, { method: 'POST' });
            authToken = '';
            currentUser = null;
            localStorage.removeItem('atlas_auth_token');
            closeAuthModal();
            applyRoleUI();
            await syncWithBackend();
            showMapTopoBadge('Sesión cerrada. Ahora navegas como Visitante.', 2800);
        });
    }
}

/* Reporte de Problemas (Modal) */

const reportModal = document.getElementById('report-modal');
const reportForm = document.getElementById('report-form');
const btnCloseReportModal = document.getElementById('btn-close-report-modal');
const btnCancelReport = document.getElementById('btn-cancel-report');
const reportSectionOrigin = document.getElementById('report-section-origin');
const reportFeedback = document.getElementById('report-feedback');

function initReportModal() {
    document.querySelectorAll('.btn-report-issue').forEach(btn => {
        btn.addEventListener('click', () => {
            openReportModal(btn.getAttribute('data-section') || 'General');
        });
    });

    document.querySelectorAll('#report-kind-selector .report-kind-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            setUnifiedReportKind(pill.getAttribute('data-report-kind') || 'technical');
        });
    });

    if (btnCloseReportModal) btnCloseReportModal.addEventListener('click', closeReportModal);
    if (btnCancelReport) btnCancelReport.addEventListener('click', closeReportModal);

    if (reportModal) {
        reportModal.addEventListener('click', (e) => {
            if (e.target === reportModal) closeReportModal();
        });
    }

    if (reportForm) {
        reportForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const targetIdRaw = document.getElementById('report-target-id')?.value || '';
            const repUidRaw = document.getElementById('report-reported-user-id')?.value || '';
            const targetTypeVal = document.getElementById('report-target-type')?.value || 'general';
            const repRoleVal = document.getElementById('report-reported-user-role')?.value || '';

            const report = {
                section: reportSectionOrigin ? reportSectionOrigin.value : 'General',
                issueType: document.getElementById('report-issue-type').value,
                description: document.getElementById('report-description').value.trim(),
                contact: document.getElementById('report-contact').value.trim(),
                targetType: activeUnifiedReportKind === 'moderator' ? 'moderator' : targetTypeVal,
                targetId: targetIdRaw ? parseInt(targetIdRaw, 10) : null,
                targetLabel: document.getElementById('report-target-label')?.value || '',
                reportedUserId: repUidRaw ? parseInt(repUidRaw, 10) : null,
                reportedUserName: document.getElementById('report-reported-user-name')?.value.trim() || '',
                reportedUserRole: activeUnifiedReportKind === 'moderator' ? 'moderator' : repRoleVal
            };

            const res = await apiRequest(`${API_BASE}/reports`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(report)
            });

            if (res && res.success) {
                reportFeedback.textContent = res.message || 'Reporte enviado exitosamente. Gracias por tu aporte.';
                reportFeedback.className = 'success';
                reportFeedback.classList.remove('hidden');
                if (isStaffUser()) refreshOpenReportsBadge();
                if (isOwnerUser()) refreshOwnerModReportsBadge();

                setTimeout(() => {
                    closeReportModal();
                    reportForm.reset();
                }, 1700);
            } else {
                reportFeedback.textContent = (res && res.error) || 'No se pudo enviar el reporte.';
                reportFeedback.className = 'auth-feedback-error';
                reportFeedback.classList.remove('hidden');
            }
        });
    }
}

function openReportModal(sectionName) {
    openContentReportModal({
        kind: sectionName === 'Comentarios y Discusión' ? 'conduct' : 'technical',
        targetType: 'general',
        section: sectionName || 'General'
    });
}

function closeReportModal() {
    if (!reportModal) return;
    reportModal.classList.add('hidden');
    reportFeedback.classList.add('hidden');
}

/* Detección de idioma y traductor de letras */

const LANGUAGE_CATALOG = [
    { code: 'es', label: 'Español', short: 'ES', aliases: ['espanol', 'castellano', 'spanish', 'es'] },
    { code: 'en', label: 'Inglés', short: 'EN', aliases: ['ingles', 'english', 'en'] },
    { code: 'pt', label: 'Portugués', short: 'PT', aliases: ['portugues', 'portuguese', 'brasileiro', 'pt'] },
    { code: 'fr', label: 'Francés', short: 'FR', aliases: ['frances', 'french', 'francais', 'fr'] },
    { code: 'it', label: 'Italiano', short: 'IT', aliases: ['italiano', 'italian', 'it'] },
    { code: 'de', label: 'Alemán', short: 'DE', aliases: ['aleman', 'german', 'deutsch', 'de'] },
    { code: 'ja', label: 'Japonés', short: 'JA', aliases: ['japones', 'japanese', 'nihongo', 'ja'] },
    { code: 'ko', label: 'Coreano', short: 'KO', aliases: ['coreano', 'korean', 'ko'] },
    { code: 'zh-CN', label: 'Chino', short: 'ZH', aliases: ['chino', 'mandarin', 'chinese', 'zh', 'zh-cn'] },
    { code: 'ar', label: 'Árabe', short: 'AR', aliases: ['arabe', 'arabic', 'ar'] },
    { code: 'ru', label: 'Ruso', short: 'RU', aliases: ['ruso', 'russian', 'ru'] },
    { code: 'qu', label: 'Quechua', short: 'QU', aliases: ['quechua', 'runasimi', 'quichua', 'qu'] },
    { code: 'gn', label: 'Guaraní', short: 'GN', aliases: ['guarani', 'gn'] },
    { code: 'ay', label: 'Aimara', short: 'AY', aliases: ['aimara', 'aymara', 'ay'] },
    { code: 'ca', label: 'Catalán', short: 'CA', aliases: ['catalan', 'catala', 'ca'] },
    { code: 'eu', label: 'Euskera', short: 'EU', aliases: ['euskera', 'vasco', 'basque', 'eu'] },
    { code: 'hi', label: 'Hindi', short: 'HI', aliases: ['hindi', 'hi'] },
    { code: 'sw', label: 'Suajili', short: 'SW', aliases: ['suajili', 'swahili', 'sw'] },
    { code: 'auto', label: 'Mapudungun', short: 'ARN', aliases: ['mapudungun', 'mapuzugun'] }
];

function matchLanguageEntry(rawText) {
    const norm = normalizeText(rawText).trim();
    if (!norm) return null;
    for (const entry of LANGUAGE_CATALOG) {
        if (entry.aliases.some(a => norm === a || norm.split(/[^a-z0-9-]+/).includes(a))) {
            return entry;
        }
    }
    return null;
}

function getLanguageLabelByCode(code) {
    const found = LANGUAGE_CATALOG.find(item => item.code.toLowerCase() === String(code || '').toLowerCase());
    return found ? found.label : String(code || '').toUpperCase();
}

// Identifica el idioma de la canción desde su campo "Idioma" o desde sus etiquetas (#Inglés, #Quechua, etc.)
function resolveSongLanguage(song) {
    if (!song) return { code: 'auto', label: 'Auto-detectar', explicitLabel: '' };

    const rawField = (song.language || '').trim();
    if (rawField) {
        const matched = matchLanguageEntry(rawField);
        if (matched) {
            return { code: matched.code, label: rawField, explicitLabel: rawField };
        }
        return { code: 'auto', label: rawField, explicitLabel: rawField };
    }

    const tagsArr = Array.isArray(song.tags) ? song.tags : (song.tags ? song.tags.split(',') : []);
    for (const tag of tagsArr) {
        const matched = matchLanguageEntry(tag);
        if (matched) {
            return { code: matched.code, label: matched.label, explicitLabel: matched.label };
        }
    }

    return { code: 'auto', label: 'Detección automática', explicitLabel: '' };
}

function buildTranslatorTargetOptionsHtml(sourceInfo) {
    const primaryTargets = ['es', 'en', 'zh-CN', 'hi', 'fr', 'ar', 'pt', 'ru', 'it', 'de', 'ja', 'ko', 'qu', 'gn'];
    const filtered = primaryTargets
        .filter(code => code !== sourceInfo.code)
        .map(code => LANGUAGE_CATALOG.find(item => item.code === code))
        .filter(Boolean);

    const optionsHtml = filtered
        .map(item => `<option value="${item.code}">${item.label} (${item.short})</option>`)
        .join('');

    return `${optionsHtml}<option value="__original__">Original (${sourceInfo.label})</option>`;
}

window.translateSongLyrics = async function (songId) {
    const song = songsDatabase.find(s => s.id === songId);
    if (!song || !song.lyrics) return;

    const langSelect = document.getElementById(`lyrics-lang-${songId}`);
    const bodyEl = document.getElementById(`lyrics-body-${songId}`);
    const statusEl = document.getElementById(`lyrics-status-${songId}`);
    const btnEl = document.getElementById(`btn-translate-${songId}`);
    if (!langSelect || !bodyEl) return;

    const sourceInfo = resolveSongLanguage(song);
    const targetLang = langSelect.value;

    if (targetLang === '__original__' || (sourceInfo.code !== 'auto' && targetLang === sourceInfo.code)) {
        bodyEl.textContent = song.lyrics;
        if (statusEl) statusEl.classList.add('hidden');
        return;
    }

    const targetLabel = getLanguageLabelByCode(targetLang);
    const cacheKey = `${songId}:${sourceInfo.code}:${targetLang}`;
    if (lyricsTranslationCache.has(cacheKey)) {
        const cached = lyricsTranslationCache.get(cacheKey);
        bodyEl.textContent = cached.text;
        if (statusEl) {
            statusEl.innerHTML = `<span>Traducido de <strong>${cached.fromLabel}</strong> a <strong>${targetLabel}</strong></span><button type="button" class="btn-lyrics-original" onclick="restoreOriginalLyrics(${songId})">Ver original</button>`;
            statusEl.classList.remove('hidden');
        }
        return;
    }

    if (btnEl) {
        btnEl.disabled = true;
        btnEl.textContent = 'Traduciendo...';
    }
    if (statusEl) {
        statusEl.textContent = `Traduciendo desde ${sourceInfo.label} al ${targetLabel}...`;
        statusEl.classList.remove('hidden');
    }

    const res = await apiRequest(`${API_BASE}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            text: song.lyrics,
            sourceLang: sourceInfo.code,
            targetLang: targetLang
        })
    });

    if (btnEl) {
        btnEl.disabled = false;
        btnEl.innerHTML = '<i data-lucide="languages"></i> Traducir';
        if (window.lucide && typeof window.lucide.createIcons === 'function') lucide.createIcons();
    }

    if (res && res.success && res.translatedText) {
        const fromLabel = sourceInfo.code === 'auto' && res.sourceLang && res.sourceLang !== 'auto'
            ? getLanguageLabelByCode(res.sourceLang)
            : sourceInfo.label;

        lyricsTranslationCache.set(cacheKey, { text: res.translatedText, fromLabel });
        bodyEl.textContent = res.translatedText;
        if (statusEl) {
            statusEl.innerHTML = `<span>Traducido de <strong>${fromLabel}</strong> a <strong>${targetLabel}</strong></span><button type="button" class="btn-lyrics-original" onclick="restoreOriginalLyrics(${songId})">Ver original</button>`;
            statusEl.classList.remove('hidden');
        }
    } else if (statusEl) {
        statusEl.textContent = (res && res.error) || 'No se pudo traducir en este momento. Intenta nuevamente.';
    }
};

window.restoreOriginalLyrics = function (songId) {
    const song = songsDatabase.find(s => s.id === songId);
    const bodyEl = document.getElementById(`lyrics-body-${songId}`);
    const statusEl = document.getElementById(`lyrics-status-${songId}`);
    const langSelect = document.getElementById(`lyrics-lang-${songId}`);
    if (song && bodyEl) bodyEl.textContent = song.lyrics;
    if (statusEl) statusEl.classList.add('hidden');
    if (langSelect) langSelect.value = '__original__';
};

function initHelpModal() {
    const helpModal = document.getElementById('help-modal');
    const btnOpenFloating = document.getElementById('floating-btn-help');
    const btnClose = document.getElementById('btn-close-help-modal');
    const btnUnderstood = document.getElementById('btn-help-understood');
    if (!helpModal) return;

    const openHelp = () => {
        helpModal.classList.remove('hidden');
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            lucide.createIcons();
        }
    };
    const closeHelp = () => helpModal.classList.add('hidden');

    if (btnOpenFloating) btnOpenFloating.addEventListener('click', openHelp);
    if (btnClose) btnClose.addEventListener('click', closeHelp);
    if (btnUnderstood) btnUnderstood.addEventListener('click', closeHelp);

    helpModal.addEventListener('click', (e) => {
        if (e.target === helpModal) closeHelp();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !helpModal.classList.contains('hidden')) {
            closeHelp();
        }
    });
}

/* Confirmación de acciones e historial de actividad */

function formatFullDateTime(isoStr) {
    if (!isoStr) return 'Fecha no disponible';
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return String(isoStr);
    return d.toLocaleString('es-CL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

let pendingConfirmResolver = null;

window.askConfirmation = function ({
    title = 'Confirmar acción',
    message = '¿Estás seguro de que deseas continuar?',
    confirmLabel = 'Confirmar',
    variant = 'danger',
    showReason = false,
    defaultReason = ''
} = {}) {
    const modal = document.getElementById('confirm-action-modal');
    if (!modal) {
        return Promise.resolve({ confirmed: window.confirm(message), reason: defaultReason });
    }

    document.getElementById('confirm-modal-title').textContent = title;
    document.getElementById('confirm-modal-message').textContent = message;
    const acceptBtn = document.getElementById('btn-accept-confirm-modal');
    const reasonGroup = document.getElementById('confirm-reason-group');
    const reasonInput = document.getElementById('confirm-reason-input');

    if (acceptBtn) {
        acceptBtn.textContent = confirmLabel;
        acceptBtn.className = variant === 'primary' ? 'btn-primary' : 'btn-danger-solid';
        acceptBtn.style.margin = '0';
    }
    if (reasonGroup && reasonInput) {
        reasonGroup.classList.toggle('hidden', !showReason);
        reasonInput.value = showReason ? defaultReason : '';
    }

    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
    if (showReason && reasonInput) setTimeout(() => reasonInput.focus(), 100);

    return new Promise(resolve => {
        pendingConfirmResolver = resolve;
    });
};

let currentHistoryContext = { mode: 'global', userId: null, userName: '', category: 'all', q: '' };

const ACTIVITY_CATEGORY_META = {
    comment: { label: 'Comentario', cls: 'cat-comment', icon: 'message-square' },
    edited: { label: 'Editado', cls: 'cat-edited', icon: 'edit-3' },
    deleted: { label: 'Eliminado', cls: 'cat-deleted', icon: 'trash-2' },
    contribution: { label: 'Contribución', cls: 'cat-contribution', icon: 'music' },
    moderation: { label: 'Moderación', cls: 'cat-moderation', icon: 'shield' },
    report_made: { label: 'Reporte hecho', cls: 'cat-report-made', icon: 'flag' },
    report_received: { label: 'Denuncia recibida', cls: 'cat-report-received', icon: 'alert-triangle' },
    reverted: { label: 'Revertido', cls: 'cat-reverted', icon: 'rotate-ccw' }
};

function buildHistoryDiffBlockHtml(log) {
    const blocks = [];
    if (log.actionType === 'comment_create' && log.after && log.after.content) {
        blocks.push(`
            <div class="history-snippet history-snippet-neutral">
                <span class="snippet-label">Texto del comentario</span>
                <p>${escapeHtmlAttr(log.after.content)}</p>
            </div>
        `);
    } else if (log.actionType === 'comment_edit') {
        const orig = (log.before && log.before.originalContent) ? log.before.originalContent : '';
        const prev = (log.before && log.before.content) ? log.before.content : '';
        const next = (log.after && log.after.content) ? log.after.content : '';
        if (orig && orig !== prev) {
            blocks.push(`
                <div class="history-snippet history-snippet-before">
                    <span class="snippet-label">Comentario original</span>
                    <p>${escapeHtmlAttr(orig)}</p>
                </div>
            `);
        }
        if (prev) {
            blocks.push(`
                <div class="history-snippet history-snippet-before">
                    <span class="snippet-label">Versión anterior</span>
                    <p>${escapeHtmlAttr(prev)}</p>
                </div>
            `);
        }
        if (next) {
            blocks.push(`
                <div class="history-snippet history-snippet-after">
                    <span class="snippet-label">Comentario modificado</span>
                    <p>${escapeHtmlAttr(next)}</p>
                </div>
            `);
        }
    } else if (log.actionType === 'comment_delete' && log.before) {
        if (log.before.originalContent && log.before.originalContent !== log.before.content) {
            blocks.push(`
                <div class="history-snippet history-snippet-neutral">
                    <span class="snippet-label">Comentario original</span>
                    <p>${escapeHtmlAttr(log.before.originalContent)}</p>
                </div>
            `);
        }
        if (log.before.content) {
            blocks.push(`
                <div class="history-snippet history-snippet-deleted">
                    <span class="snippet-label">Comentario eliminado</span>
                    <p>${escapeHtmlAttr(log.before.content)}</p>
                </div>
            `);
        }
    } else if (log.actionType === 'song_moderate' && log.before && log.after) {
        blocks.push(`
            <div class="history-snippet history-snippet-neutral">
                <span class="snippet-label">Cambio de estado</span>
                <p><strong>${escapeHtmlAttr(log.before.status)}</strong> &rarr; <strong>${escapeHtmlAttr(log.after.status)}</strong>${log.after.note ? ` &bull; Nota: ${escapeHtmlAttr(log.after.note)}` : ''}</p>
            </div>
        `);
    } else if (log.actionType === 'song_delete' && log.before) {
        blocks.push(`
            <div class="history-snippet history-snippet-deleted">
                <span class="snippet-label">Contribución eliminada</span>
                <p><strong>${escapeHtmlAttr(log.before.title || '')}</strong> (${escapeHtmlAttr(log.before.artist || '')}) — Estado previo: ${escapeHtmlAttr(log.before.status || '—')}</p>
            </div>
        `);
    } else if (log.actionType === 'song_create' && log.after) {
        blocks.push(`
            <div class="history-snippet history-snippet-neutral">
                <span class="snippet-label">Aporte enviado</span>
                <p><strong>${escapeHtmlAttr(log.after.title || '')}</strong> (${escapeHtmlAttr(log.after.artist || '')})${log.after.locality ? ` &bull; ${escapeHtmlAttr(log.after.locality)}` : ''}</p>
            </div>
        `);
    } else if ((log.category === 'report_made' || log.category === 'report_received') && log.after) {
        blocks.push(`
            <div class="history-snippet history-snippet-deleted">
                <span class="snippet-label">${escapeHtmlAttr(log.after.issueType || 'Motivo')}</span>
                <p>${escapeHtmlAttr(log.after.description || log.targetLabel || '')}</p>
            </div>
        `);
    } else if (log.actionType === 'user_ban' && log.after) {
        blocks.push(`
            <div class="history-snippet history-snippet-neutral">
                <span class="snippet-label">Estado de cuenta</span>
                <p>${log.after.isBanned ? 'Suspendida' : 'Reactivada'}${log.after.banReason ? ` &bull; Motivo: ${escapeHtmlAttr(log.after.banReason)}` : ''}</p>
            </div>
        `);
    } else if (log.actionType === 'user_role' && log.before && log.after) {
        blocks.push(`
            <div class="history-snippet history-snippet-neutral">
                <span class="snippet-label">Cambio de rol</span>
                <p>${getRoleDisplayLabel(log.before.role)} &rarr; ${getRoleDisplayLabel(log.after.role)}</p>
            </div>
        `);
    }

    return blocks.join('');
}

async function loadAndRenderActivityHistory() {
    const listEl = document.getElementById('history-timeline-list');
    if (!listEl) return;

    listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:2rem 0;">Cargando historial...</p>`;
    const params = new URLSearchParams();
    if (currentHistoryContext.category && currentHistoryContext.category !== 'all') {
        params.set('category', currentHistoryContext.category);
    }
    if (currentHistoryContext.q) {
        params.set('q', currentHistoryContext.q);
    }

    const endpoint = currentHistoryContext.mode === 'user'
        ? `${API_BASE}/users/${currentHistoryContext.userId}/activity?${params.toString()}`
        : `${API_BASE}/audit?${params.toString()}`;

    const res = await apiRequest(endpoint);
    if (!res || !res.success) {
        listEl.innerHTML = `<p style="text-align:center; color:var(--danger); padding:2rem 0;">${(res && res.error) || 'No se pudo cargar el historial.'}</p>`;
        return;
    }

    const logs = res.logs || [];
    if (logs.length === 0) {
        listEl.innerHTML = `<p style="text-align:center; color:var(--text-muted); padding:2rem 0;">No hay registros de actividad en esta categoría todavía.</p>`;
        return;
    }

    listEl.innerHTML = logs.map(log => {
        const meta = ACTIVITY_CATEGORY_META[log.category] || { label: log.category, cls: 'cat-moderation', icon: 'activity' };
        const isOwnerAction = (log.actorRole === 'owner');
        const blockedByOwnerHierarchy = isOwnerAction && !isOwnerUser();
        const canRevert = isStaffUser() && log.reversible && !log.isReverted &&
            !blockedByOwnerHierarchy &&
            (!log.ownerOnly || isOwnerUser()) &&
            (!['user_role', 'user_verify'].includes(log.actionType) || isOwnerUser());

        let revertAreaHtml = '';
        if (log.isReverted) {
            revertAreaHtml = `<div class="history-reverted-banner"><i data-lucide="rotate-ccw"></i> Revertido por ${escapeHtmlAttr(log.revertedByName)} el ${formatFullDateTime(log.revertedAt)}</div>`;
        } else if (canRevert) {
            revertAreaHtml = `
                <div class="history-card-actions">
                    <button type="button" class="btn-revert-action" onclick="revertAuditAction(${log.id})">
                        <i data-lucide="rotate-ccw"></i> Revertir cambio
                    </button>
                </div>`;
        } else if (isStaffUser() && log.reversible && blockedByOwnerHierarchy) {
            revertAreaHtml = `<div class="history-owner-lock"><i data-lucide="lock"></i> Acción del Propietario (Owner) — solo visible, no reversible por moderadores</div>`;
        }

        return `
            <div class="history-entry-card ${meta.cls} ${log.isReverted ? 'is-reverted' : ''}">
                <div class="history-entry-header">
                    <div class="history-entry-badges">
                        <span class="history-type-badge ${meta.cls}">
                            <i data-lucide="${meta.icon}"></i> ${meta.label}
                        </span>
                        ${log.ownerOnly ? '<span class="badge role-badge-owner">Solo Owner</span>' : ''}
                    </div>
                    <span class="history-entry-datetime">
                        <i data-lucide="clock"></i> ${formatFullDateTime(log.createdAt)}
                    </span>
                </div>
                <div class="history-entry-summary">${escapeHtmlAttr(log.summary)}</div>
                <div class="history-entry-actors">
                    <span><strong>Acción por:</strong> ${escapeHtmlAttr(log.actorName)}${log.actorRole ? ` (${escapeHtmlAttr(getRoleDisplayLabel(log.actorRole))})` : ''}</span>
                    ${log.targetLabel ? `<span>&bull; <strong>Ref:</strong> ${escapeHtmlAttr(log.targetLabel)}</span>` : ''}
                </div>
                ${buildHistoryDiffBlockHtml(log)}
                ${revertAreaHtml}
            </div>
        `;
    }).join('');

    if (window.lucide) lucide.createIcons();
}

window.openUserActivityHistory = function (userId, userName = '') {
    const modal = document.getElementById('activity-history-modal');
    if (!modal) return;
    currentHistoryContext = { mode: 'user', userId, userName, category: 'all', q: '' };

    document.getElementById('history-modal-title').textContent = `Historial de ${userName || 'Usuario'}`;
    document.getElementById('history-modal-subtitle').textContent = 'Comentarios, ediciones, borrados, contribuciones y reportes con fecha y hora';

    // Ocultar filtro "Denuncias recibidas" si el propio usuario estándar ve su propio historial
    const recvPill = document.querySelector('#history-category-filters [data-hist-cat="report_received"]');
    if (recvPill) recvPill.classList.toggle('hidden', !isStaffUser());

    document.querySelectorAll('#history-category-filters .history-cat-pill').forEach(p => {
        p.classList.toggle('active', p.getAttribute('data-hist-cat') === 'all');
    });
    const searchEl = document.getElementById('history-search-input');
    if (searchEl) searchEl.value = '';

    modal.classList.remove('hidden');
    loadAndRenderActivityHistory();
    if (window.lucide) lucide.createIcons();
};

window.openMyActivityHistory = function () {
    if (!currentUser) return;
    closeAuthModal();
    openUserActivityHistory(currentUser.id, currentUser.displayName);
};

window.openGlobalAuditModal = function () {
    if (!isStaffUser()) return;
    const modal = document.getElementById('activity-history-modal');
    if (!modal) return;
    currentHistoryContext = { mode: 'global', userId: null, userName: '', category: 'all', q: '' };

    document.getElementById('history-modal-title').textContent = isOwnerUser()
        ? 'Registro Global de Auditoría (Owner)'
        : 'Registro de Auditoría y Moderación';
    document.getElementById('history-modal-subtitle').textContent = 'Todas las acciones reversibles de moderadores, usuarios y cambios en el atlas';

    const recvPill = document.querySelector('#history-category-filters [data-hist-cat="report_received"]');
    if (recvPill) recvPill.classList.remove('hidden');

    document.querySelectorAll('#history-category-filters .history-cat-pill').forEach(p => {
        p.classList.toggle('active', p.getAttribute('data-hist-cat') === 'all');
    });
    const searchEl = document.getElementById('history-search-input');
    if (searchEl) searchEl.value = '';

    modal.classList.remove('hidden');
    loadAndRenderActivityHistory();
    if (window.lucide) lucide.createIcons();
};

window.revertAuditAction = async function (logId) {
    if (!isStaffUser()) return;
    const ok = await askConfirmation({
        title: `¿Revertir acción #${logId}?`,
        message: 'Se restaurará el estado exacto previo al cambio (comentario, canción, estado o sanción) y la reversión también quedará registrada en auditoría.',
        confirmLabel: 'Sí, revertir cambio',
        variant: 'primary'
    });
    if (!ok.confirmed) return;

    const res = await apiRequest(`${API_BASE}/audit/${logId}/revert`, { method: 'POST' });
    if (res && res.success) {
        showMapTopoBadge(res.message || 'Cambio revertido correctamente.', 3200);
        await syncWithBackend();
        if (selectedSongId) loadSongComments(selectedSongId);
        if (currentActiveTab === 'owner') switchOwnerView(currentOwnerView);
        if (currentActiveTab === 'admin') switchAdminView(currentAdminView);
        loadAndRenderActivityHistory();
    } else {
        showMapTopoBadge((res && res.error) || 'No se pudo revertir la acción.', 3500);
    }
};

function initHistoryAndConfirmModals() {
    // Modal de confirmación
    const confirmModal = document.getElementById('confirm-action-modal');
    const btnAccept = document.getElementById('btn-accept-confirm-modal');
    const btnCancel = document.getElementById('btn-cancel-confirm-modal');
    const btnCloseC = document.getElementById('btn-close-confirm-modal');

    const finishConfirm = (confirmed) => {
        if (confirmModal) confirmModal.classList.add('hidden');
        const reasonInput = document.getElementById('confirm-reason-input');
        const reason = reasonInput ? reasonInput.value.trim() : '';
        if (pendingConfirmResolver) {
            const fn = pendingConfirmResolver;
            pendingConfirmResolver = null;
            fn({ confirmed, reason });
        }
    };

    if (btnAccept) btnAccept.addEventListener('click', () => finishConfirm(true));
    if (btnCancel) btnCancel.addEventListener('click', () => finishConfirm(false));
    if (btnCloseC) btnCloseC.addEventListener('click', () => finishConfirm(false));
    if (confirmModal) {
        confirmModal.addEventListener('click', (e) => {
            if (e.target === confirmModal) finishConfirm(false);
        });
    }

    // Modal de historial de actividad
    const histModal = document.getElementById('activity-history-modal');
    const btnCloseH = document.getElementById('btn-close-history-modal');
    const histSearch = document.getElementById('history-search-input');

    const closeHist = () => histModal && histModal.classList.add('hidden');
    if (btnCloseH) btnCloseH.addEventListener('click', closeHist);
    if (histModal) {
        histModal.addEventListener('click', (e) => {
            if (e.target === histModal) closeHist();
        });
    }

    document.querySelectorAll('#history-category-filters .history-cat-pill').forEach(pill => {
        pill.addEventListener('click', () => {
            document.querySelectorAll('#history-category-filters .history-cat-pill').forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            currentHistoryContext.category = pill.getAttribute('data-hist-cat') || 'all';
            loadAndRenderActivityHistory();
        });
    });

    if (histSearch) {
        histSearch.addEventListener('input', () => {
            currentHistoryContext.q = histSearch.value.trim();
            loadAndRenderActivityHistory();
        });
    }
}

/* Línea de tiempo musical interactiva (Año de lanzamiento vs Año referenciado) */

const TIMELINE_STORAGE_KEY = 'atlas_timeline_layout_v1';

const timelineState = {
    enabled: false,
    initializedSelection: false,
    mode: 'released', // 'released' | 'referenced' | 'both'
    spanMode: false,
    accumulate: false,
    minYear: 1950,
    maxYear: new Date().getFullYear(),
    singleYear: 1950,
    rangeMin: 1950,
    rangeMax: new Date().getFullYear(),
    playing: false,
    playTimer: null,
    pinned: false,
    width: null,
    posX: null,
    posY: null
};

function parseTimelineInt(val) {
    if (val === null || val === undefined || val === '') return null;
    const n = Number(val);
    return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

function formatSongEpochLabel(song) {
    const eStart = parseTimelineInt(song?.epochStart);
    const eEnd = parseTimelineInt(song?.epochEnd);
    if (eStart !== null && eEnd !== null && eStart !== eEnd) return `${eStart}–${eEnd}`;
    if (eStart !== null) return `${eStart}`;
    if (eEnd !== null) return `${eEnd}`;
    return '?';
}

function getTimelineBounds() {
    const currentYear = new Date().getFullYear();
    const approved = (Array.isArray(songsDatabase) ? songsDatabase : []).filter(s => s.status === 'approved');
    const years = [];
    approved.forEach(s => {
        const ry = parseTimelineInt(s.releaseYear);
        if (ry !== null) years.push(ry);
        if (timelineState.mode !== 'released') {
            const es = parseTimelineInt(s.epochStart);
            const ee = parseTimelineInt(s.epochEnd);
            if (es !== null) years.push(es);
            if (ee !== null) years.push(ee);
        }
    });
    const minYear = years.length > 0 ? Math.min(...years) : 1950;
    const maxYear = Math.max(currentYear, years.length > 0 ? Math.max(...years) : currentYear);
    return {
        minYear,
        maxYear: Math.max(minYear + 1, maxYear)
    };
}

function getActiveTimelineWindow() {
    if (timelineState.spanMode) {
        return {
            start: Math.min(timelineState.rangeMin, timelineState.rangeMax),
            end: Math.max(timelineState.rangeMin, timelineState.rangeMax)
        };
    }
    if (timelineState.accumulate) {
        return {
            start: timelineState.minYear,
            end: timelineState.singleYear
        };
    }
    return {
        start: timelineState.singleYear,
        end: timelineState.singleYear
    };
}

function evaluateSongTimelineMatch(song) {
    const { start, end } = getActiveTimelineWindow();
    const ry = parseTimelineInt(song?.releaseYear);
    const matchesRelease = (ry !== null && ry >= start && ry <= end);

    const esRaw = parseTimelineInt(song?.epochStart);
    const eeRaw = parseTimelineInt(song?.epochEnd);
    let matchesReferenced = false;
    if (esRaw !== null || eeRaw !== null) {
        const a = Math.min(esRaw ?? eeRaw, eeRaw ?? esRaw);
        const b = Math.max(esRaw ?? eeRaw, eeRaw ?? esRaw);
        matchesReferenced = (a <= end && b >= start);
    }

    if (timelineState.mode === 'released') {
        return matchesRelease ? { matched: true, kind: 'released' } : { matched: false, kind: null };
    }
    if (timelineState.mode === 'referenced') {
        return matchesReferenced ? { matched: true, kind: 'referenced' } : { matched: false, kind: null };
    }
    if (matchesRelease && matchesReferenced) {
        return { matched: true, kind: 'both' };
    }
    if (matchesRelease) {
        return { matched: true, kind: 'released' };
    }
    if (matchesReferenced) {
        return { matched: true, kind: 'referenced' };
    }
    return { matched: false, kind: null };
}

function songMatchesTimeline(song) {
    if (!timelineState.enabled) return true;
    return evaluateSongTimelineMatch(song).matched;
}

function stopTimelinePlayback() {
    if (timelineState.playTimer) {
        clearInterval(timelineState.playTimer);
        timelineState.playTimer = null;
    }
    timelineState.playing = false;
    const playBtn = document.getElementById('timeline-play-btn');
    if (playBtn) {
        playBtn.classList.remove('active');
        playBtn.innerHTML = '<i data-lucide="play"></i>';
        if (window.lucide) lucide.createIcons();
    }
}

function refreshTimelineStatusUI(matchCountOverride = null) {
    const pill = document.getElementById('timeline-active-pill');
    const countEl = document.getElementById('timeline-match-count');
    const syncNote = document.getElementById('timeline-filter-sync-note');
    const modeLabelEl = document.getElementById('timeline-mode-label');

    if (pill) {
        if (timelineState.spanMode) {
            const a = Math.min(timelineState.rangeMin, timelineState.rangeMax);
            const b = Math.max(timelineState.rangeMin, timelineState.rangeMax);
            pill.textContent = a === b ? `${a}` : `${a} – ${b}`;
        } else if (timelineState.accumulate) {
            pill.textContent = `${timelineState.minYear} → ${timelineState.singleYear}`;
        } else {
            pill.textContent = `${timelineState.singleYear}`;
        }
    }

    if (countEl) {
        const count = Number.isFinite(matchCountOverride) ? matchCountOverride : getFilteredApprovedSongs().length;
        const unit = count === 1
            ? _tr('timeline_song_singular', 'canción')
            : _tr('timeline_song_plural', 'canciones');
        countEl.textContent = `${count} ${unit}`;
    }

    if (syncNote) {
        const showSync = timelineState.enabled && hasAnyYearFilter();
        syncNote.textContent = _tr('timeline_year_sync_note', 'El filtro superior de Año queda pausado mientras usas la línea de tiempo.');
        syncNote.classList.toggle('hidden', !showSync);
    }

    if (modeLabelEl) {
        const keyMap = {
            released: 'timeline_mode_released',
            referenced: 'timeline_mode_referenced',
            both: 'timeline_mode_both'
        };
        const fallbackMap = {
            released: 'Lanzada en:',
            referenced: 'Referencia el año:',
            both: 'Ambas'
        };
        const modeKey = keyMap[timelineState.mode] || 'timeline_mode_released';
        modeLabelEl.setAttribute('data-i18n', modeKey);
        modeLabelEl.textContent = _tr(modeKey, fallbackMap[timelineState.mode] || 'Lanzada en:');
    }
}

function updateTimelineSliderVisuals() {
    const minLbl = document.getElementById('timeline-min-label');
    const maxLbl = document.getElementById('timeline-max-label');
    const fillEl = document.getElementById('timeline-track-fill');
    const singleEl = document.getElementById('timeline-single-slider');
    const rMinEl = document.getElementById('timeline-range-min');
    const rMaxEl = document.getElementById('timeline-range-max');
    const accWrap = document.getElementById('timeline-accumulate-wrap');
    const accCheck = document.getElementById('timeline-check-accumulate');

    const { minYear, maxYear } = timelineState;
    const span = Math.max(1, maxYear - minYear);

    if (minLbl) minLbl.textContent = `${minYear}`;
    if (maxLbl) maxLbl.textContent = `${maxYear}`;

    [singleEl, rMinEl, rMaxEl].forEach(inp => {
        if (!inp) return;
        inp.min = String(minYear);
        inp.max = String(maxYear);
    });

    if (singleEl) {
        singleEl.value = String(timelineState.singleYear);
        singleEl.classList.toggle('hidden', timelineState.spanMode);
    }
    if (rMinEl && rMaxEl) {
        rMinEl.value = String(timelineState.rangeMin);
        rMaxEl.value = String(timelineState.rangeMax);
        rMinEl.classList.toggle('hidden', !timelineState.spanMode);
        rMaxEl.classList.toggle('hidden', !timelineState.spanMode);
        rMinEl.style.zIndex = timelineState.rangeMin >= maxYear - 1 ? '5' : '3';
        rMaxEl.style.zIndex = '4';
    }

    if (fillEl) {
        if (timelineState.spanMode) {
            const a = Math.min(timelineState.rangeMin, timelineState.rangeMax);
            const b = Math.max(timelineState.rangeMin, timelineState.rangeMax);
            const leftPct = ((a - minYear) / span) * 100;
            const widthPct = ((b - a) / span) * 100;
            fillEl.style.left = `${leftPct}%`;
            fillEl.style.width = `${Math.max(0, widthPct)}%`;
        } else {
            const pct = ((timelineState.singleYear - minYear) / span) * 100;
            fillEl.style.left = '0%';
            fillEl.style.width = `${Math.max(0, Math.min(100, pct))}%`;
        }
    }

    if (accCheck) accCheck.disabled = timelineState.spanMode;
    if (accWrap) accWrap.classList.toggle('is-disabled', timelineState.spanMode);

    document.querySelectorAll('.timeline-mode-option').forEach(btn => {
        const isCurrent = btn.dataset.timelineMode === timelineState.mode;
        btn.classList.toggle('active', isCurrent);
        btn.setAttribute('aria-checked', isCurrent ? 'true' : 'false');
    });
}

function refreshTimelineBoundsAndUI(reapplyFilters = true) {
    const bounds = getTimelineBounds();
    timelineState.minYear = bounds.minYear;
    timelineState.maxYear = bounds.maxYear;

    if (!timelineState.initializedSelection) {
        timelineState.singleYear = bounds.minYear;
        timelineState.rangeMin = bounds.minYear;
        timelineState.rangeMax = bounds.maxYear;
        timelineState.initializedSelection = true;
    } else {
        timelineState.singleYear = Math.min(bounds.maxYear, Math.max(bounds.minYear, timelineState.singleYear));
        timelineState.rangeMin = Math.min(bounds.maxYear, Math.max(bounds.minYear, timelineState.rangeMin));
        timelineState.rangeMax = Math.min(bounds.maxYear, Math.max(bounds.minYear, timelineState.rangeMax));
    }

    updateTimelineSliderVisuals();
    refreshTimelineStatusUI();
    if (reapplyFilters && timelineState.enabled) {
        applyActiveSearchFilters({ fitOverview: false });
    }
}

window.refreshTimelineUI = function () {
    updateTimelineSliderVisuals();
    refreshTimelineStatusUI();
};

function initTimelineFeature() {
    const toggleBtn = document.getElementById('floating-btn-timeline');
    const popover = document.getElementById('timeline-popover');
    const closeBtn = document.getElementById('timeline-close-btn');
    const pinBtn = document.getElementById('timeline-pin-btn');
    const resetPosBtn = document.getElementById('timeline-reset-pos-btn');
    const dragHandle = document.getElementById('timeline-drag-handle');
    const resizeHandle = document.getElementById('timeline-resize-handle');
    const helpBtn = document.getElementById('timeline-help-btn');
    const helpBox = document.getElementById('timeline-help-box');
    const playBtn = document.getElementById('timeline-play-btn');
    const singleEl = document.getElementById('timeline-single-slider');
    const rMinEl = document.getElementById('timeline-range-min');
    const rMaxEl = document.getElementById('timeline-range-max');
    const spanCheck = document.getElementById('timeline-check-span');
    const accCheck = document.getElementById('timeline-check-accumulate');
    const modeDropdown = document.getElementById('timeline-mode-dropdown');
    const modeTrigger = document.getElementById('timeline-mode-trigger');
    const modeMenu = document.getElementById('timeline-mode-menu');

    if (!toggleBtn || !popover) return;

    const saveTimelineLayout = () => {
        try {
            localStorage.setItem(TIMELINE_STORAGE_KEY, JSON.stringify({
                pinned: timelineState.pinned,
                enabled: timelineState.pinned ? timelineState.enabled : false,
                mode: timelineState.mode,
                spanMode: timelineState.spanMode,
                accumulate: timelineState.accumulate,
                singleYear: timelineState.singleYear,
                rangeMin: timelineState.rangeMin,
                rangeMax: timelineState.rangeMax,
                width: timelineState.width,
                posX: timelineState.posX,
                posY: timelineState.posY
            }));
        } catch (_err) {
            // Ignora fallo de almacenamiento local si el navegador restringe cuota
        }
    };

    const clampTimelineBoxToViewport = () => {
        if (window.innerWidth <= 720) {
            popover.classList.remove('is-moved');
            popover.style.left = '';
            popover.style.top = '';
            popover.style.width = '';
            popover.style.maxWidth = '';
            return;
        }
        const mapArea = document.querySelector('.main-map-area');
        const boundsRect = mapArea ? mapArea.getBoundingClientRect() : { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight, width: window.innerWidth };
        const availRight = Math.max(240, Math.round(boundsRect.width - 82));
        const hasMoved = (timelineState.posX !== null && timelineState.posY !== null);
        const maxW = Math.min(780, hasMoved ? Math.max(264, Math.round(boundsRect.width - 36)) : availRight);
        const minW = Math.min(330, maxW);

        popover.style.maxWidth = `${maxW}px`;
        if (timelineState.width !== null) {
            timelineState.width = Math.max(minW, Math.min(maxW, Math.round(timelineState.width)));
            popover.style.width = `${timelineState.width}px`;
        } else {
            popover.style.width = '';
        }

        popover.classList.toggle('is-moved', hasMoved);
        if (hasMoved) {
            const boxRect = popover.getBoundingClientRect();
            const w = boxRect.width || timelineState.width || 472;
            const h = boxRect.height || 200;
            const minX = Math.max(12, Math.round(boundsRect.left + 12));
            const maxX = Math.max(minX, Math.round(window.innerWidth - w - 16));
            const minY = Math.max(12, Math.round(boundsRect.top + 12));
            const maxY = Math.max(minY, Math.round(window.innerHeight - h - 16));
            timelineState.posX = Math.max(minX, Math.min(maxX, Math.round(timelineState.posX)));
            timelineState.posY = Math.max(minY, Math.min(maxY, Math.round(timelineState.posY)));
            popover.style.left = `${timelineState.posX}px`;
            popover.style.top = `${timelineState.posY}px`;
        } else {
            popover.style.left = '';
            popover.style.top = '';
        }

        if (resetPosBtn) {
            resetPosBtn.classList.toggle('hidden', !hasMoved);
        }
    };

    const syncPinAndLayoutUI = () => {
        popover.classList.toggle('is-pinned', timelineState.pinned);
        if (pinBtn) {
            pinBtn.classList.toggle('active', timelineState.pinned);
            pinBtn.setAttribute('aria-pressed', timelineState.pinned ? 'true' : 'false');
        }
        clampTimelineBoxToViewport();
    };

    try {
        const rawSaved = localStorage.getItem(TIMELINE_STORAGE_KEY);
        if (rawSaved) {
            const saved = JSON.parse(rawSaved);
            if (saved && typeof saved === 'object') {
                if (typeof saved.width === 'number' && Number.isFinite(saved.width)) timelineState.width = saved.width;
                if (typeof saved.posX === 'number' && typeof saved.posY === 'number') {
                    timelineState.posX = saved.posX;
                    timelineState.posY = saved.posY;
                }
                if (['released', 'referenced', 'both'].includes(saved.mode)) timelineState.mode = saved.mode;
                if (typeof saved.spanMode === 'boolean') timelineState.spanMode = saved.spanMode;
                if (typeof saved.accumulate === 'boolean') timelineState.accumulate = saved.accumulate;
                if (typeof saved.pinned === 'boolean') timelineState.pinned = saved.pinned;
                if (typeof saved.singleYear === 'number') timelineState.singleYear = saved.singleYear;
                if (typeof saved.rangeMin === 'number') timelineState.rangeMin = saved.rangeMin;
                if (typeof saved.rangeMax === 'number') timelineState.rangeMax = saved.rangeMax;
                if (timelineState.pinned && saved.enabled) timelineState.enabled = true;
                if (typeof saved.singleYear === 'number' || typeof saved.rangeMin === 'number') {
                    timelineState.initializedSelection = true;
                }
            }
        }
    } catch (_err) {
        // Ignora estado corrupto en localStorage
    }

    if (spanCheck) spanCheck.checked = timelineState.spanMode;
    if (accCheck) accCheck.checked = timelineState.accumulate;

    refreshTimelineBoundsAndUI(false);

    const setTimelineEnabled = (active) => {
        timelineState.enabled = Boolean(active);
        if (!timelineState.enabled) {
            stopTimelinePlayback();
            if (modeMenu) modeMenu.classList.add('hidden');
            if (modeTrigger) modeTrigger.setAttribute('aria-expanded', 'false');
        } else {
            refreshTimelineBoundsAndUI(false);
        }
        toggleBtn.classList.toggle('active', timelineState.enabled);
        toggleBtn.setAttribute('aria-expanded', timelineState.enabled ? 'true' : 'false');
        popover.classList.toggle('hidden', !timelineState.enabled);
        syncPinAndLayoutUI();
        saveTimelineLayout();
        applyActiveSearchFilters({ fitOverview: false });
        if (window.lucide) lucide.createIcons();
    };

    if (timelineState.enabled) {
        toggleBtn.classList.add('active');
        toggleBtn.setAttribute('aria-expanded', 'true');
        popover.classList.remove('hidden');
    }
    syncPinAndLayoutUI();

    toggleBtn.addEventListener('click', () => {
        if (timelineState.enabled && timelineState.pinned) {
            popover.animate(
                [{ transform: 'scale(1)' }, { transform: 'scale(1.02)' }, { transform: 'scale(1)' }],
                { duration: 220, easing: 'ease-out' }
            );
            return;
        }
        setTimelineEnabled(!timelineState.enabled);
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            timelineState.pinned = false;
            syncPinAndLayoutUI();
            setTimelineEnabled(false);
        });
    }

    if (pinBtn) {
        pinBtn.addEventListener('click', () => {
            timelineState.pinned = !timelineState.pinned;
            syncPinAndLayoutUI();
            saveTimelineLayout();
            if (window.lucide) lucide.createIcons();
        });
    }

    if (resetPosBtn) {
        resetPosBtn.addEventListener('click', () => {
            timelineState.posX = null;
            timelineState.posY = null;
            syncPinAndLayoutUI();
            saveTimelineLayout();
        });
    }

    if (dragHandle) {
        let draggingBox = false;
        let dragOffsetX = 0;
        let dragOffsetY = 0;

        dragHandle.addEventListener('pointerdown', (e) => {
            if (timelineState.pinned || window.innerWidth <= 720) return;
            if (e.target.closest('button, input, label, select, a, .timeline-header-actions')) return;
            const rect = popover.getBoundingClientRect();
            draggingBox = true;
            timelineState.posX = rect.left;
            timelineState.posY = rect.top;
            dragOffsetX = e.clientX - rect.left;
            dragOffsetY = e.clientY - rect.top;
            popover.classList.add('is-moved', 'is-dragging');
            clampTimelineBoxToViewport();
            if (dragHandle.setPointerCapture) {
                try { dragHandle.setPointerCapture(e.pointerId); } catch (_e) {}
            }
            e.preventDefault();
        });

        window.addEventListener('pointermove', (e) => {
            if (!draggingBox) return;
            timelineState.posX = e.clientX - dragOffsetX;
            timelineState.posY = e.clientY - dragOffsetY;
            clampTimelineBoxToViewport();
        });

        window.addEventListener('pointerup', () => {
            if (!draggingBox) return;
            draggingBox = false;
            popover.classList.remove('is-dragging');
            saveTimelineLayout();
        });
    }

    if (resizeHandle) {
        let resizingBox = false;
        let resizeStartX = 0;
        let resizeStartW = 472;
        let resizeIsMoved = false;

        resizeHandle.addEventListener('pointerdown', (e) => {
            if (timelineState.pinned || window.innerWidth <= 720) return;
            resizingBox = true;
            resizeStartX = e.clientX;
            resizeStartW = popover.getBoundingClientRect().width;
            resizeIsMoved = popover.classList.contains('is-moved');
            popover.classList.add('is-dragging');
            if (resizeHandle.setPointerCapture) {
                try { resizeHandle.setPointerCapture(e.pointerId); } catch (_e) {}
            }
            e.preventDefault();
            e.stopPropagation();
        });

        window.addEventListener('pointermove', (e) => {
            if (!resizingBox) return;
            const dx = resizeIsMoved ? (e.clientX - resizeStartX) : (resizeStartX - e.clientX);
            timelineState.width = resizeStartW + dx;
            clampTimelineBoxToViewport();
        });

        window.addEventListener('pointerup', () => {
            if (!resizingBox) return;
            resizingBox = false;
            popover.classList.remove('is-dragging');
            saveTimelineLayout();
        });
    }

    window.addEventListener('resize', clampTimelineBoxToViewport);

    if (helpBtn && helpBox) {
        helpBtn.addEventListener('click', () => {
            const willOpen = helpBox.classList.contains('hidden');
            helpBox.classList.toggle('hidden', !willOpen);
            helpBtn.classList.toggle('active', willOpen);
            helpBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
            clampTimelineBoxToViewport();
        });
    }

    if (singleEl) {
        singleEl.addEventListener('input', () => {
            timelineState.singleYear = parseInt(singleEl.value, 10);
            updateTimelineSliderVisuals();
            applyActiveSearchFilters({ fitOverview: false });
            saveTimelineLayout();
        });
    }

    if (rMinEl) {
        rMinEl.addEventListener('input', () => {
            const val = parseInt(rMinEl.value, 10);
            timelineState.rangeMin = Math.min(val, timelineState.rangeMax);
            rMinEl.value = String(timelineState.rangeMin);
            updateTimelineSliderVisuals();
            applyActiveSearchFilters({ fitOverview: false });
            saveTimelineLayout();
        });
    }

    if (rMaxEl) {
        rMaxEl.addEventListener('input', () => {
            const val = parseInt(rMaxEl.value, 10);
            timelineState.rangeMax = Math.max(val, timelineState.rangeMin);
            rMaxEl.value = String(timelineState.rangeMax);
            updateTimelineSliderVisuals();
            applyActiveSearchFilters({ fitOverview: false });
            saveTimelineLayout();
        });
    }

    if (spanCheck) {
        spanCheck.addEventListener('change', () => {
            timelineState.spanMode = spanCheck.checked;
            if (timelineState.spanMode && timelineState.rangeMin === timelineState.rangeMax) {
                timelineState.rangeMin = timelineState.minYear;
                timelineState.rangeMax = Math.max(timelineState.singleYear, timelineState.minYear + 1);
            }
            updateTimelineSliderVisuals();
            applyActiveSearchFilters({ fitOverview: false });
            saveTimelineLayout();
        });
    }

    if (accCheck) {
        accCheck.addEventListener('change', () => {
            timelineState.accumulate = accCheck.checked;
            updateTimelineSliderVisuals();
            applyActiveSearchFilters({ fitOverview: false });
            saveTimelineLayout();
        });
    }

    if (modeTrigger && modeMenu) {
        modeTrigger.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = !modeMenu.classList.contains('hidden');
            modeMenu.classList.toggle('hidden', isOpen);
            modeTrigger.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
            if (!isOpen) {
                modeMenu.classList.remove('align-right');
                const trigRect = modeTrigger.getBoundingClientRect();
                const menuWidth = modeMenu.offsetWidth || 200;
                const popRect = popover.getBoundingClientRect();
                const rightLimit = Math.min(popRect.right, window.innerWidth - 12);
                const leftLimit = Math.max(popRect.left, 12);
                const overflowsRight = trigRect.left + menuWidth > rightLimit;
                const fitsAlignedRight = trigRect.right - menuWidth >= leftLimit;
                if (overflowsRight && fitsAlignedRight) {
                    modeMenu.classList.add('align-right');
                }
            }
        });

        modeMenu.querySelectorAll('.timeline-mode-option').forEach(opt => {
            opt.addEventListener('click', () => {
                const nextMode = opt.dataset.timelineMode || 'released';
                timelineState.mode = nextMode;
                modeMenu.classList.add('hidden');
                modeTrigger.setAttribute('aria-expanded', 'false');
                refreshTimelineBoundsAndUI(true);
                saveTimelineLayout();
            });
        });

        document.addEventListener('click', (e) => {
            if (modeDropdown && !modeDropdown.contains(e.target)) {
                modeMenu.classList.add('hidden');
                modeTrigger.setAttribute('aria-expanded', 'false');
            }
        });
    }

    if (playBtn) {
        playBtn.addEventListener('click', () => {
            if (timelineState.playing) {
                stopTimelinePlayback();
                return;
            }
            if (!timelineState.enabled) {
                setTimelineEnabled(true);
            }
            if (!timelineState.spanMode && timelineState.singleYear >= timelineState.maxYear) {
                timelineState.singleYear = timelineState.minYear;
            } else if (timelineState.spanMode && timelineState.rangeMax >= timelineState.maxYear) {
                timelineState.rangeMax = timelineState.rangeMin;
            }
            timelineState.playing = true;
            playBtn.classList.add('active');
            playBtn.innerHTML = '<i data-lucide="pause"></i>';
            if (window.lucide) lucide.createIcons();

            timelineState.playTimer = setInterval(() => {
                if (timelineState.spanMode) {
                    if (timelineState.rangeMax >= timelineState.maxYear) {
                        stopTimelinePlayback();
                        saveTimelineLayout();
                        return;
                    }
                    timelineState.rangeMax += 1;
                } else {
                    if (timelineState.singleYear >= timelineState.maxYear) {
                        stopTimelinePlayback();
                        saveTimelineLayout();
                        return;
                    }
                    timelineState.singleYear += 1;
                }
                updateTimelineSliderVisuals();
                applyActiveSearchFilters({ fitOverview: false });
            }, 500);
        });
    }

    const mapAreaNode = document.querySelector('.main-map-area');
    if (mapAreaNode && typeof ResizeObserver === 'function') {
        const ro = new ResizeObserver(() => {
            if (!popover.classList.contains('hidden')) {
                clampTimelineBoxToViewport();
            }
        });
        ro.observe(mapAreaNode);
    }
    window.addEventListener('resize', () => {
        if (!popover.classList.contains('hidden')) {
            clampTimelineBoxToViewport();
        }
    });
}

/* Arranque de la Aplicación */

async function startApp() {
    if (window._atlasAppStarted) return;
    window._atlasAppStarted = true;

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        lucide.createIcons();
    }

    initLeafletMap();
    initNavigation();
    initSearchFeature();
    initTimelineFeature();
    initMapLocationSearch();
    initSubmissionForm();
    if (typeof window.initTaxonomyUI === 'function') {
        window.initTaxonomyUI();
    }
    if (typeof window.initPreferencesAndProfileUI === 'function') {
        window.initPreferencesAndProfileUI();
    }
    initAdminFilterBar();
    initTerrainFeature();
    renderTerrainPresets();
    initReportModal();
    initHelpModal();
    initAuthSystem();
    initEditSongModal();
    initOwnerPanel();
    initHistoryAndConfirmModals();

    // Restaurar sesión y aplicar permisos antes de sincronizar con el backend
    await restoreAuthSession();
    applyRoleUI();

    // Sincronizar datos con el backend REST
    await syncWithBackend();

    if (typeof window.applyUiTranslations === 'function') {
        window.applyUiTranslations();
    }
    applyActiveSearchFilters({ fitOverview: false });

    if (typeof window.initWelcomeAndWorkspaceUI === 'function') {
        window.initWelcomeAndWorkspaceUI();
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
} else {
    startApp();
}
