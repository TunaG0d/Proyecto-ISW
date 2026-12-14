"""Servicios de almacenamiento seguro para Biblioteca de Investigaciones y Foro de Discusión."""

import datetime
import email.parser
import email.policy
import os
import re
import secrets


VALID_LIBRARY_CATEGORIES = (
    "Investigación",
    "Artículo Académico",
    "Mapa / Infografía",
    "Guía Docente",
    "Tesis / Monografía",
)

VALID_FORUM_CATEGORIES = (
    "Docencia y Pedagogía",
    "Territorio y Paisaje",
    "Sugerencias del Atlas",
    "Debate Libre",
)

ALLOWED_LIBRARY_EXTENSIONS = {
    ".pdf": ("application/pdf", "pdf"),
    ".png": ("image/png", "image"),
    ".jpg": ("image/jpeg", "image"),
    ".jpeg": ("image/jpeg", "image"),
    ".webp": ("image/webp", "image"),
}


def detect_safe_library_mime(filename: str, raw_bytes: bytes):
    """Valida extensión permitida y firma mágica binaria real del archivo."""
    if not filename or not isinstance(raw_bytes, (bytes, bytearray)) or len(raw_bytes) == 0:
        return None, None, None

    ext = os.path.splitext(str(filename).strip().lower())[1]
    if ext not in ALLOWED_LIBRARY_EXTENSIONS:
        return None, None, None

    data = bytes(raw_bytes[:32])
    expected_mime, res_type = ALLOWED_LIBRARY_EXTENSIONS[ext]

    if ext == ".pdf":
        # Algunos PDFs válidos incluyen espacios o BOM inicial mínimo antes de %PDF-
        if b"%PDF-" not in data[:16]:
            return None, None, None
    elif ext == ".png":
        if not data.startswith(b"\x89PNG\r\n\x1a\n"):
            return None, None, None
    elif ext in (".jpg", ".jpeg"):
        if not data.startswith(b"\xff\xd8\xff"):
            return None, None, None
    elif ext == ".webp":
        if not (len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP"):
            return None, None, None

    return ext, expected_mime, res_type


def sanitize_original_filename(filename: str) -> str:
    """Limpia el nombre original para mostrarlo sin rutas ni caracteres peligrosos."""
    base = os.path.basename(str(filename or "archivo").strip())
    clean = re.sub(r"[^A-Za-z0-9._\-\sáéíóúÁÉÍÓÚñÑ]", "_", base).strip()
    return clean[:140] or "documento"


def generate_stored_filename(ext: str) -> str:
    """Genera un nombre aleatorio no predecible para disco local."""
    return f"{secrets.token_hex(16)}{ext}"


def parse_multipart_form_data(content_type: str, raw_bytes: bytes):
    """Analiza cuerpos multipart/form-data usando stdlib sin depender de cgi."""
    fields = {}
    files = {}
    if not content_type or "boundary=" not in content_type.lower():
        return fields, files

    header_prefix = (
        f"Content-Type: {content_type}\r\nMIME-Version: 1.0\r\n\r\n".encode("latin-1", errors="ignore")
    )
    msg = email.parser.BytesParser(policy=email.policy.default).parsebytes(header_prefix + raw_bytes)
    if not msg.is_multipart():
        return fields, files

    for part in msg.iter_parts():
        cd = part.get("Content-Disposition")
        if not cd:
            continue
        name = part.get_param("name", header="Content-Disposition")
        if not name:
            continue
        filename = part.get_param("filename", header="Content-Disposition")
        payload = part.get_payload(decode=True) or b""
        if filename is not None and filename != "":
            files[name] = {
                "filename": str(filename),
                "content_type": str(part.get_content_type() or ""),
                "data": payload,
            }
        else:
            charset = part.get_content_charset() or "utf-8"
            fields[name] = payload.decode(charset, errors="replace").strip()

    return fields, files


def init_community_tables(cursor):
    """Crea tablas de Biblioteca y Foro e inserta material inicial si están vacías."""
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS library_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        authors TEXT NOT NULL,
        summary TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Investigación',
        country TEXT DEFAULT '',
        tags TEXT DEFAULT '',
        resource_type TEXT NOT NULL DEFAULT 'link',
        external_url TEXT DEFAULT '',
        stored_filename TEXT DEFAULT '',
        original_filename TEXT DEFAULT '',
        mime_type TEXT DEFAULT '',
        file_size INTEGER NOT NULL DEFAULT 0,
        submitted_by_user_id INTEGER,
        submitted_by_name TEXT DEFAULT '',
        status TEXT NOT NULL DEFAULT 'pending',
        moderation_note TEXT DEFAULT '',
        created_at TEXT NOT NULL,
        FOREIGN KEY (submitted_by_user_id) REFERENCES users(id)
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS forum_threads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        body TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Docencia y Pedagogía',
        related_song_id INTEGER,
        related_comment_id INTEGER,
        author_user_id INTEGER,
        author_name TEXT NOT NULL,
        author_role TEXT NOT NULL DEFAULT 'user',
        is_pinned INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'approved',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (author_user_id) REFERENCES users(id)
    );
    """)

    cursor.execute("PRAGMA table_info(forum_threads)")
    ft_cols = {row[1] for row in cursor.fetchall()}
    if "related_comment_id" not in ft_cols:
        cursor.execute("ALTER TABLE forum_threads ADD COLUMN related_comment_id INTEGER")

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS forum_posts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        thread_id INTEGER NOT NULL,
        author_user_id INTEGER,
        author_name TEXT NOT NULL,
        author_role TEXT NOT NULL DEFAULT 'user',
        content TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'approved',
        created_at TEXT NOT NULL,
        FOREIGN KEY (thread_id) REFERENCES forum_threads(id) ON DELETE CASCADE,
        FOREIGN KEY (author_user_id) REFERENCES users(id)
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS forum_user_pins (
        user_id INTEGER NOT NULL,
        thread_id INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY (user_id, thread_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (thread_id) REFERENCES forum_threads(id) ON DELETE CASCADE
    );
    """)

    cursor.execute("""
    CREATE TABLE IF NOT EXISTS forum_thread_likes (
        user_id INTEGER NOT NULL,
        thread_id INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY (user_id, thread_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (thread_id) REFERENCES forum_threads(id) ON DELETE CASCADE
    );
    """)

    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    cursor.execute("SELECT id, display_name, role FROM users ORDER BY id ASC LIMIT 1")
    seed_author = cursor.fetchone()
    author_id = seed_author[0] if seed_author else None
    author_name = seed_author[1] if seed_author else "Equipo Atlas"
    author_role = seed_author[2] if seed_author else "owner"

    cursor.execute("SELECT COUNT(*) FROM library_items")
    if cursor.fetchone()[0] == 0:
        starter_library = [
            (
                "Guía Pedagógica del Esquema Relacional de 5 Ejes",
                "Equipo Atlas Musical Geográfico",
                "Documento base con definiciones y orientaciones para analizar la relación entre canción, escala espacial, temporalidad y paisajes de interiorización en aula.",
                "Guía Docente",
                "Internacional",
                "5 Ejes, Pedagogía, Territorio, Topofilia",
                "link",
                "https://es.wikipedia.org/wiki/Geograf%C3%ADa_de_la_m%C3%BAsica",
                "",
                "",
                "",
                0,
                author_id,
                author_name,
                "approved",
                "Recurso inicial de referencia.",
                now_iso,
            ),
            (
                "Cartografía Sonora y Territorios Andinos",
                "Seminario de Geografía Cultural",
                "Síntesis introductoria sobre cómo estudiar cuencas fluviales, cordillera y memoria histórica a partir de repertorio latinoamericano geolocalizado.",
                "Investigación",
                "Chile / Perú",
                "Andes, Memoria, Escala Regional, Cartografía",
                "link",
                "https://www.scielo.cl/",
                "",
                "",
                "",
                0,
                author_id,
                author_name,
                "approved",
                "Recurso inicial de referencia.",
                now_iso,
            ),
        ]
        cursor.executemany(
            """
            INSERT INTO library_items (
                title, authors, summary, category, country, tags, resource_type,
                external_url, stored_filename, original_filename, mime_type, file_size,
                submitted_by_user_id, submitted_by_name, status, moderation_note, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            starter_library,
        )

    cursor.execute("SELECT COUNT(*) FROM forum_threads")
    if cursor.fetchone()[0] == 0:
        cursor.execute(
            """
            INSERT INTO forum_threads (
                title, body, category, related_song_id, author_user_id,
                author_name, author_role, is_pinned, status, created_at, updated_at
            ) VALUES (?, ?, ?, NULL, ?, ?, ?, 0, 'approved', ?, ?)
            """,
            (
                "Bienvenida al Foro Académico del Atlas Musical",
                "Este espacio está pensado para compartir experiencias docentes, debatir clasificaciones territoriales de canciones y proponer nuevas fuentes bibliográficas.",
                "Docencia y Pedagogía",
                author_id,
                author_name,
                author_role,
                now_iso,
                now_iso,
            ),
        )
        t1_id = cursor.lastrowid
        cursor.execute(
            """
            INSERT INTO forum_posts (
                thread_id, author_user_id, author_name, author_role, content, status, created_at
            ) VALUES (?, ?, ?, ?, ?, 'approved', ?)
            """,
            (
                t1_id,
                author_id,
                author_name,
                author_role,
                "Puedes vincular canciones del mapa o proponer discusiones sobre cómo contrastar lugares cantados con lugares vividos en tus cursos.",
                now_iso,
            ),
        )
        cursor.execute(
            """
            INSERT INTO forum_threads (
                title, body, category, related_song_id, author_user_id,
                author_name, author_role, is_pinned, status, created_at, updated_at
            ) VALUES (?, ?, ?, NULL, ?, ?, ?, 0, 'approved', ?, ?)
            """,
            (
                "¿Qué criterios usan para marcar rutas fluviales frente a puntos locales?",
                "Abrimos intercambio sobre cuándo conviene trazar una línea (río o ruta migratoria) o un área frente a una ciudad puntual en el mapa.",
                "Territorio y Paisaje",
                author_id,
                author_name,
                author_role,
                now_iso,
                now_iso,
            ),
        )


def serialize_library_row(r, public_author_name: str = None, author_role: str = "user") -> dict:
    """Convierte una fila de library_items al formato JSON de la API."""
    has_file = bool(r["stored_filename"])
    return {
        "id": r["id"],
        "title": r["title"],
        "authors": r["authors"],
        "summary": r["summary"],
        "category": r["category"],
        "country": r["country"] or "",
        "tags": [t.strip() for t in (r["tags"] or "").split(",") if t.strip()],
        "resourceType": r["resource_type"] or "link",
        "externalUrl": r["external_url"] or "",
        "hasFile": has_file,
        "originalFilename": r["original_filename"] or "",
        "mimeType": r["mime_type"] or "",
        "fileSize": int(r["file_size"] or 0),
        "fileUrl": f"/api/library/{r['id']}/file" if has_file else "",
        "submittedByUserId": r["submitted_by_user_id"],
        "submittedByName": public_author_name or r["submitted_by_name"] or "",
        "submittedByRole": author_role or "user",
        "status": r["status"],
        "moderationNote": r["moderation_note"] or "",
        "createdAt": r["created_at"],
    }
