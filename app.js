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

let songsDatabase = getStoredSongs();
let selectedSongId = null;
let currentActiveTab = 'search';
let currentSearchQuery = '';
let activeCategoryFilters = {
    genre: '',
    subgenre: '',
    artist: '',
    biome: '',
    country: '',
    climate: '',
    language: ''
};
let activeYearFrom = null;
let activeYearTo = null;
let activeYearUnknownOnly = false;
let activeFilterPopoverKey = null;
const lyricsTranslationCache = new Map();
let isLegendPinned = false;
let isLegendMinimized = true;
let savedLegendExpandedSize = { width: '', height: '' };
const savedMapMode = localStorage.getItem('atlas_map_mode');
let currentMapMode = (savedMapMode && savedMapMode !== 'dark') ? savedMapMode : 'terrain';
let previousNonTerrainMode = (currentMapMode !== 'terrain') ? currentMapMode : 'roadmap';
let activeSongViewState = 'overview';
let currentAdminFilter = 'pending';
let topoBadgeTimeout = null;

// Leaflet y Capas
let map = null;
let currentBaseLayer = null;
const tileLayers = {};
const markersMap = new Map();
const geometriesMap = new Map();
let pointedLocationMarker = null;

// Capa de Biomas GeoJSON (Global WWF / RESOLVE 2017)
let biomesGeoJsonLayer = null;
let biomesCanvasRenderer = null;
let biomesFeaturesData = [];
let biomesCatalogList = [];
const biomesCatalogMap = new Map();
let activeBiomeHighlightIds = new Set();
let searchHighlightedBiomeIds = new Set();
let isBiomesLayerActive = false;

// Coordenadas interactivas temporales para formularios
let tempShapeCoordinates = [];
let tempDraftLayer = null;

