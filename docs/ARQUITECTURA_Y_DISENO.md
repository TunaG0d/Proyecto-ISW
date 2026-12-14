# Arquitectura, Diseño, Patrones SOLID y Calidad — Atlas Musical Geográfico (`v2.0.0`)

Documento técnico de respaldo para la **Presentación Final (Hito 3 — UAH)** que conecta las vistas de arquitectura (`4+1`), los patrones de diseño y principios SOLID presentes en el código real, las decisiones descartadas, las métricas de calidad con sus límites y el guion de defensa.

---

## 1. Modelo de Vistas 4+1

### 1.1 Vista Lógica (Componentes y Responsabilidades)

```mermaid
flowchart TD
    UI["Frontend Modular (index.html, styles.css, app.js, js/*.js)"] -->|"REST JSON / Multipart (Bearer Token)"| API["MusicalAtlasHandler (server.py)"]
    API -->|"Estrategia ML (ABC)"| SUG["services/tag_suggester.py (TagSuggester / LocalTfidfTagSuggester)"]
    API -->|"Catálogo 5 ejes + ISO"| TAX["services/taxonomy.py + services/taxonomy_i18n.py"]
    API -->|"Biblioteca + Foro + Multipart"| COM["services/community_workspace.py"]
    API -->|"Notificaciones (ABC Strategy)"| NOTIF["services/notifications.py (InAppSqliteChannel + SmtpEmailChannel)"]
    API -->|"Catálogo inicial 60 canciones"| SEED["services/seed_songs_catalog.py"]
    API -->|"SQLite WAL + FK"| DB["database.db"]
    COM -->|"PDF / PNG / JPG / WEBP validados"| UPL["uploads/"]
```

### 1.2 Vista de Desarrollo (Módulos en el Repositorio)

| Capa | Archivos principales | Responsabilidad |
|---|---|---|
| **Presentación** | `index.html`, `styles.css`, `app.js` | Mapa Leaflet, filtros multi-eje, línea de tiempo, modales de cuenta/roles y moderación. |
| **Módulos JS** | `js/i18n.js`, `js/taxonomy_ui.js`, `js/preferences_and_profile_ui.js`, `js/workspace_ui.js`, `js/library_forum_ui.js` | Traducción en 8 idiomas, formulario relacional 5 ejes, preferencias JSON (`AtlasPrefs`), Opción B + campana de notificaciones, Biblioteca y Foro. |
| **Controlador HTTP** | `server.py` (`MusicalAtlasHandler`, `ThreadingTCPServer`) | Enrutamiento REST, lista blanca estática, sesiones Bearer, RBAC (`user`/`moderator`/`owner`) y auditoría reversible. |
| **Servicios de Dominio** | `services/taxonomy.py`, `services/tag_suggester.py`, `services/community_workspace.py`, `services/notifications.py`, `services/seed_songs_catalog.py` | Reglas de taxonomía cerrada, sugeridor TF-IDF Unicode, validación mágica de archivos y despacho de notificaciones. |
| **Pruebas y Despliegue** | `tests/test_*.py`, `.github/workflows/ci.yml`, `Dockerfile`, `docker-compose.yml`, `deploy/*` | Suite automatizada `unittest`, CI en Pull Requests y empaquetado reproducible. |

### 1.3 Vista de Procesos (Flujo de Contribución, Moderación y Notificación)

```mermaid
sequenceDiagram
    participant U as Usuario (Docente/Estudiante)
    participant FE as Frontend (app.js / workspace_ui.js)
    participant SRV as server.py (MusicalAtlasHandler)
    participant ML as LocalTfidfTagSuggester
    participant DB as SQLite (WAL)
    participant N as NotificationDispatcher

    U->>FE: Completa contexto y solicita sugerencias
    FE->>SRV: POST /api/tags/suggest (Bearer o público)
    SRV->>ML: suggest(song_payload, catalog, lang)
    ML-->>SRV: Top-K códigos cerrados + razón
    SRV-->>FE: Sugerencias multilingües
    U->>FE: Envía canción (POST /api/songs)
    SRV->>DB: Valida etiquetas cerradas + INSERT status='pending'
    SRV-->>FE: 201 Created (en moderación)
    Note over SRV,N: Moderador aprueba (PUT /api/songs/:id/moderate)
    SRV->>DB: UPDATE status='approved' + record_activity()
    SRV->>N: notify(InAppSqliteChannel + SmtpEmailChannel)
    N->>DB: INSERT notifications (unread)
```

