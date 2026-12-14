# Guía de Despliegue en Servidor Universitario

Esta guía resume cómo publicar **Atlas Musical Geográfico** de forma segura en un servidor oficial de la universidad (tanto con **Docker** como con **Linux + systemd + Nginx**). No requiere servicios de pago ni API keys externas obligatorias.

---

## 1. Requisitos del servidor

- **Python 3.11 o superior** (usa solo librería estándar; sin paquetes externos pesados) **o Docker + Docker Compose**.
- Carpeta persistente fuera del repositorio para guardar:
  - `DB_PATH`: base de datos SQLite (ej. `/var/lib/atlas-musical/database.db` o volumen Docker `/data/database.db`).
  - `UPLOADS_DIR`: PDFs e imágenes subidas a la Biblioteca (ej. `/var/lib/atlas-musical/uploads` o `/data/uploads`).

---

## 2. Configurar variables seguras (`.env`)

Crea un archivo `.env` a partir de `.env.example` antes de iniciar el servidor (nunca subas `.env` con claves reales a Git):

```bash
cp .env.example .env
```

Ajusta en `.env` los valores para producción universitaria:

```env
HOST=127.0.0.1
PORT=8000
APP_ENV=production
ENABLE_DEMO_AUTH=false
ENABLE_DEFAULT_DEMO_SEED=false

# Cuenta inicial de Propietario (Owner) para administrar y luego traspasar al profesor
SEED_OWNER_USERNAME=profesor.admin
SEED_OWNER_PASSWORD=CambiaEstaClaveSegura2026
SEED_OWNER_NAME=Propietario del Atlas

# Códigos institucionales para autorizar registro directo como Moderador o Dueño
MOD_INVITE_CODE=CambiaEsteCodigoModerador2026
OWNER_INVITE_CODE=CambiaEsteCodigoDueno2026

# Rutas persistentes fuera de la carpeta web pública
DB_PATH=/var/lib/atlas-musical/database.db
UPLOADS_DIR=/var/lib/atlas-musical/uploads
MAX_LIBRARY_UPLOAD_BYTES=12582912
MAX_BODY_BYTES=2097152

# Seguridad CORS (ajusta al dominio oficial cuando esté publicado)
ALLOWED_ORIGIN=https://atlas.universidad.edu

# Opcional: si TI o el profesor generan un Client ID en Google Cloud Console
GOOGLE_CLIENT_ID=

# Notificaciones internas (siempre activas en SQLite, 100 % gratuitas).
# SMTP externo solo si TI entrega correo institucional con SPF/DKIM configurado:
SMTP_ENABLED=false
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
SMTP_FROM=
```

> **Notificaciones por correo vs. notificaciones internas gratuitas:** La plataforma incluye una campana de notificaciones internas en SQLite 100 % gratuita (avisos de moderación de canciones/Biblioteca, comentarios nuevos en canciones, respuestas en hilos del Foro, reportes y cambios de rol). El envío externo por correo (`smtplib`) queda preparado como opción desactivada por defecto (`SMTP_ENABLED=false`) porque requiere credenciales reales del servidor SMTP universitario (y configuración DNS `SPF/DKIM` para no caer en spam o rebotar con cuentas de prueba ficticias).

> **Seguridad de roles y registro en producción:** Con `APP_ENV=production` y `ENABLE_DEFAULT_DEMO_SEED=false` no se crean contraseñas débiles por defecto (`owner123`, `mod123`, `docente123`). La interfaz ofrece botones de inicio de sesión y registro por rol (**Usuario**, **Moderador**, **Dueño**): el registro público crea cuentas estándar `Usuario`, mientras que el registro directo de `Moderador` o `Dueño` exige el código institucional configurado en `MOD_INVITE_CODE` / `OWNER_INVITE_CODE` (o que un `Dueño` ya autenticado cree/ascienda la cuenta). Además, el ingreso soporta tanto nombre de usuario como correo electrónico.

---

## 3. Opción A: Despliegue con Docker Compose

