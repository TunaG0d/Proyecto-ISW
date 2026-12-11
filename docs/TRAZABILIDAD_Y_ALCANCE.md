# Matriz de Trazabilidad, Alcance y Control de Cambios — Atlas Musical Geográfico

**Versión base:** `v1.0.0` (estado previo a migración de 5 ejes)  
**Rama actual:** `feature/base-ingenieria-pruebas`  
**Fuente de requisitos:** Definiciones del cliente (Ulises Sepúlveda — *Esquema de clasificación relacional de canciones geográficas*, Dec 10, 2026), feedback de revisión y guía *Requisitos de un proyecto de software exitoso* (UAH, 2026).

---

## 1. Objetivos de Negocio (`OBJ`)

| ID | Objetivo |
|---|---|
| `OBJ-01` | Facilitar el aprendizaje e investigación de geografía cultural mediante canciones vinculadas a relaciones con el lugar, tiempo, escala y paisaje. |
| `OBJ-02` | Garantizar la calidad curatorial, consistencia taxonómica e internacionalización de las contribuciones comunitarias. |
| `OBJ-03` | Fomentar la participación académica y comunitaria (perfiles identificables, foro de debate y biblioteca de investigaciones). |
| `OBJ-04` | Asegurar mantenibilidad, privacidad de datos personales (Ley 19.628 / 21.719), accesibilidad y verificación automatizada del sistema. |

---

## 2. Matriz de Trazabilidad (`OBJ → RU → RS → MoSCoW → Paso`)

| Objetivo | Req. Usuario (`RU`) | Req. Software (`RS`) | Prioridad MoSCoW | Paso / Estado | Criterio de verificación (medible) |
|---|---|---|---|---|---|
| `OBJ-04` | `RU-01`: Levantar y verificar el sistema de forma reproducible en cualquier equipo. | `RS-01`: Configuración por variables de entorno (`.env.example`), endpoint `GET /api/health` y suite automatizada en CI. | **Must Have** | **Paso 1** (Completado) | `GET /api/health` responde `200` con `status: "ok"` en `< 200 ms`; `python -m unittest discover -s tests` pasa al 100 % en SQLite sintético aislado. |
| `OBJ-01` | `RU-02`: Explorar canciones ubicadas en mapa interactivo por punto, línea o polígono sin auto-intersecciones. | `RS-02`: Renderizado Leaflet con prevención de polígonos cruzados, vértices arrastrables y encuadre por cuadro de área (*Ajustar*). | **Must Have** | **Base v1.0.0** (Implementado) | Polígono de `>= 3` puntos se renderiza sin aristas cruzadas; *Ajustar* encuadra `100 %` de los marcadores filtrados. |
| `OBJ-01` | `RU-03`: Clasificar canciones según los 5 ejes relacionales de Ulises desde cualquier país/idioma. | `RS-03`: Modelo M:N (`tags`, `song_tags`) con códigos estables (`REL_*`, `TIEMPO_*`, `ESCALA_*`, `PAISAJE_*`, `TONO_*`), traducciones ES/EN/PT, ISO 639 e ISO 3166-1/2. | **Must Have** | **Paso 2A + 2B** (Completado) | Al menos 1 relación de Eje 1, año/década (Eje 2a) y escala (Eje 3) obligatorios; búsqueda multilingüe retorna mismos registros por código. |
| `OBJ-02` | `RU-04`: Evitar etiquetas duplicadas o inventadas por usuarios sin revisión. | `RS-04`: Cierre de etiquetas en sumisión para rol `user` (solo predeterminadas); panel de curaduría/creación automática para `moderator` y `owner`. | **Must Have** | **Paso 2A + 2B** (Completado) | `POST /api/songs` por rol `user` rechaza (`400`) etiquetas fuera del catálogo activo; `moderator`/`owner` pueden aprobar/crear nuevas etiquetas. |
| `OBJ-01`, `OBJ-04` | `RU-05`: Registrar contraste con lugares vividos respetando privacidad. | `RS-05`: Tabla `song_lived_contrast` privada por defecto; solo se usa agregada en filtros salvo consentimiento explícito del autor. | **Must Have** | **Paso 2A + 2B** (Completado) | Endpoints públicos no exponen usuario ni punto privado de contraste cuando `is_public = 0`. |
| `OBJ-02` | `RU-06`: Recibir sugerencias automáticas de etiquetas pertinentes según el texto de la canción. | `RS-06`: Motor sugeridor local (TF-IDF / palabras clave sobre catálogo cerrado) + conjunto versionado de *evals*. | **Should Have** | **Paso 2A + 2B** (Completado) | Sugiere `<= 6` etiquetas válidas del catálogo cerrado en `< 300 ms` y supera umbral de *evals* (`>= 85 %`). |
| `OBJ-01` | `RU-07`: Alternar entre Mapa Político y Mapa Físico (relieve). | `RS-07`: Selector explícito en el mapa y panel con únicamente **Mapa Político** (fronteras/países) y **Mapa Físico (Relieve)** vía Leaflet con tiles públicos sin API keys (se eliminan Biomas, Satelital y OSM estándar). | **Must Have** | **Paso 3** (Completado y ajustado) | Cambio entre Político y Físico ocurre en 1 clic sin recargar y conserva marcadores/filtros activos. |
| `OBJ-04` | `RU-08`: Adaptar contraste visual y accesibilidad de la interfaz. | `RS-08`: Temas (Oscuro / Claro / Alto contraste), escala de texto, reducción de animaciones y navegación por teclado/ARIA. | **Should Have** | **Paso 3** (Completado) | Preferencias persisten entre sesiones y los controles principales tienen `aria-label`/foco visible. |
| `OBJ-03` | `RU-09`: Editar perfil y controlar identidad pública e ingreso con Google. | `RS-09`: `PATCH /api/auth/profile` (`country`, `profileType`, insignia *Contribuyente*, preferencia `display_name` vs `username`) + Google Identity Services (`GOOGLE_CLIENT_ID`). | **Should Have** | **Paso 3** (Completado) | Usuario alterna entre nombre personal y `@username` reflejándose en comentarios, fichas e historial sin duplicar cuentas. |
| `OBJ-03` | `RU-10`: Debatir en un foro general más allá de cada canción individual. | `RS-10`: Módulo **Foro de Discusión** con hilos generales, respuestas, búsqueda y moderación. | **Could Have** | **Paso 4** (Pendiente aprobación) | Usuario autenticado crea y responde hilos generales; moderación puede ocultar/eliminar contenido reportado. |
| `OBJ-03` | `RU-11`: Compartir y consultar investigaciones en una Biblioteca / Galería. | `RS-11`: Apartado **Biblioteca / Galería** con carga validada (PDF/imágenes, límite de tamaño), metadatos geográficos y estado de moderación. | **Could Have** | **Paso 4** (Pendiente aprobación) | Archivos fuera de tipo/tamaño permitido son rechazados (`400`); publicaciones nuevas pasan por estado `pending`. |