### 1.4 Vista Física y Despliegue

```mermaid
flowchart LR
    USR["Navegador (Docente / Estudiante / Invitado)"] -->|"HTTPS :443"| NGX["Nginx Reverse Proxy (deploy/nginx-atlas.conf, client_max_body_size 15M)"]
    NGX -->|"HTTP 127.0.0.1:8000"| APP["Docker / systemd: Python ThreadingTCPServer (server.py)"]
    APP -->|"Tiles públicos gratuitos"| TILES["CARTO Voyager / OpenTopoMap"]
    APP -->|"Opcional si GOOGLE_CLIENT_ID"| GIS["Google Identity Services"]
    APP -->|"Volumen persistente /data"| VOL["/data/database.db (WAL) + /data/uploads/"]
```

### 1.5 Decisiones de Diseño y Alternativas Descartadas

1. **Cartografía Leaflet gratuita (`CARTO Voyager` Político + `OpenTopoMap` Físico) vs. Mapbox / Google Maps:** se descartaron APIs comerciales por presupuesto cero y riesgo de bloqueo en el servidor universitario; Leaflet + `countries.json` local resuelve fronteras y relieve sin llaves pagadas.
2. **Motor ML local TF-IDF Unicode vs. LLM externo por API:** se descartó OpenAI/Gemini externo para mantener costo cero y latencia local (`< 50 ms` sin red), garantizando que toda sugerencia pertenezca al catálogo cerrado de Ulises.
3. **Barra superior Opción B (`Mapa | Biblioteca | Foro`) + campana vs. menú lateral recargado:** en iteraciones previas el menú lateral con expansión por `hover` provocaba desplazamientos bruscos; se separaron los tres espacios arriba y se dejó una barra lateral compacta con panel *Vista*.
4. **Notificaciones internas en SQLite + SMTP opcional vs. servicio externo de correo (SendGrid/SES):** sin credenciales SMTP institucionales ni DNS SPF/DKIM en pruebas locales, el envío directo rebota cuentas ficticias; las notificaciones en SQLite son 100 % gratuitas y confiables, manteniendo `SmtpEmailChannel` listo vía `.env`.

---

## 2. Patrones de Diseño y Principios SOLID en el Código Real

### 2.1 Patrón 1: Strategy (Comportamiento) — Sugeridor de Etiquetas

- **Ubicación:** [services/tag_suggester.py](../services/tag_suggester.py) (`TagSuggester(ABC)` en línea `180` y `LocalTfidfTagSuggester` en línea `188`) inyectado en [server.py](../server.py) (`TAG_SUGGESTER = LocalTfidfTagSuggester()`).
- **Problema que resuelve:** desacoplar el cálculo de sugerencias de etiquetas del controlador HTTP `MusicalAtlasHandler`, evitando condicionales acoplados al algoritmo en `server.py`.
- **Principios SOLID aplicados:**
  - **OCP (Abierto/Cerrado):** permite añadir una nueva estrategia (por ejemplo `EmbeddingsTagSuggester(TagSuggester)`) implementando `suggest(...)` sin modificar el endpoint `handle_suggest_tags` en `server.py`.
  - **DIP (Inversión de Dependencias):** el servidor depende de la abstracción del método `suggest(song_payload, catalog, approved_examples, limit, lang)` y no de los detalles internos de tokenización TF-IDF.
- **Comparación sin el patrón:** sin `TagSuggester(ABC)`, el algoritmo TF-IDF, los *stopwords* en 8 idiomas y las reglas heurísticas vivirían dentro de `handle_suggest_tags` en `server.py`; cambiar o probar otro motor obligaría a editar el servidor HTTP y acoplaría las pruebas unitarias al levantamiento de red.

