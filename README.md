# Atlas Musical Geográfico

Plataforma interactiva de geografía musical mundial para explorar relaciones entre canciones, territorios, temporalidad y contexto cultural.

---

## Capacidades Principales

- **Mapa interactivo Leaflet (sin API keys de pago):**
  - **Mapa Político:** cartografía base OpenStreetMap con fronteras nacionales (`countries.json`) y límite horizontal sin repetición infinita.
  - **Mapa Físico (Relieve):** curvas de nivel, altimetría y geomorfología (OpenTopoMap).
- **Línea de tiempo musical interactiva:**
  - Control flotante arrastrable, redimensionable y fijable (`pin`) con soporte para tema Oscuro, Claro y Alto Contraste.
  - Modos de año puntual, acumulación progresiva o rango de dos puntas (**Abarcar período**), reproduciendo automáticamente la evolución cronológica.
  - Diferenciación visual y leyenda por **Lanzada en**, **Referencia el año** o **Ambas**, integrada con los filtros activos.
- **Taxonomía relacional de 5 ejes y sugeridor ML local:**
  - Catálogo cerrado multilingüe (8 idiomas: ES, EN, ZH, HI, FR, AR, PT, RU) con ejes de relación territorial, mirada temporal, escala geográfica, contraste vivido privado, paisaje de interiorización y temáticas.
  - Sugeridor automático local basado en TF-IDF y similitud coseno en `services/tag_suggester.py` (sin llamadas externas de pago).
  - Curaduría de etiquetas y revisión de candidatos emergentes exclusiva para `moderator` y `owner`.
- **Contribuciones multigeométricas y moderación:**
  - Marcado espacial de **Punto**, **Línea** o **Área/Polígono** con vértices arrastrables y control de deshacer/cancelar envío.
  - Moderación de canciones, reportes, gestión de usuarios/moderadores y auditoría de ediciones.
- **Accesibilidad, internacionalización y cuentas:**
  - Traducción completa de la interfaz y taxonomía en 8 idiomas (`js/i18n.js`).
  - Temas visuales (Oscuro, Claro, Alto Contraste), escalado tipográfico (`100%`, `112%`, `125%`), reducción de animaciones y bloqueo de expansión automática del menú lateral.
  - Edición de perfil (`country`, `profileType`, insignia de contribuyente, preferencia de nombre visible vs. `@usuario`) y soporte opcional de Google Sign-In mediante `GOOGLE_CLIENT_ID`.

---

## Arquitectura del Proyecto

### Backend (Python 3 + SQLite)
- **`server.py`**: Servidor HTTP RESTful nativo, autenticación por sesión, RBAC (`user`, `moderator`, `owner`), endpoints de canciones, geometrías, comentarios, reportes, taxonomía y perfil.
- **`services/`**:
  - `taxonomy.py` y `taxonomy_i18n.py`: esquema relacional de 5 ejes, códigos ISO y traducciones en 8 idiomas.
  - `tag_suggester.py`: motor local TF-IDF / coseno para sugerir etiquetas cerradas.
  - `seed_songs_catalog.py`: catálogo inicial curado de canciones geolocalizadas.
- **`database.db`**: Base SQLite persistente (se crea o migra automáticamente al iniciar `server.py`).

### Frontend (HTML / CSS / JavaScript vanilla + Leaflet)
- **`index.html`**: Estructura accesible con barra lateral anclable/colapsable, paneles modulares y modales.
- **`styles.css`**: Sistema de diseño responsivo con temas Oscuro, Claro y Alto Contraste.
- **`app.js`**: Controlador principal del mapa Leaflet, búsqueda, filtros, línea de tiempo, contribuciones y moderación.
- **`js/`**:
  - `i18n.js`: diccionario multilingüe en 8 idiomas y traductor de la interfaz.
  - `taxonomy_ui.js`: controles de los 5 ejes, sugeridor ML local y curaduría de etiquetas.
  - `preferences_and_profile_ui.js`: temas visuales, accesibilidad, perfil e integración Google Auth.

---

## Cómo Ejecutar Localmente

1. *(Opcional)* Copia `.env.example` a `.env` y ajusta `PORT`, `DB_PATH` o `GOOGLE_CLIENT_ID` si lo necesitas (nunca subas `.env` a Git).
2. En la raíz del proyecto ejecuta:
   ```powershell
   python -u server.py
   ```
3. Abre en tu navegador:
   ```
   http://localhost:8000
   ```
   Endpoint de salud del servidor: `http://localhost:8000/api/health`.

## Pruebas Automatizadas y Documentación

- **Ejecutar la suite de pruebas** (sobre bases SQLite temporales aisladas):
  ```powershell
  python -m unittest discover -s tests -v
  ```
- **Documentación de ingeniería:** ver `docs/TRAZABILIDAD_Y_ALCANCE.md` y `docs/AI_LOG.md`.
