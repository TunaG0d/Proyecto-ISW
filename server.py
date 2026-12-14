import http.server
import socketserver
import json
import sqlite3
import os
import math
import posixpath
import re
import shutil
import hashlib
import secrets
import datetime
import urllib.request
from urllib.parse import urlparse, parse_qs, quote

from services.taxonomy import (
    ISO_LANGUAGES,
    SUPPORTED_UI_LANGS,
    extract_emergent_candidates,
    generate_tag_code,
    get_all_tag_labels,
    get_localized_tag_fields,
    normalize_text,
    resolve_language_iso,
    resolve_tags_for_submission,
    seed_taxonomy_tables,
)
from services.tag_suggester import LocalTfidfTagSuggester
from services.seed_songs_catalog import seed_extended_songs
from services.community_workspace import (
    VALID_FORUM_CATEGORIES,
    VALID_LIBRARY_CATEGORIES,
    detect_safe_library_mime,
    generate_stored_filename,
    init_community_tables,
    parse_multipart_form_data,
    sanitize_original_filename,
    serialize_library_row,
)
from services.notifications import (
    NotificationDispatcher,
    SmtpEmailChannel,
    init_notifications_table,
    serialize_notification_row,
)

APP_VERSION = "2.0.0"
TAG_SUGGESTER = LocalTfidfTagSuggester()
NOTIFICATION_DISPATCHER = NotificationDispatcher()
VALID_AXES = ("eje1_relacion", "eje2_mirada", "eje3_escala", "eje5_paisaje", "eje5_tono", "tematica")
VALID_CONTRAST_TYPES = ("SIMILAR", "CONTRASTA", "AMBAS")
STATIC_ALLOWED_EXACT = {"index.html", "styles.css", "app.js", "countries.json"}
STATIC_ALLOWED_PREFIXES = ("js/", "leaflet/")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def load_env_file(env_path: str):
    """Carga variables de un archivo .env local sin sobrescribir el entorno del sistema."""
    if not os.path.exists(env_path):
        return
    try:
        with open(env_path, "r", encoding="utf-8") as fh:
            for raw_line in fh:
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                key, val = line.split("=", 1)
                key = key.strip()
                val = val.strip().strip('"').strip("'")
                if key:
                    os.environ.setdefault(key, val)
    except Exception:
        pass


load_env_file(os.path.join(BASE_DIR, ".env"))

HOST = os.environ.get("HOST", "").strip()
PORT = int(os.environ.get("PORT", 8000))
DB_PATH = os.environ.get("DB_PATH") or os.path.join(BASE_DIR, "database.db")
UPLOADS_DIR = os.environ.get("UPLOADS_DIR") or os.path.join(BASE_DIR, "uploads")
APP_ENV = (os.environ.get("APP_ENV") or "development").strip().lower()
ENABLE_DEMO_AUTH = os.environ.get(
    "ENABLE_DEMO_AUTH",
    "false" if APP_ENV == "production" else "true",
).strip().lower() in ("1", "true", "yes", "on")
ENABLE_DEFAULT_DEMO_SEED = os.environ.get(
    "ENABLE_DEFAULT_DEMO_SEED",
    "false" if APP_ENV == "production" else "true",
).strip().lower() in ("1", "true", "yes", "on")
ALLOWED_ORIGIN = os.environ.get("ALLOWED_ORIGIN", "*").strip() or "*"
MAX_BODY_BYTES = int(os.environ.get("MAX_BODY_BYTES", str(2 * 1024 * 1024)))
MAX_LIBRARY_UPLOAD_BYTES = int(os.environ.get("MAX_LIBRARY_UPLOAD_BYTES", str(12 * 1024 * 1024)))
GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "").strip()
TRANSLATION_CACHE = {}


def get_db_connection(db_path: str = None):
    """Abre SQLite con timeout seguro, llaves foráneas y row_factory consistente."""
    target = db_path or DB_PATH
    parent = os.path.dirname(os.path.abspath(target))
    if parent:
        os.makedirs(parent, exist_ok=True)
    conn = sqlite3.connect(target, timeout=15.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA busy_timeout = 10000")
    return conn

VALID_PROFILE_TYPES = (
    "Docente",
    "Estudiante",
    "Investigador",
    "Músico / Artista",
    "Gestor Cultural",
    "Público General",
)
VALID_ROLES = ("user", "moderator", "owner")
ROLE_POWER = {"user": 1, "moderator": 2, "owner": 3}
VALID_NAME_DISPLAY_MODES = ("display_name", "username")


def can_actor_manage_content(cursor, actor_user, target_user_id, fallback_role: str = "user") -> bool:
    """Aplica jerarquía estricta (owner > moderator > user), permitiendo siempre gestionar lo propio."""
    if not actor_user:
        return False
    actor_role = (actor_user.get("role") or "user").strip().lower()
    if actor_role == "owner":
        return True
    if target_user_id is not None and int(target_user_id) == int(actor_user["id"]):
        return True
    if actor_role != "moderator":
        return False

    target_role = (fallback_role or "user").strip().lower()
    if target_user_id is not None:
        cursor.execute("SELECT role FROM users WHERE id = ?", (int(target_user_id),))
        urow = cursor.fetchone()
        if urow and urow["role"]:
            target_role = str(urow["role"]).strip().lower()
    return ROLE_POWER.get(actor_role, 1) > ROLE_POWER.get(target_role, 1)


def get_public_user_label(username: str, display_name: str, name_display_mode: str = "display_name") -> str:
    """Retorna el identificador público elegido por el usuario (nombre personal o @usuario)."""
    clean_user = (username or "").strip()
    clean_disp = (display_name or "").strip()
    if name_display_mode == "username" and clean_user:
        return f"@{clean_user}"
    return clean_disp or (f"@{clean_user}" if clean_user else "Usuario")


def verify_google_id_token(id_token: str, expected_client_id: str):
    """Verifica un token ID de Google Identity Services mediante tokeninfo."""
    token = (id_token or "").strip()
    if not token or not expected_client_id:
        return None
    url = f"https://oauth2.googleapis.com/tokeninfo?id_token={quote(token)}"
    req = urllib.request.Request(url, headers={"Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=6) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    if not isinstance(payload, dict):
        return None
    if payload.get("aud") != expected_client_id:
        return None
    email_verified = payload.get("email_verified")
    if str(email_verified).lower() != "true" and email_verified is not True:
        return None
    if not payload.get("sub"):
        return None
    return payload

def hash_password(password: str, salt: str = None):
    if not salt:
        salt = secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt.encode('utf-8'), 120000)
    return dk.hex(), salt

def verify_password(password: str, stored_hash: str, salt: str) -> bool:
    if not password or not stored_hash or not salt:
        return False
    computed, _ = hash_password(password, salt)
    return secrets.compare_digest(computed, stored_hash)

def is_valid_email_syntax(addr: str) -> bool:
    clean = (addr or "").strip()
    if not clean or len(clean) > 120 or any(ch.isspace() for ch in clean):
        return False
    if clean.count("@") != 1:
        return False
    local, domain = clean.split("@", 1)
    return bool(local and "." in domain and not domain.startswith(".") and not domain.endswith("."))

def serialize_user_row(row):
    keys = row.keys()
    mode = (row['name_display_mode'] if 'name_display_mode' in keys else 'display_name') or 'display_name'
    if mode not in VALID_NAME_DISPLAY_MODES:
        mode = 'display_name'
    g_sub = (row['google_sub'] if 'google_sub' in keys else '') or ''
    return {
        "id": row['id'],
        "username": row['username'],
        "displayName": row['display_name'],
        "publicName": get_public_user_label(row['username'], row['display_name'], mode),
        "nameDisplayMode": mode,
        "role": row['role'],
        "profileType": row['profile_type'],
        "country": (row['country'] if 'country' in keys else '') or '',
        "isContributor": bool(row['is_contributor']) if 'is_contributor' in keys else False,
        "isVerified": bool(row['is_verified']) if 'is_verified' in keys else False,
        "isBanned": bool(row['is_banned']),
        "banReason": row['ban_reason'] or '',
        "email": (row['email'] if 'email' in keys else '') or '',
        "recoveryEmail": (row['recovery_email'] if 'recovery_email' in keys else '') or '',
        "avatarUrl": (row['avatar_url'] if 'avatar_url' in keys else '') or '',
        "authProvider": "google" if g_sub else "local",
        "createdAt": row['created_at']
    }

def dispatch_user_notifications(
    cursor,
    recipient_user_ids,
    *,
    category: str,
    title: str,
    message: str,
    link_area: str = "map",
    target_type: str = "",
    target_id=None,
    exclude_user_id=None,
):
    """Envía notificaciones internas (y SMTP si está activo) a cuentas válidas no suspendidas."""
    clean_ids = []
    for raw_id in (recipient_user_ids or []):
        try:
            uid = int(raw_id)
        except (TypeError, ValueError):
            continue
        if uid > 0 and (exclude_user_id is None or uid != int(exclude_user_id)) and uid not in clean_ids:
            clean_ids.append(uid)
    if not clean_ids:
        return

    placeholders = ",".join("?" for _ in clean_ids)
    cursor.execute(
        f"SELECT id, email FROM users WHERE is_banned = 0 AND id IN ({placeholders})",
        clean_ids,
    )
    recipients = [{"id": r["id"], "email": r["email"] or ""} for r in cursor.fetchall()]
    if not recipients:
        return

    NOTIFICATION_DISPATCHER.notify(
        cursor,
        {
            "category": category,
            "title": title,
            "message": message,
            "linkArea": link_area,
            "targetType": target_type,
            "targetId": target_id,
            "createdAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        },
        recipients,
    )


def notify_staff_roles(cursor, roles_tuple, **kwargs):
    placeholders = ",".join("?" for _ in roles_tuple)
    cursor.execute(f"SELECT id FROM users WHERE is_banned = 0 AND role IN ({placeholders})", tuple(roles_tuple))
    staff_ids = [r[0] for r in cursor.fetchall()]
    dispatch_user_notifications(cursor, staff_ids, **kwargs)


def record_activity(
    cursor,
    *,
    category: str,
    action_type: str,
    actor_user=None,
    actor_user_id=None,
    actor_name: str = '',
    actor_role: str = '',
    subject_user_id=None,
    subject_name: str = '',
    target_type: str = '',
    target_id=None,
    target_label: str = '',
    summary: str = '',
    before_obj=None,
    after_obj=None,
    reversible: bool = False,
    owner_only: bool = False
):
    if actor_user:
        actor_user_id = actor_user.get('id')
        actor_name = actor_user.get('publicName') or get_public_user_label(
            actor_user.get('username', ''),
            actor_user.get('displayName', ''),
            actor_user.get('nameDisplayMode', 'display_name'),
        )
        actor_role = actor_user.get('role', '')
    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    before_json = json.dumps(before_obj, ensure_ascii=False) if before_obj is not None else None
    after_json = json.dumps(after_obj, ensure_ascii=False) if after_obj is not None else None
    cursor.execute("""
        INSERT INTO activity_logs (
            category, action_type, actor_user_id, actor_name, actor_role,
            subject_user_id, subject_name, target_type, target_id, target_label,
            summary, before_json, after_json, reversible, is_reverted, owner_only, created_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
    """, (
        category, action_type, actor_user_id, actor_name, actor_role,
        subject_user_id, subject_name, target_type, target_id, target_label,
        summary, before_json, after_json, 1 if reversible else 0, 1 if owner_only else 0, now_iso
    ))
    return cursor.lastrowid

def serialize_activity_row(r):
    def safe_load(raw):
        if not raw:
            return None
        try:
            return json.loads(raw)
        except Exception:
            return None
    return {
        "id": r['id'],
        "category": r['category'],
        "actionType": r['action_type'],
        "actorUserId": r['actor_user_id'],
        "actorName": r['actor_name'] or 'Sistema',
        "actorRole": r['actor_role'] or '',
        "subjectUserId": r['subject_user_id'],
        "subjectName": r['subject_name'] or '',
        "targetType": r['target_type'] or '',
        "targetId": r['target_id'],
        "targetLabel": r['target_label'] or '',
        "summary": r['summary'] or '',
        "before": safe_load(r['before_json']),
        "after": safe_load(r['after_json']),
        "reversible": bool(r['reversible']),
        "isReverted": bool(r['is_reverted']),
        "revertedByName": r['reverted_by_name'] or '',
        "revertedAt": r['reverted_at'] or '',
        "ownerOnly": bool(r['owner_only']),
        "createdAt": r['created_at']
    }

ENRICHED_METADATA = {
    "Sube a Nacer Conmigo Hermano": {
        "genre": "Rock",
        "subgenre": "Rock Progresivo Andino",
        "country": "Perú",
        "climate": "Frío de Alta Montaña",
        "release_year": 1981,
        "lyrics": (
            "Sube a nacer conmigo, hermano.\n"
            "Dame la mano desde la profunda\n"
            "zona de tu dolor diseminado.\n"
            "No volverás del fondo de las rocas,\n"
            "no volverás del tiempo subterráneo.\n\n"
            "Mírame desde el fondo de la tierra,\n"
            "labrador, tejedor, pastor callado:\n"
            "domador de guanacos tutelares,\n"
            "albañil del andamio desafiado,\n"
            "aguador de las lágrimas andinas."
        )
    },
    "Río de los Pájaros Pintados (Ruta del Río Uruguay)": {
        "genre": "Folclore y Tradicional",
        "subgenre": "Canción Litoraleña / Chamamé",
        "country": "Argentina / Uruguay",
        "climate": "Subtropical Húmedo",
        "release_year": 1963,
        "lyrics": (
            "Del Iguazú hasta el Plata corre el río,\n"
            "espejo azul donde el monte se inclina;\n"
            "en la canoa va el pescador callado\n"
            "siguiendo el canto del pájaro pintado.\n\n"
            "Río Uruguay de barrancas y arenales,\n"
            "ceibos en flor que tiñen la ribera;\n"
            "tu corriente une orillas hermanas\n"
            "entre guitarras y brisas de la costa."
        )
    },
    "La Jardinera / Arriba Quemando el Sol": {
        "genre": "Cantautor / Nueva Canción",
        "subgenre": "Nueva Canción Chilena / Tonada",
        "country": "Chile",
        "climate": "Desértico / Árido",
        "release_year": 1966,
        "epoch_start": 1907,
        "epoch_end": 1930,
        "lyrics": (
            "Cuando fui para la pampa\n"
            "llevaba mi corazón\n"
            "contento como un jilguero,\n"
            "pero allá el sol me quemó.\n\n"
            "Y arriba quemando el sol,\n"
            "paso por las salitreras,\n"
            "tierras de polvo y rigor,\n"
            "donde el desierto despierta\n"
            "la memoria del trabajador."
        )
    },
    "Zamba de mi Esperanza": {
        "genre": "Folclore y Tradicional",
        "subgenre": "Zamba",
        "country": "Argentina",
        "climate": "Semiárido / Estepario",
        "release_year": 1964,
        "lyrics": (
            "Zamba de mi esperanza,\n"
            "amanecida como un querer,\n"
            "sueño, sueño del alma\n"
            "que a veces muere sin florecer.\n\n"
            "Estrella tú que miraste,\n"
            "tú que escuchaste mi padecer;\n"
            "estrella deja que cante,\n"
            "deja que quiera como yo sé."
        )
    },
    "La Flor de la Canela": {
        "genre": "Folclore y Tradicional",
        "subgenre": "Vals Peruano / Música Criolla",
        "country": "Perú",
        "climate": "Desértico / Árido",
        "release_year": 1950,
        "epoch_start": 1920,
        "epoch_end": 1940,
        "lyrics": (
            "Déjame que te cuente, limeño,\n"
            "déjame que te diga la gloria\n"
            "del ensueño que evoca la memoria\n"
            "del viejo puente, del río y la alameda.\n\n"
            "Jazmines en el pelo y rosas en la cara,\n"
            "airosa caminaba la flor de la canela;\n"
            "derramaba lisura y a su paso dejaba\n"
            "aromas de mixtura que en el pecho llevaba."
        )
    },
    "El Pescador": {
        "genre": "Tropical / Cumbia",
        "subgenre": "Cumbia Tradicional / Música Anfibia",
        "country": "Colombia",
        "climate": "Tropical Húmedo",
        "release_year": 1993,
        "lyrics": (
            "Va subiendo la corriente\n"
            "con chinchorro y atarraya,\n"
            "la canoa de bareque\n"
            "para llegar a la playa.\n\n"
            "El pescador habla con la luna,\n"
            "el pescador habla con la playa;\n"
            "no tiene fortuna, solo su atarraya,\n"
            "navegando entre las aguas de la ciénaga."
        )
    },
    "Canción de cuna para despertar a un negrito": {
        "genre": "Cantautor / Nueva Canción",
        "subgenre": "Canción de Cuna Afrocaribeña",
        "country": "Cuba",
        "climate": "Tropical Seco / Insular",
        "release_year": 1974,
        "lyrics": (
            "Duerme, negrito, ya sale el sol,\n"
            "brisa del mar sobre el cañaveral;\n"
            "canta la palma junto a la costa\n"
            "mientras despierta el día insular.\n\n"
            "Con tambor suave y dulce canción,\n"
            "eco del Caribe y su tradición,\n"
            "despierta pronto mirando el horizonte."
        )
    },
    "Volver a los 17": {
        "genre": "Cantautor / Nueva Canción",
        "subgenre": "Tonada / Sirilla",
        "country": "Chile",
        "climate": "Mediterráneo",
        "release_year": 1966,
        "lyrics": (
            "Volver a los diecisiete\n"
            "después de vivir un siglo\n"
            "es como descifrar signos\n"
            "sin ser sabio competente.\n\n"
            "Se va enredando, enredando,\n"
            "como en el muro la hiedra,\n"
            "y va brotando, brotando,\n"
            "como el musguito en la piedra."
        )
    }
}

def backup_database_before_migration():
    """Crea respaldo único previo si la BD existe y aún no contiene la tabla relacional 'tags'."""
    if not os.path.exists(DB_PATH) or os.path.getsize(DB_PATH) == 0:
        return None
    backup_path = f"{DB_PATH}.pre-taxonomy.bak"
    if os.path.exists(backup_path):
        return backup_path
    try:
        probe = sqlite3.connect(DB_PATH)
        cur = probe.cursor()
        cur.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='tags'")
        has_tags = cur.fetchone() is not None
        probe.close()
        if not has_tags:
            shutil.copy2(DB_PATH, backup_path)
            return backup_path
    except Exception:
        return None
    return None


def init_db():
    backup_database_before_migration()
    conn = get_db_connection()
    try:
        conn.execute("PRAGMA journal_mode = WAL")
    except Exception:
        pass
    cursor = conn.cursor()
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS songs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        artist TEXT NOT NULL,
        locality TEXT,
        geom_type TEXT DEFAULT 'point',
        lat REAL,
        lng REAL,
        coordinates_json TEXT,
        terrain TEXT,
        biome TEXT,
        tags TEXT,
        context TEXT NOT NULL,
        pedagogical_use TEXT,
        yt_link TEXT,
        status TEXT DEFAULT 'pending',
        moderation_note TEXT,
        genre TEXT,
        subgenre TEXT,
        country TEXT,
        climate TEXT,
        release_year INTEGER,
        lyrics TEXT,
        language TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # Migración segura de columnas adicionales para bases existentes
    cursor.execute("PRAGMA table_info(songs)")
    existing_cols = {row[1] for row in cursor.fetchall()}
    migrations = [
        ("genre", "TEXT"),
        ("subgenre", "TEXT"),
        ("country", "TEXT"),
        ("climate", "TEXT"),
        ("release_year", "INTEGER"),
        ("lyrics", "TEXT"),
        ("language", "TEXT"),
        ("submitted_by_user_id", "INTEGER"),
        ("submitted_by_name", "TEXT"),
        ("author_credits", "TEXT"),
        ("language_iso", "TEXT"),
        ("country_iso", "TEXT"),
        ("region_iso", "TEXT"),
        ("epoch_start", "INTEGER"),
        ("epoch_end", "INTEGER"),
        ("decade_label", "TEXT"),
        ("personal_reason", "TEXT")
    ]
    for col_name, col_type in migrations:
        if col_name not in existing_cols:
            cursor.execute(f"ALTER TABLE songs ADD COLUMN {col_name} {col_type}")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        display_name TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        profile_type TEXT NOT NULL DEFAULT 'Público General',
        country TEXT NOT NULL DEFAULT '',
        is_contributor INTEGER NOT NULL DEFAULT 0,
        name_display_mode TEXT NOT NULL DEFAULT 'display_name',
        google_sub TEXT,
        email TEXT DEFAULT '',
        recovery_email TEXT DEFAULT '',
        avatar_url TEXT DEFAULT '',
        is_verified INTEGER NOT NULL DEFAULT 0,
        is_banned INTEGER NOT NULL DEFAULT 0,
        ban_reason TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)
    cursor.execute("PRAGMA table_info(users)")
    user_cols = {row[1] for row in cursor.fetchall()}
    if "is_verified" not in user_cols:
        cursor.execute("ALTER TABLE users ADD COLUMN is_verified INTEGER NOT NULL DEFAULT 0")
        cursor.execute("UPDATE users SET is_verified = 1 WHERE role IN ('owner', 'moderator')")
    for ucol_name, ucol_def in (
        ("country", "TEXT NOT NULL DEFAULT ''"),
        ("is_contributor", "INTEGER NOT NULL DEFAULT 0"),
        ("name_display_mode", "TEXT NOT NULL DEFAULT 'display_name'"),
        ("google_sub", "TEXT"),
        ("email", "TEXT DEFAULT ''"),
        ("recovery_email", "TEXT DEFAULT ''"),
        ("avatar_url", "TEXT DEFAULT ''"),
    ):
        if ucol_name not in user_cols:
            cursor.execute(f"ALTER TABLE users ADD COLUMN {ucol_name} {ucol_def}")
    cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_google_sub ON users(google_sub) WHERE google_sub IS NOT NULL AND google_sub != ''")
    cursor.execute("UPDATE users SET is_contributor = 1 WHERE is_contributor = 0 AND id IN (SELECT DISTINCT submitted_by_user_id FROM songs WHERE submitted_by_user_id IS NOT NULL)")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        code_hash TEXT NOT NULL,
        code_salt TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        used INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_pwd_reset_user ON password_reset_tokens(user_id, used)")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        song_id INTEGER NOT NULL,
        user_id INTEGER,
        author TEXT NOT NULL,
        content TEXT NOT NULL,
        original_content TEXT,
        edited_at TEXT,
        is_deleted INTEGER NOT NULL DEFAULT 0,
        role TEXT DEFAULT 'Estudiante',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
    );
    """)
    cursor.execute("PRAGMA table_info(comments)")
    comment_cols = {row[1] for row in cursor.fetchall()}
    for cname, ctype in [
        ("user_id", "INTEGER"),
        ("original_content", "TEXT"),
        ("edited_at", "TEXT"),
        ("is_deleted", "INTEGER NOT NULL DEFAULT 0")
    ]:
        if cname not in comment_cols:
            cursor.execute(f"ALTER TABLE comments ADD COLUMN {cname} {ctype}")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS activity_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category TEXT NOT NULL,
        action_type TEXT NOT NULL,
        actor_user_id INTEGER,
        actor_name TEXT,
        actor_role TEXT,
        subject_user_id INTEGER,
        subject_name TEXT,
        target_type TEXT,
        target_id INTEGER,
        target_label TEXT,
        summary TEXT,
        before_json TEXT,
        after_json TEXT,
        reversible INTEGER NOT NULL DEFAULT 0,
        is_reverted INTEGER NOT NULL DEFAULT 0,
        reverted_by_name TEXT,
        reverted_at TEXT,
        owner_only INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        section TEXT,
        issue_type TEXT,
        description TEXT,
        contact TEXT,
        status TEXT DEFAULT 'open',
        target_type TEXT DEFAULT 'general',
        target_id INTEGER,
        target_label TEXT,
        reported_user_id INTEGER,
        reported_user_name TEXT,
        reported_user_role TEXT,
        reporter_user_id INTEGER,
        reporter_name TEXT,
        owner_only INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)
    cursor.execute("PRAGMA table_info(reports)")
    report_cols = {row[1] for row in cursor.fetchall()}
    report_migrations = [
        ("status", "TEXT DEFAULT 'open'"),
        ("target_type", "TEXT DEFAULT 'general'"),
        ("target_id", "INTEGER"),
        ("target_label", "TEXT"),
        ("reported_user_id", "INTEGER"),
        ("reported_user_name", "TEXT"),
        ("reported_user_role", "TEXT"),
        ("reporter_user_id", "INTEGER"),
        ("reporter_name", "TEXT"),
        ("owner_only", "INTEGER NOT NULL DEFAULT 0")
    ]
    for col_name, col_type in report_migrations:
        if col_name not in report_cols:
            cursor.execute(f"ALTER TABLE reports ADD COLUMN {col_name} {col_type}")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS tags (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        axis TEXT NOT NULL,
        parent_code TEXT,
        label_es TEXT NOT NULL,
        label_en TEXT,
        label_pt TEXT,
        def_es TEXT,
        def_en TEXT,
        def_pt TEXT,
        keywords TEXT,
        is_closed INTEGER NOT NULL DEFAULT 1,
        is_active INTEGER NOT NULL DEFAULT 1,
        is_system INTEGER NOT NULL DEFAULT 0,
        created_by_user_id INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS song_tags (
        song_id INTEGER NOT NULL,
        tag_id INTEGER NOT NULL,
        source TEXT NOT NULL DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (song_id, tag_id),
        FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS song_lived_contrast (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        song_id INTEGER NOT NULL,
        user_id INTEGER,
        contrast_type TEXT NOT NULL,
        comment TEXT,
        lat REAL,
        lng REAL,
        is_public INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (song_id) REFERENCES songs(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS emergent_tag_candidates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        term_normalized TEXT UNIQUE NOT NULL,
        display_term TEXT NOT NULL,
        suggested_axis TEXT NOT NULL DEFAULT 'tematica',
        song_id INTEGER,
        proposed_by_user_id INTEGER,
        frequency INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'pending',
        promoted_tag_code TEXT,
        reviewed_by_user_id INTEGER,
        reviewed_at TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """)

    # Cuentas iniciales (demo solo en desarrollo; en producción usa variables .env)
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0 and ENABLE_DEFAULT_DEMO_SEED:
        seed_users = [
            ("owner", "Propietario del Atlas", "owner123", "owner", "Investigador", 1),
            ("moderador", "Moderador Curatorial", "mod123", "moderator", "Docente", 1),
            ("docente", "Prof. Camila Rojas", "docente123", "user", "Docente", 0)
        ]
        for uname, dname, pwd, role, ptype, verified in seed_users:
            phash, salt = hash_password(pwd)
            cursor.execute(
                "INSERT INTO users (username, display_name, password_hash, salt, role, profile_type, is_verified) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (uname, dname, phash, salt, role, ptype, verified)
            )

    # Cuenta de Propietario configurada por .env para servidor universitario
    env_owner_user = (os.environ.get("SEED_OWNER_USERNAME") or "").strip().lower()
    env_owner_pass = (os.environ.get("SEED_OWNER_PASSWORD") or "").strip()
    env_owner_name = (os.environ.get("SEED_OWNER_NAME") or "Propietario del Atlas").strip()
    if env_owner_user and len(env_owner_pass) >= 4:
        cursor.execute("SELECT id FROM users WHERE LOWER(username) = ?", (env_owner_user,))
        if not cursor.fetchone():
            phash, salt = hash_password(env_owner_pass)
            cursor.execute(
                "INSERT INTO users (username, display_name, password_hash, salt, role, profile_type, is_verified) VALUES (?, ?, ?, ?, 'owner', 'Docente', 1)",
                (env_owner_user, env_owner_name, phash, salt)
            )

    # Canciones iniciales si la tabla está vacía
    cursor.execute("SELECT COUNT(*) FROM songs")
    count = cursor.fetchone()[0]
    if count == 0:
        seed_data = [
            (
                "Sube a Nacer Conmigo Hermano",
                "Los Jaivas",
                "Machu Picchu / Cusco, Perú",
                "point",
                -13.1631,
                -72.5450,
                None,
                "Altiplano / Cordillera",
                "Puna y Altiplano Andino",
                "Cordillera, Puna, Andino, Pablo Neruda, Charango, Alturas",
                "Obra fundamental que conecta la geografía andina con las alturas de Machu Picchu y la poesía de Pablo Neruda. Refleja la identidad territorial y la inmensidad de la cordillera de los Andes.",
                "Enseñanza de pisos ecológicos andinos, geomorfología de alta montaña y el diálogo entre literatura y geografía musical.",
                "https://www.youtube.com/watch?v=F3qE1Wb4gM0",
                "approved",
                "Validado con excelente contenido pedagógico."
            ),
            (
                "Río de los Pájaros Pintados (Ruta del Río Uruguay)",
                "Aníbal Sampayo",
                "Cuenca del Río Uruguay / Litoral Argentino-Uruguayo",
                "line",
                -31.3900,
                -58.0100,
                json.dumps([[-28.18, -54.95], [-29.72, -57.08], [-31.39, -58.01], [-32.48, -58.23], [-34.20, -58.35]]),
                "Cuenca Fluvial / Ribera",
                "Selva Paranaense y Espinal",
                "Río, Cuenca Fluvial, Litoral, Pesca Artesanal, Chamamé, Biodiversidad",
                "Retrata el trayecto del Río Uruguay ('río de los pájaros' en guaraní), la vida cotidiana de los pescadores artesanales y la flora ribereña que bordea la cuenca.",
                "Estudio de hidrografía fluvial sudamericana, cuencas compartidas y la influencia de los cursos de agua en los ritmos litoraleños.",
                "https://www.youtube.com/watch?v=kR2e_4o0Wqg",
                "approved",
                "Excelente representación de delimitación lineal (río/trayecto)."
            ),
            (
                "La Jardinera / Arriba Quemando el Sol",
                "Violeta Parra",
                "Pampa del Salitre / Desierto de Atacama, Chile",
                "polygon",
                -21.8000,
                -69.5000,
                json.dumps([[-20.10, -69.80], [-20.10, -69.20], [-23.50, -69.00], [-23.50, -70.10]]),
                "Desierto Hiperárido / Pampa",
                "Desierto de Atacama",
                "Desierto, Aridez, Salitre, Pampa, Clima Extremo, Resistencia",
                "Crónica descarnada del sol abrasador y la sequedad extrema del Desierto de Atacama, contrastada con la historia social de las oficinas salitreras chilenas.",
                "Comprensión de los climas áridos mundiales, la adaptación del ser humano en desiertos hiperáridos y la geografía económica del salitre.",
                "https://www.youtube.com/watch?v=Bq3W2Z7t3-c",
                "approved",
                "Aprobado: ejemplo sobresaliente de delimitación por área territorial."
            ),
            (
                "Zamba de mi Esperanza",
                "Jorge Cafrune",
                "Valles Calchaquíes / Salta, Argentina",
                "point",
                -24.7821,
                -65.4232,
                None,
                "Valles Calchaquíes",
                "Monte y Prepuna",
                "Quebrada, Valles, Gaucho, Zamba, Secano, Acústica de Valle",
                "Expresión viva del paisaje montañoso y quebradas del noroeste argentino, retratando la relación íntima entre el gaucho, la soledad y la aridez del relieve andino-pampeano.",
                "Geografía física del relieve de quebradas, valles transversales y su reflejo en la acústica de la zamba.",
                "https://www.youtube.com/watch?v=0hK22Qn5oYk",
                "approved",
                "Validado."
            ),
            (
                "La Flor de la Canela",
                "Chabuca Granda",
                "Lima / Valle del Rímac, Perú",
                "point",
                -12.0464,
                -77.0428,
                None,
                "Valle Costero",
                "Desierto Costero Pacífico",
                "Costa, Valle, Río Rímac, Vals Criollo, Oasis Costero",
                "Evoca la cuenca del río Rímac y los tradicionales puentes y alamedas de Lima. Describe la brisa costeña y la arquitectura tradicional del desierto costero peruano.",
                "Análisis de asentamientos humanos en cuencas áridas y desarrollo urbano junto a cursos de agua.",
                "https://www.youtube.com/watch?v=nO_3Vq27m1g",
                "approved",
                "Validado."
            ),
            (
                "El Pescador",
                "Totó la Momposina",
                "Depresión Momposina / Río Magdalena, Colombia",
                "polygon",
                9.2400,
                -74.4200,
                json.dumps([[9.15, -74.60], [9.35, -74.30], [9.10, -74.15], [8.90, -74.45]]),
                "Humedal Fluvial / Ciénaga",
                "Bosque Húmedo y Ciénagas del Caribe",
                "Ciénaga, Humedal, Río Magdalena, Cumbia, Tambora, Anfibio",
                "Homenaje poético al pescador que navega las ciénagas y brazos del río Magdalena. Refleja la simbiosis entre el ecosistema anfibio, la luna y la cadencia de la cumbia tradicional.",
                "Estudio de ecosistemas cenagosos, dinámica de inundaciones fluviales y culturas anfibias de Colombia.",
                "https://www.youtube.com/watch?v=eZ2vVUXZg3I",
                "approved",
                "Área de ciénagas validada."
            ),
            (
                "Canción de cuna para despertar a un negrito",
                "Inti-Illimani",
                "Camagüey / Antillas, Cuba",
                "point",
                21.5218,
                -77.7812,
                None,
                "Costa / Antillas",
                "Bosque Tropical Estacional y Manglar",
                "Caribe, Archipiélago, Afrocaribeño, Sincretismo, Manglares",
                "Muestra la influencia cultural afrocubana y su arraigo territorial en las antillas. Útil para enseñar sobre migraciones forzadas, paisajes caribeños y sincretismo.",
                "Geografía insular del Caribe, historia de la diáspora africana y mestizaje sonoro.",
                "https://www.youtube.com/watch?v=k4o9sFDBPzM",
                "pending",
                None
            ),
            (
                "Volver a los 17",
                "Violeta Parra",
                "San Carlos / Valle Central, Chile",
                "point",
                -36.6067,
                -72.1034,
                None,
                "Valle Central / Secano",
                "Bosque y Matorral Esclerófilo",
                "Secano, Valle Central, Campesinado, Clima Mediterráneo, Guitarra Traspuesta",
                "Composición nacida en el secano interior de la región de Ñuble, conectada con la flora campesina, las lomas de trigo y el sentir popular chileno.",
                "Ecosistemas de clima mediterráneo y paisajes agrícolas del valle central chileno.",
                "https://www.youtube.com/watch?v=s5e_U_6t5_Y",
                "approved",
                "Validado con relación geográfica confirmada."
            )
        ]

        cursor.executemany("""
        INSERT INTO songs (title, artist, locality, geom_type, lat, lng, coordinates_json, terrain, biome, tags, context, pedagogical_use, yt_link, status, moderation_note)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, seed_data)

        # Comentarios iniciales de ejemplo
        comments_seed = [
            (1, "Prof. Marcela Gómez", "Excelente recurso para la unidad de Geomorfología Andina en 7° básico. Los alumnos aprecian la conexión entre la altitud y los instrumentos de viento.", "Docente"),
            (1, "Lukas (Estudiante)", "El video en vivo en Machu Picchu ayuda mucho a imaginar el espacio acústico que describe Neruda.", "Estudiante"),
            (2, "Diego Silva", "Visualizar la cuenca completa del Río Uruguay como una línea en el mapa hace evidente cómo la música viaja por el agua entre Argentina y Uruguay.", "Geógrafo"),
            (3, "Martina J.", "La delimitación del área en la pampa salitrera contrasta perfectamente con la música del valle central. Muy pedagógico.", "Docente")
        ]
        cursor.executemany("""
        INSERT INTO comments (song_id, author, content, role)
        VALUES (?, ?, ?, ?)
        """, comments_seed)

    # Completar metadatos (género, subgénero, país, clima, año, idioma y letra) en canciones iniciales
    for title, meta in ENRICHED_METADATA.items():
        cursor.execute("""
        UPDATE songs
        SET genre = COALESCE(NULLIF(genre, ''), ?),
            subgenre = COALESCE(NULLIF(subgenre, ''), ?),
            country = COALESCE(NULLIF(country, ''), ?),
            climate = COALESCE(NULLIF(climate, ''), ?),
            release_year = COALESCE(release_year, ?),
            epoch_start = COALESCE(epoch_start, ?),
            epoch_end = COALESCE(epoch_end, ?),
            lyrics = COALESCE(NULLIF(lyrics, ''), ?),
            language = COALESCE(NULLIF(language, ''), ?)
        WHERE title = ?
        """, (
            meta["genre"],
            meta["subgenre"],
            meta["country"],
            meta["climate"],
            meta["release_year"],
            meta.get("epoch_start"),
            meta.get("epoch_end"),
            meta["lyrics"],
            meta.get("language", "Español"),
            title
        ))

    seed_taxonomy_tables(cursor)
    seed_extended_songs(cursor)
    init_community_tables(cursor)
    init_notifications_table(cursor)
    os.makedirs(UPLOADS_DIR, exist_ok=True)

    # Limpia sesiones caducadas al iniciar el servidor
    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    cursor.execute("DELETE FROM sessions WHERE expires_at < ?", (now_iso,))

    conn.commit()
    conn.close()


def haversine_km(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Distancia geográfica aproximada en kilómetros entre dos coordenadas WGS84."""
    r = 6371.0
    p1 = math.radians(lat1)
    p2 = math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lng2 - lng1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(max(0.0, 1.0 - a)))