### 2.2 Patrón 2: Strategy / Composite (Comportamiento) — Canales de Notificación

- **Ubicación:** [services/notifications.py](../services/notifications.py) (`NotificationChannel(ABC)`, `InAppSqliteChannel`, `SmtpEmailChannel`, `NotificationDispatcher`).
- **Problema que resuelve:** entregar avisos ante eventos (moderación, comentarios, respuestas en Foro, reportes, cambios de rol) permitiendo activar o desactivar canales externos sin tocar cada endpoint del servidor.
- **Principios SOLID aplicados:** **SRP** (cada canal encapsula su mecanismo: SQLite vs. `smtplib`), **OCP** (agregar Telegram/Webhook o correo institucional sería una nueva subclase de `NotificationChannel` añadida a `NotificationDispatcher`) y **LSP** (todo canal respeta el mismo contrato `send(cursor, event, recipients)`).

### 2.3 Otros Patrones Estructurales / Arquitectónicos presentes

- **Facade / Adapter local (`AtlasPrefs`):** [js/preferences_and_profile_ui.js](../js/preferences_and_profile_ui.js) encapsula lectura/escritura JSON (`localStorage` / `sessionStorage`), exportación/importación `.json` y migración de claves antiguas detrás de una única API de navegador.
- **Guard / Proxy de Estáticos (`resolve_public_static_relpath`):** [server.py](../server.py) aplica lista blanca explícita antes de delegar en `SimpleHTTPRequestHandler.do_GET`, bloqueando acceso directo a `database.db`, `.env` y código fuente `.py`.

### 2.4 Autocrítica Honesta: Dónde el Código Aún Viola Principios SOLID

- **Violación parcial de SRP (Responsabilidad Única) en `MusicalAtlasHandler` (`server.py`):** aunque se extrajeron los servicios `taxonomy.py`, `tag_suggester.py`, `community_workspace.py` y `notifications.py`, la clase `MusicalAtlasHandler` sigue concentrando en un solo archivo de ~4.300 líneas el enrutamiento HTTP, validaciones de negocio de canciones/usuarios y consultas SQLite directas. Una evolución en `v2.1` sería dividirla en controladores o repositorios por dominio (`SongRepository`, `UserRepository`, `AuthRouter`).
- **Acoplamiento en frontend (`app.js`):** aunque parte de la interfaz se modularizó en `js/*.js`, `app.js` aún mantiene estado global compartido para el mapa y paneles laterales.

---

## 3. Pruebas Automatizadas, Métricas de Calidad y Límites

### 3.1 Estrategia de Pruebas (`tests/`)

La suite de **19 pruebas automatizadas** (`python -m unittest discover -s tests -v`) combina pruebas unitarias con particiones y valores límite más pruebas de integración reales contra servidor HTTP + SQLite temporal aislado:

| Archivo de pruebas | Qué valida (ejemplos de límite/partición e integración) |
|---|---|
| `tests/test_api.py` | Integridad criptográfica PBKDF2, registro inválido (`username < 3` chars -> `400`, `password < 4` -> `400`), flujo completo canción/moderación/comentarios y aislamiento de reportes confidenciales del Dueño (`403`). |
| `tests/test_taxonomy_and_suggester.py` | Migración reversible `.pre-taxonomy.bak`, cierre de etiquetas (`400` para rol `user` con etiqueta inexistente), privacidad Eje 4b, texto vacío en sugeridor (`[]`) y *evals* multilingües en 8 idiomas (`>= 85 %` acierto). |
| `tests/test_profile_and_google_auth.py` | Edición de perfil (`PATCH /api/auth/profile`), rechazo de `displayName < 2` / cargo inválido, idempotencia de Google Sign-In simulado y migración de esquema legado. |
| `tests/test_community_and_deploy.py` | Lista blanca de estáticos (`403` en `database.db`, `.env`, `server.py`, `../server.py`), validación binaria de PDFs falsos (`400`), fijado personal e insignia *Popular* (`score >= 2`), regla del último Dueño (`403`), modo producción + códigos `.env`, y notificaciones internas (`401` invitado, no leídas -> leídas) + versión `v2.0.0` en `/api/health`. |