const TILE_PROVIDERS = {
    terrain: {
        url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
        options: {
            maxZoom: 17,
            attribution: 'Topografía: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (&copy; <a href="https://openstreetmap.org/copyright">OSM</a>)'
        }
    },
    hybrid: {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        options: {
            maxZoom: 19,
            attribution: 'Satélite &copy; Esri'
        }
    },
    roadmap: {
        url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        options: {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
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

    tileLayers.terrain = L.tileLayer(TILE_PROVIDERS.terrain.url, TILE_PROVIDERS.terrain.options);
    tileLayers.hybrid = L.tileLayer(TILE_PROVIDERS.hybrid.url, TILE_PROVIDERS.hybrid.options);
    tileLayers.roadmap = L.tileLayer(TILE_PROVIDERS.roadmap.url, TILE_PROVIDERS.roadmap.options);

    setMapVisualMode(currentMapMode, false);

    // Cargar capa de Biomas mundiales / latinoamericanos
    loadBiomesLayer();

    map.on('click', (e) => {
        const lat = parseFloat(e.latlng.lat.toFixed(4));
        const lng = parseFloat(e.latlng.lng.toFixed(4));

        if (currentActiveTab === 'map') {
            reverseGeocodePoint(lat, lng, (placeName) => {
                pointLocationOnMap(lat, lng, placeName);
            });
        } else if (currentActiveTab === 'submit') {
            handleMapClickInSubmission(lat, lng);
        }
    });

    renderMapMarkers();
    pointLocationOnMap(-13.1631, -72.5450, "Cusco / Machu Picchu, Perú");

    setTimeout(() => {
        if (map) map.invalidateSize();
    }, 250);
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
}

/* Capa de biomas y ecorregiones */

function getBiomeMetaForFeature(feature) {
    const p = (feature && feature.properties) || {};
    if (p.biomeId && biomesCatalogMap.has(p.biomeId)) {
        return biomesCatalogMap.get(p.biomeId);
    }
    return {
        id: p.biomeId || 'unknown',
        name: p.name || 'Bioma',
        color: p.color || '#6C5CE7',
        climate: p.climate || 'Variable',
        altitude: p.altitude || 'Diversa',
        acoustic: p.acoustic || 'Paisaje sonoro regional.',
        instruments: p.instruments || 'Instrumentos tradicionales',
        musicalTradition: p.musical_tradition || 'Tradición musical regional'
    };
}

function getEffectiveHighlightedBiomeIds() {
    if (searchHighlightedBiomeIds.size > 0) {
        return searchHighlightedBiomeIds;
    }
    if (activeBiomeHighlightIds.size > 0) {
        return activeBiomeHighlightIds;
    }
    return null;
}

function isBiomeFeatureVisible(feature) {
    const highlighted = getEffectiveHighlightedBiomeIds();
    if (!highlighted) return true;
    const meta = getBiomeMetaForFeature(feature);
    return highlighted.has(meta.id);
}

function getBiomeFeatureStyle(feature) {
    const meta = getBiomeMetaForFeature(feature);
    const highlighted = getEffectiveHighlightedBiomeIds();

    if (highlighted) {
        if (highlighted.has(meta.id)) {
            return {
                color: '#FFFFFF',
                weight: 1.4,
                opacity: 0.92,
                fillColor: meta.color,
                fillOpacity: 0.56
            };
        }
        return {
            color: 'transparent',
            weight: 0,
            opacity: 0,
            fillColor: meta.color,
            fillOpacity: 0
        };
    }

    return {
        color: meta.color,
        weight: 0.8,
        opacity: 0.72,
        fillColor: meta.color,
        fillOpacity: 0.34
    };
}

function refreshBiomeStyles() {
    if (!biomesGeoJsonLayer) return;
    biomesGeoJsonLayer.setStyle(getBiomeFeatureStyle);
}

function syncBiomesLegendUI() {
    const highlighted = getEffectiveHighlightedBiomeIds();
    const listEl = document.getElementById('biomes-legend-list');
    if (listEl) {
        listEl.querySelectorAll('.biome-legend-chip').forEach(chip => {
            const bid = chip.getAttribute('data-biome-id');
            chip.classList.toggle('active', Boolean(highlighted && highlighted.has(bid)));
        });
    }

    const resetBtn = document.getElementById('btn-reset-biome-highlight');
    if (resetBtn) {
        resetBtn.classList.toggle('hidden', !highlighted);
        if (highlighted) {
            resetBtn.textContent = highlighted.size > 1 ? `Todos (${highlighted.size})` : 'Todos';
        }
    }

    const bubbleCount = document.getElementById('biomes-bubble-count');
    if (bubbleCount) {
        const count = highlighted ? highlighted.size : 0;
        bubbleCount.textContent = String(count);
        bubbleCount.classList.toggle('hidden', count === 0);
    }
}

function syncBiomesLayerVisibility() {
    if (!map || !biomesGeoJsonLayer) return;

    const shouldShowLayer = isBiomesLayerActive || searchHighlightedBiomeIds.size > 0;

    if (shouldShowLayer) {
        if (!map.hasLayer(biomesGeoJsonLayer)) {
            biomesGeoJsonLayer.addTo(map);
        }
        refreshBiomeStyles();
    } else {
        if (map.hasLayer(biomesGeoJsonLayer)) {
            map.removeLayer(biomesGeoJsonLayer);
        }
    }

    syncBiomesLegendUI();
}

async function loadBiomesLayer() {
    let geojsonData = null;
    const response = await apiRequest(`${API_BASE}/biomes?v=20261201-ice`);
    if (response && response.features) {
        geojsonData = response;
    } else {
        try {
            const fallbackRes = await fetch('biomes.json?v=20261201-ice');
            if (fallbackRes.ok) geojsonData = await fallbackRes.json();
        } catch (e) {
            console.warn("No se pudo cargar biomes.json localmente:", e);
        }
    }

    if (!geojsonData || !geojsonData.features) return;
    biomesFeaturesData = geojsonData.features;

    biomesCatalogMap.clear();
    biomesCatalogList = Array.isArray(geojsonData.biomeCatalog) ? geojsonData.biomeCatalog : [];
    biomesCatalogList.forEach(item => biomesCatalogMap.set(item.id, item));

    biomesCanvasRenderer = L.canvas({ padding: 0.5 });

    biomesGeoJsonLayer = L.geoJSON(geojsonData, {
        renderer: biomesCanvasRenderer,
        style: getBiomeFeatureStyle,
        onEachFeature: (feature, layer) => {
            const p = feature.properties || {};
            const meta = getBiomeMetaForFeature(feature);
            const ecoName = p.eco || p.name || meta.name;
            const realmLabel = p.realm ? `<span style="color:#9BA4B4;">${p.realm}</span>` : '';

            layer.bindTooltip(`
                <div style="font-family:'Outfit',sans-serif; font-size:0.78rem; line-height:1.35; max-width:250px;">
                    <strong style="color:${meta.color};">${meta.name}</strong><br>
                    <span><strong>Ecorregión:</strong> ${ecoName}</span><br>
                    ${realmLabel}
                </div>
            `, { sticky: true, opacity: 0.96 });

            layer.on({
                mouseover: (e) => {
                    if (!isBiomeFeatureVisible(feature)) {
                        e.target.closeTooltip();
                        return;
                    }
                    const l = e.target;
                    l.setStyle({ fillOpacity: 0.66, weight: 2, color: '#FFFFFF' });
                },
                mouseout: (e) => {
                    const l = e.target;
                    l.setStyle(getBiomeFeatureStyle(feature));
                },
                click: (e) => {
                    if (!isBiomeFeatureVisible(feature)) return;
                    L.DomEvent.stopPropagation(e);
                    if (map) {
                        map.fitBounds(layer.getBounds(), { padding: [40, 40], maxZoom: 7 });
                    }
                    updateTerrainInsightCard(
                        `${ecoName}`,
                        `${meta.name} | Clima: ${meta.climate}`,
                        `${meta.acoustic} Tradiciones musicales: ${meta.musicalTradition}`,
                        p.realm || meta.name,
                        meta.instruments
                    );
                    showMapTopoBadge(`Bioma: ${meta.name} (${ecoName})`);
                }
            });
        }
    });

    populateBiomesLegend(biomesCatalogList);
    syncSearchBiomeHighlight();
}

function toggleBiomesLayer(forceState = null) {
    if (!map || !biomesGeoJsonLayer) return;

    if (forceState !== null) {
        isBiomesLayerActive = forceState;
    } else {
        isBiomesLayerActive = !isBiomesLayerActive;
    }

    const floatingBtn = document.getElementById('floating-btn-biomes');
    const floatingBiomesText = document.getElementById('floating-biomes-text');
    const legendEl = document.getElementById('biomes-legend');

    if (isBiomesLayerActive) {
        if (floatingBtn) floatingBtn.classList.add('active');
        if (floatingBiomesText) floatingBiomesText.textContent = 'Capa de Biomas (Activa)';
        if (legendEl) {
            if (!isLegendPinned) {
                positionBiomesLegendBelowTopo(legendEl);
            }
            legendEl.classList.remove('hidden');
            setBiomesLegendMinimized(true);
        }
        syncBiomesLayerVisibility();
        const highlighted = getEffectiveHighlightedBiomeIds();
        if (highlighted && highlighted.size > 0) {
            showMapTopoBadge("Capa de Biomas activa — abre la burbuja de Biomas debajo de Relieve");
        } else {
            showMapTopoBadge("Capa de Biomas activa — burbuja móvil disponible debajo de Relieve");
        }
    } else {
        if (floatingBtn) floatingBtn.classList.remove('active');
        if (floatingBiomesText) floatingBiomesText.textContent = 'Capa de Biomas';
        if (legendEl) {
            legendEl.classList.add('hidden');
            setBiomesLegendMinimized(true);
        }
        syncBiomesLayerVisibility();
    }
}

function setActiveBiomeHighlight(biomeId) {
    if (biomeId === null) {
        activeBiomeHighlightIds.clear();
        searchHighlightedBiomeIds.clear();
        if (activeCategoryFilters.biome) {
            activeCategoryFilters.biome = '';
            updateAdvancedFiltersBadgeAndChips();
        }
        if (currentSearchQuery && detectBiomeIdsFromQuery(currentSearchQuery).size > 0) {
            clearSearchQueryUI();
        }
        applyActiveSearchFilters();
        showMapTopoBadge("Mostrando los 15 biomas globales (821 ecorregiones)");
        return;
    }

    // Si había biomas resaltados desde el buscador, pasarlos a la selección múltiple de la leyenda antes de alternar
    if (searchHighlightedBiomeIds.size > 0) {
        searchHighlightedBiomeIds.forEach(id => activeBiomeHighlightIds.add(id));
        searchHighlightedBiomeIds.clear();
    }

    const willActivate = !activeBiomeHighlightIds.has(biomeId);
    if (willActivate) {
        activeBiomeHighlightIds.add(biomeId);
    } else {
        activeBiomeHighlightIds.delete(biomeId);
    }

    if (willActivate) {
        if (activeCategoryFilters.biome && !detectBiomeIdsFromQuery(activeCategoryFilters.biome).has(biomeId)) {
            activeCategoryFilters.biome = '';
            updateAdvancedFiltersBadgeAndChips();
        }
        const queryBiomes = detectBiomeIdsFromQuery(currentSearchQuery);
        if (queryBiomes.size > 0 && !queryBiomes.has(biomeId)) {
            clearSearchQueryUI();
        }
    }

    const matches = getFilteredApprovedSongs();
    renderMapMarkers(matches);
    renderSearchResultsStrip(matches);
    syncBiomesLayerVisibility();

    if (activeBiomeHighlightIds.size === 1) {
        const singleId = [...activeBiomeHighlightIds][0];
        const meta = biomesCatalogMap.get(singleId);
        if (meta) {
            updateTerrainInsightCard(
                meta.name,
                `Altitud: ${meta.altitude} | Clima: ${meta.climate}`,
                `${meta.acoustic} Tradiciones musicales: ${meta.musicalTradition}`,
                `${meta.ecoregionCount} ecorregiones globales`,
                meta.instruments
            );
            showMapTopoBadge(`Resaltando bioma global: ${meta.name}`);
        }
    } else if (activeBiomeHighlightIds.size > 1) {
        const names = [...activeBiomeHighlightIds]
            .map(id => biomesCatalogMap.get(id)?.name)
            .filter(Boolean);
        const totalEcoregions = [...activeBiomeHighlightIds]
            .reduce((acc, id) => acc + (biomesCatalogMap.get(id)?.ecoregionCount || 0), 0);
        updateTerrainInsightCard(
            `${activeBiomeHighlightIds.size} Biomas Globales Seleccionados`,
            `Selección múltiple activa`,
            names.join(' • '),
            `${totalEcoregions} ecorregiones globales`,
            'Comparativa multibioma'
        );
        showMapTopoBadge(`Resaltando ${activeBiomeHighlightIds.size} biomas globales en el mapa`);
    } else {
        showMapTopoBadge("Mostrando los 15 biomas globales (821 ecorregiones)");
    }
}

function populateBiomesLegend(catalog) {
    const listEl = document.getElementById('biomes-legend-list');
    if (!listEl) return;
    listEl.innerHTML = '';

    catalog.forEach(item => {
        const chip = document.createElement('div');
        chip.className = 'biome-legend-chip';
        chip.setAttribute('data-biome-id', item.id);
        chip.innerHTML = `
            <div class="biome-legend-chip-left">
                <span class="biome-color-dot" style="background:${item.color};"></span>
                <span class="biome-legend-name" title="${item.name} (${item.enName})">${item.name}</span>
            </div>
            <span class="biome-legend-count" title="${item.ecoregionCount} ecorregiones">${item.ecoregionCount}</span>
        `;
        chip.addEventListener('click', () => {
            setActiveBiomeHighlight(item.id);
        });
        listEl.appendChild(chip);
    });

    const resetBtn = document.getElementById('btn-reset-biome-highlight');
    if (resetBtn) {
        resetBtn.onclick = () => setActiveBiomeHighlight(null);
    }

    const closeBtn = document.getElementById('btn-close-biomes-legend');
    if (closeBtn) {
        closeBtn.onclick = (e) => {
            e.stopPropagation();
            setBiomesLegendMinimized(true);
        };
    }

    initDraggableResizableLegend();
}

function positionBiomesLegendBelowTopo(legendEl) {
    if (!legendEl) return;
    const mapArea = document.querySelector('.main-map-area');
    const topoBtn = document.getElementById('floating-btn-topo');

    legendEl.style.left = 'auto';
    legendEl.style.bottom = 'auto';
    legendEl.classList.add('anchor-right');
    legendEl.classList.remove('anchor-left');

    if (mapArea && topoBtn) {
        const areaRect = mapArea.getBoundingClientRect();
        const topoRect = topoBtn.getBoundingClientRect();
        if (topoRect.height > 0) {
            const topPx = Math.round(topoRect.bottom - areaRect.top + 10);
            const rightPx = Math.max(8, Math.round(areaRect.right - topoRect.right));
            legendEl.style.top = `${topPx}px`;
            legendEl.style.right = `${rightPx}px`;
            return;
        }
    }

    legendEl.style.top = '181px';
    legendEl.style.right = '18px';
}

function clampLegendIntoMapViewport(legendEl, mapArea) {
    if (!legendEl || !mapArea) return;
    const areaRect = mapArea.getBoundingClientRect();
    const legendRect = legendEl.getBoundingClientRect();
    if (areaRect.width <= 0 || areaRect.height <= 0) return;

    const topVal = parseFloat(legendEl.style.top);
    if (!isNaN(topVal)) {
        const clampedTop = Math.max(8, Math.min(areaRect.height - legendRect.height - 8, topVal));
        legendEl.style.top = `${clampedTop}px`;
    }

    const leftVal = parseFloat(legendEl.style.left);
    const rightVal = parseFloat(legendEl.style.right);
    if (!isNaN(leftVal)) {
        const clampedLeft = Math.max(8, Math.min(areaRect.width - legendRect.width - 8, leftVal));
        legendEl.style.left = `${clampedLeft}px`;
    } else if (!isNaN(rightVal)) {
        const clampedRight = Math.max(8, Math.min(areaRect.width - legendRect.width - 8, rightVal));
        legendEl.style.right = `${clampedRight}px`;
    }
}

function setBiomesLegendMinimized(minimized) {
    const legendEl = document.getElementById('biomes-legend');
    const mapArea = document.querySelector('.main-map-area');
    if (!legendEl) return;

    const wasMinimized = legendEl.classList.contains('is-minimized');
    isLegendMinimized = Boolean(minimized);

    if (isLegendMinimized) {
        if (!wasMinimized) {
            savedLegendExpandedSize.width = legendEl.style.width || '';
            savedLegendExpandedSize.height = legendEl.style.height || '';
        }
        legendEl.style.width = '';
        legendEl.style.height = '';
        legendEl.classList.add('is-minimized');
    } else {
        legendEl.classList.remove('is-minimized');
        if (savedLegendExpandedSize.width) legendEl.style.width = savedLegendExpandedSize.width;
        if (savedLegendExpandedSize.height) legendEl.style.height = savedLegendExpandedSize.height;
        requestAnimationFrame(() => clampLegendIntoMapViewport(legendEl, mapArea));
    }

    if (window.lucide) lucide.createIcons();
}

function initDraggableResizableLegend() {
    const legendEl = document.getElementById('biomes-legend');
    const dragHandle = document.getElementById('biomes-legend-drag-handle');
    const bubbleEl = document.getElementById('biomes-legend-bubble');
    const pinBtn = document.getElementById('btn-pin-biomes-legend');
    const resizer = document.getElementById('biomes-legend-resizer');
    const mapArea = document.querySelector('.main-map-area');

    if (!legendEl || !dragHandle || !mapArea || legendEl.dataset.interactiveInit === '1') return;
    legendEl.dataset.interactiveInit = '1';

    const updatePinUI = () => {
        legendEl.classList.toggle('is-pinned', isLegendPinned);
        if (pinBtn) {
            pinBtn.classList.toggle('pinned', isLegendPinned);
            pinBtn.title = isLegendPinned
                ? 'Desfijar leyenda para poder moverla'
                : 'Fijar posición de la leyenda (actualmente móvil)';
        }
    };

    if (pinBtn) {
        pinBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            isLegendPinned = !isLegendPinned;
            updatePinUI();
            showMapTopoBadge(isLegendPinned ? 'Leyenda de biomas fijada' : 'Leyenda de biomas libre (puedes moverla)', 2200);
        });
    }

    // Arrastre de la leyenda o burbuja circular (móvil por defecto)
    let isDragging = false;
    let dragFromBubble = false;
    let didMoveDuringDrag = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let startLeft = 0;
    let startTop = 0;

    const beginDrag = (e, fromBubble) => {
        if (e.button !== undefined && e.button !== 0) return;
        if (!fromBubble && (isLegendPinned || e.target.closest('button'))) return;

        e.preventDefault();
        e.stopPropagation();

        const areaRect = mapArea.getBoundingClientRect();
        const legendRect = legendEl.getBoundingClientRect();

        startLeft = legendRect.left - areaRect.left;
        startTop = legendRect.top - areaRect.top;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragFromBubble = fromBubble;
        didMoveDuringDrag = false;

        if (!isLegendPinned) {
            isDragging = true;
            if (!fromBubble) {
                legendEl.style.left = `${startLeft}px`;
                legendEl.style.top = `${startTop}px`;
                legendEl.style.bottom = 'auto';
                legendEl.style.right = 'auto';
                legendEl.classList.add('is-dragging');
            }
        } else if (fromBubble) {
            // Si está fijada, un clic en la burbuja simplemente la abre
            setBiomesLegendMinimized(false);
        }
    };

    dragHandle.addEventListener('pointerdown', (e) => beginDrag(e, false));

    if (bubbleEl) {
        bubbleEl.addEventListener('pointerdown', (e) => beginDrag(e, true));
        bubbleEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setBiomesLegendMinimized(false);
            }
        });
    }

    // Redimensionado desde la esquina inferior derecha (dos líneas)
    let isResizing = false;
    let resizeStartX = 0;
    let resizeStartY = 0;
    let startW = 0;
    let startH = 0;

    if (resizer) {
        resizer.addEventListener('pointerdown', (e) => {
            if (e.button !== undefined && e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();

            const areaRect = mapArea.getBoundingClientRect();
            const legendRect = legendEl.getBoundingClientRect();

            let startTopResize = legendRect.top - areaRect.top;
            legendEl.dataset.resizeStartTop = String(startTopResize);
            legendEl.style.left = `${legendRect.left - areaRect.left}px`;
            legendEl.style.top = `${startTopResize}px`;
            legendEl.style.bottom = 'auto';
            legendEl.style.right = 'auto';

            resizeStartX = e.clientX;
            resizeStartY = e.clientY;
            startW = legendRect.width;
            startH = legendRect.height;
            isResizing = true;
        });
    }

    window.addEventListener('pointermove', (e) => {
        if (isDragging) {
            const dx = e.clientX - dragStartX;
            const dy = e.clientY - dragStartY;
            if (!didMoveDuringDrag) {
                if (Math.hypot(dx, dy) < 5) return;
                didMoveDuringDrag = true;
                if (dragFromBubble) {
                    const areaRect = mapArea.getBoundingClientRect();
                    legendEl.classList.add('is-dragging');
                    startLeft = Math.max(8, Math.min(areaRect.width - 52, (e.clientX - areaRect.left) - 22));
                    startTop = Math.max(8, Math.min(areaRect.height - 52, (e.clientY - areaRect.top) - 22));
                    dragStartX = e.clientX;
                    dragStartY = e.clientY;
                    legendEl.style.left = `${startLeft}px`;
                    legendEl.style.top = `${startTop}px`;
                    legendEl.style.right = 'auto';
                    legendEl.style.bottom = 'auto';
                    return;
                }
            }
            const areaRect = mapArea.getBoundingClientRect();
            const legendRect = legendEl.getBoundingClientRect();
            const nextLeft = Math.max(8, Math.min(areaRect.width - legendRect.width - 8, startLeft + (e.clientX - dragStartX)));
            const nextTop = Math.max(8, Math.min(areaRect.height - legendRect.height - 8, startTop + (e.clientY - dragStartY)));
            legendEl.style.left = `${nextLeft}px`;
            legendEl.style.top = `${nextTop}px`;
        } else if (isResizing) {
            const areaRect = mapArea.getBoundingClientRect();
            const curLeft = parseFloat(legendEl.style.left) || 24;
            const origTop = parseFloat(legendEl.dataset.resizeStartTop) || 24;
            const maxW = Math.max(260, areaRect.width - curLeft - 12);
            const maxH = Math.max(220, areaRect.height - 28);
            const nextW = Math.max(240, Math.min(maxW, startW + (e.clientX - resizeStartX)));
            const nextH = Math.max(175, Math.min(maxH, startH + (e.clientY - resizeStartY)));

            const adjustedTop = Math.max(12, Math.min(origTop, areaRect.height - nextH - 12));
            legendEl.style.top = `${adjustedTop}px`;
            legendEl.style.width = `${nextW}px`;
            legendEl.style.height = `${nextH}px`;
        }
    });

    window.addEventListener('pointerup', () => {
        if (isDragging) {
            isDragging = false;
            if (dragFromBubble && !didMoveDuringDrag) {
                legendEl.classList.remove('is-dragging');
                setBiomesLegendMinimized(false);
            } else if (didMoveDuringDrag) {
                // Medir antes de quitar is-dragging para conservar el ancho exacto del círculo
                const areaRect = mapArea.getBoundingClientRect();
                const legendRect = legendEl.getBoundingClientRect();
                const centerX = (legendRect.left - areaRect.left) + (legendRect.width / 2);
                if (centerX > areaRect.width / 2) {
                    const rightPx = Math.max(8, Math.round(areaRect.right - legendRect.right));
                    legendEl.style.right = `${rightPx}px`;
                    legendEl.style.left = 'auto';
                    legendEl.classList.add('anchor-right');
                    legendEl.classList.remove('anchor-left');
                } else {
                    const leftPx = Math.max(8, Math.round(legendRect.left - areaRect.left));
                    legendEl.style.left = `${leftPx}px`;
                    legendEl.style.right = 'auto';
                    legendEl.classList.add('anchor-left');
                    legendEl.classList.remove('anchor-right');
                }
                legendEl.classList.remove('is-dragging');
            } else {
                legendEl.classList.remove('is-dragging');
            }
            dragFromBubble = false;
        }
        if (isResizing) {
            isResizing = false;
        }
    });

    updatePinUI();
}