---

## 3. Catálogo Base del Esquema de 5 Ejes (Ulises Sepúlveda, Dec 10, 2026)

- **Eje 1 — Tipo de relación con el lugar** (`REL_*`, selección múltiple, `>= 1` obligatorio):
  - `REL_HABITAR` (Habitar y arraigar)
  - `REL_TRABAJAR` (Trabajar con la naturaleza)
  - `REL_VALORAR` (Valorar formas de vida)
  - `REL_APRECIAR` (Apreciar, celebrar y sacralizar)
  - `REL_HERIR` (Herir y despojar)
  - `REL_CONVIVIR_CIUDAD` (Convivir en la ciudad)
  - `REL_PARTIR_VOLVER` (Partir y volver)
  - `REL_RESISTIR` (Resistir y reclamar)
  - `REL_CONVIVIR_AMENAZA` (Convivir con la amenaza)
- **Eje 2 — Tiempo:**
  - `2a`: Año o década aproximada de la canción (obligatorio).
  - `2b`: Época descrita (`epoch_start`, `epoch_end`, opcional).
  - `2c`: Mirada temporal (`TIEMPO_MEMORIA`, `TIEMPO_PRESENTE`, `TIEMPO_CAMBIO`, `TIEMPO_FUTURO`, múltiple, opcional).
- **Eje 3 — Escala** (`ESCALA_*`, múltiple, obligatorio):
  - `ESCALA_CUERPO`, `ESCALA_CASA`, `ESCALA_BARRIO`, `ESCALA_CIUDAD`, `ESCALA_REGION`, `ESCALA_PAIS`, `ESCALA_PLANETA`.
- **Eje 4 — Lugar cantado y lugares vividos:**
  - `4a`: Punto/geometría WGS84 + país (`ISO 3166-1`) + región (`ISO 3166-2`).
  - `4b`: Contraste con lugares vividos (`SIMILAR`, `CONTRASTA`, `AMBAS`), comentario/punto opcional, **privado por defecto**.
- **Eje 5 — Paisajes de interiorización** (`PAISAJE_*`, múltiple, opcional):
  - `PAISAJE_MATERIALES` (Espacios materiales)
  - `PAISAJE_SUJETOS` (Sujetos y roles)
  - `PAISAJE_ENUNCIADOS` (Enunciados)
  - `PAISAJE_EMOCIONES` (Emociones → abre subpregunta de tono: `TONO_TOPOFILIA`, `TONO_TOPOFOBIA`, `TONO_AMBIVALENCIA`)
  - `PAISAJE_SIMBOLICO` (Simbólico-proyectivos)

---

## 4. Decisiones Abiertas y Control de Cambios

| Fecha | Cambio / Conflicto detectado | Impacto | Estado |
|---|---|---|---|
| 2026-12-10 | **Paso 1:** Crear `.env.example`, `/api/health`, suite `tests/` en SQLite temporal, CI y docs de trazabilidad. | Bajo riesgo, sin cambio de esquema en `database.db`. | **Aprobado por usuario** |
| 2026-12-10 | **Conflicto de alcance en etiquetas:** el documento de Ulises menciona *etiquetas libres con autocompletado*, mientras el cliente solicitó *cerrar etiquetas para sumisión del usuario*. Decisión aplicada en Paso 2: `user` solo usa catálogo cerrado y sus respuestas abiertas alimentan candidatos revisables por `moderator`/`owner`, junto con sugeridor ML local TF-IDF sin API key. | Cerrado e implementado en backend + UI (Paso 2A + 2B). | **Aprobado por usuario** |
| 2026-12-10 | **Google OAuth:** requiere `GOOGLE_CLIENT_ID` en `.env` (no incluido en el repo). | Integrado en backend y frontend (Paso 3); pruebas reales de navegador con Google OAuth esperan `GOOGLE_CLIENT_ID` en `.env`. | **Implementado / Pendiente credencial `.env`** |