def song_within_radius(row, coords, center_lat: float, center_lng: float, radius_km: float) -> bool:
    candidates = []
    if row['lat'] is not None and row['lng'] is not None:
        candidates.append((float(row['lat']), float(row['lng'])))
    if isinstance(coords, list):
        for pt in coords:
            if isinstance(pt, (list, tuple)) and len(pt) >= 2:
                try:
                    candidates.append((float(pt[0]), float(pt[1])))
                except Exception:
                    pass
    return any(haversine_km(center_lat, center_lng, p_lat, p_lng) <= radius_km for p_lat, p_lng in candidates)


def serialize_songs_with_relations(cursor, rows, current_user=None):
    """Serializa canciones con sus relaciones M:N de 5 ejes y resumen agregado/privado de contraste."""
    if not rows:
        return []

    song_ids = [r['id'] for r in rows]
    placeholders = ",".join("?" for _ in song_ids)

    cursor.execute(
        f"""
        SELECT st.song_id, t.code, t.axis, t.parent_code, t.label_es, t.label_en, t.label_pt
        FROM song_tags st
        JOIN tags t ON t.id = st.tag_id
        WHERE st.song_id IN ({placeholders}) AND t.is_active = 1
        ORDER BY t.axis, t.id
        """,
        song_ids,
    )
    tags_by_song = {}
    for row in cursor.fetchall():
        sid = row[0]
        tags_by_song.setdefault(sid, []).append({
            "code": row[1],
            "axis": row[2],
            "parentCode": row[3],
            "labelEs": row[4],
            "labelEn": row[5] or row[4],
            "labelPt": row[6] or row[4],
            "labels": get_all_tag_labels(row[1], row[4], row[5], row[6]),
        })

    cursor.execute(
        f"""
        SELECT song_id, user_id, contrast_type, comment, lat, lng, is_public, created_at
        FROM song_lived_contrast
        WHERE song_id IN ({placeholders})
        ORDER BY id DESC
        """,
        song_ids,
    )
    contrast_summary_by_song = {}
    public_contrasts_by_song = {}
    my_contrast_by_song = {}
    cur_uid = current_user.get('id') if current_user else None

    for sid, uid, ctype, ccomment, clat, clng, is_pub, ccreated in cursor.fetchall():
        summary = contrast_summary_by_song.setdefault(sid, {"SIMILAR": 0, "CONTRASTA": 0, "AMBAS": 0, "total": 0})
        if ctype in summary:
            summary[ctype] += 1
        summary["total"] += 1

        if is_pub:
            public_contrasts_by_song.setdefault(sid, []).append({
                "contrastType": ctype,
                "comment": ccomment or '',
                "lat": clat,
                "lng": clng,
                "createdAt": ccreated,
            })
        if cur_uid and uid == cur_uid and sid not in my_contrast_by_song:
            my_contrast_by_song[sid] = {
                "contrastType": ctype,
                "comment": ccomment or '',
                "lat": clat,
                "lng": clng,
                "isPublic": bool(is_pub),
            }

    submitter_ids = sorted({int(r['submitted_by_user_id']) for r in rows if r['submitted_by_user_id']})
    submitters_by_id = {}
    if submitter_ids:
        u_placeholders = ",".join("?" for _ in submitter_ids)
        cursor.execute(
            f"""
            SELECT id, username, display_name, profile_type, country, is_contributor, name_display_mode, is_verified, role
            FROM users
            WHERE id IN ({u_placeholders})
            """,
            submitter_ids,
        )
        for urow in cursor.fetchall():
            submitters_by_id[int(urow[0])] = {
                "username": urow[1] or "",
                "displayName": urow[2] or "",
                "profileType": urow[3] or "Público General",
                "country": urow[4] or "",
                "isContributor": bool(urow[5]),
                "nameDisplayMode": urow[6] or "display_name",
                "isVerified": bool(urow[7]),
                "role": urow[8] or "user",
            }

    serialized = []
    for r in rows:
        coords = None
        if r['coordinates_json']:
            try:
                coords = json.loads(r['coordinates_json'])
            except Exception:
                coords = None

        rel_tags = tags_by_song.get(r['id'], [])
        axes_map = {
            "eje1_relacion": [],
            "eje2_mirada": [],
            "eje3_escala": [],
            "eje5_paisaje": [],
            "eje5_tono": [],
            "tematica": [],
        }
        tag_codes = []
        for t in rel_tags:
            tag_codes.append(t["code"])
            axes_map.setdefault(t["axis"], []).append(t)

        legacy_tags = [t.strip() for t in r['tags'].split(',')] if r['tags'] else []
        merged_tags = [t["labelEs"] for t in rel_tags] if rel_tags else legacy_tags

        serialized.append({
            "id": r['id'],
            "title": r['title'],
            "artist": r['artist'],
            "authorCredits": r['author_credits'] or '',
            "locality": r['locality'],
            "geomType": r['geom_type'] or 'point',
            "lat": r['lat'],
            "lng": r['lng'],
            "coordinates": coords,
            "terrain": r['terrain'],
            "biome": r['biome'],
            "tags": merged_tags,
            "tagCodes": tag_codes,
            "axes": axes_map,
            "context": r['context'],
            "pedagogicalUse": r['pedagogical_use'],
            "personalReason": r['personal_reason'] or '',
            "ytLink": r['yt_link'],
            "status": r['status'],
            "moderationNote": r['moderation_note'],
            "genre": r['genre'] or '',
            "subgenre": r['subgenre'] or '',
            "country": r['country'] or '',
            "countryIso": r['country_iso'] or '',
            "regionIso": r['region_iso'] or '',
            "climate": r['climate'] or '',
            "releaseYear": r['release_year'],
            "epochStart": r['epoch_start'],
            "epochEnd": r['epoch_end'],
            "decadeLabel": r['decade_label'] or '',
            "lyrics": r['lyrics'] or '',
            "language": r['language'] or '',
            "languageIso": r['language_iso'] or '',
            "livedContrastSummary": contrast_summary_by_song.get(r['id'], {"SIMILAR": 0, "CONTRASTA": 0, "AMBAS": 0, "total": 0}),
            "publicContrasts": public_contrasts_by_song.get(r['id'], []),
            "myContrast": my_contrast_by_song.get(r['id']),
            "submittedByUserId": r['submitted_by_user_id'],
            "submittedByName": (
                f"{get_public_user_label(submitters_by_id[r['submitted_by_user_id']]['username'], submitters_by_id[r['submitted_by_user_id']]['displayName'], submitters_by_id[r['submitted_by_user_id']]['nameDisplayMode'])} ({submitters_by_id[r['submitted_by_user_id']]['profileType']})"
                if r['submitted_by_user_id'] in submitters_by_id
                else (r['submitted_by_name'] or '')
            ),
            "submittedByCountry": (
                submitters_by_id[r['submitted_by_user_id']]['country']
                if r['submitted_by_user_id'] in submitters_by_id else ''
            ),
            "submittedByIsContributor": (
                submitters_by_id[r['submitted_by_user_id']]['isContributor']
                if r['submitted_by_user_id'] in submitters_by_id else False
            ),
            "submittedByVerified": (
                submitters_by_id[r['submitted_by_user_id']]['isVerified']
                if r['submitted_by_user_id'] in submitters_by_id else False
            ),
            "submittedByRole": (
                submitters_by_id[r['submitted_by_user_id']]['role']
                if r['submitted_by_user_id'] in submitters_by_id else 'user'
            ),
            "createdAt": r['created_at'],
        })

    return serialized