1. Copia `.env.example` a `.env` con las claves de producción (si usas Docker, fija `HOST=0.0.0.0` dentro de `.env` o mantén el valor por defecto del contenedor).
2. Levanta el servicio:
   ```bash
   docker compose up -d --build
   ```

- La aplicación quedará escuchando en el puerto configurado (`8000`) bajo el usuario sin privilegios `atlas`, con almacenamiento persistente en el volumen `atlas_data` (`/data/database.db` y `/data/uploads`).
- Healthcheck automático disponible en `GET /api/health`.

---

## 4. Opción B: Despliegue en Linux (Ubuntu / Debian) con systemd + Nginx

1. Copia el proyecto a `/opt/atlas-musical` y crea el directorio de datos:
   ```bash
   sudo mkdir -p /var/lib/atlas-musical/uploads /etc/atlas-musical
   sudo chown -R www-data:www-data /var/lib/atlas-musical
   ```
2. Guarda tu `.env` en `/etc/atlas-musical/.env` (con permisos `chmod 600 /etc/atlas-musical/.env`).
3. Instala el servicio [atlas-musical.service](../deploy/atlas-musical.service):
   ```bash
   sudo cp deploy/atlas-musical.service /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now atlas-musical
   ```
4. Configura [nginx-atlas.conf](../deploy/nginx-atlas.conf) y activa HTTPS con Certbot según las políticas de TI de la universidad.

---

## 5. Activar "Iniciar sesión con Google" (Opcional y gratuito)

1. Con una cuenta institucional en Google Cloud Console (sin cobros ni API de pago), crea un **ID de cliente OAuth 2.0 (Aplicación web)**.
2. Agrega en *Orígenes autorizados de JavaScript*: `https://atlas.universidad.edu` (y `http://localhost:8000` para pruebas).
3. Copia el Client ID en `GOOGLE_CLIENT_ID=...` dentro del `.env` y reinicia el servicio. El botón aparecerá automáticamente en la pantalla de bienvenida y en *Iniciar sesión*.

---

## 6. Traspasar el control total (Dueño / Owner) al profesor

1. Pide al profesor que cree su cuenta (o inicia con la cuenta preparada para él).
2. Entra con tu sesión actual de **Propietario (Owner)** y abre el **Panel del Owner** (ícono de corona).
3. En la lista de usuarios o gestión:
   - Usa **Nombrar Dueño** si quieres que ambos tengan control total durante la entrega.
   - Usa **Transferir propiedad** cuando desees cederle el control exclusivo (el profesor queda como `Owner` y tu cuenta pasa automáticamente a `Moderador`).
4. El sistema impide revocar al último `Owner` activo para evitar que la plataforma quede sin administración.

---

## 7. Respaldos recomendados

Como SQLite funciona en modo `WAL`, respalda periódicamente con:

```bash
sqlite3 /var/lib/atlas-musical/database.db ".backup '/var/backups/atlas_$(date +%F).db'"
tar -czf /var/backups/atlas_uploads_$(date +%F).tar.gz -C /var/lib/atlas-musical uploads
```

---

## 8. Lista de verificación rápida antes de publicar

- [ ] `APP_ENV=production`, `ENABLE_DEMO_AUTH=false` y `ENABLE_DEFAULT_DEMO_SEED=false` en `.env`.
- [ ] `SEED_OWNER_USERNAME` y `SEED_OWNER_PASSWORD` cambiados por credenciales fuertes, además de `MOD_INVITE_CODE` / `OWNER_INVITE_CODE` si habilitarán registro por rol con código.
- [ ] `DB_PATH` y `UPLOADS_DIR` apuntando fuera del código web (o al volumen `/data` en Docker) con permisos de escritura para el usuario del servicio (`www-data` o `atlas`).
- [ ] HTTPS habilitado en Nginx (`certbot`) y `client_max_body_size 15M` activo para permitir subidas de Biblioteca.
- [ ] `GET /api/health` responde `{"status": "ok", "db": "ok"}` y `GET /database.db` / `GET /.env` devuelven `403`.
