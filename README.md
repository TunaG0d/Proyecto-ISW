# Atlas Musical Geográfico (`v2.0.0`)

Plataforma web interactiva de geografía musical para explorar canciones geolocalizadas, consultar e investigar fuentes bibliográficas y debatir en comunidad.

**Versión SemVer:** `v2.0.0` (arquitectura modular Opción B, taxonomía relacional de 5 ejes, Biblioteca, Foro, roles con códigos institucionales y notificaciones internas gratuitas).

---

## Capacidades Principales

- **Pantalla de bienvenida y preferencias en JSON local:**
  - Selección inicial de idioma (8 idiomas), tema (*Oscuro*, *Claro*, *Alto Contraste*), escala tipográfica (`100%`, `112%`, `125%`) y modo de entrada (**Cuenta / Google Sign-In / Invitado**).
  - Pop-up de consentimiento para recordar o usar temporalmente las preferencias en formato JSON (`atlas_user_preferences_v1`), con opciones de exportar e importar `.json`.
- **Navegación modular en 3 espacios (`Opción B`):**
  - **Mapa Musical:** cartografía Leaflet (**Político** con fronteras `countries.json` y **Físico / Relieve** OpenTopoMap, sin API keys de pago), línea de tiempo interactiva, filtros multi-eje, consulta externa de letras y menú lateral minimalista con tooltips sin desplazamiento automático.
  - **Biblioteca de Investigaciones:** repositorio curado con carga validada de **PDF e imágenes** (`.pdf`, `.png`, `.jpg`, `.jpeg`, `.webp` por firma binaria real y límite configurable en `UPLOADS_DIR`) o enlaces externos, sujeta a revisión en Moderación.
  - **Foro de Discusión:** hilos por categoría con respuestas, **fijado personal** según el interés de cada usuario (cuenta o invitado) e insignia **Popular** calculada automáticamente según interacción (`Apoyos` y respuestas).
- **Taxonomía relacional de 5 ejes y sugeridor ML local:**
  - Catálogo cerrado multilingüe (`services/taxonomy.py`, `services/taxonomy_i18n.py`) + sugeridor local TF-IDF/coseno (`services/tag_suggester.py`) en 8 idiomas.
- **Notificaciones 100 % gratuitas:** campana persistente en la barra superior (SQLite) para aportes moderados, comentarios en canciones, respuestas en el Foro, reportes y cambios de rol, con canal `SMTP` opcional en `.env` (`services/notifications.py`).
- **Control de roles y entrega institucional:**
  - Jerarquía `user` / `moderator` / `owner` con auditoría reversible, reporte confidencial, **Nombrar Dueño** y **Transferir propiedad** para ceder el control total al docente responsable.

---

## Arquitectura del Proyecto

- **Backend (Python 3.11+ librería estándar + SQLite WAL):**
  - `server.py`: servidor HTTP RESTful (`ThreadingTCPServer`), lista blanca estricta de estáticos públicos (protege `database.db`, `.env` y código fuente), sesiones, RBAC y rutas de canciones, Biblioteca, Foro y Notificaciones.
  - `services/`: `taxonomy.py`, `taxonomy_i18n.py`, `tag_suggester.py`, `seed_songs_catalog.py`, `community_workspace.py` y `notifications.py`.
- **Frontend (HTML / CSS / JS + Leaflet):**
  - `index.html`, `styles.css`, `app.js` y `js/` (`i18n.js`, `taxonomy_ui.js`, `preferences_and_profile_ui.js`, `workspace_ui.js`, `library_forum_ui.js`).

---

## Ejecución Local

```powershell
python -u server.py
```

Abrir `http://localhost:8000` (estado del servidor en `http://localhost:8000/api/health`).

## Pruebas Automatizadas

```powershell
python -m unittest discover -s tests -v
```

## Despliegue en Servidor Universitario

El proyecto incluye paquete completo para producción en **Docker** (`Dockerfile`, `docker-compose.yml`, `.dockerignore`) y **Linux nativo** (`deploy/nginx-atlas.conf`, `deploy/atlas-musical.service`), junto con variables de endurecimiento en `.env.example` (`APP_ENV=production`, `ENABLE_DEMO_AUTH=false`, `ENABLE_DEFAULT_DEMO_SEED=false`, `SEED_OWNER_*`, `MOD_INVITE_CODE`, `OWNER_INVITE_CODE`).

Consulta la guía de despliegue en [docs/DESPLIEGUE_SERVIDOR.md](docs/DESPLIEGUE_SERVIDOR.md), la arquitectura y patrones SOLID en [docs/ARQUITECTURA_Y_DISENO.md](docs/ARQUITECTURA_Y_DISENO.md), la matriz de requisitos en [docs/TRAZABILIDAD_Y_ALCANCE.md](docs/TRAZABILIDAD_Y_ALCANCE.md) y el registro de IA en [docs/AI_LOG.md](docs/AI_LOG.md).