def upsert_emergent_candidates(cursor, song_id: int, user_id: int, texts: list):
    cursor.execute("SELECT label_es, label_en, label_pt FROM tags")
    known = set()
    for les, len_, lpt in cursor.fetchall():
        for lbl in (les, len_, lpt):
            n = normalize_text(lbl)
            if n:
                known.add(n)

    combined = " ".join(str(t or "") for t in texts)
    for term in extract_emergent_candidates(combined, known, limit=4):
        cursor.execute(
            """
            INSERT INTO emergent_tag_candidates (term_normalized, display_term, suggested_axis, song_id, proposed_by_user_id, frequency, status)
            VALUES (?, ?, 'tematica', ?, ?, 1, 'pending')
            ON CONFLICT(term_normalized) DO UPDATE SET
                frequency = emergent_tag_candidates.frequency + 1
            """,
            (term, term, song_id, user_id),
        )


def collect_requested_tag_items(body: dict):
    """Extrae etiquetas solicitadas desde tagCodes, axes y (si aplica) tags."""
    items = []
    used_structured = False

    if isinstance(body.get('tagCodes'), list):
        used_structured = True
        items.extend(body['tagCodes'])

    axes_obj = body.get('axes')
    if isinstance(axes_obj, dict):
        used_structured = True
        for val in axes_obj.values():
            if isinstance(val, list):
                items.extend(val)

    enforce_closed = bool(body.get('enforceClosedTags')) or used_structured
    raw_tags = body.get('tags')
    if isinstance(raw_tags, list):
        items.extend(raw_tags)
    elif isinstance(raw_tags, str) and raw_tags.strip():
        items.extend([t.strip() for t in raw_tags.split(',') if t.strip()])

    return items, enforce_closed


class MusicalAtlasHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Cabeceras CORS, seguridad HTTP y control de caché
        origin = os.environ.get('ALLOWED_ORIGIN', ALLOWED_ORIGIN)
        self.send_header('Access-Control-Allow-Origin', origin)
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'SAMEORIGIN')
        self.send_header('Referrer-Policy', 'strict-origin-when-cross-origin')
        self.send_header('Permissions-Policy', 'geolocation=(), microphone=(), camera=()')
        req_path = urlparse(self.path).path
        if req_path.startswith('/api/') or req_path in ('', '/', '/index.html') or req_path.endswith(('.html', '.js', '.css')):
            self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
            self.send_header('Pragma', 'no-cache')
            self.send_header('Expires', '0')
        super().end_headers()

    def resolve_public_static_relpath(self, req_path: str):
        """Lista blanca estricta de estáticos públicos: bloquea DB, .env, Python y uploads."""
        clean = posixpath.normpath((req_path or "/").lstrip("/"))
        if clean in ("", "."):
            return "index.html"
        if clean.startswith("..") or "/." in f"/{clean}" or clean.startswith("."):
            return None
        if clean in STATIC_ALLOWED_EXACT:
            return clean
        if any(clean.startswith(prefix) for prefix in STATIC_ALLOWED_PREFIXES):
            return clean
        return None

    def do_OPTIONS(self):
        self.send_response(204)
        self.end_headers()

    def get_current_user(self):
        auth_header = self.headers.get('Authorization', '').strip()
        if not auth_header.startswith('Bearer '):
            return None
        token = auth_header[7:].strip()
        if not token:
            return None

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT u.*, s.expires_at
            FROM sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.token = ?
        """, (token,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            return None

        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        if row['expires_at'] < now_iso or row['is_banned']:
            cursor.execute("DELETE FROM sessions WHERE token = ?", (token,))
            conn.commit()
            conn.close()
            return None

        user = serialize_user_row(row)
        conn.close()
        return user

    def require_auth(self, allowed_roles=None):
        user = self.get_current_user()
        if not user:
            self.send_json_response({
                "success": False,
                "error": "Debes iniciar sesión para realizar esta acción."
            }, status=401)
            return None
        if user.get('isBanned'):
            self.send_json_response({
                "success": False,
                "error": "Tu cuenta se encuentra suspendida."
            }, status=403)
            return None
        if allowed_roles and user['role'] not in allowed_roles:
            self.send_json_response({
                "success": False,
                "error": "No tienes permisos suficientes para esta operación."
            }, status=403)
            return None
        return user

    def _check_content_hierarchy(self, cursor, conn, actor, target_user_id, fallback_role: str = "user") -> bool:
        """Verifica jerarquía sobre contenido ajeno; cierra conexión y responde 403 si no tiene rango."""
        if can_actor_manage_content(cursor, actor, target_user_id, fallback_role=fallback_role):
            return True
        conn.close()
        self.send_json_response({
            "success": False,
            "error": "No tienes jerarquía suficiente para modificar o eliminar contenido de ese rol."
        }, status=403)
        return False

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)

        if path == "/api/health":
            self.handle_health()
        elif path == "/api/tags":
            self.handle_get_tags(query)
        elif path == "/api/tags/candidates":
            self.handle_get_tag_candidates(query)
        elif path == "/api/auth/config":
            self.handle_auth_config()
        elif path == "/api/auth/me":
            self.handle_auth_me()
        elif path == "/api/songs":
            self.handle_get_songs(query)
        elif path.startswith("/api/songs/") and path.endswith("/comments"):
            parts = path.split("/")
            song_id = parts[3]
            self.handle_get_comments(song_id)
        elif path.startswith("/api/songs/"):
            parts = path.split("/")
            song_id = parts[3]
            self.handle_get_song(song_id)
        elif path == "/api/reports":
            self.handle_get_reports(query)
        elif path.startswith("/api/users/") and path.endswith("/activity"):
            parts = path.split("/")
            target_user_id = parts[3]
            self.handle_get_user_activity(target_user_id, query)
        elif path == "/api/users":
            self.handle_get_users(query)
        elif path == "/api/library":
            self.handle_get_library(query)
        elif re.fullmatch(r"/api/library/\d+/file", path):
            item_id = path.split("/")[3]
            self.handle_get_library_file(item_id)
        elif path == "/api/forum/threads":
            self.handle_get_forum_threads(query)
        elif re.fullmatch(r"/api/forum/threads/\d+", path):
            thread_id = path.split("/")[4]
            self.handle_get_forum_thread_detail(thread_id)
        elif path == "/api/notifications":
            self.handle_get_notifications()
        elif path == "/api/audit":
            self.handle_get_global_audit(query)
        elif path == "/api/stats":
            self.handle_get_stats()
        else:
            # Solo archivos públicos en lista blanca (protege database.db, .env y código)
            safe_rel = self.resolve_public_static_relpath(path)
            if not safe_rel:
                self.send_error(403, "Acceso denegado")
                return
            self.path = f"/{safe_rel}"
            super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        try:
            content_length = int(self.headers.get('Content-Length', 0))
        except ValueError:
            self.send_json_response({"success": False, "error": "Content-Length inválido."}, status=400)
            return

        content_type = (self.headers.get('Content-Type') or '').strip()
        is_library_multipart = (
            path == "/api/library" and content_type.lower().startswith("multipart/form-data")
        )
        max_allowed = (MAX_LIBRARY_UPLOAD_BYTES + 262144) if is_library_multipart else MAX_BODY_BYTES
        if content_length < 0 or content_length > max_allowed:
            self.send_json_response({
                "success": False,
                "error": f"La solicitud supera el límite máximo permitido ({max_allowed // (1024 * 1024)} MB)."
            }, status=413)
            return

        post_data = self.rfile.read(content_length) if content_length > 0 else b""

        if is_library_multipart:
            self.handle_create_library_item_multipart(content_type, post_data)
            return

        try:
            body = json.loads(post_data.decode('utf-8')) if post_data else {}
        except Exception:
            body = {}

        if path == "/api/auth/register":
            self.handle_auth_register(body)
        elif path == "/api/auth/login":
            self.handle_auth_login(body)
        elif path == "/api/auth/google":
            self.handle_auth_google(body)
        elif path == "/api/auth/password-reset/request":
            self.handle_password_reset_request(body)
        elif path == "/api/auth/password-reset/confirm":
            self.handle_password_reset_confirm(body)
        elif path == "/api/auth/logout":
            self.handle_auth_logout()
        elif path == "/api/songs":
            self.handle_create_song(body)
        elif path.startswith("/api/songs/") and path.endswith("/comments"):
            parts = path.split("/")
            song_id = parts[3]
            self.handle_create_comment(song_id, body)
        elif path == "/api/reports":
            self.handle_create_report(body)
        elif path == "/api/library":
            self.handle_create_library_item_json(body)
        elif path == "/api/forum/threads":
            self.handle_create_forum_thread(body)
        elif re.fullmatch(r"/api/forum/threads/\d+/posts", path):
            thread_id = path.split("/")[4]
            self.handle_create_forum_post(thread_id, body)
        elif re.fullmatch(r"/api/forum/threads/\d+/pin", path):
            thread_id = path.split("/")[4]
            self.handle_toggle_forum_pin(thread_id)
        elif re.fullmatch(r"/api/forum/threads/\d+/like", path):
            thread_id = path.split("/")[4]
            self.handle_toggle_forum_like(thread_id)
        elif path == "/api/notifications/read-all":
            self.handle_mark_all_notifications_read()
        elif re.fullmatch(r"/api/notifications/\d+/read", path):
            notif_id = path.split("/")[3]
            self.handle_mark_notification_read(notif_id)
        elif re.fullmatch(r"/api/users/\d+/transfer-owner", path):
            target_user_id = path.split("/")[3]
            self.handle_transfer_ownership(target_user_id, body)
        elif path.startswith("/api/audit/") and path.endswith("/revert"):
            parts = path.split("/")
            log_id = parts[3]
            self.handle_revert_audit(log_id)
        elif path == "/api/translate":
            self.handle_translate(body)
        elif path == "/api/tags/suggest":
            self.handle_suggest_tags(body)
        elif path == "/api/tags":
            self.handle_create_tag(body)
        elif path.startswith("/api/tags/candidates/") and path.endswith("/review"):
            parts = path.split("/")
            cand_id = parts[4]
            self.handle_review_tag_candidate(cand_id, body)
        else:
            self.send_error(404, "Endpoint no encontrado")

    def _read_json_body(self):
        try:
            content_length = int(self.headers.get('Content-Length', 0))
        except ValueError:
            return {}
        if content_length <= 0 or content_length > MAX_BODY_BYTES:
            return {}
        raw_data = self.rfile.read(content_length)
        try:
            return json.loads(raw_data.decode('utf-8')) if raw_data else {}
        except Exception:
            return {}

    def do_PATCH(self):
        parsed = urlparse(self.path)
        path = parsed.path
        body = self._read_json_body()
        if path == "/api/auth/profile":
            self.handle_update_own_profile(body)
        elif path.startswith("/api/tags/"):
            parts = path.split("/")
            tag_id = parts[3]
            self.handle_update_tag(tag_id, body)
        else:
            self.send_error(404, "Endpoint no encontrado")

    def do_PUT(self):
        parsed = urlparse(self.path)
        path = parsed.path
        body = self._read_json_body()

        if path == "/api/auth/profile":
            self.handle_update_own_profile(body)
        elif path.startswith("/api/songs/") and path.endswith("/moderate"):
            parts = path.split("/")
            song_id = parts[3]
            self.handle_moderate_song(song_id, body)
        elif path.startswith("/api/songs/"):
            parts = path.split("/")
            song_id = parts[3]
            self.handle_update_song(song_id, body)
        elif path.startswith("/api/tags/"):
            parts = path.split("/")
            tag_id = parts[3]
            self.handle_update_tag(tag_id, body)
        elif path.startswith("/api/comments/"):
            parts = path.split("/")
            comment_id = parts[3]
            self.handle_update_comment(comment_id, body)
        elif path.startswith("/api/reports/"):
            parts = path.split("/")
            report_id = parts[3]
            self.handle_update_report(report_id, body)
        elif path.startswith("/api/users/") and path.endswith("/role"):
            parts = path.split("/")
            target_user_id = parts[3]
            self.handle_update_user_role(target_user_id, body)
        elif path.startswith("/api/users/") and path.endswith("/ban"):
            parts = path.split("/")
            target_user_id = parts[3]
            self.handle_update_user_ban(target_user_id, body)
        elif re.fullmatch(r"/api/library/\d+/moderate", path):
            item_id = path.split("/")[3]
            self.handle_moderate_library_item(item_id, body)
        elif re.fullmatch(r"/api/forum/threads/\d+/moderate", path):
            thread_id = path.split("/")[4]
            self.handle_moderate_forum_thread(thread_id, body)
        elif path.startswith("/api/users/") and path.endswith("/verify"):
            parts = path.split("/")
            target_user_id = parts[3]
            self.handle_verify_user(target_user_id, body)
        else:
            self.send_error(404, "Endpoint no encontrado")

    def do_DELETE(self):
        parsed = urlparse(self.path)
        path = parsed.path

        if path.startswith("/api/comments/"):
            parts = path.split("/")
            comment_id = parts[3]
            self.handle_delete_comment(comment_id)
        elif path.startswith("/api/songs/"):
            parts = path.split("/")
            song_id = parts[3]
            self.handle_delete_song(song_id)
        elif re.fullmatch(r"/api/library/\d+", path):
            item_id = path.split("/")[3]
            self.handle_delete_library_item(item_id)
        elif re.fullmatch(r"/api/forum/threads/\d+", path):
            thread_id = path.split("/")[4]
            self.handle_delete_forum_thread(thread_id)
        elif re.fullmatch(r"/api/forum/posts/\d+", path):
            post_id = path.split("/")[4]
            self.handle_delete_forum_post(post_id)
        else:
            self.send_error(404, "Endpoint no encontrado")

    def handle_auth_config(self):
        cid = (os.environ.get("GOOGLE_CLIENT_ID") or GOOGLE_CLIENT_ID or "").strip()
        app_env_now = (os.environ.get("APP_ENV") or APP_ENV or "development").strip().lower()
        demo_enabled = os.environ.get(
            "ENABLE_DEMO_AUTH",
            "true" if app_env_now != "production" else "false",
        ).strip().lower() in ("1", "true", "yes", "on")
        mod_invite_configured = bool((os.environ.get("MOD_INVITE_CODE") or "").strip())
        owner_invite_configured = bool((os.environ.get("OWNER_INVITE_CODE") or "").strip())
        self.send_json_response({
            "success": True,
            "appEnv": app_env_now,
            "demoAuthEnabled": demo_enabled,
            "modInviteConfigured": mod_invite_configured,
            "ownerInviteConfigured": owner_invite_configured,
            "googleEnabled": bool(cid),
            "googleClientId": cid,
            "smtpEnabled": SmtpEmailChannel().is_enabled(),
            "maxLibraryUploadMb": round(MAX_LIBRARY_UPLOAD_BYTES / (1024 * 1024), 1),
            "validProfileTypes": list(VALID_PROFILE_TYPES),
            "validNameDisplayModes": list(VALID_NAME_DISPLAY_MODES),
        })

    def handle_auth_me(self):
        user = self.get_current_user()
        self.send_json_response({"success": True, "user": user})

    def handle_auth_register(self, body):
        username = (body.get('username') or '').strip().lower()
        display_name = (body.get('displayName') or '').strip()
        email = (body.get('email') or '').strip().lower()[:120]
        recovery_email = (body.get('recoveryEmail') or '').strip().lower()[:120]
        password = (body.get('password') or '').strip()
        profile_type = (body.get('profileType') or 'Público General').strip()
        country = (body.get('country') or '').strip()[:80]
        is_contributor = 1 if body.get('isContributor') else 0
        name_display_mode = (body.get('nameDisplayMode') or 'display_name').strip()
        requested_role = (body.get('role') or 'user').strip().lower()
        role_code = (body.get('roleCode') or '').strip()
        if name_display_mode not in VALID_NAME_DISPLAY_MODES:
            name_display_mode = 'display_name'

        if len(username) < 3 or not all(c.isalnum() or c in '._-' for c in username):
            self.send_json_response({"success": False, "error": "El usuario debe tener al menos 3 caracteres (letras, números, . _ -)."}, status=400)
            return
        if email and not is_valid_email_syntax(email):
            self.send_json_response({"success": False, "error": "El formato del correo electrónico no es válido."}, status=400)
            return
        if recovery_email and not is_valid_email_syntax(recovery_email):
            self.send_json_response({"success": False, "error": "El formato del correo de respaldo no es válido."}, status=400)
            return
        if len(display_name) < 2:
            self.send_json_response({"success": False, "error": "Ingresa tu nombre completo o nombre visible."}, status=400)
            return
        if len(password) < 4:
            self.send_json_response({"success": False, "error": "La contraseña debe tener al menos 4 caracteres."}, status=400)
            return
        if requested_role not in VALID_ROLES:
            self.send_json_response({"success": False, "error": "Rol solicitado inválido."}, status=400)
            return
        if profile_type not in VALID_PROFILE_TYPES:
            profile_type = "Público General"

        if requested_role in ("moderator", "owner"):
            actor = self.get_current_user()
            actor_is_owner = bool(actor and actor.get("role") == "owner")
            env_key = "MOD_INVITE_CODE" if requested_role == "moderator" else "OWNER_INVITE_CODE"
            expected_code = (os.environ.get(env_key) or "").strip()
            app_env_now = (os.environ.get("APP_ENV") or APP_ENV or "development").strip().lower()
            if not actor_is_owner:
                if expected_code:
                    if not role_code or not secrets.compare_digest(role_code, expected_code):
                        self.send_json_response(
                            {"success": False, "error": f"Código de autorización inválido para el rol {requested_role}."},
                            status=403,
                        )
                        return
                elif app_env_now == "production":
                    self.send_json_response(
                        {"success": False, "error": f"El registro directo como {requested_role} requiere código institucional ({env_key}) o autorización de un Dueño."},
                        status=403,
                    )
                    return

        is_verified = 1 if requested_role in ("moderator", "owner") else 0
        phash, salt = hash_password(password)
        conn = get_db_connection()
        cursor = conn.cursor()
        if email:
            cursor.execute("SELECT id FROM users WHERE email != '' AND LOWER(email) = ?", (email,))
            if cursor.fetchone():
                conn.close()
                self.send_json_response({"success": False, "error": "Ese correo electrónico ya está registrado."}, status=409)
                return
        try:
            cursor.execute(
                """
                INSERT INTO users (username, display_name, password_hash, salt, role, profile_type, country, is_contributor, name_display_mode, email, recovery_email, is_verified)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (username, display_name, phash, salt, requested_role, profile_type, country, is_contributor, name_display_mode, email, recovery_email, is_verified)
            )
            user_id = cursor.lastrowid
            token = secrets.token_urlsafe(32)
            expires_at = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=7)).isoformat()
            cursor.execute("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", (token, user_id, expires_at))
            conn.commit()
            cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
            user_obj = serialize_user_row(cursor.fetchone())
        except sqlite3.IntegrityError:
            conn.close()
            self.send_json_response({"success": False, "error": "Ese nombre de usuario ya está registrado."}, status=409)
            return
        conn.close()
        self.send_json_response({"success": True, "token": token, "user": user_obj}, status=201)

    def handle_update_own_profile(self, body):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return

        display_name = (body.get('displayName') if 'displayName' in body else user['displayName']) or ''
        display_name = str(display_name).strip()[:100]
        if len(display_name) < 2:
            self.send_json_response({"success": False, "error": "El nombre de registro debe tener al menos 2 caracteres."}, status=400)
            return

        profile_type = (body.get('profileType') if 'profileType' in body else user['profileType']) or 'Público General'
        profile_type = str(profile_type).strip()
        if profile_type not in VALID_PROFILE_TYPES:
            self.send_json_response({"success": False, "error": "Cargo o perfil comunitario inválido."}, status=400)
            return

        country = (body.get('country') if 'country' in body else user.get('country', '')) or ''
        country = str(country).strip()[:80]

        name_display_mode = (body.get('nameDisplayMode') if 'nameDisplayMode' in body else user.get('nameDisplayMode', 'display_name')) or 'display_name'
        name_display_mode = str(name_display_mode).strip()
        if name_display_mode not in VALID_NAME_DISPLAY_MODES:
            self.send_json_response({"success": False, "error": "Modo de visualización inválido ('display_name' o 'username')."}, status=400)
            return

        is_contributor = (1 if bool(body['isContributor']) else 0) if 'isContributor' in body else (1 if user.get('isContributor') else 0)
        recovery_email = (body.get('recoveryEmail') if 'recoveryEmail' in body else user.get('recoveryEmail', '')) or ''
        recovery_email = str(recovery_email).strip().lower()[:120]
        if recovery_email and not is_valid_email_syntax(recovery_email):
            self.send_json_response({"success": False, "error": "El formato del correo de respaldo no es válido."}, status=400)
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            UPDATE users
            SET display_name = ?, profile_type = ?, country = ?, is_contributor = ?, name_display_mode = ?, recovery_email = ?
            WHERE id = ?
            """,
            (display_name, profile_type, country, is_contributor, name_display_mode, recovery_email, user['id']),
        )
        cursor.execute("SELECT * FROM users WHERE id = ?", (user['id'],))
        updated_row = cursor.fetchone()
        updated_user = serialize_user_row(updated_row)

        record_activity(
            cursor,
            category='account',
            action_type='profile_update',
            actor_user=updated_user,
            subject_user_id=user['id'],
            subject_name=updated_user['publicName'],
            target_type='user',
            target_id=user['id'],
            target_label=f"@{updated_user['username']}",
            summary=f"Actualizó su perfil ({updated_user['profileType']}" + (f", {country}" if country else "") + f", muestra: {updated_user['publicName']})",
            before_obj={
                "displayName": user.get("displayName", ""),
                "profileType": user.get("profileType", ""),
                "country": user.get("country", ""),
                "isContributor": bool(user.get("isContributor", False)),
                "nameDisplayMode": user.get("nameDisplayMode", "display_name"),
                "recoveryEmail": user.get("recoveryEmail", ""),
            },
            after_obj={
                "displayName": updated_user["displayName"],
                "profileType": updated_user["profileType"],
                "country": updated_user["country"],
                "isContributor": updated_user["isContributor"],
                "nameDisplayMode": updated_user["nameDisplayMode"],
                "recoveryEmail": updated_user["recoveryEmail"],
            },
            reversible=False,
        )
        conn.commit()
        conn.close()
        self.send_json_response({
            "success": True,
            "message": "Perfil actualizado correctamente.",
            "user": updated_user,
        })

    def handle_auth_google(self, body):
        client_id = (os.environ.get("GOOGLE_CLIENT_ID") or GOOGLE_CLIENT_ID or "").strip()
        if not client_id:
            self.send_json_response({
                "success": False,
                "error": "Inicio de sesión con Google aún no configurado en el servidor (define GOOGLE_CLIENT_ID en .env).",
            }, status=503)
            return

        credential = (body.get("credential") or "").strip()
        if not credential:
            self.send_json_response({"success": False, "error": "Falta el token de Google."}, status=400)
            return

        try:
            claims = verify_google_id_token(credential, client_id)
        except Exception:
            claims = None

        if not claims:
            self.send_json_response({"success": False, "error": "No se pudo validar el acceso con Google."}, status=401)
            return

        g_sub = str(claims.get("sub") or "").strip()
        g_email = str(claims.get("email") or "").strip().lower()
        g_name = str(claims.get("name") or (g_email.split("@")[0] if "@" in g_email else "Usuario Google")).strip()[:100]
        g_pic = str(claims.get("picture") or "").strip()[:500]

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE google_sub = ?", (g_sub,))
        row = cursor.fetchone()

        if row is None:
            base_slug = g_email.split("@")[0] if "@" in g_email else g_name
            sanitized = "".join(c if (c.isalnum() or c in "._-") else "_" for c in base_slug.lower()).strip("._-")
            if len(sanitized) < 3:
                sanitized = f"google_{g_sub[-6:]}"
            candidate = sanitized[:24]
            suffix = 1
            while True:
                cursor.execute("SELECT 1 FROM users WHERE username = ?", (candidate,))
                if not cursor.fetchone():
                    break
                suffix += 1
                candidate = f"{sanitized[:18]}_{suffix}"

            profile_type = (body.get("profileType") or "Público General").strip()
            if profile_type not in VALID_PROFILE_TYPES:
                profile_type = "Público General"
            country = (body.get("country") or "").strip()[:80]
            phash, salt = hash_password(secrets.token_hex(24))
            cursor.execute(
                """
                INSERT INTO users (username, display_name, password_hash, salt, role, profile_type, country, is_contributor, name_display_mode, google_sub, email, avatar_url)
                VALUES (?, ?, ?, ?, 'user', ?, ?, 0, 'display_name', ?, ?, ?)
                """,
                (candidate, g_name, phash, salt, profile_type, country, g_sub, g_email, g_pic),
            )
            uid = cursor.lastrowid
            cursor.execute("SELECT * FROM users WHERE id = ?", (uid,))
            row = cursor.fetchone()
        else:
            cursor.execute(
                "UPDATE users SET email = COALESCE(NULLIF(?, ''), email), avatar_url = COALESCE(NULLIF(?, ''), avatar_url) WHERE id = ?",
                (g_email, g_pic, row['id']),
            )
            cursor.execute("SELECT * FROM users WHERE id = ?", (row['id'],))
            row = cursor.fetchone()

        if row['is_banned']:
            reason = row['ban_reason'] or 'Incumplimiento de las normas comunitarias.'
            conn.close()
            self.send_json_response({"success": False, "error": f"Cuenta suspendida: {reason}"}, status=403)
            return

        token = secrets.token_urlsafe(32)
        expires_at = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=7)).isoformat()
        cursor.execute("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", (token, row['id'], expires_at))
        conn.commit()
        user_obj = serialize_user_row(row)
        conn.close()
        self.send_json_response({"success": True, "token": token, "user": user_obj})

    def handle_auth_login(self, body):
        identifier = (body.get('username') or body.get('identifier') or body.get('email') or '').strip().lower()
        password = (body.get('password') or '').strip()

        if not identifier or not password:
            self.send_json_response({"success": False, "error": "Ingresa usuario o correo y contraseña."}, status=400)
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT * FROM users WHERE LOWER(username) = ? OR (email != '' AND LOWER(email) = ?) ORDER BY id ASC LIMIT 1",
            (identifier, identifier),
        )
        row = cursor.fetchone()
        if not row or not verify_password(password, row['password_hash'], row['salt']):
            conn.close()
            self.send_json_response({"success": False, "error": "Usuario, correo o contraseña incorrectos."}, status=401)
            return

        if row['is_banned']:
            reason = row['ban_reason'] or 'Incumplimiento de las normas comunitarias.'
            conn.close()
            self.send_json_response({"success": False, "error": f"Cuenta suspendida: {reason}"}, status=403)
            return

        token = secrets.token_urlsafe(32)
        expires_at = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(days=7)).isoformat()
        cursor.execute("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", (token, row['id'], expires_at))
        conn.commit()
        user_obj = serialize_user_row(row)
        conn.close()
        self.send_json_response({"success": True, "token": token, "user": user_obj})

    def handle_auth_logout(self):
        auth_header = self.headers.get('Authorization', '').strip()
        if auth_header.startswith('Bearer '):
            token = auth_header[7:].strip()
            if token:
                conn = get_db_connection()
                conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
                conn.commit()
                conn.close()
        self.send_json_response({"success": True})

    def _find_user_for_reset(self, cursor, identifier: str):
        clean = (identifier or "").strip().lower()
        if not clean:
            return None
        cursor.execute(
            """
            SELECT * FROM users
            WHERE LOWER(username) = ?
               OR (email != '' AND LOWER(email) = ?)
               OR (recovery_email != '' AND LOWER(recovery_email) = ?)
            ORDER BY id ASC LIMIT 1
            """,
            (clean, clean, clean),
        )
        return cursor.fetchone()

    def handle_password_reset_request(self, body):
        """Genera un código temporal de 6 dígitos y lo envía automáticamente al correo de respaldo vía SMTP."""
        identifier = (body.get("identifier") or body.get("username") or body.get("email") or "").strip().lower()
        if len(identifier) < 3:
            self.send_json_response({"success": False, "error": "Ingresa tu usuario o correo electrónico."}, status=400)
            return

        mailer = SmtpEmailChannel()
        if not mailer.is_enabled():
            self.send_json_response(
                {
                    "success": False,
                    "error": "El envío automático al correo de respaldo requiere activar SMTP_ENABLED=true con una cuenta emisora gratuita (ej. Gmail o Brevo) en el .env del servidor.",
                },
                status=503,
            )
            return

        generic_ok = "Si la cuenta existe y tiene un correo de respaldo o principal válido, enviamos un código de 6 dígitos (vigente 15 minutos)."
        conn = get_db_connection()
        cursor = conn.cursor()
        row = self._find_user_for_reset(cursor, identifier)
        if not row or row["is_banned"]:
            conn.close()
            self.send_json_response({"success": True, "message": generic_ok})
            return

        target_email = (row["recovery_email"] or row["email"] or "").strip()
        if not is_valid_email_syntax(target_email):
            conn.close()
            self.send_json_response({"success": True, "message": generic_ok})
            return

        code = f"{secrets.randbelow(1_000_000):06d}"
        code_hash, code_salt = hash_password(code)
        expires_at = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(minutes=15)).isoformat()

        cursor.execute("UPDATE password_reset_tokens SET used = 1 WHERE user_id = ? AND used = 0", (row["id"],))
        cursor.execute(
            "INSERT INTO password_reset_tokens (user_id, code_hash, code_salt, expires_at) VALUES (?, ?, ?, ?)",
            (row["id"], code_hash, code_salt, expires_at),
        )
        token_id = cursor.lastrowid
        conn.commit()

        email_body = (
            f"Hola {row['display_name']} (@{row['username']}),\n\n"
            "Recibimos una solicitud para restablecer tu contraseña en Atlas Musical Geográfico.\n"
            f"Tu código temporal de un solo uso es: {code}\n\n"
            "Vence en 15 minutos. Si no solicitaste este cambio, ignora este mensaje."
        )
        sent_ok, _err = mailer.send_transactional_email(
            target_email,
            "[Atlas Musical] Código de recuperación de contraseña",
            email_body,
        )
        if not sent_ok:
            cursor.execute("UPDATE password_reset_tokens SET used = 1 WHERE id = ?", (token_id,))
            conn.commit()
            conn.close()
            self.send_json_response(
                {"success": False, "error": "No se pudo entregar el correo desde el servidor SMTP configurado. Revisa credenciales y conexión."},
                status=502,
            )
            return

        conn.close()
        self.send_json_response({"success": True, "message": generic_ok})

    def handle_password_reset_confirm(self, body):
        """Valida código de recuperación de 6 dígitos, actualiza contraseña y revoca sesiones previas."""
        identifier = (body.get("identifier") or body.get("username") or body.get("email") or "").strip().lower()
        code = (body.get("code") or "").strip()
        new_password = (body.get("newPassword") or body.get("password") or "").strip()

        if len(identifier) < 3:
            self.send_json_response({"success": False, "error": "Ingresa tu usuario o correo."}, status=400)
            return
        if not code.isdigit() or len(code) != 6:
            self.send_json_response({"success": False, "error": "Ingresa el código numérico de 6 dígitos."}, status=400)
            return
        if len(new_password) < 4:
            self.send_json_response({"success": False, "error": "La nueva contraseña debe tener al menos 4 caracteres."}, status=400)
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        row = self._find_user_for_reset(cursor, identifier)
        if not row or row["is_banned"]:
            conn.close()
            self.send_json_response({"success": False, "error": "Código inválido o expirado."}, status=400)
            return

        cursor.execute(
            "SELECT * FROM password_reset_tokens WHERE user_id = ? AND used = 0 ORDER BY id DESC LIMIT 1",
            (row["id"],),
        )
        tok = cursor.fetchone()
        if not tok:
            conn.close()
            self.send_json_response({"success": False, "error": "Código inválido o expirado."}, status=400)
            return

        try:
            exp_dt = datetime.datetime.fromisoformat(tok["expires_at"])
        except ValueError:
            exp_dt = datetime.datetime.min.replace(tzinfo=datetime.timezone.utc)
        now_dt = datetime.datetime.now(datetime.timezone.utc)

        if now_dt > exp_dt or tok["attempts"] >= 5:
            cursor.execute("UPDATE password_reset_tokens SET used = 1 WHERE id = ?", (tok["id"],))
            conn.commit()
            conn.close()
            self.send_json_response({"success": False, "error": "El código expiró o superó el límite de intentos. Solicita uno nuevo."}, status=400)
            return

        if not verify_password(code, tok["code_hash"], tok["code_salt"]):
            next_attempts = int(tok["attempts"]) + 1
            cursor.execute(
                "UPDATE password_reset_tokens SET attempts = ?, used = CASE WHEN ? >= 5 THEN 1 ELSE used END WHERE id = ?",
                (next_attempts, next_attempts, tok["id"]),
            )
            conn.commit()
            conn.close()
            self.send_json_response({"success": False, "error": "Código inválido o expirado."}, status=400)
            return

        new_hash, new_salt = hash_password(new_password)
        cursor.execute("UPDATE password_reset_tokens SET used = 1 WHERE user_id = ?", (row["id"],))
        cursor.execute("UPDATE users SET password_hash = ?, salt = ? WHERE id = ?", (new_hash, new_salt, row["id"]))
        cursor.execute("DELETE FROM sessions WHERE user_id = ?", (row["id"],))

        user_obj = serialize_user_row(row)
        record_activity(
            cursor,
            category='account',
            action_type='password_reset',
            actor_user=user_obj,
            subject_user_id=row['id'],
            subject_name=user_obj['publicName'],
            target_type='user',
            target_id=row['id'],
            target_label=f"@{user_obj['username']}",
            summary="Restableció su contraseña mediante código al correo de respaldo.",
            reversible=False,
        )
        dispatch_user_notifications(
            cursor,
            [row['id']],
            category='security',
            title='Contraseña actualizada',
            message='Tu contraseña se restableció correctamente con el código enviado a tu correo de respaldo.',
            link_area='map',
            target_type='user',
            target_id=row['id'],
        )
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": "Contraseña actualizada. Ya puedes iniciar sesión con tu nueva clave."})

    def handle_get_songs(self, query):
        status = query.get('status', [None])[0]
        mine = query.get('mine', [None])[0]
        search = query.get('search', [None])[0]
        biome = query.get('biome', [None])[0]
        tag = query.get('tag', [None])[0]
        tag_codes_raw = query.get('tagCodes', [None])[0]
        epoch_from_raw = query.get('epochFrom', [None])[0]
        epoch_to_raw = query.get('epochTo', [None])[0]
        year_from_raw = query.get('yearFrom', [None])[0]
        year_to_raw = query.get('yearTo', [None])[0]
        language_iso = (query.get('languageIso', [None])[0] or '').strip().lower()
        country_iso = (query.get('countryIso', [None])[0] or '').strip().upper()
        contrast_filter = (query.get('contrast', [None])[0] or '').strip().upper()
        lat_raw = query.get('lat', [None])[0]
        lng_raw = query.get('lng', [None])[0]
        radius_raw = query.get('radiusKm', [None])[0]

        current_user = self.get_current_user()
        is_staff = bool(current_user and current_user['role'] in ('moderator', 'owner'))

        sql = "SELECT * FROM songs WHERE 1=1"
        params = []

        if mine == '1':
            if not current_user:
                self.send_json_response({"success": True, "count": 0, "songs": []})
                return
            sql += " AND submitted_by_user_id = ? AND status != 'deleted'"
            params.append(current_user['id'])
        elif is_staff:
            if status and status != 'all':
                sql += " AND status = ?"
                params.append(status)
            elif status == 'all':
                pass
            else:
                sql += " AND status = 'approved'"
        else:
            # Visitantes y usuarios estándar solo ven canciones aprobadas en el mapa público
            sql += " AND status = 'approved'"

        if search:
            search_pattern = f"%{search.strip()}%"
            sql += " AND (title LIKE ? OR artist LIKE ? OR locality LIKE ? OR context LIKE ? OR tags LIKE ?)"
            params.extend([search_pattern, search_pattern, search_pattern, search_pattern, search_pattern])

        if biome and biome != 'all':
            sql += " AND (biome LIKE ? OR terrain LIKE ?)"
            params.extend([f"%{biome}%", f"%{biome}%"])

        if tag and tag != 'all':
            sql += " AND (tags LIKE ? OR EXISTS (SELECT 1 FROM song_tags st JOIN tags t ON t.id = st.tag_id WHERE st.song_id = songs.id AND (t.code = ? OR LOWER(t.label_es) = LOWER(?))))"
            params.extend([f"%{tag}%", tag.strip().upper(), tag.strip()])

        if tag_codes_raw:
            requested_codes = [c.strip().upper() for c in tag_codes_raw.split(',') if c.strip()]
            for code in requested_codes:
                sql += " AND EXISTS (SELECT 1 FROM song_tags st JOIN tags t ON t.id = st.tag_id WHERE st.song_id = songs.id AND t.code = ? AND t.is_active = 1)"
                params.append(code)

        if epoch_from_raw:
            try:
                ef = int(epoch_from_raw)
                sql += " AND COALESCE(epoch_end, epoch_start, release_year) >= ?"
                params.append(ef)
            except Exception:
                pass
        if epoch_to_raw:
            try:
                et = int(epoch_to_raw)
                sql += " AND COALESCE(epoch_start, epoch_end, release_year) <= ?"
                params.append(et)
            except Exception:
                pass

        if year_from_raw:
            try:
                sql += " AND release_year >= ?"
                params.append(int(year_from_raw))
            except Exception:
                pass
        if year_to_raw:
            try:
                sql += " AND release_year <= ?"
                params.append(int(year_to_raw))
            except Exception:
                pass

        if language_iso:
            sql += " AND LOWER(COALESCE(language_iso, '')) = ?"
            params.append(language_iso)

        if country_iso:
            sql += " AND UPPER(COALESCE(country_iso, '')) = ?"
            params.append(country_iso)

        if contrast_filter in VALID_CONTRAST_TYPES:
            sql += " AND EXISTS (SELECT 1 FROM song_lived_contrast slc WHERE slc.song_id = songs.id AND slc.contrast_type = ?)"
            params.append(contrast_filter)

        sql += " ORDER BY id DESC"

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(sql, params)
        rows = cursor.fetchall()

        if lat_raw and lng_raw and radius_raw:
            try:
                c_lat = float(lat_raw)
                c_lng = float(lng_raw)
                rad_km = float(radius_raw)
                filtered_rows = []
                for r in rows:
                    coords = None
                    if r['coordinates_json']:
                        try:
                            coords = json.loads(r['coordinates_json'])
                        except Exception:
                            coords = None
                    if song_within_radius(r, coords, c_lat, c_lng, rad_km):
                        filtered_rows.append(r)
                rows = filtered_rows
            except Exception:
                pass

        songs = serialize_songs_with_relations(cursor, rows, current_user=current_user)
        conn.close()
        self.send_json_response({"success": True, "count": len(songs), "songs": songs})

    def handle_get_song(self, song_id):
        current_user = self.get_current_user()
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM songs WHERE id = ?", (song_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            self.send_json_response({"success": False, "error": "Canción no encontrada"}, status=404)
            return

        cursor.execute("SELECT * FROM comments WHERE song_id = ? ORDER BY id ASC", (song_id,))
        comments_rows = cursor.fetchall()
        comments = [{
            "id": c['id'],
            "author": c['author'],
            "content": c['content'],
            "role": c['role'],
            "createdAt": c['created_at']
        } for c in comments_rows]

        song_data = serialize_songs_with_relations(cursor, [row], current_user=current_user)[0]
        song_data["comments"] = comments
        conn.close()
        self.send_json_response({"success": True, "song": song_data})

    def handle_create_song(self, body):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return

        title = body.get('title', '').strip()
        artist = body.get('artist', '').strip()
        yt_link = body.get('ytLink', '').strip()
        context = body.get('context', '').strip()

        if not title or not artist or not yt_link or not context:
            self.send_json_response({"success": False, "error": "Campos obligatorios incompletos"}, status=400)
            return

        parsed_yt = urlparse(yt_link)
        if parsed_yt.scheme.lower() not in ('http', 'https') or not parsed_yt.netloc:
            self.send_json_response({"success": False, "error": "El enlace audiovisual debe iniciar con http:// o https://"}, status=400)
            return

        locality = body.get('locality', '')
        geom_type = body.get('geomType', 'point')
        try:
            lat = float(body.get('lat', 0.0))
            lng = float(body.get('lng', 0.0))
        except (TypeError, ValueError):
            self.send_json_response({"success": False, "error": "Coordenadas geográficas inválidas."}, status=400)
            return
        if not (-90.0 <= lat <= 90.0 and -180.0 <= lng <= 180.0):
            self.send_json_response({"success": False, "error": "Coordenadas fuera de rango geográfico."}, status=400)
            return
        coordinates = body.get('coordinates', None)
        coordinates_json = json.dumps(coordinates) if coordinates else None
        terrain = body.get('terrain', '')
        biome = body.get('biome', '')
        pedagogical_use = body.get('pedagogicalUse', '')
        personal_reason = (body.get('personalReason') or '').strip()
        author_credits = (body.get('authorCredits') or '').strip()
        genre = body.get('genre', '').strip()
        subgenre = body.get('subgenre', '').strip()
        country = body.get('country', '').strip()
        country_iso = (body.get('countryIso') or '').strip().upper()
        region_iso = (body.get('regionIso') or '').strip().upper()
        climate = body.get('climate', '').strip()
        lyrics = body.get('lyrics', '').strip()
        language = body.get('language', '').strip()
        language_iso = (body.get('languageIso') or '').strip().lower() or resolve_language_iso(language)
        decade_label = (body.get('decadeLabel') or '').strip()

        def parse_optional_int(val):
            try:
                return int(val) if val not in (None, '') else None
            except Exception:
                return None

        release_year = parse_optional_int(body.get('releaseYear', None))
        epoch_start = parse_optional_int(body.get('epochStart', None))
        epoch_end = parse_optional_int(body.get('epochEnd', None))

        requested_tags, enforce_closed = collect_requested_tag_items(body)
        allow_auto_create = bool(body.get('autoCreateTags')) and user['role'] in ('moderator', 'owner')

        conn = get_db_connection()
        cursor = conn.cursor()

        resolved_tags, rejected_tags = resolve_tags_for_submission(
            cursor,
            requested_tags,
            user_role=user['role'],
            allow_auto_create=allow_auto_create,
            user_id=user['id'],
        )
        if rejected_tags and enforce_closed:
            conn.close()
            self.send_json_response({
                "success": False,
                "error": f"Solo se permiten etiquetas cerradas del catálogo oficial. No válidas: {', '.join(rejected_tags)}",
                "rejectedTags": rejected_tags
            }, status=400)
            return

        if resolved_tags:
            tags_str = ", ".join(t["label_es"] for t in resolved_tags)
        else:
            raw_tags = body.get('tags', '')
            tags_str = ", ".join(raw_tags) if isinstance(raw_tags, list) else str(raw_tags or '')

        cursor.execute("""
        INSERT INTO songs (
            title, artist, author_credits, locality, geom_type, lat, lng, coordinates_json, terrain, biome, tags,
            context, pedagogical_use, personal_reason, yt_link, status, genre, subgenre, country, country_iso, region_iso,
            climate, release_year, epoch_start, epoch_end, decade_label, lyrics, language, language_iso,
            submitted_by_user_id, submitted_by_name
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            title, artist, author_credits, locality, geom_type, lat, lng, coordinates_json, terrain, biome, tags_str,
            context, pedagogical_use, personal_reason, yt_link, genre, subgenre, country, country_iso, region_iso,
            climate, release_year, epoch_start, epoch_end, decade_label, lyrics, language, language_iso,
            user['id'], f"{get_public_user_label(user['username'], user['displayName'], user.get('nameDisplayMode', 'display_name'))} ({user['profileType']})"
        ))
        new_id = cursor.lastrowid
        cursor.execute("UPDATE users SET is_contributor = 1 WHERE id = ?", (user['id'],))

        for tinfo in resolved_tags:
            cursor.execute(
                "INSERT OR IGNORE INTO song_tags (song_id, tag_id, source) VALUES (?, ?, ?)",
                (new_id, tinfo["id"], "user" if user['role'] == 'user' else "staff"),
            )

        # Contraste con lugares vividos (Eje 4b): privado por defecto (is_public = 0)
        lived = body.get('livedContrast')
        if isinstance(lived, dict):
            ctype = (lived.get('contrastType') or '').strip().upper()
            if ctype in VALID_CONTRAST_TYPES:
                c_lat = None
                c_lng = None
                try:
                    if lived.get('lat') not in (None, ''):
                        c_lat = float(lived['lat'])
                    if lived.get('lng') not in (None, ''):
                        c_lng = float(lived['lng'])
                except Exception:
                    c_lat, c_lng = None, None
                is_pub = 1 if bool(lived.get('isPublic', False)) else 0
                cursor.execute(
                    """
                    INSERT INTO song_lived_contrast (song_id, user_id, contrast_type, comment, lat, lng, is_public)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (new_id, user['id'], ctype, (lived.get('comment') or '').strip(), c_lat, c_lng, is_pub),
                )

        # Extraer términos candidatos desde respuestas abiertas para curaduría de Moderador/Owner
        upsert_emergent_candidates(cursor, new_id, user['id'], [context, personal_reason])

        record_activity(
            cursor,
            category='contribution',
            action_type='song_create',
            actor_user=user,
            subject_user_id=user['id'],
            subject_name=user['displayName'],
            target_type='song',
            target_id=new_id,
            target_label=f"{title} — {artist}",
            summary=f"Envió una nueva contribución musical: {title} ({artist})",
            after_obj={
                "title": title, "artist": artist, "locality": locality,
                "biome": biome, "tagCodes": [t["code"] for t in resolved_tags], "status": "pending"
            },
            reversible=False
        )
        conn.commit()
        conn.close()

        self.send_json_response({
            "success": True,
            "message": "Propuesta enviada con éxito. Será revisada por un moderador antes de publicarse en el mapa.",
            "songId": new_id,
            "tagCodes": [t["code"] for t in resolved_tags]
        }, status=201)

    def handle_moderate_song(self, song_id, body):
        user = self.require_auth(('moderator', 'owner'))
        if not user:
            return

        status = body.get('status')
        note = (body.get('note') or '').strip()

        if status not in ('approved', 'rejected', 'pending', 'hidden'):
            self.send_json_response({"success": False, "error": "Estado inválido"}, status=400)
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM songs WHERE id = ?", (song_id,))
        existing = cursor.fetchone()
        if not existing:
            conn.close()
            self.send_json_response({"success": False, "error": "Canción no encontrada"}, status=404)
            return

        old_status = existing['status']
        old_note = existing['moderation_note'] or ''

        # Un moderador no puede revertir decisiones tomadas por el propietario ni moderar aportes de rango >=
        if not self._check_content_hierarchy(cursor, conn, user, existing['submitted_by_user_id']):
            return
        if user['role'] != 'owner' and old_status in ('deleted', 'rejected', 'hidden'):
            cursor.execute("""
                SELECT actor_role FROM activity_logs
                WHERE target_type = 'song' AND target_id = ? AND action_type IN ('song_delete', 'song_moderate')
                ORDER BY id DESC LIMIT 1
            """, (existing['id'],))
            last_act = cursor.fetchone()
            if last_act and last_act['actor_role'] == 'owner':
                conn.close()
                self.send_json_response({
                    "success": False,
                    "error": "Esta decisión fue tomada por el Propietario (Owner) y solo el Propietario puede deshacerla."
                }, status=403)
                return

        cursor.execute("UPDATE songs SET status = ?, moderation_note = ? WHERE id = ?", (status, note, song_id))

        labels = {
            'approved': 'aprobada y publicada',
            'rejected': 'rechazada',
            'pending': 'devuelta a pendientes',
            'hidden': 'ocultada (en revisión sin eliminar)'
        }
        record_activity(
            cursor,
            category='moderation',
            action_type='song_moderate',
            actor_user=user,
            subject_user_id=existing['submitted_by_user_id'],
            subject_name=existing['submitted_by_name'] or '',
            target_type='song',
            target_id=existing['id'],
            target_label=f"{existing['title']} — {existing['artist']}",
            summary=f"Cambió estado de \"{existing['title']}\" de {old_status} a {status}" + (f" ({note})" if note else ""),
            before_obj={"status": old_status, "note": old_note},
            after_obj={"status": status, "note": note},
            reversible=True
        )
        if existing['submitted_by_user_id']:
            dispatch_user_notifications(
                cursor,
                [existing['submitted_by_user_id']],
                category='contribution',
                title=f"Tu canción \"{existing['title']}\" fue {labels[status]}",
                message=(f"Nota de moderación: {note}" if note else "Revisa el estado en Mi Perfil o en el Mapa Musical."),
                link_area='map',
                target_type='song',
                target_id=existing['id'],
                exclude_user_id=user['id'],
            )
        conn.commit()
        conn.close()

        self.send_json_response({"success": True, "message": f"Canción {labels[status]} correctamente."})

    def handle_update_song(self, song_id, body):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM songs WHERE id = ?", (song_id,))
        existing = cursor.fetchone()
        if not existing:
            conn.close()
            self.send_json_response({"success": False, "error": "Canción no encontrada"}, status=404)
            return

        if not self._check_content_hierarchy(cursor, conn, user, existing['submitted_by_user_id']):
            return

        def pick(key, col):
            return body[key].strip() if key in body and isinstance(body[key], str) else (body[key] if key in body else existing[col])

        tags = existing['tags']
        resolved_tags = None
        if 'tagCodes' in body or 'axes' in body or 'tags' in body:
            req_tags, _ = collect_requested_tag_items(body)
            allow_auto = bool(body.get('autoCreateTags', True)) and user['role'] in ('moderator', 'owner')
            resolved_tags, _ = resolve_tags_for_submission(
                cursor,
                req_tags,
                user_role=user['role'],
                allow_auto_create=allow_auto,
                user_id=user['id'],
            )
            if resolved_tags:
                tags = ", ".join(t["label_es"] for t in resolved_tags)
            elif 'tags' in body:
                tags = ", ".join(body['tags']) if isinstance(body['tags'], list) else str(body['tags'] or '').strip()

        def parse_int_or_existing(key, col):
            if key not in body:
                return existing[col]
            try:
                return int(body[key]) if body[key] not in (None, '') else None
            except Exception:
                return existing[col]

        release_year = parse_int_or_existing('releaseYear', 'release_year')
        epoch_start = parse_int_or_existing('epochStart', 'epoch_start')
        epoch_end = parse_int_or_existing('epochEnd', 'epoch_end')
        language_val = pick('language', 'language')
        language_iso = (body.get('languageIso') or existing['language_iso'] or resolve_language_iso(language_val) or '').strip().lower()
        country_iso = (body.get('countryIso') or existing['country_iso'] or '').strip().upper()
        region_iso = (body.get('regionIso') or existing['region_iso'] or '').strip().upper()
        decade_label = pick('decadeLabel', 'decade_label')
        author_credits = pick('authorCredits', 'author_credits')
        personal_reason = pick('personalReason', 'personal_reason')

        lat = existing['lat']
        lng = existing['lng']
        if 'lat' in body and body['lat'] not in (None, ''):
            try:
                lat = float(body['lat'])
            except Exception:
                pass
        if 'lng' in body and body['lng'] not in (None, ''):
            try:
                lng = float(body['lng'])
            except Exception:
                pass

        before_snap = {
            "title": existing['title'], "artist": existing['artist'], "locality": existing['locality'],
            "geom_type": existing['geom_type'], "lat": existing['lat'], "lng": existing['lng'],
            "terrain": existing['terrain'], "biome": existing['biome'], "tags": existing['tags'],
            "context": existing['context'], "pedagogical_use": existing['pedagogical_use'],
            "yt_link": existing['yt_link'], "genre": existing['genre'], "subgenre": existing['subgenre'],
            "country": existing['country'], "climate": existing['climate'], "release_year": existing['release_year'],
            "lyrics": existing['lyrics'], "language": existing['language']
        }
        after_snap = {
            "title": pick('title', 'title'), "artist": pick('artist', 'artist'), "locality": pick('locality', 'locality'),
            "geom_type": pick('geomType', 'geom_type'), "lat": lat, "lng": lng,
            "terrain": pick('terrain', 'terrain'), "biome": pick('biome', 'biome'), "tags": tags,
            "context": pick('context', 'context'), "pedagogical_use": pick('pedagogicalUse', 'pedagogical_use'),
            "yt_link": pick('ytLink', 'yt_link'), "genre": pick('genre', 'genre'), "subgenre": pick('subgenre', 'subgenre'),
            "country": pick('country', 'country'), "climate": pick('climate', 'climate'), "release_year": release_year,
            "lyrics": pick('lyrics', 'lyrics'), "language": language_val
        }

        cursor.execute("""
            UPDATE songs SET
                title = ?, artist = ?, author_credits = ?, locality = ?, geom_type = ?, lat = ?, lng = ?,
                terrain = ?, biome = ?, tags = ?, context = ?, pedagogical_use = ?, personal_reason = ?,
                yt_link = ?, genre = ?, subgenre = ?, country = ?, country_iso = ?, region_iso = ?, climate = ?,
                release_year = ?, epoch_start = ?, epoch_end = ?, decade_label = ?, lyrics = ?, language = ?, language_iso = ?
            WHERE id = ?
        """, (
            after_snap["title"], after_snap["artist"], author_credits, after_snap["locality"], after_snap["geom_type"],
            after_snap["lat"], after_snap["lng"], after_snap["terrain"], after_snap["biome"],
            after_snap["tags"], after_snap["context"], after_snap["pedagogical_use"], personal_reason, after_snap["yt_link"],
            after_snap["genre"], after_snap["subgenre"], after_snap["country"], country_iso, region_iso, after_snap["climate"],
            after_snap["release_year"], epoch_start, epoch_end, decade_label, after_snap["lyrics"], after_snap["language"], language_iso, song_id
        ))
        if resolved_tags is not None:
            cursor.execute("DELETE FROM song_tags WHERE song_id = ?", (song_id,))
            for tinfo in resolved_tags:
                cursor.execute(
                    "INSERT OR IGNORE INTO song_tags (song_id, tag_id, source) VALUES (?, ?, 'staff')",
                    (song_id, tinfo["id"]),
                )
        changed_fields = [k for k in before_snap if before_snap[k] != after_snap[k]]
        record_activity(
            cursor,
            category='edited',
            action_type='song_edit',
            actor_user=user,
            subject_user_id=existing['submitted_by_user_id'],
            subject_name=existing['submitted_by_name'] or '',
            target_type='song',
            target_id=existing['id'],
            target_label=f"{after_snap['title']} — {after_snap['artist']}",
            summary=f"Editó contribución \"{after_snap['title']}\" (campos: {', '.join(changed_fields) if changed_fields else 'metadatos'})",
            before_obj=before_snap,
            after_obj=after_snap,
            reversible=True
        )
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": "Contribución actualizada y registrada en auditoría."})

    def handle_delete_song(self, song_id):
        # Soft-delete reversible por autor, Moderador u Owner respetando jerarquía
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM songs WHERE id = ?", (song_id,))
        existing = cursor.fetchone()
        if not existing:
            conn.close()
            self.send_json_response({"success": False, "error": "Canción no encontrada"}, status=404)
            return
        if not self._check_content_hierarchy(cursor, conn, user, existing['submitted_by_user_id']):
            return

        prev_status = existing['status']
        cursor.execute("UPDATE songs SET status = 'deleted' WHERE id = ?", (song_id,))
        record_activity(
            cursor,
            category='deleted',
            action_type='song_delete',
            actor_user=user,
            subject_user_id=existing['submitted_by_user_id'],
            subject_name=existing['submitted_by_name'] or '',
            target_type='song',
            target_id=existing['id'],
            target_label=f"{existing['title']} — {existing['artist']}",
            summary=f"Eliminó (reversible) la contribución \"{existing['title']}\"",
            before_obj={"status": prev_status, "title": existing['title'], "artist": existing['artist'], "context": existing['context']},
            after_obj={"status": "deleted"},
            reversible=True
        )
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": "Canción eliminada (registrada en historial y reversible)."})

    def handle_get_comments(self, song_id):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("""
            SELECT c.*,
                   u.role AS author_system_role,
                   u.is_verified AS author_verified,
                   u.username AS author_username,
                   u.display_name AS author_display_name,
                   u.name_display_mode AS author_name_mode,
                   u.country AS author_country,
                   u.is_contributor AS author_contributor
            FROM comments c
            LEFT JOIN users u ON u.id = c.user_id
            WHERE c.song_id = ? AND COALESCE(c.is_deleted, 0) = 0
            ORDER BY c.id ASC
        """, (song_id,))
        rows = cursor.fetchall()
        comments = []
        for r in rows:
            resolved_author = (
                get_public_user_label(r['author_username'] or '', r['author_display_name'] or r['author'], r['author_name_mode'] or 'display_name')
                if r['user_id'] and (r['author_username'] or r['author_display_name'])
                else r['author']
            )
            comments.append({
                "id": r['id'],
                "songId": r['song_id'],
                "userId": r['user_id'],
                "author": resolved_author,
                "authorUsername": r['author_username'] or '',
                "authorSystemRole": r['author_system_role'] or 'user',
                "authorVerified": bool(r['author_verified']),
                "authorCountry": r['author_country'] or '',
                "authorIsContributor": bool(r['author_contributor']),
                "content": r['content'],
                "editedAt": r['edited_at'] or '',
                "role": r['role'],
                "createdAt": r['created_at']
            })
        conn.close()
        self.send_json_response({"success": True, "comments": comments})

    def handle_create_comment(self, song_id, body):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return

        content = (body.get('content') or '').strip()
        if not content:
            self.send_json_response({"success": False, "error": "El comentario no puede estar vacío"}, status=400)
            return

        author = get_public_user_label(user['username'], user['displayName'], user.get('nameDisplayMode', 'display_name'))
        role_label = user['profileType']
        if user['role'] == 'owner':
            role_label = f"Owner · {user['profileType']}"
        elif user['role'] == 'moderator':
            role_label = f"Moderador · {user['profileType']}"

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT title, submitted_by_user_id FROM songs WHERE id = ?", (song_id,))
        song_row = cursor.fetchone()
        song_title = song_row['title'] if song_row else f"Canción #{song_id}"
        song_author_uid = song_row['submitted_by_user_id'] if song_row else None

        cursor.execute(
            "INSERT INTO comments (song_id, user_id, author, content, original_content, is_deleted, role) VALUES (?, ?, ?, ?, ?, 0, ?)",
            (song_id, user['id'], author, content, content, role_label)
        )
        new_id = cursor.lastrowid
        record_activity(
            cursor,
            category='comment',
            action_type='comment_create',
            actor_user=user,
            subject_user_id=user['id'],
            subject_name=author,
            target_type='comment',
            target_id=new_id,
            target_label=song_title,
            summary=f"Comentó en \"{song_title}\"",
            after_obj={"content": content, "songId": int(song_id)},
            reversible=False
        )
        cursor.execute(
            "SELECT DISTINCT user_id FROM comments WHERE song_id = ? AND user_id IS NOT NULL AND COALESCE(is_deleted, 0) = 0",
            (song_id,),
        )
        comment_participants = [r[0] for r in cursor.fetchall()]
        if song_author_uid:
            comment_participants.append(song_author_uid)
        dispatch_user_notifications(
            cursor,
            comment_participants,
            category='discussion',
            title=f"{author} comentó en \"{song_title}\"",
            message=content[:180],
            link_area='map',
            target_type='song_comment',
            target_id=int(song_id),
            exclude_user_id=user['id'],
        )
        conn.commit()
        conn.close()

        self.send_json_response({"success": True, "message": "Comentario agregado.", "commentId": new_id}, status=201)

    def handle_update_comment(self, comment_id, body):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return

        new_content = (body.get('content') or '').strip()
        if not new_content:
            self.send_json_response({"success": False, "error": "El comentario no puede quedar vacío."}, status=400)
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM comments WHERE id = ? AND COALESCE(is_deleted, 0) = 0", (comment_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            self.send_json_response({"success": False, "error": "Comentario no encontrado"}, status=404)
            return

        # Solo el propio autor puede editar el texto de su comentario
        if row['user_id'] != user['id']:
            conn.close()
            self.send_json_response({"success": False, "error": "Solo puedes editar tus propios comentarios."}, status=403)
            return

        old_content = row['content']
        if old_content == new_content:
            conn.close()
            self.send_json_response({"success": True, "message": "Sin cambios."})
            return

        original_text = row['original_content'] or old_content
        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        cursor.execute(
            "UPDATE comments SET content = ?, original_content = ?, edited_at = ? WHERE id = ?",
            (new_content, original_text, now_iso, comment_id)
        )
        cursor.execute("SELECT title FROM songs WHERE id = ?", (row['song_id'],))
        srow = cursor.fetchone()
        song_title = srow['title'] if srow else f"Canción #{row['song_id']}"

        record_activity(
            cursor,
            category='edited',
            action_type='comment_edit',
            actor_user=user,
            subject_user_id=user['id'],
            subject_name=user['displayName'],
            target_type='comment',
            target_id=row['id'],
            target_label=song_title,
            summary=f"Editó su comentario en \"{song_title}\"",
            before_obj={"content": old_content, "originalContent": original_text, "songId": row['song_id']},
            after_obj={"content": new_content, "songId": row['song_id']},
            reversible=True
        )
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": "Comentario editado (versión anterior guardada en historial)."})

    def handle_delete_comment(self, comment_id):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM comments WHERE id = ? AND COALESCE(is_deleted, 0) = 0", (comment_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            self.send_json_response({"success": False, "error": "Comentario no encontrado"}, status=404)
            return

        if not self._check_content_hierarchy(cursor, conn, user, row['user_id']):
            return
        is_author = row['user_id'] is not None and row['user_id'] == user['id']

        cursor.execute("SELECT title FROM songs WHERE id = ?", (row['song_id'],))
        srow = cursor.fetchone()
        song_title = srow['title'] if srow else f"Canción #{row['song_id']}"

        # Soft-delete reversible para preservar historial y permitir apelaciones
        cursor.execute("UPDATE comments SET is_deleted = 1 WHERE id = ?", (comment_id,))
        record_activity(
            cursor,
            category='deleted',
            action_type='comment_delete',
            actor_user=user,
            subject_user_id=row['user_id'],
            subject_name=row['author'] or '',
            target_type='comment',
            target_id=row['id'],
            target_label=song_title,
            summary=(
                f"Eliminó su propio comentario en \"{song_title}\""
                if is_author
                else f"Eliminó comentario de {row['author']} en \"{song_title}\""
            ),
            before_obj={"content": row['content'], "originalContent": row['original_content'] or row['content'], "songId": row['song_id'], "author": row['author']},
            after_obj={"isDeleted": True},
            reversible=True
        )
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": "Comentario eliminado (guardado en historial y reversible)."})

    def handle_create_report(self, body):
        current_user = self.get_current_user()
        section = (body.get('section') or 'General').strip()
        issue_type = (body.get('issueType') or 'Reporte comunitario').strip()
        description = (body.get('description') or '').strip()
        contact = (body.get('contact') or '').strip()

        target_type = (body.get('targetType') or 'general').strip()
        target_id = body.get('targetId', None)
        target_label = (body.get('targetLabel') or '').strip()
        reported_user_id = body.get('reportedUserId', None)
        reported_user_name = (body.get('reportedUserName') or '').strip()
        reported_user_role = (body.get('reportedUserRole') or '').strip()

        conn = get_db_connection()
        cursor = conn.cursor()

        # Si tenemos reported_user_id, consultar su rol real en la BD (para enrutado seguro)
        if reported_user_id:
            cursor.execute("SELECT id, display_name, role FROM users WHERE id = ?", (reported_user_id,))
            ru = cursor.fetchone()
            if ru:
                reported_user_name = reported_user_name or ru['display_name']
                reported_user_role = ru['role']

        issue_lower = issue_type.lower()
        is_owner_only = 1 if (
            target_type == 'moderator'
            or reported_user_role in ('moderator', 'owner')
            or 'moderador' in issue_lower
            or 'sanción' in issue_lower
            or 'sancion' in issue_lower
        ) else 0

        reporter_user_id = current_user['id'] if current_user else None
        reporter_name = f"{current_user['displayName']} (@{current_user['username']})" if current_user else 'Visitante'

        cursor.execute("""
            INSERT INTO reports (
                section, issue_type, description, contact, status,
                target_type, target_id, target_label,
                reported_user_id, reported_user_name, reported_user_role,
                reporter_user_id, reporter_name, owner_only
            )
            VALUES (?, ?, ?, ?, 'open', ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            section, issue_type, description, contact,
            target_type, target_id, target_label,
            reported_user_id, reported_user_name, reported_user_role,
            reporter_user_id, reporter_name, is_owner_only
        ))
        new_id = cursor.lastrowid
        if reporter_user_id:
            record_activity(
                cursor,
                category='report_made',
                action_type='report_filed',
                actor_user=current_user,
                subject_user_id=reported_user_id,
                subject_name=reported_user_name,
                target_type=target_type,
                target_id=new_id,
                target_label=target_label or issue_type,
                summary=f"Envió reporte ({issue_type}): {description[:140] or target_label}",
                after_obj={"issueType": issue_type, "description": description, "reportedUserName": reported_user_name},
                reversible=False,
                owner_only=bool(is_owner_only)
            )
        if reported_user_id:
            record_activity(
                cursor,
                category='report_received',
                action_type='report_against',
                actor_user=current_user,
                actor_name=reporter_name,
                subject_user_id=reported_user_id,
                subject_name=reported_user_name,
                target_type=target_type,
                target_id=new_id,
                target_label=target_label or issue_type,
                summary=f"Recibió denuncia ({issue_type}): {description[:140] or target_label}",
                after_obj={"issueType": issue_type, "description": description, "reporterName": reporter_name},
                reversible=False,
                owner_only=bool(is_owner_only)
            )
        target_staff_roles = ('owner',) if is_owner_only else ('moderator', 'owner')
        notify_staff_roles(
            cursor,
            target_staff_roles,
            category='report',
            title=("Nuevo reporte confidencial para Dueño" if is_owner_only else f"Nuevo reporte: {issue_type}"),
            message=(description[:180] or target_label or f"Sección: {section}"),
            link_area='map',
            target_type='report',
            target_id=new_id,
            exclude_user_id=reporter_user_id,
        )
        conn.commit()
        conn.close()

        msg = (
            "Reporte confidencial enviado exclusivamente al Propietario (Owner)."
            if is_owner_only
            else "Reporte enviado al equipo de moderación. Gracias por ayudar a cuidar la comunidad."
        )
        self.send_json_response({"success": True, "message": msg, "reportId": new_id, "ownerOnly": bool(is_owner_only)}, status=201)

    def handle_get_reports(self, query):
        user = self.require_auth(('moderator', 'owner'))
        if not user:
            return

        scope = (query.get('scope', ['community'])[0] or 'community').strip()
        conn = get_db_connection()
        cursor = conn.cursor()

        # Los moderadores no ven reportes confidenciales sobre moderación
        if user['role'] == 'moderator':
            cursor.execute("SELECT * FROM reports WHERE owner_only = 0 ORDER BY id DESC")
        else:
            if scope == 'owner':
                cursor.execute("SELECT * FROM reports WHERE owner_only = 1 ORDER BY id DESC")
            elif scope == 'community':
                cursor.execute("SELECT * FROM reports WHERE owner_only = 0 ORDER BY id DESC")
            else:
                cursor.execute("SELECT * FROM reports ORDER BY id DESC")

        rows = cursor.fetchall()
        reports = [{
            "id": r['id'],
            "section": r['section'] or '',
            "issueType": r['issue_type'] or '',
            "description": r['description'] or '',
            "contact": r['contact'] or '',
            "status": r['status'] or 'open',
            "targetType": r['target_type'] or 'general',
            "targetId": r['target_id'],
            "targetLabel": r['target_label'] or '',
            "reportedUserId": r['reported_user_id'],
            "reportedUserName": r['reported_user_name'] or '',
            "reportedUserRole": r['reported_user_role'] or '',
            "reporterUserId": r['reporter_user_id'],
            "reporterName": r['reporter_name'] or 'Visitante',
            "ownerOnly": bool(r['owner_only']),
            "createdAt": r['created_at']
        } for r in rows]
        conn.close()
        self.send_json_response({"success": True, "reports": reports})

    def handle_update_report(self, report_id, body):
        user = self.require_auth(('moderator', 'owner'))
        if not user:
            return

        status = body.get('status', 'resolved')
        if status not in ('open', 'resolved', 'dismissed'):
            self.send_json_response({"success": False, "error": "Estado de reporte inválido"}, status=400)
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM reports WHERE id = ?", (report_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            self.send_json_response({"success": False, "error": "Reporte no encontrado"}, status=404)
            return

        if row['owner_only'] and user['role'] != 'owner':
            conn.close()
            self.send_json_response({
                "success": False,
                "error": "Solo el Propietario (Owner) puede gestionar quejas confidenciales sobre moderadores."
            }, status=403)
            return

        cursor.execute("UPDATE reports SET status = ? WHERE id = ?", (status, report_id))
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": "Reporte actualizado."})

    def handle_get_users(self, query):
        user = self.require_auth(('moderator', 'owner'))
        if not user:
            return

        role_filter = (query.get('role', [None])[0] or '').strip()
        profile_filter = (query.get('profileType', [None])[0] or '').strip()
        q = (query.get('q', [None])[0] or '').strip()

        # Los moderadores solo pueden consultar usuarios estándar
        if user['role'] == 'moderator':
            if role_filter and role_filter != 'user':
                self.send_json_response({
                    "success": False,
                    "error": "Solo el Propietario (Owner) puede buscar y revisar moderadores."
                }, status=403)
                return
            role_filter = 'user'

        sql = "SELECT * FROM users WHERE 1=1"
        params = []
        if role_filter:
            requested_roles = [r.strip() for r in role_filter.split(',') if r.strip() in VALID_ROLES]
            if requested_roles:
                placeholders = ",".join("?" for _ in requested_roles)
                sql += f" AND role IN ({placeholders})"
                params.extend(requested_roles)
        if profile_filter:
            sql += " AND profile_type = ?"
            params.append(profile_filter)
        if q:
            like = f"%{q}%"
            sql += " AND (username LIKE ? OR display_name LIKE ? OR profile_type LIKE ?)"
            params.extend([like, like, like])

        sql += " ORDER BY CASE role WHEN 'owner' THEN 0 WHEN 'moderator' THEN 1 ELSE 2 END, is_verified DESC, id ASC"

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(sql, params)
        rows = cursor.fetchall()
        users = [serialize_user_row(r) for r in rows]
        conn.close()
        self.send_json_response({"success": True, "users": users})

    def handle_verify_user(self, target_user_id, body):
        # Solo el propietario puede verificar cuentas
        actor = self.require_auth(('owner',))
        if not actor:
            return

        is_verified = 1 if body.get('isVerified') else 0
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE id = ?", (target_user_id,))
        target = cursor.fetchone()
        if not target:
            conn.close()
            self.send_json_response({"success": False, "error": "Usuario no encontrado."}, status=404)
            return

        old_verified = bool(target['is_verified'])
        cursor.execute("UPDATE users SET is_verified = ? WHERE id = ?", (is_verified, target_user_id))
        record_activity(
            cursor,
            category='moderation',
            action_type='user_verify',
            actor_user=actor,
            subject_user_id=target['id'],
            subject_name=target['display_name'],
            target_type='user',
            target_id=target['id'],
            target_label=f"{target['display_name']} (@{target['username']})",
            summary=f"{'Verificó' if is_verified else 'Retiró verificación a'} la cuenta de {target['display_name']}",
            before_obj={"isVerified": old_verified},
            after_obj={"isVerified": bool(is_verified)},
            reversible=True,
            owner_only=(target['role'] == 'moderator')
        )
        conn.commit()
        conn.close()
        label = "verificada" if is_verified else "sin verificación"
        self.send_json_response({"success": True, "message": f"Cuenta de {target['display_name']} marcada como {label}."})

    def handle_update_user_role(self, target_user_id, body):
        # El propietario puede asignar/revocar moderadores y nombrar o relevar co-propietarios
        actor = self.require_auth(('owner',))
        if not actor:
            return

        new_role = (body.get('role') or '').strip()
        if new_role not in VALID_ROLES:
            self.send_json_response({"success": False, "error": "Rol destino inválido ('user', 'moderator' u 'owner')."}, status=400)
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE id = ?", (target_user_id,))
        target = cursor.fetchone()
        if not target:
            conn.close()
            self.send_json_response({"success": False, "error": "Usuario no encontrado."}, status=404)
            return

        if target['is_banned'] and new_role == 'owner':
            conn.close()
            self.send_json_response({"success": False, "error": "No se puede nombrar Dueño a una cuenta suspendida."}, status=400)
            return

        old_role = target['role']
        if old_role == 'owner' and new_role != 'owner':
            cursor.execute("SELECT COUNT(*) FROM users WHERE role = 'owner' AND is_banned = 0")
            active_owners = cursor.fetchone()[0]
            if active_owners <= 1:
                conn.close()
                self.send_json_response({
                    "success": False,
                    "error": "Debe permanecer al menos 1 Propietario (Owner) activo en el sistema."
                }, status=403)
                return

        if new_role == 'owner':
            cursor.execute("UPDATE users SET role = 'owner', is_verified = 1 WHERE id = ?", (target_user_id,))
        else:
            cursor.execute("UPDATE users SET role = ? WHERE id = ?", (new_role, target_user_id))

        role_names_es = {"owner": "Propietario (Owner)", "moderator": "Moderador", "user": "Usuario"}
        record_activity(
            cursor,
            category='moderation',
            action_type='user_role',
            actor_user=actor,
            subject_user_id=target['id'],
            subject_name=target['display_name'],
            target_type='user',
            target_id=target['id'],
            target_label=f"{target['display_name']} (@{target['username']})",
            summary=f"Cambió rol de {target['display_name']} de {old_role} a {new_role}",
            before_obj={"role": old_role, "isVerified": bool(target['is_verified'])},
            after_obj={"role": new_role, "isVerified": True if new_role == 'owner' else bool(target['is_verified'])},
            reversible=True,
            owner_only=True
        )
        dispatch_user_notifications(
            cursor,
            [target['id']],
            category='account',
            title=f"Tu rol fue actualizado a {role_names_es.get(new_role, new_role)}",
            message=f"El propietario {actor['publicName']} actualizó tus permisos en la plataforma.",
            link_area='map',
            target_type='user',
            target_id=target['id'],
            exclude_user_id=actor['id'],
        )
        conn.commit()
        conn.close()
        self.send_json_response({
            "success": True,
            "message": f"Rol de {target['display_name']} actualizado a {role_names_es.get(new_role, new_role)}."
        })

    def handle_transfer_ownership(self, target_user_id, body):
        """Transfiere la propiedad total al usuario destino y pasa al Owner actual a moderador o usuario."""
        actor = self.require_auth(('owner',))
        if not actor:
            return

        demote_self_to = (body.get('demoteSelfTo') or 'moderator').strip()
        if demote_self_to not in ('moderator', 'user'):
            demote_self_to = 'moderator'

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE id = ?", (target_user_id,))
        target = cursor.fetchone()
        if not target:
            conn.close()
            self.send_json_response({"success": False, "error": "Usuario destino no encontrado."}, status=404)
            return
        if int(target['id']) == int(actor['id']):
            conn.close()
            self.send_json_response({"success": False, "error": "Elige otra cuenta distinta a la tuya para transferir la propiedad."}, status=400)
            return
        if target['is_banned']:
            conn.close()
            self.send_json_response({"success": False, "error": "No se puede transferir la propiedad a una cuenta suspendida."}, status=400)
            return

        old_target_role = target['role']
        cursor.execute("UPDATE users SET role = 'owner', is_verified = 1 WHERE id = ?", (target_user_id,))
        cursor.execute("UPDATE users SET role = ? WHERE id = ?", (demote_self_to, actor['id']))
        record_activity(
            cursor,
            category='moderation',
            action_type='user_role',
            actor_user=actor,
            subject_user_id=target['id'],
            subject_name=target['display_name'],
            target_type='user',
            target_id=target['id'],
            target_label=f"{target['display_name']} (@{target['username']})",
            summary=f"Transfirió propiedad total a {target['display_name']} (antes {old_target_role}); el propietario anterior pasó a {demote_self_to}",
            before_obj={"targetRole": old_target_role, "actorRole": "owner"},
            after_obj={"targetRole": "owner", "actorRole": demote_self_to},
            reversible=False,
            owner_only=True
        )
        dispatch_user_notifications(
            cursor,
            [target['id']],
            category='account',
            title="Has recibido la propiedad total (Dueño / Owner) del Atlas",
            message=f"{actor['publicName']} te transfirió el rol de Propietario principal.",
            link_area='map',
            target_type='user',
            target_id=target['id'],
            exclude_user_id=actor['id'],
        )
        conn.commit()
        conn.close()
        self.send_json_response({
            "success": True,
            "demotedSelfTo": demote_self_to,
            "message": f"Propiedad transferida a {target['display_name']}. Ahora tu cuenta tiene rol {demote_self_to}."
        })

    def handle_update_user_ban(self, target_user_id, body):
        actor = self.require_auth(('moderator', 'owner'))
        if not actor:
            return

        is_banned = 1 if body.get('isBanned') else 0
        ban_reason = (body.get('reason') or '').strip()

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE id = ?", (target_user_id,))
        target = cursor.fetchone()
        if not target:
            conn.close()
            self.send_json_response({"success": False, "error": "Usuario no encontrado."}, status=404)
            return

        if target['id'] == actor['id']:
            conn.close()
            self.send_json_response({"success": False, "error": "No puedes suspender tu propia cuenta."}, status=403)
            return

        if target['role'] == 'owner':
            conn.close()
            self.send_json_response({"success": False, "error": "Nadie puede suspender a un Propietario (Owner)."}, status=403)
            return

        # Un moderador no puede suspender a otro moderador ni al propietario
        if actor['role'] == 'moderator' and target['role'] != 'user':
            conn.close()
            self.send_json_response({
                "success": False,
                "error": "Un Moderador no puede suspender a otro Moderador. Solo el Propietario (Owner) tiene esa autoridad."
            }, status=403)
            return

        # Un moderador no puede levantar una suspensión aplicada por el propietario
        if actor['role'] != 'owner' and not is_banned and target['is_banned']:
            cursor.execute("""
                SELECT actor_role FROM activity_logs
                WHERE target_type = 'user' AND target_id = ? AND action_type = 'user_ban'
                ORDER BY id DESC LIMIT 1
            """, (target['id'],))
            last_ban = cursor.fetchone()
            if last_ban and last_ban['actor_role'] == 'owner':
                conn.close()
                self.send_json_response({
                    "success": False,
                    "error": "Solo el Propietario (Owner) puede levantar una suspensión aplicada por el Propietario."
                }, status=403)
                return

        old_banned = bool(target['is_banned'])
        old_reason = target['ban_reason'] or ''
        cursor.execute(
            "UPDATE users SET is_banned = ?, ban_reason = ? WHERE id = ?",
            (is_banned, ban_reason if is_banned else '', target_user_id)
        )
        if is_banned:
            cursor.execute("DELETE FROM sessions WHERE user_id = ?", (target_user_id,))

        record_activity(
            cursor,
            category='moderation',
            action_type='user_ban',
            actor_user=actor,
            subject_user_id=target['id'],
            subject_name=target['display_name'],
            target_type='user',
            target_id=target['id'],
            target_label=f"{target['display_name']} (@{target['username']})",
            summary=(
                f"Suspendió la cuenta de {target['display_name']}" + (f" (Motivo: {ban_reason})" if ban_reason else "")
                if is_banned
                else f"Reactivó la cuenta de {target['display_name']}"
            ),
            before_obj={"isBanned": old_banned, "banReason": old_reason},
            after_obj={"isBanned": bool(is_banned), "banReason": ban_reason if is_banned else ""},
            reversible=True,
            owner_only=(target['role'] == 'moderator')
        )
        conn.commit()
        conn.close()

        action_label = "suspendida" if is_banned else "reactivada"
        self.send_json_response({"success": True, "message": f"Cuenta de {target['display_name']} {action_label}."})

    def handle_get_user_activity(self, target_user_id, query):
        actor = self.require_auth(('user', 'moderator', 'owner'))
        if not actor:
            return

        try:
            uid = int(target_user_id)
        except Exception:
            self.send_json_response({"success": False, "error": "ID de usuario inválido"}, status=400)
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE id = ?", (uid,))
        target_user = cursor.fetchone()
        if not target_user:
            conn.close()
            self.send_json_response({"success": False, "error": "Usuario no encontrado"}, status=404)
            return

        is_self = actor['id'] == uid
        # Permisos: Usuario solo su propio historial; Moderador usuarios estándar o propio; Owner todos
        if actor['role'] == 'user' and not is_self:
            conn.close()
            self.send_json_response({"success": False, "error": "Solo puedes consultar tu propio historial."}, status=403)
            return
        if actor['role'] == 'moderator' and not is_self and target_user['role'] != 'user':
            conn.close()
            self.send_json_response({"success": False, "error": "Solo el Propietario (Owner) puede auditar el historial de otros moderadores."}, status=403)
            return

        category = (query.get('category', ['all'])[0] or 'all').strip()
        q = (query.get('q', [''])[0] or '').strip()

        # Un usuario aparece como actor (lo que hizo) o como sujeto (lo que le hicieron / denuncias recibidas)
        sql = """
            SELECT * FROM activity_logs
            WHERE (
                (category = 'report_made' AND actor_user_id = ?)
                OR (category = 'report_received' AND subject_user_id = ?)
                OR (category NOT IN ('report_made', 'report_received') AND (actor_user_id = ? OR subject_user_id = ?))
            )
        """
        params = [uid, uid, uid, uid]

        # Proteger reportes confidenciales contra moderadores si quien consulta no es Owner,
        # pero permitir siempre que el propio autor vea sus propios reportes enviados ('report_made')
        if actor['role'] != 'owner':
            sql += " AND (owner_only = 0 OR (category = 'report_made' AND actor_user_id = ?))"
            params.append(actor['id'])
            if actor['role'] == 'user':
                # El propio usuario no ve denuncias recibidas confidenciales internas
                sql += " AND category != 'report_received'"

        if category and category != 'all':
            sql += " AND category = ?"
            params.append(category)

        if q:
            like = f"%{q}%"
            sql += " AND (summary LIKE ? OR target_label LIKE ? OR before_json LIKE ? OR after_json LIKE ? OR actor_name LIKE ?)"
            params.extend([like, like, like, like, like])

        sql += " ORDER BY id DESC LIMIT 200"
        cursor.execute(sql, params)
        rows = cursor.fetchall()
        logs = [serialize_activity_row(r) for r in rows]
        conn.close()

        self.send_json_response({
            "success": True,
            "user": serialize_user_row(target_user),
            "logs": logs
        })

    def handle_get_global_audit(self, query):
        actor = self.require_auth(('moderator', 'owner'))
        if not actor:
            return

        category = (query.get('category', ['all'])[0] or 'all').strip()
        q = (query.get('q', [''])[0] or '').strip()

        sql = "SELECT * FROM activity_logs WHERE 1=1"
        params = []
        if actor['role'] != 'owner':
            sql += " AND owner_only = 0"
        if category and category != 'all':
            sql += " AND category = ?"
            params.append(category)
        if q:
            like = f"%{q}%"
            sql += " AND (summary LIKE ? OR target_label LIKE ? OR actor_name LIKE ? OR subject_name LIKE ?)"
            params.extend([like, like, like, like])

        sql += " ORDER BY id DESC LIMIT 250"
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(sql, params)
        rows = cursor.fetchall()
        logs = [serialize_activity_row(r) for r in rows]
        conn.close()
        self.send_json_response({"success": True, "logs": logs})

    def handle_revert_audit(self, log_id):
        actor = self.require_auth(('moderator', 'owner'))
        if not actor:
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM activity_logs WHERE id = ?", (log_id,))
        log_row = cursor.fetchone()
        if not log_row:
            conn.close()
            self.send_json_response({"success": False, "error": "Registro de auditoría no encontrado."}, status=404)
            return

        if not log_row['reversible']:
            conn.close()
            self.send_json_response({"success": False, "error": "Esta acción no admite reversión automática."}, status=400)
            return

        if log_row['is_reverted']:
            conn.close()
            self.send_json_response({"success": False, "error": "Este cambio ya fue revertido anteriormente."}, status=400)
            return

        if log_row['actor_role'] == 'owner' and actor['role'] != 'owner':
            conn.close()
            self.send_json_response({
                "success": False,
                "error": "Las acciones realizadas por el Propietario (Owner) son visibles para transparencia, pero solo el Propietario puede revertirlas."
            }, status=403)
            return

        if log_row['owner_only'] and actor['role'] != 'owner':
            conn.close()
            self.send_json_response({"success": False, "error": "Solo el Propietario (Owner) puede revertir esta acción."}, status=403)
            return

        action_type = log_row['action_type']
        target_id = log_row['target_id']
        before_data = json.loads(log_row['before_json']) if log_row['before_json'] else {}

        if action_type in ('user_role', 'user_verify') and actor['role'] != 'owner':
            conn.close()
            self.send_json_response({"success": False, "error": "Solo el Propietario (Owner) puede revertir esta acción."}, status=403)
            return

        reverted_msg = "Cambio revertido correctamente."
        if action_type == 'comment_delete':
            cursor.execute("UPDATE comments SET is_deleted = 0 WHERE id = ?", (target_id,))
            reverted_msg = "Comentario restaurado en la discusión."
        elif action_type == 'comment_edit':
            prev_text = before_data.get('content', '')
            cursor.execute("UPDATE comments SET content = ? WHERE id = ?", (prev_text, target_id))
            reverted_msg = "Comentario restaurado a su versión anterior."
        elif action_type == 'song_moderate':
            cursor.execute(
                "UPDATE songs SET status = ?, moderation_note = ? WHERE id = ?",
                (before_data.get('status', 'pending'), before_data.get('note', ''), target_id)
            )
            reverted_msg = f"Estado de canción restaurado a '{before_data.get('status', 'pending')}'."
        elif action_type == 'song_delete':
            cursor.execute(
                "UPDATE songs SET status = ? WHERE id = ?",
                (before_data.get('status', 'hidden'), target_id)
            )
            reverted_msg = "Contribución eliminada restaurada exitosamente."
        elif action_type == 'song_edit':
            cursor.execute("""
                UPDATE songs SET
                    title = ?, artist = ?, locality = ?, geom_type = ?, lat = ?, lng = ?,
                    terrain = ?, biome = ?, tags = ?, context = ?, pedagogical_use = ?,
                    yt_link = ?, genre = ?, subgenre = ?, country = ?, climate = ?,
                    release_year = ?, lyrics = ?, language = ?
                WHERE id = ?
            """, (
                before_data.get('title'), before_data.get('artist'), before_data.get('locality'),
                before_data.get('geom_type'), before_data.get('lat'), before_data.get('lng'),
                before_data.get('terrain'), before_data.get('biome'), before_data.get('tags'),
                before_data.get('context'), before_data.get('pedagogical_use'), before_data.get('yt_link'),
                before_data.get('genre'), before_data.get('subgenre'), before_data.get('country'),
                before_data.get('climate'), before_data.get('release_year'), before_data.get('lyrics'),
                before_data.get('language'), target_id
            ))
            reverted_msg = "Metadatos de la canción restaurados a la versión anterior."
        elif action_type == 'user_ban':
            cursor.execute(
                "UPDATE users SET is_banned = ?, ban_reason = ? WHERE id = ?",
                (1 if before_data.get('isBanned') else 0, before_data.get('banReason', ''), target_id)
            )
            reverted_msg = "Estado de suspensión del usuario revertido."
        elif action_type == 'user_role':
            cursor.execute("UPDATE users SET role = ? WHERE id = ?", (before_data.get('role', 'user'), target_id))
            reverted_msg = "Rol del usuario restaurado."
        elif action_type == 'user_verify':
            cursor.execute("UPDATE users SET is_verified = ? WHERE id = ?", (1 if before_data.get('isVerified') else 0, target_id))
            reverted_msg = "Estado de verificación restaurado."
        else:
            conn.close()
            self.send_json_response({"success": False, "error": "Tipo de acción no soportado para reversión."}, status=400)
            return

        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        cursor.execute(
            "UPDATE activity_logs SET is_reverted = 1, reverted_by_name = ?, reverted_at = ? WHERE id = ?",
            (actor['displayName'], now_iso, log_id)
        )
        record_activity(
            cursor,
            category='reverted',
            action_type='audit_revert',
            actor_user=actor,
            subject_user_id=log_row['subject_user_id'],
            subject_name=log_row['subject_name'] or '',
            target_type=log_row['target_type'] or '',
            target_id=target_id,
            target_label=log_row['target_label'] or '',
            summary=f"Revirtió acción #{log_id}: {log_row['summary']}",
            before_obj={"revertedLogId": int(log_id)},
            after_obj=before_data,
            reversible=False,
            owner_only=bool(log_row['owner_only'])
        )
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": reverted_msg})

    def handle_translate(self, body):
        text = (body.get('text') or '').strip()
        source_lang = (body.get('sourceLang') or 'auto').strip()
        target_lang = (body.get('targetLang') or 'en').strip()

        if not text:
            self.send_json_response({"success": False, "error": "No hay texto para traducir"}, status=400)
            return

        if target_lang == source_lang:
            self.send_json_response({"success": True, "translatedText": text, "targetLang": target_lang, "provider": "original"})
            return

        cache_key = (source_lang, target_lang, text)
        if cache_key in TRANSLATION_CACHE:
            self.send_json_response({
                "success": True,
                "translatedText": TRANSLATION_CACHE[cache_key],
                "targetLang": target_lang,
                "provider": "cache"
            })
            return

        translated = None
        provider = None
        detected_lang = source_lang

        # 1. Proveedor principal: endpoint público de Google Translate (preserva saltos de línea y soporta auto-detección)
        try:
            url = (
                "https://translate.googleapis.com/translate_a/single"
                f"?client=gtx&sl={quote(source_lang)}&tl={quote(target_lang)}&dt=t&q={quote(text)}"
            )
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=10) as resp:
                payload = json.loads(resp.read().decode("utf-8"))
                if isinstance(payload, list) and payload and isinstance(payload[0], list):
                    translated = "".join(seg[0] for seg in payload[0] if seg and seg[0])
                    if len(payload) > 2 and isinstance(payload[2], str):
                        detected_lang = payload[2]
                    provider = "google"
        except Exception:
            translated = None

        # 2. Respaldo: MyMemory API (traduce por párrafos para conservar estrofas)
        if not translated:
            try:
                sl_mm = "es" if source_lang == "auto" else source_lang
                paragraphs = text.split("\n\n")
                out_paras = []
                for para in paragraphs:
                    mm_url = f"https://api.mymemory.translated.net/get?q={quote(para)}&langpair={quote(sl_mm)}|{quote(target_lang)}"
                    req = urllib.request.Request(mm_url, headers={"User-Agent": "Mozilla/5.0"})
                    with urllib.request.urlopen(req, timeout=10) as resp:
                        mm_data = json.loads(resp.read().decode("utf-8"))
                        t_part = (mm_data.get("responseData") or {}).get("translatedText")
                        out_paras.append(t_part or para)
                translated = "\n\n".join(out_paras)
                provider = "mymemory"
            except Exception:
                translated = None

        if not translated:
            self.send_json_response({
                "success": False,
                "error": "No se pudo conectar al servicio de traducción automática. Verifica tu conexión a internet."
            }, status=502)
            return

        TRANSLATION_CACHE[cache_key] = translated
        self.send_json_response({
            "success": True,
            "translatedText": translated,
            "sourceLang": detected_lang,
            "targetLang": target_lang,
            "provider": provider
        })

    def handle_get_tags(self, query):
        axis_filter = (query.get('axis', [None])[0] or '').strip()
        lang = (query.get('lang', ['es'])[0] or 'es').strip().lower()
        if lang not in SUPPORTED_UI_LANGS:
            lang = 'es'

        include_inactive = query.get('includeInactive', ['0'])[0] == '1'
        current_user = self.get_current_user()
        is_staff = bool(current_user and current_user['role'] in ('moderator', 'owner'))

        sql = "SELECT * FROM tags WHERE 1=1"
        params = []
        if not (include_inactive and is_staff):
            sql += " AND is_active = 1"
        if axis_filter:
            sql += " AND axis = ?"
            params.append(axis_filter)
        sql += " ORDER BY axis, is_system DESC, id ASC"

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(sql, params)
        rows = cursor.fetchall()
        conn.close()

        tags_list = []
        axes_grouped = {}
        for r in rows:
            label_loc, def_loc = get_localized_tag_fields(
                r['code'],
                lang,
                r['label_es'],
                r['label_en'],
                r['label_pt'],
                r['def_es'] or '',
                r['def_en'] or '',
                r['def_pt'] or '',
            )
            item = {
                "id": r['id'],
                "code": r['code'],
                "axis": r['axis'],
                "parentCode": r['parent_code'],
                "label": label_loc,
                "definition": def_loc,
                "labels": get_all_tag_labels(r['code'], r['label_es'], r['label_en'], r['label_pt']),
                "labelEs": r['label_es'],
                "labelEn": r['label_en'] or r['label_es'],
                "labelPt": r['label_pt'] or r['label_es'],
                "defEs": r['def_es'] or '',
                "defEn": r['def_en'] or '',
                "defPt": r['def_pt'] or '',
                "keywords": r['keywords'] or '',
                "isClosed": bool(r['is_closed']),
                "isActive": bool(r['is_active']),
                "isSystem": bool(r['is_system']),
            }
            tags_list.append(item)
            axes_grouped.setdefault(r['axis'], []).append(item)

        self.send_json_response({
            "success": True,
            "lang": lang,
            "count": len(tags_list),
            "tags": tags_list,
            "axes": axes_grouped,
            "languages": ISO_LANGUAGES,
        })

    def handle_create_tag(self, body):
        user = self.require_auth(('moderator', 'owner'))
        if not user:
            return

        axis = (body.get('axis') or 'tematica').strip()
        if axis not in VALID_AXES:
            self.send_json_response({"success": False, "error": "Eje taxonómico inválido."}, status=400)
            return

        label_es = (body.get('labelEs') or body.get('label') or '').strip()
        if len(label_es) < 2:
            self.send_json_response({"success": False, "error": "El nombre de la etiqueta debe tener al menos 2 caracteres."}, status=400)
            return

        label_en = (body.get('labelEn') or label_es).strip()
        label_pt = (body.get('labelPt') or label_es).strip()
        def_es = (body.get('defEs') or body.get('definition') or f"Etiqueta curada: {label_es}.").strip()
        def_en = (body.get('defEn') or def_es).strip()
        def_pt = (body.get('defPt') or def_es).strip()
        keywords = (body.get('keywords') or label_es).strip()
        parent_code = (body.get('parentCode') or None)
        code = (body.get('code') or generate_tag_code(axis, label_es)).strip().upper()

        conn = get_db_connection()
        cursor = conn.cursor()
        try:
            cursor.execute(
                """
                INSERT INTO tags (
                    code, axis, parent_code, label_es, label_en, label_pt,
                    def_es, def_en, def_pt, keywords, is_closed, is_active, is_system, created_by_user_id
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 0, ?)
                """,
                (code, axis, parent_code, label_es, label_en, label_pt, def_es, def_en, def_pt, keywords, user['id']),
            )
            tag_id = cursor.lastrowid
            record_activity(
                cursor,
                category='moderation',
                action_type='tag_create',
                actor_user=user,
                target_type='tag',
                target_id=tag_id,
                target_label=f"{code} ({label_es})",
                summary=f"Creó etiqueta cerrada {code}: {label_es} en eje {axis}",
                after_obj={"code": code, "axis": axis, "labelEs": label_es},
                reversible=False,
            )
            conn.commit()
        except sqlite3.IntegrityError:
            conn.close()
            self.send_json_response({"success": False, "error": f"Ya existe una etiqueta con código {code}."}, status=409)
            return

        conn.close()
        self.send_json_response({"success": True, "tagId": tag_id, "code": code, "labelEs": label_es}, status=201)

    def handle_update_tag(self, tag_id, body):
        user = self.require_auth(('moderator', 'owner'))
        if not user:
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM tags WHERE id = ?", (tag_id,))
        existing = cursor.fetchone()
        if not existing:
            conn.close()
            self.send_json_response({"success": False, "error": "Etiqueta no encontrada"}, status=404)
            return

        is_active = existing['is_active']
        if 'isActive' in body:
            is_active = 1 if bool(body['isActive']) else 0
        label_es = (body.get('labelEs') or existing['label_es']).strip()
        label_en = (body.get('labelEn') or existing['label_en'] or label_es).strip()
        label_pt = (body.get('labelPt') or existing['label_pt'] or label_es).strip()
        def_es = (body.get('defEs') or existing['def_es'] or '').strip()
        keywords = (body.get('keywords') or existing['keywords'] or '').strip()

        cursor.execute(
            """
            UPDATE tags SET label_es = ?, label_en = ?, label_pt = ?, def_es = ?, keywords = ?, is_active = ?
            WHERE id = ?
            """,
            (label_es, label_en, label_pt, def_es, keywords, is_active, tag_id),
        )
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": "Etiqueta actualizada correctamente."})

    def handle_get_tag_candidates(self, query):
        user = self.require_auth(('moderator', 'owner'))
        if not user:
            return

        status_filter = (query.get('status', ['pending'])[0] or 'pending').strip()
        conn = get_db_connection()
        cursor = conn.cursor()
        if status_filter == 'all':
            cursor.execute("SELECT * FROM emergent_tag_candidates ORDER BY frequency DESC, id DESC")
        else:
            cursor.execute("SELECT * FROM emergent_tag_candidates WHERE status = ? ORDER BY frequency DESC, id DESC", (status_filter,))
        rows = cursor.fetchall()
        conn.close()

        candidates = [{
            "id": r['id'],
            "termNormalized": r['term_normalized'],
            "displayTerm": r['display_term'],
            "suggestedAxis": r['suggested_axis'],
            "songId": r['song_id'],
            "frequency": r['frequency'],
            "status": r['status'],
            "promotedTagCode": r['promoted_tag_code'] or '',
            "createdAt": r['created_at'],
        } for r in rows]
        self.send_json_response({"success": True, "count": len(candidates), "candidates": candidates})

    def handle_review_tag_candidate(self, cand_id, body):
        user = self.require_auth(('moderator', 'owner'))
        if not user:
            return

        action = (body.get('action') or '').strip().lower()
        if action not in ('approve', 'reject'):
            self.send_json_response({"success": False, "error": "Acción inválida (usa approve o reject)."}, status=400)
            return

        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM emergent_tag_candidates WHERE id = ?", (cand_id,))
        cand = cursor.fetchone()
        if not cand:
            conn.close()
            self.send_json_response({"success": False, "error": "Candidato no encontrado"}, status=404)
            return

        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        promoted_code = ''

        if action == 'approve':
            axis = (body.get('axis') or cand['suggested_axis'] or 'tematica').strip()
            if axis not in VALID_AXES:
                axis = 'tematica'
            label_es = (body.get('labelEs') or cand['display_term']).strip().lower()
            resolved, _ = resolve_tags_for_submission(
                cursor,
                [label_es],
                user_role=user['role'],
                allow_auto_create=True,
                user_id=user['id'],
            )
            if resolved:
                tag_info = resolved[0]
                promoted_code = tag_info['code']
                if cand['song_id']:
                    cursor.execute(
                        "INSERT OR IGNORE INTO song_tags (song_id, tag_id, source) VALUES (?, ?, 'curated')",
                        (cand['song_id'], tag_info['id']),
                    )
            cursor.execute(
                """
                UPDATE emergent_tag_candidates
                SET status = 'approved', promoted_tag_code = ?, reviewed_by_user_id = ?, reviewed_at = ?
                WHERE id = ?
                """,
                (promoted_code, user['id'], now_iso, cand_id),
            )
        else:
            cursor.execute(
                """
                UPDATE emergent_tag_candidates
                SET status = 'rejected', reviewed_by_user_id = ?, reviewed_at = ?
                WHERE id = ?
                """,
                (user['id'], now_iso, cand_id),
            )

        conn.commit()
        conn.close()
        self.send_json_response({
            "success": True,
            "action": action,
            "promotedTagCode": promoted_code,
        })

    def handle_suggest_tags(self, body):
        """Sugiere etiquetas cerradas localmente usando TF-IDF y contexto de la canción."""
        started = datetime.datetime.now(datetime.timezone.utc)
        limit = 6
        try:
            if body.get('limit') is not None:
                limit = int(body['limit'])
        except Exception:
            limit = 6

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute("SELECT * FROM tags WHERE is_active = 1")
        catalog = [{
            "code": r['code'],
            "axis": r['axis'],
            "parent_code": r['parent_code'],
            "label_es": r['label_es'],
            "label_en": r['label_en'] or '',
            "label_pt": r['label_pt'] or '',
            "def_es": r['def_es'] or '',
            "def_en": r['def_en'] or '',
            "def_pt": r['def_pt'] or '',
            "keywords": r['keywords'] or '',
            "isActive": bool(r['is_active']),
        } for r in cursor.fetchall()]

        cursor.execute("SELECT id, title, locality, biome, terrain, context, pedagogical_use, lyrics FROM songs WHERE status = 'approved'")
        approved_rows = cursor.fetchall()
        approved_examples = []
        if approved_rows:
            ids = [r['id'] for r in approved_rows]
            ph = ",".join("?" for _ in ids)
            cursor.execute(
                f"SELECT st.song_id, t.code FROM song_tags st JOIN tags t ON t.id = st.tag_id WHERE st.song_id IN ({ph}) AND t.is_active = 1",
                ids,
            )
            codes_by_song = {}
            for sid, code in cursor.fetchall():
                codes_by_song.setdefault(sid, []).append(code)
            for r in approved_rows:
                approved_examples.append({
                    "title": r['title'],
                    "locality": r['locality'],
                    "biome": r['biome'],
                    "terrain": r['terrain'],
                    "context": r['context'],
                    "pedagogicalUse": r['pedagogical_use'],
                    "lyrics": r['lyrics'] or '',
                    "tagCodes": codes_by_song.get(r['id'], []),
                })

        conn.close()
        req_lang = (body.get('lang') or 'es').strip().lower() if isinstance(body, dict) else 'es'
        suggestions = TAG_SUGGESTER.suggest(body or {}, catalog, approved_examples, limit=limit, lang=req_lang)
        elapsed_ms = round((datetime.datetime.now(datetime.timezone.utc) - started).total_seconds() * 1000, 2)
        self.send_json_response({
            "success": True,
            "engine": "local-tfidf-v2-multilingual",
            "lang": req_lang if req_lang in SUPPORTED_UI_LANGS else "es",
            "elapsedMs": elapsed_ms,
            "suggestions": suggestions,
        })

    # =========================================================================
    # Biblioteca de Investigaciones (/api/library) y Foro (/api/forum)
    # =========================================================================

    def handle_get_library(self, query):
        user = self.get_current_user()
        is_staff = bool(user and user['role'] in ('moderator', 'owner'))
        req_status = (query.get('status', ['approved'])[0] or 'approved').strip()
        mine_only = query.get('mine', ['0'])[0] == '1'
        category = (query.get('category', [''])[0] or '').strip()
        q = (query.get('q', [''])[0] or '').strip()

        conn = get_db_connection()
        cursor = conn.cursor()

        sql = """
            SELECT l.*, u.username AS u_username, u.display_name AS u_display_name, u.name_display_mode AS u_name_mode, u.role AS u_role
            FROM library_items l
            LEFT JOIN users u ON u.id = l.submitted_by_user_id
            WHERE 1=1
        """
        params = []
        if mine_only and user:
            sql += " AND l.submitted_by_user_id = ?"
            params.append(user['id'])
        elif is_staff:
            if req_status != 'all':
                sql += " AND l.status = ?"
                params.append(req_status)
        else:
            sql += " AND l.status = 'approved'"

        if category and category != 'all':
            sql += " AND l.category = ?"
            params.append(category)

        if q:
            like = f"%{q}%"
            sql += " AND (l.title LIKE ? OR l.authors LIKE ? OR l.summary LIKE ? OR l.country LIKE ? OR l.tags LIKE ?)"
            params.extend([like, like, like, like, like])

        sql += " ORDER BY l.id DESC"
        cursor.execute(sql, params)
        rows = cursor.fetchall()
        items = []
        for r in rows:
            pub_name = get_public_user_label(r['u_username'], r['u_display_name'], r['u_name_mode']) if r['u_username'] else r['submitted_by_name']
            items.append(serialize_library_row(r, pub_name, r['u_role'] or 'user'))
        conn.close()
        self.send_json_response({"success": True, "items": items})

    def _save_library_record(self, user, title, authors, summary, category, country, tags, resource_type, external_url, stored_filename, original_filename, mime_type, file_size):
        if category not in VALID_LIBRARY_CATEGORIES:
            category = VALID_LIBRARY_CATEGORIES[0]
        initial_status = 'approved' if user['role'] in ('moderator', 'owner') else 'pending'
        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO library_items (
                title, authors, summary, category, country, tags, resource_type,
                external_url, stored_filename, original_filename, mime_type, file_size,
                submitted_by_user_id, submitted_by_name, status, moderation_note, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?)
            """,
            (
                title, authors, summary, category, country, tags, resource_type,
                external_url, stored_filename, original_filename, mime_type, file_size,
                user['id'], user['publicName'], initial_status, now_iso
            )
        )
        item_id = cursor.lastrowid
        cursor.execute("SELECT * FROM library_items WHERE id = ?", (item_id,))
        row = cursor.fetchone()
        conn.commit()
        conn.close()
        return serialize_library_row(row, user['publicName']), initial_status

    def handle_create_library_item_multipart(self, content_type, raw_bytes):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return

        fields, files = parse_multipart_form_data(content_type, raw_bytes)
        title = (fields.get('title') or '').strip()
        authors = (fields.get('authors') or user['publicName']).strip()
        summary = (fields.get('summary') or '').strip()
        category = (fields.get('category') or VALID_LIBRARY_CATEGORIES[0]).strip()
        country = (fields.get('country') or '').strip()
        tags = (fields.get('tags') or '').strip()
        external_url = (fields.get('externalUrl') or '').strip()

        if len(title) < 3 or len(summary) < 10:
            self.send_json_response({"success": False, "error": "Título (mín. 3) y resumen (mín. 10 caracteres) son obligatorios."}, status=400)
            return

        file_info = files.get('file')
        if file_info and len(file_info.get('data') or b'') > 0:
            raw_file = file_info['data']
            if len(raw_file) > MAX_LIBRARY_UPLOAD_BYTES:
                self.send_json_response({
                    "success": False,
                    "error": f"El archivo supera el máximo permitido de {MAX_LIBRARY_UPLOAD_BYTES // (1024 * 1024)} MB."
                }, status=413)
                return
            ext, mime, res_type = detect_safe_library_mime(file_info.get('filename', ''), raw_file)
            if not ext:
                self.send_json_response({
                    "success": False,
                    "error": "Formato inválido. Solo se aceptan PDF, PNG, JPG o WEBP reales."
                }, status=400)
                return
            os.makedirs(UPLOADS_DIR, exist_ok=True)
            stored_name = generate_stored_filename(ext)
            dest_path = os.path.join(UPLOADS_DIR, stored_name)
            with open(dest_path, 'wb') as fh:
                fh.write(raw_file)
            item, status_val = self._save_library_record(
                user, title, authors, summary, category, country, tags,
                res_type, external_url, stored_name, sanitize_original_filename(file_info.get('filename', '')),
                mime, len(raw_file)
            )
            msg = "Publicación agregada a la Biblioteca." if status_val == 'approved' else "Investigación subida y enviada a revisión por Moderación."
            self.send_json_response({"success": True, "item": item, "message": msg}, status=201)
            return

        if not external_url or not external_url.startswith(('http://', 'https://')):
            self.send_json_response({
                "success": False,
                "error": "Adjunta un archivo (PDF/imagen) o indica un enlace externo válido (https://...)."
            }, status=400)
            return

        item, status_val = self._save_library_record(
            user, title, authors, summary, category, country, tags,
            'link', external_url, '', '', '', 0
        )
        msg = "Publicación agregada a la Biblioteca." if status_val == 'approved' else "Investigación enviada a revisión por Moderación."
        self.send_json_response({"success": True, "item": item, "message": msg}, status=201)

    def handle_create_library_item_json(self, body):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return
        title = (body.get('title') or '').strip()
        authors = (body.get('authors') or user['publicName']).strip()
        summary = (body.get('summary') or '').strip()
        category = (body.get('category') or VALID_LIBRARY_CATEGORIES[0]).strip()
        country = (body.get('country') or '').strip()
        tags = (body.get('tags') or '').strip()
        external_url = (body.get('externalUrl') or '').strip()

        if len(title) < 3 or len(summary) < 10:
            self.send_json_response({"success": False, "error": "Título y resumen obligatorios."}, status=400)
            return
        if not external_url or not external_url.startswith(('http://', 'https://')):
            self.send_json_response({"success": False, "error": "Indica un enlace externo válido (http/https) o sube un archivo PDF/imagen."}, status=400)
            return

        item, status_val = self._save_library_record(
            user, title, authors, summary, category, country, tags,
            'link', external_url, '', '', '', 0
        )
        msg = "Publicación agregada a la Biblioteca." if status_val == 'approved' else "Investigación enviada a revisión por Moderación."
        self.send_json_response({"success": True, "item": item, "message": msg}, status=201)

    def handle_get_library_file(self, item_id):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM library_items WHERE id = ?", (item_id,))
        row = cursor.fetchone()
        conn.close()
        if not row or not row['stored_filename']:
            self.send_error(404, "Archivo no encontrado")
            return

        if row['status'] != 'approved':
            user = self.get_current_user()
            is_owner_or_author = bool(
                user and (user['role'] in ('moderator', 'owner') or user['id'] == row['submitted_by_user_id'])
            )
            if not is_owner_or_author:
                self.send_error(403, "Documento en revisión")
                return

        safe_name = os.path.basename(row['stored_filename'])
        file_path = os.path.join(UPLOADS_DIR, safe_name)
        if not os.path.isfile(file_path):
            self.send_error(404, "Archivo no disponible en disco")
            return

        with open(file_path, 'rb') as fh:
            data = fh.read()
        disp_name = sanitize_original_filename(row['original_filename'] or safe_name)
        self.send_response(200)
        self.send_header('Content-Type', row['mime_type'] or 'application/octet-stream')
        self.send_header('Content-Length', str(len(data)))
        self.send_header('Content-Disposition', f'inline; filename="{disp_name}"')
        self.end_headers()
        self.wfile.write(data)

    def handle_moderate_library_item(self, item_id, body):
        actor = self.require_auth(('moderator', 'owner'))
        if not actor:
            return
        new_status = (body.get('status') or '').strip()
        note = (body.get('note') or '').strip()
        if new_status not in ('approved', 'rejected', 'hidden', 'pending'):
            self.send_json_response({"success": False, "error": "Estado inválido."}, status=400)
            return
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM library_items WHERE id = ?", (item_id,))
        existing = cursor.fetchone()
        if not existing:
            conn.close()
            self.send_json_response({"success": False, "error": "Publicación no encontrada."}, status=404)
            return
        if not self._check_content_hierarchy(cursor, conn, actor, existing['submitted_by_user_id']):
            return
        cursor.execute("UPDATE library_items SET status = ?, moderation_note = ? WHERE id = ?", (new_status, note, item_id))
        if existing['submitted_by_user_id']:
            lib_labels = {
                'approved': 'aprobada en Biblioteca',
                'rejected': 'rechazada en revisión',
                'hidden': 'ocultada en revisión',
                'pending': 'devuelta a revisión',
            }
            dispatch_user_notifications(
                cursor,
                [existing['submitted_by_user_id']],
                category='library',
                title=f"Tu investigación \"{existing['title']}\" fue {lib_labels.get(new_status, new_status)}",
                message=(f"Nota: {note}" if note else "Consulta los detalles en la Biblioteca de Investigaciones."),
                link_area='library',
                target_type='library_item',
                target_id=existing['id'],
                exclude_user_id=actor['id'],
            )
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": "Estado de publicación actualizado."})

    def handle_delete_library_item(self, item_id):
        actor = self.require_auth(('user', 'moderator', 'owner'))
        if not actor:
            return
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM library_items WHERE id = ?", (item_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            self.send_json_response({"success": False, "error": "Publicación no encontrada."}, status=404)
            return
        if not self._check_content_hierarchy(cursor, conn, actor, row['submitted_by_user_id']):
            return
        stored_name = row['stored_filename']
        cursor.execute("DELETE FROM library_items WHERE id = ?", (item_id,))
        conn.commit()
        conn.close()
        if stored_name:
            fpath = os.path.join(UPLOADS_DIR, os.path.basename(stored_name))
            if os.path.isfile(fpath):
                try:
                    os.remove(fpath)
                except OSError:
                    pass
        self.send_json_response({"success": True, "message": "Publicación eliminada."})

    def handle_get_forum_threads(self, query):
        user = self.get_current_user()
        uid = int(user['id']) if user else 0
        is_staff = bool(user and user['role'] in ('moderator', 'owner'))
        include_hidden = is_staff and query.get('includeHidden', ['0'])[0] == '1'
        category = (query.get('category', [''])[0] or '').strip()
        q = (query.get('q', [''])[0] or '').strip()
        sort_mode = (query.get('sort', ['recent'])[0] or 'recent').strip().lower()
        song_id_raw = (query.get('songId', [''])[0] or '').strip()

        conn = get_db_connection()
        cursor = conn.cursor()
        sql = """
            SELECT t.*,
                   u.username AS u_username, u.display_name AS u_display_name, u.name_display_mode AS u_name_mode,
                   s.title AS song_title, s.artist AS song_artist,
                   (SELECT COUNT(*) FROM forum_posts p WHERE p.thread_id = t.id AND p.status = 'approved') AS reply_count,
                   (SELECT COUNT(*) FROM forum_thread_likes l WHERE l.thread_id = t.id) AS likes_count,
                   EXISTS(SELECT 1 FROM forum_user_pins up WHERE up.thread_id = t.id AND up.user_id = ?) AS user_pinned,
                   EXISTS(SELECT 1 FROM forum_thread_likes ul WHERE ul.thread_id = t.id AND ul.user_id = ?) AS user_liked
            FROM forum_threads t
            LEFT JOIN users u ON u.id = t.author_user_id
            LEFT JOIN songs s ON s.id = t.related_song_id
            WHERE 1=1
        """
        params = [uid, uid]
        if not include_hidden:
            sql += " AND t.status = 'approved'"
        if category and category != 'all':
            sql += " AND t.category = ?"
            params.append(category)
        if song_id_raw.isdigit():
            sql += " AND t.related_song_id = ?"
            params.append(int(song_id_raw))
        if q:
            like = f"%{q}%"
            sql += " AND (t.title LIKE ? OR t.body LIKE ? OR t.category LIKE ? OR COALESCE(s.title, '') LIKE ?)"
            params.extend([like, like, like, like])

        if sort_mode == 'popular':
            sql += " ORDER BY user_pinned DESC, ((likes_count * 2) + reply_count) DESC, reply_count DESC, t.updated_at DESC, t.id DESC"
        else:
            sql += " ORDER BY user_pinned DESC, t.updated_at DESC, t.id DESC"

        cursor.execute(sql, params)
        threads = []
        for r in cursor.fetchall():
            pub = get_public_user_label(r['u_username'], r['u_display_name'], r['u_name_mode']) if r['u_username'] else r['author_name']
            replies = int(r['reply_count'] or 0)
            likes = int(r['likes_count'] or 0)
            score = (likes * 2) + replies
            threads.append({
                "id": r['id'],
                "title": r['title'],
                "body": r['body'],
                "category": r['category'],
                "relatedSongId": r['related_song_id'],
                "relatedSongTitle": r['song_title'] or "",
                "relatedSongArtist": r['song_artist'] or "",
                "relatedCommentId": r['related_comment_id'],
                "authorUserId": r['author_user_id'],
                "authorName": pub,
                "authorRole": r['author_role'],
                "userPinned": bool(r['user_pinned']),
                "userLiked": bool(r['user_liked']),
                "likesCount": likes,
                "replyCount": replies,
                "interactionScore": score,
                "isPopular": score >= 2,
                "status": r['status'],
                "createdAt": r['created_at'],
                "updatedAt": r['updated_at'],
            })
        conn.close()
        self.send_json_response({"success": True, "threads": threads})

    def handle_get_forum_thread_detail(self, thread_id):
        user = self.get_current_user()
        uid = int(user['id']) if user else 0
        is_staff = bool(user and user['role'] in ('moderator', 'owner'))
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT t.*,
                   u.username AS u_username, u.display_name AS u_display_name, u.name_display_mode AS u_name_mode,
                   s.title AS song_title, s.artist AS song_artist,
                   (SELECT COUNT(*) FROM forum_posts p WHERE p.thread_id = t.id AND p.status = 'approved') AS reply_count,
                   (SELECT COUNT(*) FROM forum_thread_likes l WHERE l.thread_id = t.id) AS likes_count,
                   EXISTS(SELECT 1 FROM forum_user_pins up WHERE up.thread_id = t.id AND up.user_id = ?) AS user_pinned,
                   EXISTS(SELECT 1 FROM forum_thread_likes ul WHERE ul.thread_id = t.id AND ul.user_id = ?) AS user_liked
            FROM forum_threads t
            LEFT JOIN users u ON u.id = t.author_user_id
            LEFT JOIN songs s ON s.id = t.related_song_id
            WHERE t.id = ?
            """,
            (uid, uid, thread_id)
        )
        t = cursor.fetchone()
        if not t or (t['status'] != 'approved' and not is_staff):
            conn.close()
            self.send_json_response({"success": False, "error": "Hilo no encontrado."}, status=404)
            return

        sql_posts = """
            SELECT p.*, u.username AS u_username, u.display_name AS u_display_name, u.name_display_mode AS u_name_mode
            FROM forum_posts p
            LEFT JOIN users u ON u.id = p.author_user_id
            WHERE p.thread_id = ?
        """
        if not is_staff:
            sql_posts += " AND p.status = 'approved'"
        sql_posts += " ORDER BY p.id ASC"
        cursor.execute(sql_posts, (thread_id,))
        posts = []
        for p in cursor.fetchall():
            pub_p = get_public_user_label(p['u_username'], p['u_display_name'], p['u_name_mode']) if p['u_username'] else p['author_name']
            posts.append({
                "id": p['id'],
                "threadId": p['thread_id'],
                "authorUserId": p['author_user_id'],
                "authorName": pub_p,
                "authorRole": p['author_role'],
                "content": p['content'],
                "status": p['status'],
                "createdAt": p['created_at'],
            })
        pub_t = get_public_user_label(t['u_username'], t['u_display_name'], t['u_name_mode']) if t['u_username'] else t['author_name']
        replies = int(t['reply_count'] or 0)
        likes = int(t['likes_count'] or 0)
        score = (likes * 2) + replies
        conn.close()
        self.send_json_response({
            "success": True,
            "thread": {
                "id": t['id'],
                "title": t['title'],
                "body": t['body'],
                "category": t['category'],
                "relatedSongId": t['related_song_id'],
                "relatedSongTitle": t['song_title'] or "",
                "relatedSongArtist": t['song_artist'] or "",
                "relatedCommentId": t['related_comment_id'],
                "authorUserId": t['author_user_id'],
                "authorName": pub_t,
                "authorRole": t['author_role'],
                "userPinned": bool(t['user_pinned']),
                "userLiked": bool(t['user_liked']),
                "likesCount": likes,
                "replyCount": replies,
                "interactionScore": score,
                "isPopular": score >= 2,
                "status": t['status'],
                "createdAt": t['created_at'],
                "updatedAt": t['updated_at'],
            },
            "posts": posts,
        })

    def handle_create_forum_thread(self, body):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return
        title = (body.get('title') or '').strip()
        text = (body.get('body') or '').strip()
        category = (body.get('category') or VALID_FORUM_CATEGORIES[0]).strip()
        if category not in VALID_FORUM_CATEGORIES:
            category = VALID_FORUM_CATEGORIES[0]
        if len(title) < 4 or len(text) < 10:
            self.send_json_response({"success": False, "error": "Título (mín. 4) y contenido (mín. 10 caracteres) son obligatorios."}, status=400)
            return
        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO forum_threads (
                title, body, category, related_song_id, related_comment_id, author_user_id,
                author_name, author_role, is_pinned, status, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'approved', ?, ?)
            """,
            (
                title,
                text,
                category,
                body.get('relatedSongId'),
                body.get('relatedCommentId'),
                user['id'],
                user['publicName'],
                user['role'],
                now_iso,
                now_iso,
            )
        )
        new_id = cursor.lastrowid
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "threadId": new_id, "message": "Tema publicado en el Foro."}, status=201)

    def handle_create_forum_post(self, thread_id, body):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return
        content = (body.get('content') or '').strip()
        if len(content) < 2:
            self.send_json_response({"success": False, "error": "Escribe una respuesta antes de publicar."}, status=400)
            return
        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT id, title, author_user_id, status FROM forum_threads WHERE id = ?", (thread_id,))
        thread = cursor.fetchone()
        if not thread or thread['status'] != 'approved':
            conn.close()
            self.send_json_response({"success": False, "error": "El hilo no existe o está oculto."}, status=404)
            return
        cursor.execute(
            """
            INSERT INTO forum_posts (thread_id, author_user_id, author_name, author_role, content, status, created_at)
            VALUES (?, ?, ?, ?, ?, 'approved', ?)
            """,
            (thread_id, user['id'], user['publicName'], user['role'], content, now_iso)
        )
        cursor.execute("UPDATE forum_threads SET updated_at = ? WHERE id = ?", (now_iso, thread_id))
        cursor.execute(
            "SELECT DISTINCT author_user_id FROM forum_posts WHERE thread_id = ? AND author_user_id IS NOT NULL AND status = 'approved'",
            (thread_id,),
        )
        forum_participants = [r[0] for r in cursor.fetchall()]
        if thread['author_user_id']:
            forum_participants.append(thread['author_user_id'])
        dispatch_user_notifications(
            cursor,
            forum_participants,
            category='forum',
            title=f"{user['publicName']} respondió en \"{thread['title']}\"",
            message=content[:180],
            link_area='forum',
            target_type='forum_thread',
            target_id=int(thread_id),
            exclude_user_id=user['id'],
        )
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": "Respuesta publicada."}, status=201)

    def handle_toggle_forum_pin(self, thread_id):
        """Permite a cada usuario fijar o desfijar un hilo según su interés personal."""
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return
        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM forum_threads WHERE id = ? AND status = 'approved'", (thread_id,))
        if not cursor.fetchone():
            conn.close()
            self.send_json_response({"success": False, "error": "Hilo no encontrado."}, status=404)
            return
        cursor.execute("SELECT 1 FROM forum_user_pins WHERE user_id = ? AND thread_id = ?", (user['id'], thread_id))
        if cursor.fetchone():
            cursor.execute("DELETE FROM forum_user_pins WHERE user_id = ? AND thread_id = ?", (user['id'], thread_id))
            pinned = False
        else:
            cursor.execute("INSERT INTO forum_user_pins (user_id, thread_id, created_at) VALUES (?, ?, ?)", (user['id'], thread_id, now_iso))
            pinned = True
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "userPinned": pinned})

    def handle_toggle_forum_like(self, thread_id):
        """Registra apoyo/interés en un hilo para alimentar la popularidad del foro."""
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return
        now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM forum_threads WHERE id = ? AND status = 'approved'", (thread_id,))
        if not cursor.fetchone():
            conn.close()
            self.send_json_response({"success": False, "error": "Hilo no encontrado."}, status=404)
            return
        cursor.execute("SELECT 1 FROM forum_thread_likes WHERE user_id = ? AND thread_id = ?", (user['id'], thread_id))
        if cursor.fetchone():
            cursor.execute("DELETE FROM forum_thread_likes WHERE user_id = ? AND thread_id = ?", (user['id'], thread_id))
            liked = False
        else:
            cursor.execute("INSERT INTO forum_thread_likes (user_id, thread_id, created_at) VALUES (?, ?, ?)", (user['id'], thread_id, now_iso))
            liked = True
        cursor.execute("SELECT COUNT(*) FROM forum_thread_likes WHERE thread_id = ?", (thread_id,))
        likes_count = int(cursor.fetchone()[0] or 0)
        cursor.execute("SELECT COUNT(*) FROM forum_posts WHERE thread_id = ? AND status = 'approved'", (thread_id,))
        reply_count = int(cursor.fetchone()[0] or 0)
        conn.commit()
        conn.close()
        score = (likes_count * 2) + reply_count
        self.send_json_response({
            "success": True,
            "userLiked": liked,
            "likesCount": likes_count,
            "interactionScore": score,
            "isPopular": score >= 2,
        })

    def handle_moderate_forum_thread(self, thread_id, body):
        actor = self.require_auth(('moderator', 'owner'))
        if not actor:
            return
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM forum_threads WHERE id = ?", (thread_id,))
        t = cursor.fetchone()
        if not t:
            conn.close()
            self.send_json_response({"success": False, "error": "Hilo no encontrado."}, status=404)
            return
        if not self._check_content_hierarchy(cursor, conn, actor, t['author_user_id'], t['author_role'] or 'user'):
            return
        status_val = body.get('status', t['status'])
        if status_val not in ('approved', 'hidden'):
            status_val = t['status']
        cursor.execute("UPDATE forum_threads SET status = ? WHERE id = ?", (status_val, thread_id))
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": "Estado de moderación del hilo actualizado."})

    def handle_delete_forum_thread(self, thread_id):
        actor = self.require_auth(('user', 'moderator', 'owner'))
        if not actor:
            return
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM forum_threads WHERE id = ?", (thread_id,))
        t = cursor.fetchone()
        if not t:
            conn.close()
            self.send_json_response({"success": False, "error": "Hilo no encontrado."}, status=404)
            return
        if not self._check_content_hierarchy(cursor, conn, actor, t['author_user_id'], t['author_role'] or 'user'):
            return
        cursor.execute("DELETE FROM forum_threads WHERE id = ?", (thread_id,))
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": "Hilo eliminado."})

    def handle_delete_forum_post(self, post_id):
        actor = self.require_auth(('user', 'moderator', 'owner'))
        if not actor:
            return
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM forum_posts WHERE id = ?", (post_id,))
        p = cursor.fetchone()
        if not p:
            conn.close()
            self.send_json_response({"success": False, "error": "Respuesta no encontrada."}, status=404)
            return
        if not self._check_content_hierarchy(cursor, conn, actor, p['author_user_id'], p['author_role'] or 'user'):
            return
        cursor.execute("DELETE FROM forum_posts WHERE id = ?", (post_id,))
        conn.commit()
        conn.close()
        self.send_json_response({"success": True, "message": "Respuesta eliminada."})

    def handle_get_notifications(self):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0",
            (user['id'],),
        )
        unread_count = cursor.fetchone()[0]
        cursor.execute(
            "SELECT * FROM notifications WHERE user_id = ? ORDER BY id DESC LIMIT 40",
            (user['id'],),
        )
        items = [serialize_notification_row(r) for r in cursor.fetchall()]
        conn.close()
        smtp_active = SmtpEmailChannel().is_enabled()
        self.send_json_response({
            "success": True,
            "unreadCount": unread_count,
            "notifications": items,
            "emailDeliveryMode": "smtp" if smtp_active else "in_app_only",
        })

    def handle_mark_notification_read(self, notif_id):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?",
            (notif_id, user['id']),
        )
        conn.commit()
        conn.close()
        self.send_json_response({"success": True})

    def handle_mark_all_notifications_read(self):
        user = self.require_auth(('user', 'moderator', 'owner'))
        if not user:
            return
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0",
            (user['id'],),
        )
        conn.commit()
        conn.close()
        self.send_json_response({"success": True})

    def handle_health(self):
        """Prueba de humo: verifica disponibilidad del servidor y lectura de SQLite."""
        try:
            conn = get_db_connection()
            cursor = conn.cursor()
            cursor.execute("SELECT COUNT(*) FROM songs")
            songs_count = cursor.fetchone()[0]
            conn.close()
            self.send_json_response({
                "status": "ok",
                "service": "atlas-musical-geografico",
                "version": APP_VERSION,
                "db": "ok",
                "songs": songs_count,
                "timestamp": datetime.datetime.now(datetime.timezone.utc).isoformat()
            }, status=200)
        except Exception as exc:
            app_env_now = (os.environ.get("APP_ENV") or APP_ENV or "development").strip().lower()
            self.send_json_response({
                "status": "error",
                "service": "atlas-musical-geografico",
                "db": "error",
                "detail": "database unavailable" if app_env_now == "production" else str(exc)
            }, status=503)

    def handle_get_stats(self):
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT status, COUNT(*) FROM songs GROUP BY status")
        counts = {row[0]: row[1] for row in cursor.fetchall()}
        cursor.execute("SELECT COUNT(*) FROM comments")
        total_comments = cursor.fetchone()[0]
        conn.close()

        self.send_json_response({
            "approved": counts.get('approved', 0),
            "pending": counts.get('pending', 0),
            "rejected": counts.get('rejected', 0),
            "comments": total_comments
        })

    def send_json_response(self, data, status=200):
        body = json.dumps(data, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

if __name__ == '__main__':
    init_db()
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    socketserver.ThreadingTCPServer.daemon_threads = True
    bind_label = HOST or "0.0.0.0"
    print(f"Iniciando Servidor Atlas Musical Geográfico ({APP_ENV}) en http://{bind_label}:{PORT}")
    with socketserver.ThreadingTCPServer((HOST, PORT), MusicalAtlasHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServidor detenido.")
