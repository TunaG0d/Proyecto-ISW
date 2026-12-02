import http.server
import socketserver
import json
import sqlite3
import os
import hashlib
import secrets
import datetime
import urllib.request
from urllib.parse import urlparse, parse_qs, quote

PORT = int(os.environ.get("PORT", 8000))
DB_PATH = os.path.join(os.path.dirname(__file__), "database.db")
BIOMES_PATH = os.path.join(os.path.dirname(__file__), "biomes.json")
TRANSLATION_CACHE = {}

VALID_PROFILE_TYPES = ("Docente", "Estudiante", "Investigador", "Público General")
VALID_ROLES = ("user", "moderator", "owner")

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

def serialize_user_row(row):
    keys = row.keys()
    return {
        "id": row['id'],
        "username": row['username'],
        "displayName": row['display_name'],
        "role": row['role'],
        "profileType": row['profile_type'],
        "isVerified": bool(row['is_verified']) if 'is_verified' in keys else False,
        "isBanned": bool(row['is_banned']),
        "banReason": row['ban_reason'] or '',
        "createdAt": row['created_at']
    }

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
        actor_name = actor_user.get('displayName', '')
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

def init_db():
    conn = sqlite3.connect(DB_PATH)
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
        ("submitted_by_name", "TEXT")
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

    # Cuentas iniciales de demostración / administración (si la tabla está vacía)
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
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
            lyrics = COALESCE(NULLIF(lyrics, ''), ?),
            language = COALESCE(NULLIF(language, ''), ?)
        WHERE title = ?
        """, (
            meta["genre"],
            meta["subgenre"],
            meta["country"],
            meta["climate"],
            meta["release_year"],
            meta["lyrics"],
            meta.get("language", "Español"),
            title
        ))

    conn.commit()
    conn.close()

class MusicalAtlasHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Cabeceras CORS y desactivación de caché para archivos del cliente
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        req_path = urlparse(self.path).path
        if req_path in ('', '/', '/index.html') or req_path.endswith(('.html', '.js', '.css')):
            self.send_header('Cache-Control', 'no-cache, no-store, must-revalidate')
            self.send_header('Pragma', 'no-cache')
            self.send_header('Expires', '0')
        super().end_headers()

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

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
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

    def do_GET(self):
        parsed = urlparse(self.path)
        path = parsed.path
        query = parse_qs(parsed.query)

        if path == "/api/auth/me":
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
        elif path == "/api/audit":
            self.handle_get_global_audit(query)
        elif path == "/api/biomes":
            self.handle_get_biomes()
        elif path == "/api/stats":
            self.handle_get_stats()
        else:
            # Archivos estáticos desde la raíz del proyecto
            super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        path = parsed.path
        content_length = int(self.headers.get('Content-Length', 0))
        post_data = self.rfile.read(content_length)

        try:
            body = json.loads(post_data.decode('utf-8')) if post_data else {}
        except Exception:
            body = {}

        if path == "/api/auth/register":
            self.handle_auth_register(body)
        elif path == "/api/auth/login":
            self.handle_auth_login(body)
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
        elif path.startswith("/api/audit/") and path.endswith("/revert"):
            parts = path.split("/")
            log_id = parts[3]
            self.handle_revert_audit(log_id)
        elif path == "/api/translate":
            self.handle_translate(body)
        else:
            self.send_error(404, "Endpoint no encontrado")

    def do_PUT(self):
        parsed = urlparse(self.path)
        path = parsed.path
        content_length = int(self.headers.get('Content-Length', 0))
        put_data = self.rfile.read(content_length)

        try:
            body = json.loads(put_data.decode('utf-8')) if put_data else {}
        except Exception:
            body = {}

        if path.startswith("/api/songs/") and path.endswith("/moderate"):
            parts = path.split("/")
            song_id = parts[3]
            self.handle_moderate_song(song_id, body)
        elif path.startswith("/api/songs/"):
            parts = path.split("/")
            song_id = parts[3]
            self.handle_update_song(song_id, body)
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
        else:
            self.send_error(404, "Endpoint no encontrado")

    def handle_auth_me(self):
        user = self.get_current_user()
        self.send_json_response({"success": True, "user": user})

    def handle_auth_register(self, body):
        username = (body.get('username') or '').strip().lower()
        display_name = (body.get('displayName') or '').strip()
        password = (body.get('password') or '').strip()
        profile_type = (body.get('profileType') or 'Público General').strip()

        if len(username) < 3 or not all(c.isalnum() or c in '._-' for c in username):
            self.send_json_response({"success": False, "error": "El usuario debe tener al menos 3 caracteres (letras, números, . _ -)."}, status=400)
            return
        if len(display_name) < 2:
            self.send_json_response({"success": False, "error": "Ingresa tu nombre completo o nombre visible."}, status=400)
            return
        if len(password) < 4:
            self.send_json_response({"success": False, "error": "La contraseña debe tener al menos 4 caracteres."}, status=400)
            return
        if profile_type not in VALID_PROFILE_TYPES:
            profile_type = "Público General"

        phash, salt = hash_password(password)
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        try:
            cursor.execute(
                "INSERT INTO users (username, display_name, password_hash, salt, role, profile_type) VALUES (?, ?, ?, ?, 'user', ?)",
                (username, display_name, phash, salt, profile_type)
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

    def handle_auth_login(self, body):
        username = (body.get('username') or '').strip().lower()
        password = (body.get('password') or '').strip()

        if not username or not password:
            self.send_json_response({"success": False, "error": "Ingresa usuario y contraseña."}, status=400)
            return

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE username = ?", (username,))
        row = cursor.fetchone()
        if not row or not verify_password(password, row['password_hash'], row['salt']):
            conn.close()
            self.send_json_response({"success": False, "error": "Usuario o contraseña incorrectos."}, status=401)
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
                conn = sqlite3.connect(DB_PATH)
                conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
                conn.commit()
                conn.close()
        self.send_json_response({"success": True})

    def handle_get_songs(self, query):
        status = query.get('status', [None])[0]
        mine = query.get('mine', [None])[0]
        search = query.get('search', [None])[0]
        biome = query.get('biome', [None])[0]
        tag = query.get('tag', [None])[0]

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
            sql += " AND tags LIKE ?"
            params.append(f"%{tag}%")

        sql += " ORDER BY id DESC"

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute(sql, params)
        rows = cursor.fetchall()

        songs = []
        for r in rows:
            coords = None
            if r['coordinates_json']:
                try:
                    coords = json.loads(r['coordinates_json'])
                except Exception:
                    coords = None

            songs.append({
                "id": r['id'],
                "title": r['title'],
                "artist": r['artist'],
                "locality": r['locality'],
                "geomType": r['geom_type'] or 'point',
                "lat": r['lat'],
                "lng": r['lng'],
                "coordinates": coords,
                "terrain": r['terrain'],
                "biome": r['biome'],
                "tags": [t.strip() for t in r['tags'].split(',')] if r['tags'] else [],
                "context": r['context'],
                "pedagogicalUse": r['pedagogical_use'],
                "ytLink": r['yt_link'],
                "status": r['status'],
                "moderationNote": r['moderation_note'],
                "genre": r['genre'] or '',
                "subgenre": r['subgenre'] or '',
                "country": r['country'] or '',
                "climate": r['climate'] or '',
                "releaseYear": r['release_year'],
                "lyrics": r['lyrics'] or '',
                "language": r['language'] or '',
                "submittedByUserId": r['submitted_by_user_id'],
                "submittedByName": r['submitted_by_name'] or '',
                "createdAt": r['created_at']
            })

        conn.close()
        self.send_json_response({"success": True, "count": len(songs), "songs": songs})

    def handle_get_song(self, song_id):
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM songs WHERE id = ?", (song_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            self.send_json_response({"success": False, "error": "Canción no encontrada"}, status=404)
            return

        coords = None
        if row['coordinates_json']:
            try:
                coords = json.loads(row['coordinates_json'])
            except Exception:
                coords = None

        cursor.execute("SELECT * FROM comments WHERE song_id = ? ORDER BY id ASC", (song_id,))
        comments_rows = cursor.fetchall()
        comments = [{
            "id": c['id'],
            "author": c['author'],
            "content": c['content'],
            "role": c['role'],
            "createdAt": c['created_at']
        } for c in comments_rows]

        song_data = {
            "id": row['id'],
            "title": row['title'],
            "artist": row['artist'],
            "locality": row['locality'],
            "geomType": row['geom_type'] or 'point',
            "lat": row['lat'],
            "lng": row['lng'],
            "coordinates": coords,
            "terrain": row['terrain'],
            "biome": row['biome'],
            "tags": [t.strip() for t in row['tags'].split(',')] if row['tags'] else [],
            "context": row['context'],
            "pedagogicalUse": row['pedagogical_use'],
            "ytLink": row['yt_link'],
            "status": row['status'],
            "moderationNote": row['moderation_note'],
            "genre": row['genre'] or '',
            "subgenre": row['subgenre'] or '',
            "country": row['country'] or '',
            "climate": row['climate'] or '',
            "releaseYear": row['release_year'],
            "lyrics": row['lyrics'] or '',
            "language": row['language'] or '',
            "createdAt": row['created_at'],
            "comments": comments
        }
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

        locality = body.get('locality', '')
        geom_type = body.get('geomType', 'point')
        lat = float(body.get('lat', 0.0))
        lng = float(body.get('lng', 0.0))
        coordinates = body.get('coordinates', None)
        coordinates_json = json.dumps(coordinates) if coordinates else None
        terrain = body.get('terrain', '')
        biome = body.get('biome', '')
        tags = body.get('tags', '')
        if isinstance(tags, list):
            tags = ", ".join(tags)
        pedagogical_use = body.get('pedagogicalUse', '')
        genre = body.get('genre', '').strip()
        subgenre = body.get('subgenre', '').strip()
        country = body.get('country', '').strip()
        climate = body.get('climate', '').strip()
        lyrics = body.get('lyrics', '').strip()
        language = body.get('language', '').strip()
        release_year_raw = body.get('releaseYear', None)
        try:
            release_year = int(release_year_raw) if release_year_raw not in (None, '') else None
        except Exception:
            release_year = None

        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("""
        INSERT INTO songs (
            title, artist, locality, geom_type, lat, lng, coordinates_json, terrain, biome, tags,
            context, pedagogical_use, yt_link, status, genre, subgenre, country, climate, release_year,
            lyrics, language, submitted_by_user_id, submitted_by_name
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            title, artist, locality, geom_type, lat, lng, coordinates_json, terrain, biome, tags,
            context, pedagogical_use, yt_link, genre, subgenre, country, climate, release_year,
            lyrics, language, user['id'], f"{user['displayName']} ({user['profileType']})"
        ))
        new_id = cursor.lastrowid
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
            after_obj={"title": title, "artist": artist, "locality": locality, "biome": biome, "status": "pending"},
            reversible=False
        )
        conn.commit()
        conn.close()

        self.send_json_response({
            "success": True,
            "message": "Propuesta enviada con éxito. Será revisada por un moderador antes de publicarse en el mapa.",
            "songId": new_id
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

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM songs WHERE id = ?", (song_id,))
        existing = cursor.fetchone()
        if not existing:
            conn.close()
            self.send_json_response({"success": False, "error": "Canción no encontrada"}, status=404)
            return

        old_status = existing['status']
        old_note = existing['moderation_note'] or ''

        # Un moderador no puede revertir decisiones tomadas por el propietario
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
        conn.commit()
        conn.close()

        self.send_json_response({"success": True, "message": f"Canción {labels[status]} correctamente."})

    def handle_update_song(self, song_id, body):
        user = self.require_auth(('moderator', 'owner'))
        if not user:
            return

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM songs WHERE id = ?", (song_id,))
        existing = cursor.fetchone()
        if not existing:
            conn.close()
            self.send_json_response({"success": False, "error": "Canción no encontrada"}, status=404)
            return

        def pick(key, col):
            return body[key].strip() if key in body and isinstance(body[key], str) else (body[key] if key in body else existing[col])

        tags = existing['tags']
        if 'tags' in body:
            tags = ", ".join(body['tags']) if isinstance(body['tags'], list) else str(body['tags'] or '').strip()

        release_year = existing['release_year']
        if 'releaseYear' in body:
            try:
                release_year = int(body['releaseYear']) if body['releaseYear'] not in (None, '') else None
            except Exception:
                release_year = existing['release_year']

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
            "lyrics": pick('lyrics', 'lyrics'), "language": pick('language', 'language')
        }

        cursor.execute("""
            UPDATE songs SET
                title = ?, artist = ?, locality = ?, geom_type = ?, lat = ?, lng = ?,
                terrain = ?, biome = ?, tags = ?, context = ?, pedagogical_use = ?,
                yt_link = ?, genre = ?, subgenre = ?, country = ?, climate = ?,
                release_year = ?, lyrics = ?, language = ?
            WHERE id = ?
        """, (
            after_snap["title"], after_snap["artist"], after_snap["locality"], after_snap["geom_type"],
            after_snap["lat"], after_snap["lng"], after_snap["terrain"], after_snap["biome"],
            after_snap["tags"], after_snap["context"], after_snap["pedagogical_use"], after_snap["yt_link"],
            after_snap["genre"], after_snap["subgenre"], after_snap["country"], after_snap["climate"],
            after_snap["release_year"], after_snap["lyrics"], after_snap["language"], song_id
        ))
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
        # Soft-delete reversible por Moderador u Owner: conserva snapshot en auditoría y permite restaurar
        user = self.require_auth(('moderator', 'owner'))
        if not user:
            return

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM songs WHERE id = ?", (song_id,))
        existing = cursor.fetchone()
        if not existing:
            conn.close()
            self.send_json_response({"success": False, "error": "Canción no encontrada"}, status=404)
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
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("""
            SELECT c.*, u.role AS author_system_role, u.is_verified AS author_verified, u.username AS author_username
            FROM comments c
            LEFT JOIN users u ON u.id = c.user_id
            WHERE c.song_id = ? AND COALESCE(c.is_deleted, 0) = 0
            ORDER BY c.id ASC
        """, (song_id,))
        rows = cursor.fetchall()
        comments = [{
            "id": r['id'],
            "songId": r['song_id'],
            "userId": r['user_id'],
            "author": r['author'],
            "authorUsername": r['author_username'] or '',
            "authorSystemRole": r['author_system_role'] or 'user',
            "authorVerified": bool(r['author_verified']),
            "content": r['content'],
            "editedAt": r['edited_at'] or '',
            "role": r['role'],
            "createdAt": r['created_at']
        } for r in rows]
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

        author = user['displayName']
        role_label = user['profileType']
        if user['role'] == 'owner':
            role_label = f"Owner · {user['profileType']}"
        elif user['role'] == 'moderator':
            role_label = f"Moderador · {user['profileType']}"

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT title FROM songs WHERE id = ?", (song_id,))
        song_row = cursor.fetchone()
        song_title = song_row['title'] if song_row else f"Canción #{song_id}"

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

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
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

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM comments WHERE id = ? AND COALESCE(is_deleted, 0) = 0", (comment_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            self.send_json_response({"success": False, "error": "Comentario no encontrado"}, status=404)
            return

        is_staff = user['role'] in ('moderator', 'owner')
        is_author = row['user_id'] is not None and row['user_id'] == user['id']
        if not (is_staff or is_author):
            conn.close()
            self.send_json_response({"success": False, "error": "No tienes permisos para eliminar este comentario."}, status=403)
            return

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

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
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
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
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

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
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
        if role_filter in ('user', 'moderator', 'owner'):
            sql += " AND role = ?"
            params.append(role_filter)
        if profile_filter:
            sql += " AND profile_type = ?"
            params.append(profile_filter)
        if q:
            like = f"%{q}%"
            sql += " AND (username LIKE ? OR display_name LIKE ? OR profile_type LIKE ?)"
            params.extend([like, like, like])

        sql += " ORDER BY CASE role WHEN 'owner' THEN 0 WHEN 'moderator' THEN 1 ELSE 2 END, is_verified DESC, id ASC"

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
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
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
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
        # Solo el propietario puede asignar o revocar el rol de moderador
        actor = self.require_auth(('owner',))
        if not actor:
            return

        new_role = body.get('role')
        if new_role not in ('user', 'moderator'):
            self.send_json_response({"success": False, "error": "Rol destino inválido (solo 'user' o 'moderator')."}, status=400)
            return

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM users WHERE id = ?", (target_user_id,))
        target = cursor.fetchone()
        if not target:
            conn.close()
            self.send_json_response({"success": False, "error": "Usuario no encontrado."}, status=404)
            return

        if target['role'] == 'owner' or target['id'] == actor['id']:
            conn.close()
            self.send_json_response({"success": False, "error": "No se puede modificar el rol de un Propietario (Owner)."}, status=403)
            return

        old_role = target['role']
        cursor.execute("UPDATE users SET role = ? WHERE id = ?", (new_role, target_user_id))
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
            before_obj={"role": old_role},
            after_obj={"role": new_role},
            reversible=True,
            owner_only=True
        )
        conn.commit()
        conn.close()
        self.send_json_response({
            "success": True,
            "message": f"Rol de {target['display_name']} actualizado a {'Moderador' if new_role == 'moderator' else 'Usuario'}."
        })

    def handle_update_user_ban(self, target_user_id, body):
        actor = self.require_auth(('moderator', 'owner'))
        if not actor:
            return

        is_banned = 1 if body.get('isBanned') else 0
        ban_reason = (body.get('reason') or '').strip()

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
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

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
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
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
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

        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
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

    def handle_get_biomes(self):
        if os.path.exists(BIOMES_PATH):
            with open(BIOMES_PATH, 'rb') as f:
                body = f.read()
            self.send_response(200)
            self.send_header('Content-Type', 'application/json; charset=utf-8')
            self.send_header('Cache-Control', 'public, max-age=3600')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        else:
            self.send_json_response({"type": "FeatureCollection", "features": []})

    def handle_get_stats(self):
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        cursor.execute("SELECT status, COUNT(*) FROM songs GROUP BY status")
        counts = dict(cursor.fetchall())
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
    print(f"Iniciando Servidor Atlas Musical Geográfico en http://localhost:{PORT}")
    with socketserver.ThreadingTCPServer(("", PORT), MusicalAtlasHandler) as httpd:
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nServidor detenido.")