/* Marcadores y geometrías en el mapa */

function extractVideoID(url) {
    if (!url) return null;
    const match = url.match(/^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/);
    return (match && match[2].length === 11) ? match[2] : null;
}

function createMusicPinIcon(isActive = false, geomType = 'point') {
    let iconSvg = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 18V5l12-2v13"></path>
            <circle cx="6" cy="18" r="3"></circle>
            <circle cx="18" cy="16" r="3"></circle>
        </svg>
    `;

    return L.divIcon({
        className: 'custom-music-pin',
        html: `
            <div class="music-pin-wrapper ${isActive ? 'active' : ''} ${geomType !== 'point' ? 'geom-' + geomType : ''}">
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

        // Dibuja la línea o polígono si la canción tiene geometría extendida
        if (song.coordinates && Array.isArray(song.coordinates) && song.coordinates.length > 1) {
            let shapeLayer = null;
            if (geomType === 'line') {
                shapeLayer = L.polyline(song.coordinates, {
                    color: isSelected ? '#A29BFE' : '#6C5CE7',
                    weight: isSelected ? 5 : 3.5,
                    opacity: 0.85,
                    dashArray: '6, 6'
                }).addTo(map);
            } else if (geomType === 'polygon' || geomType === 'area') {
                const safePolyCoords = untanglePolygonCoordinates(song.coordinates);
                shapeLayer = L.polygon(safePolyCoords, {
                    color: isSelected ? '#A29BFE' : '#6C5CE7',
                    weight: isSelected ? 3 : 2,
                    fillColor: '#6C5CE7',
                    fillOpacity: isSelected ? 0.35 : 0.2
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
            icon: createMusicPinIcon(isSelected, geomType),
            title: `${song.title} - ${song.artist}`
        }).addTo(map);

        const videoId = extractVideoID(song.ytLink);
        const embedHtml = videoId
            ? `<div class="video-container"><iframe src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe></div>`
            : `<p style="color:var(--danger); font-size:0.8rem;">Enlace no disponible</p>`;

        const geomBadge = geomType === 'line'
            ? `<span class="admin-badge-geom" style="margin-bottom:0.3rem;"><i data-lucide="git-commit"></i> Línea / Río</span>`
            : (geomType === 'polygon' ? `<span class="admin-badge-geom" style="margin-bottom:0.3rem;"><i data-lucide="hexagon"></i> Territorio Delimitado</span>` : '');

        const terrainHtml = song.terrain ? `<p style="font-size:0.8rem; color:#A29BFE; margin-bottom:0.2rem;"><strong>Relieve:</strong> ${song.terrain}</p>` : '';
        const biomeHtml = song.biome ? `<p style="font-size:0.8rem; color:#10B981; margin-bottom:0.3rem;"><strong>Bioma:</strong> ${song.biome}</p>` : '';

        const popupContent = `
            <div class="popup-content">
                ${embedHtml}
                ${geomBadge}
                <h3>${song.title}</h3>
                <p><strong>Artista:</strong> ${song.artist}</p>
                ${terrainHtml}
                ${biomeHtml}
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
                <h4>${song.title}</h4>
                <p class="locality-song-artist">${song.artist}</p>
                <span class="locality-song-distance">${distLabel} &bull; ${song.terrain || song.biome || 'Relieve'}</span>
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

/* Búsqueda y filtros de canciones */

const searchInput = document.getElementById('song-search-input');
const searchClearBtn = document.getElementById('search-clear-btn');
const suggestionsDropdown = document.getElementById('search-suggestions');
const searchResultsStrip = document.getElementById('search-results-strip');
const songDetailContainer = document.getElementById('song-detail-container');

const BIOME_QUERY_KEYWORDS = {
    tropical_moist_forest: ['selva', 'amazonia', 'amazonica', 'pluvisilva', 'bosque humedo', 'bosques humedos'],
    tropical_dry_forest: ['bosque seco', 'bosques secos', 'chaco'],
    tropical_conifer_forest: ['coniferas tropicales', 'bosque tropical de coniferas'],
    temperate_broadleaf_forest: ['bosque templado', 'bosques templados', 'caducifolio', 'valdiviano'],
    temperate_conifer_forest: ['coniferas', 'bosques templados de coniferas'],
    boreal_taiga: ['taiga', 'boreal', 'siberia'],
    tropical_savanna: ['sabana', 'sabanas', 'llanos'],
    temperate_grassland: ['pampa', 'pradera', 'praderas', 'estepa', 'estepas', 'pastizal', 'patagonia'],
    flooded_grasslands: ['humedal', 'humedales', 'estero', 'esteros', 'inundable', 'cienaga', 'cuenca'],
    montane_grasslands: ['altiplano', 'puna', 'paramo', 'cordillera', 'montana', 'andino', 'andes'],
    tundra: ['tundra', 'artico', 'artica', 'subantartica'],
    mediterranean: ['mediterraneo', 'mediterranea', 'matorral', 'esclerofilo', 'valle central', 'secano'],
    deserts_xeric: ['desierto', 'desiertos', 'atacama', 'sahara', 'xerico', 'arido'],
    mangroves: ['manglar', 'manglares', 'estuarino'],
    rock_and_ice: ['hielo', 'polar', 'glaciar', 'glaciares', 'antartida', 'groenlandia']
};

function detectBiomeIdsFromQuery(query) {
    const keywords = extractQueryKeywords(query);
    const detected = new Set();
    if (keywords.length === 0) return detected;

    keywords.forEach(token => {
        if (token.length < 3) return;
        Object.entries(BIOME_QUERY_KEYWORDS).forEach(([biomeId, kwList]) => {
            if (kwList.some(kw => token.includes(kw) || (token.length >= 4 && kw.startsWith(token)))) {
                detected.add(biomeId);
            }
        });

        if (token.length >= 4) {
            biomesCatalogList.forEach(item => {
                const words = normalizeText(item.name).split(/[^a-z0-9]+/).filter(w => w.length >= 4);
                if (words.some(w => w.startsWith(token) || token.includes(w))) {
                    detected.add(item.id);
                }
            });
        }
    });

    return detected;
}

function syncSearchBiomeHighlight() {
    const nextIds = new Set();
    const queryBiomes = detectBiomeIdsFromQuery(currentSearchQuery);

    if (queryBiomes.size > 0) {
        queryBiomes.forEach(id => nextIds.add(id));
    }
    if (activeCategoryFilters.biome) {
        const exactCanonical = CANONICAL_BIOMES.find(b => normalizeText(b.name) === normalizeText(activeCategoryFilters.biome));
        if (exactCanonical) {
            nextIds.add(exactCanonical.id);
        } else {
            detectBiomeIdsFromQuery(activeCategoryFilters.biome).forEach(id => nextIds.add(id));
        }
    }
    searchHighlightedBiomeIds = nextIds;
    syncBiomesLayerVisibility();
}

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
        `${song.locality || ''} ${song.terrain || ''} ${song.biome || ''} ${tagsStr} ` +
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
    if (activeCategoryFilters.biome) {
        preds.push(normalizeText(resolveSongCanonicalBiome(song)) === normalizeText(activeCategoryFilters.biome));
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
    return preds;
}

function songMatchesLogicalTagFilters(song) {
    const preds = getActiveTagPredicates(song);
    if (preds.length === 0) return true;
    return preds.every(Boolean);
}

function getFilteredApprovedSongs() {
    const approved = songsDatabase.filter(s => s.status === 'approved');
    const filtered = approved.filter(song =>
        songMatchesLogicalTagFilters(song) &&
        songMatchesDateRange(song) &&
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

const CANONICAL_BIOMES = [
    { id: 'tropical_moist_forest', name: 'Selvas y Bosques Húmedos Tropicales' },
    { id: 'tropical_dry_forest', name: 'Bosques Secos Tropicales y Subtropicales' },
    { id: 'tropical_conifer_forest', name: 'Bosques Tropicales de Coníferas' },
    { id: 'temperate_broadleaf_forest', name: 'Bosques Templados Caducifolios y Mixtos' },
    { id: 'temperate_conifer_forest', name: 'Bosques Templados de Coníferas' },
    { id: 'boreal_taiga', name: 'Bosques Boreales y Taiga' },
    { id: 'tropical_savanna', name: 'Sabanas y Pastizales Tropicales' },
    { id: 'temperate_grassland', name: 'Praderas, Pampas y Estepas Templadas' },
    { id: 'flooded_grasslands', name: 'Humedales, Esteros y Pastizales Inundables' },
    { id: 'montane_grasslands', name: 'Praderas, Páramos y Altiplanos de Montaña' },
    { id: 'tundra', name: 'Tundra Ártica y Subantártica' },
    { id: 'mediterranean', name: 'Bosques y Matorrales Mediterráneos' },
    { id: 'deserts_xeric', name: 'Desiertos y Matorrales Xéricos' },
    { id: 'mangroves', name: 'Manglares y Litorales Estuarinos' },
    { id: 'rock_and_ice', name: 'Hielo Polar, Glaciares y Alta Roca' }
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

function resolveSongCanonicalBiome(song) {
    const raw = String((song && song.biome) || '').trim();
    if (!raw) return '';
    const exact = CANONICAL_BIOMES.find(b => normalizeText(b.name) === normalizeText(raw));
    if (exact) return exact.name;

    const n = normalizeText(raw);
    if (n.includes('manglar') || n.includes('estuar')) return 'Manglares y Litorales Estuarinos';
    if (n.includes('cienaga') || n.includes('humedal') || n.includes('estero') || n.includes('inundable')) return 'Humedales, Esteros y Pastizales Inundables';
    if (n.includes('puna') || n.includes('altiplano') || n.includes('paramo') || n.includes('prepuna') || n.includes('cordillera') || n.includes('montana')) return 'Praderas, Páramos y Altiplanos de Montaña';
    if (n.includes('desierto') || n.includes('atacama') || n.includes('xerico') || n.includes('arido')) return 'Desiertos y Matorrales Xéricos';
    if (n.includes('esclerofilo') || n.includes('mediterr') || n.includes('valle central')) return 'Bosques y Matorrales Mediterráneos';
    if (n.includes('selva') || n.includes('amazon') || n.includes('paranaense') || n.includes('pluvisilva') || n.includes('bosque humedo')) return 'Selvas y Bosques Húmedos Tropicales';
    if (n.includes('bosque seco') || n.includes('chaco') || n.includes('estacional')) return 'Bosques Secos Tropicales y Subtropicales';
    if (n.includes('pampa') || n.includes('estepa') || n.includes('pradera') || n.includes('patagon')) return 'Praderas, Pampas y Estepas Templadas';
    if (n.includes('sabana') || n.includes('llanos')) return 'Sabanas y Pastizales Tropicales';
    if (n.includes('templado') && n.includes('conifer')) return 'Bosques Templados de Coníferas';
    if (n.includes('templado') || n.includes('valdiviano') || n.includes('austral')) return 'Bosques Templados Caducifolios y Mixtos';
    if (n.includes('taiga') || n.includes('boreal')) return 'Bosques Boreales y Taiga';
    if (n.includes('tundra')) return 'Tundra Ártica y Subantártica';
    if (n.includes('hielo') || n.includes('polar') || n.includes('glaciar')) return 'Hielo Polar, Glaciares y Alta Roca';

    const matchedIds = [...detectBiomeIdsFromQuery(raw)];
    if (matchedIds.length > 0) {
        const byId = CANONICAL_BIOMES.find(b => b.id === matchedIds[0]);
        if (byId) return byId.name;
    }
    return raw;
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
    biome: {
        label: 'Bioma',
        title: 'Filtrar por Bioma (WWF)',
        allLabel: 'Todos los biomas',
        closedList: CANONICAL_BIOMES.map(b => b.name),
        getter: (s) => resolveSongCanonicalBiome(s)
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
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}

function getCategoryOptionsWithCounts(catKey) {
    const cfg = FILTER_DROPDOWN_CONFIG[catKey];
    if (!cfg || (!cfg.getter && !cfg.multiGetter)) return [];
    const approved = songsDatabase.filter(s => s.status === 'approved');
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
            let prefix = '';
            if (isZero && hasPopulated && hasEmpty && !dividerInserted) {
                dividerInserted = true;
                prefix = `<div class="filter-popover-divider">Otras categorías reconocidas</div>`;
            }
            return `${prefix}
                <button type="button" class="filter-popover-option ${selected ? 'is-selected' : ''} ${isZero ? 'is-zero' : ''}" data-opt-val="${escapeHtmlAttr(opt.value)}">
                    <span class="filter-option-text">${opt.value}</span>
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
                if (catKey === 'biome') {
                    activeBiomeHighlightIds.clear();
                }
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

function updateFilterTriggersUI() {
    document.querySelectorAll('.filter-dropdown-trigger[data-filter-cat]').forEach(btn => {
        const cat = btn.getAttribute('data-filter-cat');
        const cfg = FILTER_DROPDOWN_CONFIG[cat];
        if (!cfg) return;
        const labelEl = btn.querySelector('.filter-trigger-label');

        if (cat === 'year') {
            const yearLabel = formatActiveYearLabel();
            const isActive = Boolean(yearLabel);
            btn.classList.toggle('is-active', isActive);
            if (labelEl) {
                labelEl.textContent = isActive ? `Año: ${yearLabel}` : cfg.label;
            }
            btn.title = isActive ? `Filtro activo — Año: ${yearLabel}` : cfg.title;
        } else {
            const val = activeCategoryFilters[cat] || '';
            const isActive = Boolean(val);
            btn.classList.toggle('is-active', isActive);
            if (labelEl) {
                const shortVal = val.length > 16 ? `${val.slice(0, 15)}…` : val;
                labelEl.textContent = isActive ? `${cfg.label}: ${shortVal}` : cfg.label;
            }
            btn.title = isActive ? `Filtro activo — ${cfg.label}: ${val}` : cfg.title;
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
            chips.push({ key, label: `${FILTER_DROPDOWN_CONFIG[key].label}: ${val}` });
        }
    });

    const yearLabel = formatActiveYearLabel();
    if (yearLabel) {
        chips.push({ key: 'year', label: `Año: ${yearLabel}` });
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
                    activeCategoryFilters = { genre: '', subgenre: '', artist: '', biome: '', country: '', climate: '', language: '' };
                    activeYearFrom = null;
                    activeYearTo = null;
                    activeYearUnknownOnly = false;
                    activeBiomeHighlightIds.clear();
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
        else if (category === 'biome') normalizedVal = resolveSongCanonicalBiome({ biome: value });
        else if (category === 'country') normalizedVal = extractSongCountries({ country: value })[0] || value;

        activeCategoryFilters[category] = normalizedVal;
        if (category === 'biome') {
            activeBiomeHighlightIds.clear();
        }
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
        activeBiomeHighlightIds.clear();
    } else {
        currentSearchQuery = tagOrQuery;
        searchInput.value = tagOrQuery;
        if (searchClearBtn) searchClearBtn.classList.remove('hidden');
        hideSuggestions();
        activeBiomeHighlightIds.clear();
    }

    applyActiveSearchFilters({ fitOverview: true });
    if (typeof switchTab === 'function') switchTab('search');
};

window.resetSearchFilters = function () {
    activeBiomeHighlightIds.clear();
    activeCategoryFilters = { genre: '', subgenre: '', artist: '', biome: '', country: '', climate: '', language: '' };
    activeYearFrom = null;
    activeYearTo = null;
    activeYearUnknownOnly = false;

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
            <i data-lucide="maximize-2"></i> Ajustar
        </button>
    `;

    const resetBtnHtml = isFiltered
        ? `<button type="button" class="btn-reset-filter" onclick="resetSearchFilters()">Ver todas</button>`
        : '';

    let listHtml = '';
    if (matches.length > 0) {
        listHtml = `
            <div class="search-results-list">
                ${matches.map(song => {
                    const isActive = song.id === selectedSongId;
                    const geomLabel = song.geomType === 'line' ? 'Línea' : (song.geomType === 'polygon' ? 'Área' : 'Punto');
                    const yearTag = song.releaseYear ? ` (${song.releaseYear})` : '';
                    return `
                        <button type="button" class="search-result-item ${isActive ? 'active' : ''}" data-song-id="${song.id}">
                            <div class="search-result-meta">
                                <div class="search-result-title">${song.title}${yearTag}</div>
                                <div class="search-result-sub">${song.artist} &bull; ${song.genre || song.biome || song.terrain || 'América Latina'}</div>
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
                            <span><strong>${item.song.title}</strong> — ${item.song.artist}</span>
                            <span class="fuzzy-reason-tag">${item.reason}</span>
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

    syncSearchBiomeHighlight();
    renderMapMarkers(matches);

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
        activeBiomeHighlightIds.clear();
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
                        <h4>${song.title}</h4>
                        <p>${song.artist} &bull; ${song.locality || song.biome || 'América Latina'}</p>
                    </div>
                    <span class="fuzzy-reason-tag">${reason}</span>
                `;
                item.addEventListener('click', () => {
                    selectSong(song, true);
                    hideSuggestions();
                });
                suggestionsDropdown.appendChild(item);
            });
        } else {
            suggestionsDropdown.innerHTML = `<div class="suggestion-item empty">No se encontraron canciones para "${query}"</div>`;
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
                <h4>${song.title}</h4>
                <p>${song.artist} &bull; ${song.genre || song.locality || song.terrain || 'América Latina'}</p>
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
        activeBiomeHighlightIds.clear();
        activeCategoryFilters = { genre: '', subgenre: '', artist: '', biome: '', country: '', climate: '', language: '' };
        activeYearFrom = null;
        activeYearTo = null;
        activeYearUnknownOnly = false;
        closeFilterPopover();
        clearSearchQueryUI();
        updateAdvancedFiltersBadgeAndChips();
        syncSearchBiomeHighlight();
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

    // Etiqueta de bioma
    const biomeHtml = song.biome
        ? `<span class="badge-biome"><i data-lucide="trees"></i> ${song.biome}</span>`
        : '';

    // Clasificación de etiquetas (Género, Subgénero, Artista, Bioma, País, Clima, Idioma, Año)
    const escAttr = (val) => String(val || '').replace(/'/g, "\\'");
    const songLangInfo = resolveSongLanguage(song);
    const classifiedChips = [];
    if (song.genre) classifiedChips.push(`<span class="classified-tag tag-cat-genre" onclick="applyCategoryTagFilter('genre','${escAttr(song.genre)}')" title="Filtrar por género"><strong>Género:</strong> ${song.genre}</span>`);
    if (song.subgenre) classifiedChips.push(`<span class="classified-tag tag-cat-subgenre" onclick="applyCategoryTagFilter('subgenre','${escAttr(song.subgenre)}')" title="Filtrar por subgénero"><strong>Subgénero:</strong> ${song.subgenre}</span>`);
    if (song.artist) classifiedChips.push(`<span class="classified-tag tag-cat-artist" onclick="applyCategoryTagFilter('artist','${escAttr(song.artist)}')" title="Filtrar por artista"><strong>Artista:</strong> ${song.artist}</span>`);
    if (song.biome) classifiedChips.push(`<span class="classified-tag tag-cat-biome" onclick="applyCategoryTagFilter('biome','${escAttr(song.biome)}')" title="Filtrar por bioma"><strong>Bioma:</strong> ${song.biome}</span>`);
    if (song.country) classifiedChips.push(`<span class="classified-tag tag-cat-country" onclick="applyCategoryTagFilter('country','${escAttr(song.country)}')" title="Filtrar por país"><strong>País:</strong> ${song.country}</span>`);
    if (song.climate) classifiedChips.push(`<span class="classified-tag tag-cat-climate" onclick="applyCategoryTagFilter('climate','${escAttr(song.climate)}')" title="Filtrar por clima"><strong>Clima:</strong> ${song.climate}</span>`);
    if (songLangInfo.explicitLabel) classifiedChips.push(`<span class="classified-tag tag-cat-language" onclick="applyCategoryTagFilter('language','${escAttr(songLangInfo.explicitLabel)}')" title="Filtrar por idioma"><strong>Idioma:</strong> ${songLangInfo.explicitLabel}</span>`);
    if (song.releaseYear) classifiedChips.push(`<span class="classified-tag tag-cat-year" onclick="applyCategoryTagFilter('year','${song.releaseYear}')" title="Filtrar por año"><strong>Año:</strong> ${song.releaseYear}</span>`);

    const classifiedHtml = classifiedChips.length > 0
        ? `<div class="classified-tags-grid">${classifiedChips.join('')}</div>`
        : '';

    // Etiquetas de la canción
    let tagsList = Array.isArray(song.tags) ? song.tags : (song.tags ? song.tags.split(',') : []);
    const tagsHtml = tagsList.length > 0
        ? `<div class="tags-container">
            ${tagsList.map(t => `<span class="tag-pill" onclick="applyFilterToSearch('${escAttr(t.trim())}')">#${t.trim()}</span>`).join('')}
           </div>`
        : '';

    // Utilidad pedagógica
    const pedagogicalHtml = song.pedagogicalUse
        ? `<div class="admin-pedagogical-box">
             <strong>Utilidad Pedagógica:</strong> ${song.pedagogicalUse}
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
        songRailTooltip.textContent = `Ficha: ${song.title}`;
    }
    if (translateTooltip) {
        translateTooltip.textContent = `Letra y Traductor: ${song.title}`;
    }

    const hasLyrics = Boolean(song.lyrics && song.lyrics.trim() !== '');

    songDetailContainer.innerHTML = `
        <div class="selected-song-card">
            <div class="song-card-header">
                <div>
                    <h3 class="song-card-title">${song.title}</h3>
                    <span class="song-card-artist">${song.artist}${song.releaseYear ? ` &bull; ${song.releaseYear}` : ''}</span>
                </div>
                <div class="song-card-header-right">
                    ${geomBadgeHtml}
                </div>
            </div>

            ${embedHtml}

            <div style="display:flex; align-items:center; gap:0.5rem; margin:0.6rem 0; flex-wrap:wrap;">
                ${biomeHtml}
                ${song.terrain ? `<span class="badge" style="background:rgba(162,155,254,0.15); color:var(--primary-light);"><i data-lucide="mountain"></i> ${song.terrain}</span>` : ''}
            </div>

            ${classifiedHtml}
            ${tagsHtml}

            <div class="mini-bars-container">
                <div class="mini-bar mini-bar-lat">
                    <span class="mini-bar-label"><i data-lucide="navigation"></i> Latitud</span>
                    <span class="mini-bar-value">${formatCoordinate(song.lat)}°</span>
                    <div class="mini-bar-track">
                        <div class="mini-bar-fill" style="width: ${latPercent}%;"></div>
                    </div>
                </div>

                <div class="mini-bar mini-bar-lng">
                    <span class="mini-bar-label"><i data-lucide="globe"></i> Longitud</span>
                    <span class="mini-bar-value">${formatCoordinate(song.lng)}°</span>
                    <div class="mini-bar-track">
                        <div class="mini-bar-fill" style="width: ${lngPercent}%;"></div>
                    </div>
                </div>
            </div>

            <div class="context-box">
                <div class="context-box-header">
                    <i data-lucide="book-open"></i>
                    <span>Contexto Territorial y Cultural</span>
                </div>
                <p class="context-box-text">${song.context}</p>
            </div>

            ${pedagogicalHtml}

            <div class="song-card-actions">
                <button type="button" class="btn-focus-song btn-action-zoom" id="btn-song-zoom-${song.id}" onclick="toggleSongFocusZoom(${song.id})" aria-pressed="false">
                    <i data-lucide="zoom-in"></i> <span>Acercar Canción</span>
                </button>
                <button type="button" class="btn-focus-song btn-action-overview" id="btn-song-overview-${song.id}" onclick="zoomOutToOverview()" aria-pressed="false" title="Ajustar mapa al cuadro de área con todas las canciones visibles">
                    <i data-lucide="maximize-2"></i> <span>Ajustar</span>
                </button>
                <button type="button" class="btn-focus-song btn-action-relief" id="btn-song-relief-${song.id}" onclick="toggleSongRelief(${song.id})" aria-pressed="false">
                    <i data-lucide="mountain-snow"></i> <span>Relieve</span>
                </button>
            </div>

            <!-- Accesos rápidos a las secciones dedicadas del menú lateral -->
            <div class="song-card-shortcuts">
                <button type="button" class="song-shortcut-btn shortcut-translate" onclick="switchTab('translate')">
                    <div class="shortcut-icon-wrap">
                        <i data-lucide="languages"></i>
                    </div>
                    <div class="shortcut-text">
                        <strong>Letra y Traductor</strong>
                        <span>${hasLyrics ? `Original: ${songLangInfo.label}` : 'Sin letra registrada'}</span>
                    </div>
                    <i data-lucide="chevron-right" class="shortcut-arrow"></i>
                </button>

                <button type="button" class="song-shortcut-btn shortcut-discussion" onclick="switchTab('discussion')">
                    <div class="shortcut-icon-wrap">
                        <i data-lucide="message-square"></i>
                    </div>
                    <div class="shortcut-text">
                        <strong>Comentarios y Discusión</strong>
                        <span id="card-comments-count-${song.id}">Cargando aportes...</span>
                    </div>
                    <i data-lucide="chevron-right" class="shortcut-arrow"></i>
                </button>

                <button type="button" class="song-shortcut-btn shortcut-report" onclick="openSongReport(${song.id})" title="Reportar contenido inapropiado o problema en esta contribución">
                    <div class="shortcut-icon-wrap">
                        <i data-lucide="alert-triangle"></i>
                    </div>
                    <div class="shortcut-text">
                        <strong>Reportar canción</strong>
                        <span>Contenido inapropiado, error o problema</span>
                    </div>
                    <i data-lucide="chevron-right" class="shortcut-arrow"></i>
                </button>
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

function renderTranslatePanel(song) {
    const container = document.getElementById('translate-panel-content');
    if (!container) return;

    if (!song) {
        container.innerHTML = `
            <div class="empty-state">
                <i data-lucide="languages" class="empty-icon"></i>
                <p>Selecciona una canción en el mapa o en el buscador para consultar su letra y traducirla.</p>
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
                    <span class="dedicated-song-kicker">Canción seleccionada</span>
                    <h4>${song.title}</h4>
                    <p>${song.artist}${song.releaseYear ? ` &bull; ${song.releaseYear}` : ''}${song.country ? ` &bull; ${song.country}` : ''}</p>
                </div>
                <button type="button" class="btn-back-to-song" onclick="switchTab('song')" title="Volver a la ficha de la canción">
                    <i data-lucide="arrow-left"></i> Ficha
                </button>
            </div>
            ${buildPanelSongSwitcherHtml(song.id, 'translate')}
        </div>

        <div class="song-lyrics-section dedicated-lyrics-card">
            <div class="lyrics-header">
                <div class="lyrics-title-group">
                    <span class="lyrics-title">
                        <i data-lucide="file-text"></i> Letra de la Canción
                    </span>
                    <span class="lyrics-original-lang-badge" title="Idioma identificado desde la etiqueta de la canción">Original: ${songLangInfo.label}</span>
                </div>
                ${hasLyrics ? `
                <div class="lyrics-translate-controls">
                    <select class="lyrics-lang-select" id="lyrics-lang-${song.id}" title="Idioma de destino">
                        ${targetOptionsHtml}
                    </select>
                    <button type="button" class="btn-translate-lyrics" id="btn-translate-${song.id}" onclick="translateSongLyrics(${song.id})">
                        <i data-lucide="languages"></i> Traducir
                    </button>
                </div>` : ''}
            </div>
            <div class="lyrics-status hidden" id="lyrics-status-${song.id}"></div>
            <div class="lyrics-body dedicated-lyrics-body" id="lyrics-body-${song.id}">${hasLyrics ? song.lyrics : 'Esta canción aún no cuenta con letra registrada.'}</div>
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
                ? `Mostrando <strong>${matches.length}</strong> de ${allApproved.length} canciones para "${escapeHtmlAttr(q)}"`
                : `Elige una canción (${allApproved.length} disponibles) para abrir su hilo de comentarios:`;

            container.innerHTML = `
                <div class="discussion-hub-intro">
                    <p>${countMeta}</p>
                </div>
                <div class="discussion-song-picker">
                    ${matches.map(s => `
                        <button type="button" class="discussion-picker-item ${s.id === selectedSongId ? 'is-current' : ''}" onclick="selectSongForDiscussion('${s.id}')">
                            <div class="discussion-picker-info">
                                <strong>${s.title}</strong>
                                <span>${s.artist}${s.country ? ` &bull; ${s.country}` : ''}${s.releaseYear ? ` &bull; ${s.releaseYear}` : ''}</span>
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

    const composerHtml = currentUser ? `
            <form class="comment-new-form" id="comment-form-${effectiveSong.id}">
                <div class="comment-identity-bar">
                    <i data-lucide="user-check"></i>
                    <span>Comentando como <strong>${currentUser.displayName}</strong> &bull; ${currentUser.profileType}</span>
                </div>
                <textarea class="comment-textarea" rows="3" placeholder="Aporta una observación pedagógica, detalle geográfico o cultural..." required></textarea>
                <div class="comment-form-feedback hidden" id="comment-feedback-${effectiveSong.id}"></div>
                <button type="submit" class="btn-send-comment">
                    <i data-lucide="send"></i> Publicar Comentario
                </button>
            </form>
    ` : `
            <div class="discussion-auth-gate">
                <p><i data-lucide="lock"></i> Inicia sesión con tu cuenta para publicar comentarios en esta discusión.</p>
                <div class="discussion-auth-gate-actions">
                    <button type="button" class="btn-send-comment" onclick="openAuthModal('login')">
                        <i data-lucide="log-in"></i> Iniciar Sesión
                    </button>
                    <button type="button" class="btn-back-to-song" onclick="openAuthModal('register')">
                        Crear Cuenta
                    </button>
                </div>
            </div>
    `;

    container.innerHTML = `
        <div class="dedicated-song-banner">
            <div class="dedicated-song-banner-top">
                <div class="dedicated-song-info">
                    <span class="dedicated-song-kicker">Discusión activa</span>
                    <h4>${effectiveSong.title}</h4>
                    <p>${effectiveSong.artist}${effectiveSong.releaseYear ? ` &bull; ${effectiveSong.releaseYear}` : ''}${effectiveSong.country ? ` &bull; ${effectiveSong.country}` : ''}</p>
                </div>
                <div class="dedicated-banner-actions">
                    <button type="button" class="btn-back-to-song" onclick="openDiscussionSongList()" title="Explorar todas las canciones para discutir">
                        <i data-lucide="list"></i> Todas
                    </button>
                    <button type="button" class="btn-back-to-song" onclick="switchTab('song')" title="Volver a la ficha de la canción">
                        <i data-lucide="arrow-left"></i> Ficha
                    </button>
                </div>
            </div>
        </div>

        <div class="song-discussion-section dedicated-discussion-card">
            <div class="discussion-header">
                <span class="discussion-title">
                    <i data-lucide="message-square"></i> Espacio de Discusión
                </span>
                <span class="badge approved" id="comments-count-${effectiveSong.id}">Cargando...</span>
            </div>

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

    if (!listEl) return;

    if (comments.length === 0) {
        listEl.innerHTML = `<p style="font-size:0.76rem; color:var(--text-muted); padding:0.6rem 0;">Sé el primero en iniciar la discusión pedagógica sobre esta canción.</p>`;
        return;
    }

    listEl.innerHTML = comments.map(c => {
        const isAuthor = Boolean(currentUser && c.userId && c.userId === currentUser.id);
        const canDelete = isStaffUser() || isAuthor;
        const editBtnHtml = isAuthor
            ? `<button type="button" class="btn-edit-comment" onclick="startEditComment(${c.id}, ${songId})" title="Editar mi comentario"><i data-lucide="edit-2"></i></button>`
            : '';
        const delBtnHtml = canDelete
            ? `<button type="button" class="btn-delete-comment" onclick="deleteCommentAction(${c.id}, ${songId})" title="Eliminar comentario"><i data-lucide="trash-2"></i></button>`
            : '';
        const verifiedHtml = c.authorVerified
            ? `<span class="verified-badge-icon" title="Cuenta verificada por el Propietario"><i data-lucide="badge-check"></i></span>`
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
                        <span class="comment-author">${c.author}</span>
                        ${verifiedHtml}
                        <span class="comment-role">${c.role || 'Usuario'}</span>
                        ${editedBadgeHtml}
                    </div>
                    <div class="comment-meta-right">
                        <span class="comment-date">${formatFullDateTime(c.createdAt)}</span>
                        ${reportBtnHtml}
                        ${editBtnHtml}
                        ${delBtnHtml}
                    </div>
                </div>
                <p class="comment-body" id="comment-body-${c.id}">${c.content}</p>
            </div>
        `;
    }).join('');

    if (window.lucide) lucide.createIcons();
}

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
        const fallbackMode = (previousNonTerrainMode && previousNonTerrainMode !== 'terrain') ? previousNonTerrainMode : 'roadmap';
        setMapVisualMode(fallbackMode, true);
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

/* Modos visuales del mapa (relieve, biomas, satelital, estándar) */

function setMapVisualMode(mode, showFeedback = true) {
    const validModes = ['terrain', 'biomes', 'hybrid', 'roadmap'];
    const targetMode = validModes.includes(mode) ? mode : 'terrain';
    if (targetMode !== 'terrain') {
        previousNonTerrainMode = targetMode;
    }
    currentMapMode = targetMode;
    localStorage.setItem('atlas_map_mode', targetMode);

    if (targetMode === 'biomes') {
        // En modo biomas, activar la base satelital, la capa temática global de biomas y encuadre global
        if (tileLayers.hybrid && map) {
            if (currentBaseLayer && map.hasLayer(currentBaseLayer)) map.removeLayer(currentBaseLayer);
            currentBaseLayer = tileLayers.hybrid;
            map.addLayer(currentBaseLayer);
        }
        toggleBiomesLayer(true);
        if (map && map.getZoom() > 3) {
            map.flyTo([15, -10], 2, { duration: 1.2 });
        }
    } else {
        if (map && tileLayers[targetMode]) {
            if (currentBaseLayer && map.hasLayer(currentBaseLayer)) {
                map.removeLayer(currentBaseLayer);
            }
            currentBaseLayer = tileLayers[targetMode];
            map.addLayer(currentBaseLayer);
        }
    }

    document.querySelectorAll('.map-type-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-map-mode') === targetMode);
    });

    const floatingBtnTopo = document.getElementById('floating-btn-topo');
    const floatingTopoText = document.getElementById('floating-topo-text');

    if (targetMode === 'terrain') {
        if (floatingBtnTopo) floatingBtnTopo.classList.add('active');
        if (floatingTopoText) floatingTopoText.textContent = "Relieve Topográfico (Activo)";
        if (showFeedback) showMapTopoBadge("Modo Topográfico: Curvas de nivel y relieve activas");
    } else {
        if (floatingBtnTopo) floatingBtnTopo.classList.remove('active');
        if (floatingTopoText) floatingTopoText.textContent = "Vista Topográfica";
        if (showFeedback) {
            if (targetMode === 'hybrid') showMapTopoBadge("Modo Satelital Activo");
            else if (targetMode === 'roadmap') showMapTopoBadge("Modo Estándar OpenStreetMap");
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

    const floatingBtnTopo = document.getElementById('floating-btn-topo');
    if (floatingBtnTopo) {
        floatingBtnTopo.addEventListener('click', () => {
            setMapVisualMode(currentMapMode === 'terrain' ? 'roadmap' : 'terrain');
        });
    }

    const floatingBtnBiomes = document.getElementById('floating-btn-biomes');
    if (floatingBtnBiomes) {
        floatingBtnBiomes.addEventListener('click', () => {
            toggleBiomesLayer();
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
        btnToggleDock.innerHTML = `<i data-lucide="arrow-left-right"></i><span class="rail-tooltip" id="dock-tooltip">${dockTitle}</span>`;
    }

    if (btnToggleExpand) {
        btnToggleExpand.classList.toggle('active', isExpanded);
        const expandTitle = isExpanded ? "Contraer ancho del menú" : "Expandir ancho del menú";
        btnToggleExpand.title = expandTitle;
        const expandIcon = isExpanded ? 'minimize-2' : 'maximize-2';
        btnToggleExpand.innerHTML = `<i data-lucide="${expandIcon}"></i><span class="rail-tooltip" id="expand-tooltip">${expandTitle}</span>`;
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

function applySidebarWidth(widthPx, smooth = true) {
    if (!categoryPanel) return;
    const maxAllowed = Math.min(window.innerWidth - 120, 850);
    const clampedWidth = Math.max(280, Math.min(widthPx, maxAllowed));

    categoryPanel.style.transition = smooth ? 'width 0.25s cubic-bezier(0.16, 1, 0.3, 1)' : 'none';
    categoryPanel.style.width = `${clampedWidth}px`;
    localStorage.setItem('atlas_sidebar_width', clampedWidth);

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
    railBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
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

    try {
        const savedWidth = localStorage.getItem('atlas_sidebar_width');
        if (savedWidth) applySidebarWidth(parseInt(savedWidth, 10), false);
    } catch (e) { }

    if (sidebarResizer && categoryPanel) {
        let isDragging = false;
        const railEl = document.querySelector('.icon-rail');
        const resizerBadge = document.getElementById('resizer-live-badge');

        const onPointerDown = (e) => {
            if (e.button !== undefined && e.button !== 0) return;
            e.preventDefault();
            isDragging = true;
            document.body.classList.add('is-resizing');
            sidebarResizer.classList.add('resizing');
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

            applySidebarWidth(targetWidth, false);

            if (resizerBadge) {
                const currentW = Math.round(parseFloat(categoryPanel.style.width) || targetWidth);
                resizerBadge.textContent = `↔ ${currentW}px`;
            }
        };

        const onPointerUp = (e) => {
            if (!isDragging) return;
            isDragging = false;
            document.body.classList.remove('is-resizing');
            sidebarResizer.classList.remove('resizing');
            categoryPanel.classList.remove('no-transition');

            if (resizerBadge) resizerBadge.textContent = '↔ Ajustar ancho';

            applySidebarWidth(categoryPanel.offsetWidth || 380, true);
            if (map) map.invalidateSize();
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
    const geomInput = document.getElementById('song-geom-type');
    if (geomInput && geomInput.value && geomInput.value !== 'point') return true;
    if (!songForm) return false;

    const fields = songForm.querySelectorAll('input:not([type="hidden"]), select, textarea');
    for (const el of fields) {
        if (el.value && el.value.trim() !== '') return true;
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
        const canGoBack = navHistoryStack.length > 0 || currentActiveTab !== 'search';
        backBtn.disabled = !canGoBack;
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

        const tagsRaw = document.getElementById('song-tags') ? document.getElementById('song-tags').value : '';
        const tagsArray = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];

        const yearVal = document.getElementById('song-year') ? document.getElementById('song-year').value.trim() : '';
        const newSong = {
            title: document.getElementById('song-title').value.trim(),
            artist: document.getElementById('song-artist').value.trim(),
            locality: document.getElementById('song-locality') ? document.getElementById('song-locality').value.trim() : '',
            geomType: geomType,
            lat: parseFloat(document.getElementById('song-lat').value),
            lng: parseFloat(document.getElementById('song-lng').value),
            coordinates: parsedCoordinates,
            terrain: document.getElementById('song-terrain').value.trim(),
            biome: document.getElementById('song-biome') ? document.getElementById('song-biome').value : '',
            genre: document.getElementById('song-genre') ? document.getElementById('song-genre').value.trim() : '',
            subgenre: document.getElementById('song-subgenre') ? document.getElementById('song-subgenre').value.trim() : '',
            country: document.getElementById('song-country') ? document.getElementById('song-country').value.trim() : '',
            climate: document.getElementById('song-climate') ? document.getElementById('song-climate').value.trim() : '',
            language: document.getElementById('song-language') ? document.getElementById('song-language').value.trim() : '',
            releaseYear: yearVal ? parseInt(yearVal, 10) : null,
            lyrics: document.getElementById('song-lyrics') ? document.getElementById('song-lyrics').value.trim() : '',
            tags: tagsArray,
            context: document.getElementById('song-context').value.trim(),
            pedagogicalUse: document.getElementById('song-pedagogical') ? document.getElementById('song-pedagogical').value.trim() : '',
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

    if (songsView) songsView.classList.toggle('hidden', currentAdminView !== 'songs');
    if (reportsView) reportsView.classList.toggle('hidden', currentAdminView !== 'reports');
    if (usersView) usersView.classList.toggle('hidden', currentAdminView !== 'users');

    if (currentAdminView === 'songs') {
        renderAdminList();
    } else if (currentAdminView === 'reports') {
        loadAndRenderAdminReports();
    } else if (currentAdminView === 'users') {
        loadAndRenderAdminUsers();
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

    const canSoftDelete = isStaffUser();

    filtered.forEach(song => {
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
        if (!isApproved) {
            modButtons.push(`
                <button type="button" class="btn-mod-approve" onclick="moderateSongAction(${song.id}, 'approved')">
                    <i data-lucide="${(isHidden || isDeleted) ? 'rotate-ccw' : 'check'}"></i> ${approveLabel}
                </button>
            `);
        }
        if (isApproved) {
            modButtons.push(`
                <button type="button" class="btn-mod-hide" onclick="moderateSongAction(${song.id}, 'hidden')" title="Ocultar del mapa público sin eliminar la contribución">
                    <i data-lucide="eye-off"></i> Ocultar (Revisión)
                </button>
            `);
        }
        if (!isDeleted) {
            modButtons.push(`
                <button type="button" class="btn-mod-edit" onclick="openEditSongModal(${song.id})" title="Editar metadatos, coordenadas o letra">
                    <i data-lucide="edit-3"></i> Editar
                </button>
            `);
        }
        if (isPending || isHidden) {
            modButtons.push(`
                <button type="button" class="btn-mod-reject" onclick="moderateSongAction(${song.id}, 'rejected')">
                    <i data-lucide="x"></i> Rechazar
                </button>
            `);
        }
        if (canSoftDelete && !isDeleted) {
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

        card.innerHTML = `
            <div class="admin-card-header">
                <div class="admin-card-title-group">
                    <h4 class="admin-card-title">${song.title}</h4>
                    <span class="admin-card-artist">${song.artist}${song.submittedByName ? ` &bull; Aporte de ${song.submittedByName}` : ''}</span>
                </div>
                <div class="admin-card-badges">
                    ${geomLabel}
                    <span class="badge ${song.status === 'hidden' ? 'status-hidden' : song.status}">${statusTextEs}</span>
                </div>
            </div>

            <div class="admin-card-meta-line">
                <span><strong>Localidad:</strong> ${song.locality || 'No especificada'}</span>
                <span class="meta-dot">&bull;</span>
                <span><strong>Bioma:</strong> ${song.biome || '—'}</span>
            </div>

            <div class="admin-card-details">${song.context}</div>

            ${song.pedagogicalUse ? `<div class="admin-pedagogical-box"><strong>Pedagogía:</strong> ${song.pedagogicalUse}</div>` : ''}

            <div class="admin-card-footer-row">
                <span class="admin-coords-pill" title="Latitud: ${formatCoordinate(song.lat)}°, Longitud: ${formatCoordinate(song.lng)}°">
                    <i data-lucide="map-pin"></i>
                    <span>${formatCoordinate(song.lat)}°, ${formatCoordinate(song.lng)}°</span>
                </span>
                <a href="${song.ytLink}" target="_blank" rel="noopener noreferrer" class="admin-yt-link">
                    <i data-lucide="play-circle"></i>
                    <span>Ver en YouTube</span>
                </a>
            </div>

            <div class="admin-status-footer ${statusClass}">
                <div class="admin-status-line">
                    <i data-lucide="${statusIcon}"></i>
                    <span>${statusHint}</span>
                </div>
                ${song.moderationNote ? `<div class="admin-status-note">${song.moderationNote}</div>` : ''}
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
    if (!isStaffUser()) return;
    const song = songsDatabase.find(s => s.id === id);
    if (!song) return;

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
                    <h4 class="admin-card-title">${r.issueType || 'Reporte comunitario'}</h4>
                    <span class="admin-card-artist">
                        ${targetTypeLabels[r.targetType] || r.section || 'General'} &bull; Reportado por ${r.reporterName || 'Visitante'} &bull; ${r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ''}
                    </span>
                </div>
                <div class="admin-card-badges">
                    ${r.ownerOnly ? '<span class="badge role-badge-owner">Solo Owner</span>' : ''}
                    <span class="badge ${statusBadgeClass}">${statusLabel}</span>
                </div>
            </div>
            ${r.reportedUserName ? `<div class="admin-card-meta-line"><strong>Implicado:</strong> ${r.reportedUserName}${r.reportedUserRole ? ` (${getRoleDisplayLabel(r.reportedUserRole)})` : ''}</div>` : ''}
            ${r.targetLabel ? `<div class="admin-pedagogical-box"><strong>Referencia:</strong> ${r.targetLabel}</div>` : ''}
            <div class="admin-card-details">${r.description || 'Sin descripción adicional.'}</div>
            ${r.contact ? `<div class="admin-card-meta-line"><strong>Contacto:</strong> ${r.contact}</div>` : ''}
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

    if (showOwnerControls && isOwnerUser() && u.role !== 'owner' && !isSelf) {
        const targetRole = u.role === 'moderator' ? 'user' : 'moderator';
        actions.push(`
            <button type="button" class="btn-mod-edit" onclick="changeUserRoleAction(${u.id}, '${targetRole}')">
                <i data-lucide="${u.role === 'moderator' ? 'shield-off' : 'shield-plus'}"></i>
                ${u.role === 'moderator' ? 'Quitar Moderador' : 'Hacer Moderador'}
            </button>
        `);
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
                    <h4 class="admin-card-title">${u.displayName} ${isSelf ? '<span class="self-tag">(Tú)</span>' : ''}</h4>
                    <span class="admin-card-artist">@${u.username} &bull; ${u.profileType}</span>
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
    const ok = await askConfirmation({
        title: newRole === 'moderator' ? '¿Otorgar rol de Moderador?' : '¿Quitar permisos de Moderador?',
        message: newRole === 'moderator'
            ? 'Esta cuenta podrá moderar canciones, gestionar reportes comunitarios y suspender usuarios estándar.'
            : 'Esta cuenta volverá a ser un Usuario estándar. El cambio quedará registrado en la Auditoría.',
        confirmLabel: newRole === 'moderator' ? 'Confirmar ascenso' : 'Quitar Moderador',
        variant: newRole === 'moderator' ? 'primary' : 'danger'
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
    const params = new URLSearchParams({ role: 'moderator' });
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

window.openEditSongModal = function (songId) {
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
    document.getElementById('edit-song-biome').value = song.biome || '';
    document.getElementById('edit-song-terrain').value = song.terrain || '';
    document.getElementById('edit-song-country').value = song.country || '';
    document.getElementById('edit-song-climate').value = normalizeCanonicalClimate(song.climate) || '';
    document.getElementById('edit-song-language').value = song.language || '';
    document.getElementById('edit-song-year').value = song.releaseYear ?? '';
    document.getElementById('edit-song-tags').value = Array.isArray(song.tags) ? song.tags.join(', ') : (song.tags || '');
    document.getElementById('edit-song-context').value = song.context || '';
    document.getElementById('edit-song-pedagogical').value = song.pedagogicalUse || '';
    document.getElementById('edit-song-lyrics').value = song.lyrics || '';

    const fb = document.getElementById('edit-song-feedback');
    if (fb) fb.classList.add('hidden');
    modal.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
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
            biome: document.getElementById('edit-song-biome').value.trim(),
            terrain: document.getElementById('edit-song-terrain').value.trim(),
            country: document.getElementById('edit-song-country').value.trim(),
            climate: document.getElementById('edit-song-climate').value,
            language: document.getElementById('edit-song-language').value,
            releaseYear: document.getElementById('edit-song-year').value ? parseInt(document.getElementById('edit-song-year').value, 10) : null,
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
    const railAuthBtn = document.getElementById('btn-open-auth');
    const railRoleDot = document.getElementById('rail-role-dot');
    const railAuthTooltip = document.getElementById('rail-auth-tooltip');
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

    // Estado de sesión en barra lateral y botón flotante
    const roleDotClass = currentUser
        ? (currentUser.role === 'owner' ? 'dot-owner' : (currentUser.role === 'moderator' ? 'dot-mod' : 'dot-user'))
        : '';

    if (railRoleDot) {
        railRoleDot.className = `rail-role-dot ${roleDotClass} ${currentUser ? '' : 'hidden'}`;
    }
    if (railAuthBtn) {
        railAuthBtn.classList.toggle('is-logged-in', Boolean(currentUser));
    }
    if (railAuthTooltip) {
        railAuthTooltip.textContent = currentUser
            ? `${currentUser.displayName} (${getRoleDisplayLabel(currentUser.role)})`
            : 'Iniciar sesión / Cuenta';
    }
    if (floatingAuthBtn) {
        floatingAuthBtn.classList.remove('role-owner', 'role-mod', 'role-user');
        if (currentUser) {
            floatingAuthBtn.classList.add(currentUser.role === 'owner' ? 'role-owner' : (currentUser.role === 'moderator' ? 'role-mod' : 'role-user'));
        }
    }
    if (floatingAuthText) {
        floatingAuthText.textContent = currentUser
            ? `${getRoleDisplayLabel(currentUser.role)}: ${currentUser.displayName}`
            : 'Iniciar sesión';
    }

    // Actualiza la vista de discusión si hay una canción abierta
    const activeSong = getSelectedSongObject();
    if (activeSong || currentActiveTab === 'discussion') {
        renderDiscussionPanel(activeSong);
    }

    updatePendingBadge();
    if (window.lucide) lucide.createIcons();
}

function setAuthModalMode(mode) {
    const loginForm = document.getElementById('auth-login-form');
    const regForm = document.getElementById('auth-register-form');
    document.querySelectorAll('.auth-mode-tab').forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-auth-mode') === mode);
    });
    if (loginForm) loginForm.classList.toggle('hidden', mode !== 'login');
    if (regForm) regForm.classList.toggle('hidden', mode !== 'register');
    const errL = document.getElementById('auth-login-error');
    const errR = document.getElementById('auth-register-error');
    if (errL) errL.classList.add('hidden');
    if (errR) errR.classList.add('hidden');
}

async function renderProfileModalView() {
    const summaryEl = document.getElementById('profile-summary-card');
    const permsEl = document.getElementById('profile-permissions-box');
    const mySongsEl = document.getElementById('profile-my-songs-list');
    if (!currentUser || !summaryEl) return;

    const initials = currentUser.displayName.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const roleClass = currentUser.role === 'owner' ? 'role-badge-owner' : (currentUser.role === 'moderator' ? 'role-badge-mod' : 'role-badge-user');

    summaryEl.innerHTML = `
        <div class="profile-avatar ${roleClass}">${initials}</div>
        <div class="profile-meta">
            <h4>${currentUser.displayName}</h4>
            <p>@${currentUser.username} &bull; ${currentUser.profileType}</p>
            <div style="display:flex; gap:0.35rem; flex-wrap:wrap; align-items:center;">
                <span class="badge ${roleClass}">${getRoleDisplayLabel(currentUser.role)}</span>
                ${currentUser.isVerified ? '<span class="badge badge-verified"><i data-lucide="badge-check"></i> Verificado</span>' : ''}
            </div>
        </div>
    `;

    const permLines = {
        user: 'Explorar, traducir, comentar (y borrar tus comentarios) y enviar nuevas contribuciones a moderación.',
        moderator: 'Todo lo de Usuario + aprobar, rechazar, editar u ocultar contribuciones en revisión, borrar comentarios, gestionar reportes y suspender usuarios estándar.',
        owner: 'Autoridad máxima: todo lo de Moderador + otorgar/revocar permisos de Moderador, suspender o reactivar moderadores/usuarios y eliminar contribuciones permanentemente.'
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
                        <strong>${s.title}</strong>
                        <span>${s.artist}</span>
                    </div>
                    <span class="badge ${s.status === 'hidden' ? 'status-hidden' : s.status}">${mapEs[s.status] || s.status}</span>
                </div>
            `).join('');
        }
    }
}

window.openAuthModal = function (mode = 'login') {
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
        setAuthModalMode(mode);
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
    closeAuthModal();
    applyRoleUI();
    await syncWithBackend();
    showMapTopoBadge(`Sesión iniciada: ${user.displayName} (${getRoleDisplayLabel(user.role)})`, 3200);
}

window.quickDemoLogin = async function (username, password) {
    const errEl = document.getElementById('auth-login-error');
    const res = await apiRequest(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    if (res && res.success && res.token && res.user) {
        await handleAuthSuccess(res.token, res.user);
    } else if (errEl) {
        errEl.textContent = (res && res.error) || 'No se pudo iniciar sesión.';
        errEl.classList.remove('hidden');
    }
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
    const railAuthBtn = document.getElementById('btn-open-auth');
    const floatingAuthBtn = document.getElementById('floating-btn-auth');
    const loginForm = document.getElementById('auth-login-form');
    const regForm = document.getElementById('auth-register-form');

    if (railAuthBtn) railAuthBtn.addEventListener('click', () => openAuthModal('login'));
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
            const profileType = document.getElementById('reg-profile-type').value;
            const password = document.getElementById('reg-password').value;

            const res = await apiRequest(`${API_BASE}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ displayName, username, profileType, password })
            });

            if (res && res.success && res.token && res.user) {
                regForm.reset();
                await handleAuthSuccess(res.token, res.user);
            } else if (errEl) {
                errEl.textContent = (res && res.error) || 'No se pudo completar el registro.';
                errEl.classList.remove('hidden');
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
    const primaryTargets = ['es', 'en', 'pt', 'fr', 'it', 'de', 'ja', 'ko', 'ar', 'zh-CN', 'ru', 'qu', 'gn'];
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
                <p>${log.after.content}</p>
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
                    <p>${orig}</p>
                </div>
            `);
        }
        if (prev) {
            blocks.push(`
                <div class="history-snippet history-snippet-before">
                    <span class="snippet-label">Versión anterior</span>
                    <p>${prev}</p>
                </div>
            `);
        }
        if (next) {
            blocks.push(`
                <div class="history-snippet history-snippet-after">
                    <span class="snippet-label">Comentario modificado</span>
                    <p>${next}</p>
                </div>
            `);
        }
    } else if (log.actionType === 'comment_delete' && log.before) {
        if (log.before.originalContent && log.before.originalContent !== log.before.content) {
            blocks.push(`
                <div class="history-snippet history-snippet-neutral">
                    <span class="snippet-label">Comentario original</span>
                    <p>${log.before.originalContent}</p>
                </div>
            `);
        }
        if (log.before.content) {
            blocks.push(`
                <div class="history-snippet history-snippet-deleted">
                    <span class="snippet-label">Comentario eliminado</span>
                    <p>${log.before.content}</p>
                </div>
            `);
        }
    } else if (log.actionType === 'song_moderate' && log.before && log.after) {
        blocks.push(`
            <div class="history-snippet history-snippet-neutral">
                <span class="snippet-label">Cambio de estado</span>
                <p><strong>${log.before.status}</strong> &rarr; <strong>${log.after.status}</strong>${log.after.note ? ` &bull; Nota: ${log.after.note}` : ''}</p>
            </div>
        `);
    } else if (log.actionType === 'song_delete' && log.before) {
        blocks.push(`
            <div class="history-snippet history-snippet-deleted">
                <span class="snippet-label">Contribución eliminada</span>
                <p><strong>${log.before.title || ''}</strong> (${log.before.artist || ''}) — Estado previo: ${log.before.status || '—'}</p>
            </div>
        `);
    } else if (log.actionType === 'song_create' && log.after) {
        blocks.push(`
            <div class="history-snippet history-snippet-neutral">
                <span class="snippet-label">Aporte enviado</span>
                <p><strong>${log.after.title || ''}</strong> (${log.after.artist || ''})${log.after.locality ? ` &bull; ${log.after.locality}` : ''}</p>
            </div>
        `);
    } else if ((log.category === 'report_made' || log.category === 'report_received') && log.after) {
        blocks.push(`
            <div class="history-snippet history-snippet-deleted">
                <span class="snippet-label">${log.after.issueType || 'Motivo'}</span>
                <p>${log.after.description || log.targetLabel || ''}</p>
            </div>
        `);
    } else if (log.actionType === 'user_ban' && log.after) {
        blocks.push(`
            <div class="history-snippet history-snippet-neutral">
                <span class="snippet-label">Estado de cuenta</span>
                <p>${log.after.isBanned ? 'Suspendida' : 'Reactivada'}${log.after.banReason ? ` &bull; Motivo: ${log.after.banReason}` : ''}</p>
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
            revertAreaHtml = `<div class="history-reverted-banner"><i data-lucide="rotate-ccw"></i> Revertido por ${log.revertedByName} el ${formatFullDateTime(log.revertedAt)}</div>`;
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
                <div class="history-entry-summary">${log.summary}</div>
                <div class="history-entry-actors">
                    <span><strong>Acción por:</strong> ${log.actorName}${log.actorRole ? ` (${getRoleDisplayLabel(log.actorRole)})` : ''}</span>
                    ${log.targetLabel ? `<span>&bull; <strong>Ref:</strong> ${log.targetLabel}</span>` : ''}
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
    initMapLocationSearch();
    initSubmissionForm();
    initAdminFilterBar();
    initTerrainFeature();
    renderTerrainPresets();
    initReportModal();
    initHelpModal();
    initAuthSystem();
    initEditSongModal();
    initOwnerPanel();
    initHistoryAndConfirmModals();
    initDraggableResizableLegend();

    // Restaurar sesión y aplicar permisos antes de sincronizar con el backend
    await restoreAuthSession();
    applyRoleUI();

    // Sincronizar datos con el backend REST
    await syncWithBackend();

    applyActiveSearchFilters({ fitOverview: false });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
} else {
    startApp();
}