### 3.2 Métrica de Calidad, Umbrales y Límites Medidos

Medición ejecutada con `python -m unittest` y trazador estándar `trace` sobre hilos activos:

- **Umbral de aprobación de suite (`unittest`):** **`100 %`** (`19 / 19` pruebas OK en `~4.5 s`).
- **Umbral de calidad del sugeridor local (*evals* en 8 idiomas):** **`>= 85 %`** de coincidencia esperada en casos de prueba (`test_03_local_ml_suggester_evals_and_boundary`).
- **Cobertura de líneas ejecutadas (`trace` con hilos):**
  - `services/community_workspace.py`: **`80.2 %`** (`146 / 182` líneas ejecutables).
  - `services/tag_suggester.py`: **`64.1 %`** (`180 / 281` líneas ejecutables).
  - `server.py`: **`55.6 %`** (`1886 / 3391` líneas ejecutables).
  - `services/notifications.py`: **`37.6 %`** (`38 / 101`; el resto corresponde al envío SMTP externo desactivado sin servidor SMTP real).
- **Límites reconocidos de estas métricas (clave para evaluación *Destacado*):**
  1. **La cobertura de líneas no equivale a verificación funcional:** ejecutar una línea no garantiza que las aserciones cubran todas las combinaciones de reglas de negocio ni que no existan bugs visuales/XSS en el navegador (por eso se complementó con pruebas end-to-end en navegador real y validación de escapes HTML).
  2. **Módulos de datos estáticos:** en Python `trace`, diccionarios multilínea como `seed_songs_catalog.py` (`4.2 %`) y `taxonomy.py` (`26.1 %`) reducen artificialmente el porcentaje global aunque sus datos se importen y validen completos.
  3. **Demostración de detección de fallos:** bajo instrumentación `trace` pesada la aserción de rendimiento `< 500 ms` detectó la degradación (`1121 ms`), y cualquier ruptura en reglas RBAC, cierre de etiquetas o última cuenta `owner` hace fallar la prueba correspondiente de inmediato.

---

## 4. Guía Breve para la Exposición (6 Bloques — 10 a 15 min)

1. **Contexto y problema (1 min):** necesidad del docente/investigador de cartografiar relaciones geográficas en canciones sin depender de APIs pagadas ni perder rigor taxonómico.
2. **Requisitos del MVP (1 min):** matriz `OBJ -> RU -> RS` en `docs/TRAZABILIDAD_Y_ALCANCE.md`, priorización MoSCoW y lo reservado a `v2` (SMTP institucional con SPF/DKIM, Google OAuth en dominio TI).
3. **Demostración en vivo sobre servidor desplegado (4–5 min):** pantalla inicial + preferencias JSON -> explorar/filtrar canciones en Mapa Político/Físico -> flujo de error (etiqueta cerrada / archivo inválido en Biblioteca / intentar quitar último Dueño) -> moderación + notificación en campana + Foro.
4. **Arquitectura y código (3–5 min):** mostrar las vistas `4+1` de este documento -> abrir `services/tag_suggester.py` y `services/notifications.py` para mostrar **Strategy (OCP/DIP)** y explicar la deuda parcial de **SRP** en `server.py`.
5. **Pruebas, CI y despliegue (1–2 min):** ejecutar `python -m unittest discover -s tests -v`, mostrar umbral `100 %` / *evals* `>= 85 %` y sus límites, mostrar `.github/workflows/ci.yml` y `Dockerfile` / `DESPLIEGUE_SERVIDOR.md`.
6. **Validación con el cliente y cierre (1 min):** estado del acta de aceptación, ajustes hechos por feedback del cliente (Político/Físico sin biomas, etiquetas cerradas, traspaso de Dueño) y hoja de ruta `v2`.
