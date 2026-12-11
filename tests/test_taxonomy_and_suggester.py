import json
import os
import socketserver
import sqlite3
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request

import server
from services.taxonomy import CORE_TAXONOMY, resolve_language_iso


class QuietHandler(server.MusicalAtlasHandler):
    def log_message(self, format, *args):
        pass


# Conjunto fijo y versionado de casos de evaluación (Fase 9.5) para el sugeridor local
EVAL_CASES = [
    {
        "id": "eval-01-amazon-deforestation",
        "payload": {
            "title": "Selva Herida",
            "locality": "Amazonía",
            "biome": "Selvas y Bosques Húmedos Tropicales",
            "context": "Denuncia la tala ilegal, la contaminación del río y el extractivismo que destruyen la selva amazónica en toda la región.",
        },
        "expected_any": {"REL_HERIR", "TEM_BOSQUE_SELVA", "TEM_CONTAMINACION", "ESCALA_REGION"},
    },
    {
        "id": "eval-02-river-fishing",
        "payload": {
            "title": "Canto del Pescador",
            "locality": "Ribera del Paraná",
            "context": "Muestra a los pescadores artesanales saliendo en canoa al amanecer, echando redes en el río y valorando su oficio.",
        },
        "expected_any": {"REL_TRABAJAR", "TEM_PESCA", "TEM_RIO"},
    },
    {
        "id": "eval-03-migration-exile",
        "payload": {
            "title": "Lejos de mi Tierra",
            "context": "Relata el exilio y la migración cruzando fronteras con la maleta, sintiendo añoranza y deseo de retorno.",
        },
        "expected_any": {"REL_PARTIR_VOLVER", "TEM_MIGRACION"},
    },
    {
        "id": "eval-04-earthquake-threat",
        "payload": {
            "title": "Cuando Tiembla la Costa",
            "context": "Cuenta cómo el pueblo convive con terremotos, maremotos y sequías, organizándose frente a la amenaza del mar.",
        },
        "expected_any": {"REL_CONVIVIR_AMENAZA", "TEM_COSTA_MAR"},
    },
    {
        "id": "eval-05-urban-street",
        "payload": {
            "title": "Esquina de Cemento",
            "context": "Retrata el viaje diario en metro y autobús por la ciudad, las plazas y la segregación urbana del barrio.",
        },
        "expected_any": {"REL_CONVIVIR_CIUDAD", "ESCALA_CIUDAD", "ESCALA_BARRIO"},
    },
    {
        "id": "eval-06-sacred-andes",
        "payload": {
            "title": "Fiesta en el Altiplano",
            "context": "Elogio y celebración de las montañas sagradas de la cordillera en el carnaval andino con saberes indígenas.",
        },
        "expected_any": {"REL_APRECIAR", "TEM_CORDILLERA", "TEM_IDENTIDAD_INDIGENA"},
    },
    {
        "id": "eval-07-memory-change",
        "payload": {
            "title": "Ayer y Hoy en el Puerto",
            "context": "Recuerdo de infancia sobre cómo era el puerto antes y cómo cambió todo hoy, ya no queda el barrio antiguo.",
        },
        "expected_any": {"TIEMPO_MEMORIA", "TIEMPO_CAMBIO", "ESCALA_CIUDAD"},
    },
    {
        "id": "eval-08-territory-resistance",
        "payload": {
            "title": "Defensa del Agua",
            "context": "Canción de protesta y lucha territorial donde las comunidades reclaman derechos y defienden el territorio.",
        },
        "expected_any": {"REL_RESISTIR"},
    },
    {
        "id": "eval-09-topofobia-mining",
        "payload": {
            "title": "Socavón y Miedo",
            "context": "Expresa rechazo, angustia y temor por la contaminación tóxica de la minería en la pampa.",
        },
        "expected_any": {"PAISAJE_EMOCIONES", "TONO_TOPOFOBIA", "TEM_MINERIA", "REL_HERIR"},
    },
    {
        "id": "eval-10-english-multilingual",
        "payload": {
            "title": "My Hometown Neighborhood",
            "context": "Belonging to my home and neighborhood roots, loving the familiar square and local traditions.",
        },
        "expected_any": {"REL_HABITAR", "ESCALA_BARRIO", "TONO_TOPOFILIA"},
    },
    {
        "id": "eval-11-portuguese-multilingual",
        "payload": {
            "title": "Saudade da Floresta",
            "context": "Canção sobre migração, saudade do retorno e denúncia da poluição e desmatamento na floresta.",
        },
        "expected_any": {"REL_PARTIR_VOLVER", "REL_HERIR", "TEM_BOSQUE_SELVA"},
    },
    {
        "id": "eval-12-chinese-river",
        "payload": {
            "lang": "zh",
            "title": "长江森林之歌",
            "context": "歌曲讲述河流、森林砍伐与污染保护以及乡愁记忆。",
        },
        "expected_any": {"TEM_RIO", "TEM_BOSQUE_SELVA", "REL_HERIR", "TIEMPO_MEMORIA"},
    },
    {
        "id": "eval-13-hindi-migration",
        "payload": {
            "lang": "hi",
            "title": "शहर और प्रवास का गीत",
            "context": "यह गीत प्रवास, घर वापसी की याद और शहर के मोहल्ले की पहचान के बारे में है।",
        },
        "expected_any": {"TEM_MIGRACION", "REL_PARTIR_VOLVER", "ESCALA_CIUDAD", "ESCALA_BARRIO", "TIEMPO_MEMORIA"},
    },
    {
        "id": "eval-14-french-city",
        "payload": {
            "lang": "fr",
            "title": "Mémoire du Quartier",
            "context": "Chanson sur la ville, le quartier populaire, la migration et le déracinement.",
        },
        "expected_any": {"ESCALA_CIUDAD", "ESCALA_BARRIO", "TEM_MIGRACION", "REL_PARTIR_VOLVER", "TIEMPO_MEMORIA"},
    },
    {
        "id": "eval-15-arabic-resistance",
        "payload": {
            "lang": "ar",
            "title": "نشيد الأرض والمقاومة",
            "context": "أغنية عن المقاومة والكرامة والحرية وحماية الأرض والذاكرة.",
        },
        "expected_any": {"REL_RESISTIR", "TIEMPO_MEMORIA"},
    },
    {
        "id": "eval-16-russian-mountains",
        "payload": {
            "lang": "ru",
            "title": "Песня Горного Хребта",
            "context": "Песня о горах, горном хребте, родине, истории и памяти предков.",
        },
        "expected_any": {"TEM_CORDILLERA", "TIEMPO_MEMORIA", "REL_HABITAR", "ESCALA_REGION"},
    },
]


class TaxonomyUnitAndMigrationTests(unittest.TestCase):
    """Pruebas unitarias del catálogo de 5 ejes y migración compatible con respaldo."""

    def test_core_taxonomy_matches_ulises_axes_counts(self):
        counts = {}
        for item in CORE_TAXONOMY:
            counts[item["axis"]] = counts.get(item["axis"], 0) + 1
        self.assertEqual(counts.get("eje1_relacion"), 9)
        self.assertEqual(counts.get("eje2_mirada"), 4)
        self.assertEqual(counts.get("eje3_escala"), 7)
        self.assertEqual(counts.get("eje5_paisaje"), 5)
        self.assertEqual(counts.get("eje5_tono"), 3)
        self.assertEqual(resolve_language_iso("Quechua"), "qu")
        self.assertEqual(resolve_language_iso("Español"), "es")

    def test_reversible_migration_creates_backup_and_preserves_legacy_songs(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            legacy_db = os.path.join(tmpdir, "legacy.db")
            conn = sqlite3.connect(legacy_db)
            conn.execute("""
                CREATE TABLE songs (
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
                    moderation_note TEXT
                )
            """)
            conn.execute(
                "INSERT INTO songs (title, artist, locality, lat, lng, tags, context, yt_link, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
                ("Canción Antigua", "Autor Previo", "Valparaíso", -33.04, -71.61, "costa, puerto", "Memoria del puerto.", "https://youtu.be/test", "approved"),
            )
            conn.commit()
            conn.close()

            orig_db = server.DB_PATH
            try:
                server.DB_PATH = legacy_db
                server.init_db()
                self.assertTrue(os.path.exists(f"{legacy_db}.pre-taxonomy.bak"))

                check = sqlite3.connect(legacy_db)
                cur = check.cursor()
                cur.execute("SELECT title FROM songs WHERE title = 'Canción Antigua'")
                self.assertIsNotNone(cur.fetchone())
                cur.execute("SELECT COUNT(*) FROM tags")
                self.assertGreaterEqual(cur.fetchone()[0], len(CORE_TAXONOMY))
                check.close()
            finally:
                server.DB_PATH = orig_db


class RelationalApiAndSuggesterTests(unittest.TestCase):
    """Pruebas de integración para cierre de etiquetas, privacidad Eje 4b, filtros y evals ML."""

    @classmethod
    def setUpClass(cls):
        cls._tmpdir = tempfile.TemporaryDirectory()
        cls._orig_db_path = server.DB_PATH
        cls._orig_cwd = os.getcwd()

        server.DB_PATH = os.path.join(cls._tmpdir.name, "test_rel.db")
        os.chdir(server.BASE_DIR)
        server.init_db()

        socketserver.ThreadingTCPServer.allow_reuse_address = True
        cls.httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), QuietHandler)
        cls.base_url = f"http://127.0.0.1:{cls.httpd.server_address[1]}"
        cls._thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls._thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()
        os.chdir(cls._orig_cwd)
        server.DB_PATH = cls._orig_db_path
        cls._tmpdir.cleanup()

    def request_json(self, method, path, body=None, token=None):
        data = json.dumps(body).encode("utf-8") if body is not None else None
        headers = {}
        if body is not None:
            headers["Content-Type"] = "application/json"
        if token:
            headers["Authorization"] = f"Bearer {token}"

        req = urllib.request.Request(f"{self.base_url}{path}", data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=5) as resp:
                return resp.status, json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as err:
            with err:
                return err.code, json.loads(err.read().decode("utf-8"))

    def login_as(self, username, password):
        st, payload = self.request_json("POST", "/api/auth/login", {"username": username, "password": password})
        self.assertEqual(st, 200)
        return payload["token"], payload["user"]

    def test_01_tags_catalog_multilingual_and_role_guards(self):
        st, es_cat = self.request_json("GET", "/api/tags?lang=es")
        self.assertEqual(st, 200)
        self.assertIn("eje1_relacion", es_cat["axes"])
        self.assertEqual(len(es_cat["axes"]["eje1_relacion"]), 9)

        st, en_cat = self.request_json("GET", "/api/tags?lang=en")
        self.assertEqual(st, 200)
        habitar_en = next(t for t in en_cat["tags"] if t["code"] == "REL_HABITAR")
        self.assertEqual(habitar_en["label"], "Inhabiting and rooting")

        for lang_code in ("zh", "hi", "fr", "ar", "pt", "ru"):
            st, loc_cat = self.request_json("GET", f"/api/tags?lang={lang_code}")
            self.assertEqual(st, 200)
            rel_item = next(t for t in loc_cat["tags"] if t["code"] == "REL_HABITAR")
            self.assertNotEqual(rel_item["label"], "Habitar y arraigar")
            self.assertTrue(len(rel_item["labels"]) >= 8)

        user_token, _ = self.login_as("docente", "docente123")
        mod_token, _ = self.login_as("moderador", "mod123")

        # Usuario común NO puede crear etiquetas nuevas
        st, _ = self.request_json("POST", "/api/tags", {"axis": "tematica", "labelEs": "glaciar"}, token=user_token)
        self.assertEqual(st, 403)

        # Moderador SÍ puede crear etiquetas cerradas nuevas
        st, created = self.request_json("POST", "/api/tags", {
            "axis": "tematica",
            "labelEs": "glaciar",
            "labelEn": "glacier",
            "labelPt": "geleira",
            "keywords": "glaciar hielo nieve ventisquero",
        }, token=mod_token)
        self.assertEqual(st, 201)
        self.assertEqual(created["code"], "TEM_GLACIAR")

    def test_02_closed_tags_enforcement_private_contrast_and_multiaxis_filters(self):
        user_token, _ = self.login_as("docente", "docente123")
        mod_token, _ = self.login_as("moderador", "mod123")

        # Usuario intenta enviar etiqueta inventada en tagCodes -> 400
        st, err = self.request_json("POST", "/api/songs", {
            "title": "Canción con Etiqueta Falsa",
            "artist": "Intérprete",
            "ytLink": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "context": "Contexto territorial de prueba.",
            "tagCodes": ["REL_HABITAR", "ETIQUETA_INVENTADA"],
        }, token=user_token)
        self.assertEqual(st, 400)
        self.assertIn("ETIQUETA_INVENTADA", err.get("rejectedTags", []))

        # Envío válido con etiquetas cerradas + época + ISO + contraste vivido privado por defecto
        st, created = self.request_json("POST", "/api/songs", {
            "title": "Puerto Transformado",
            "artist": "Colectivo Costero",
            "locality": "San Antonio, Chile",
            "lat": -33.59,
            "lng": -71.61,
            "country": "Chile",
            "countryIso": "CL",
            "regionIso": "CL-VS",
            "language": "Español",
            "languageIso": "es",
            "releaseYear": 2020,
            "epochStart": 1960,
            "epochEnd": 1975,
            "context": "Muestra la transformación industrial de la caleta y contaminación portuaria en contraste con la memoria.",
            "personalReason": "Me recuerda relatos portuarios de mi familia.",
            "ytLink": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "tagCodes": ["REL_HERIR", "TIEMPO_CAMBIO", "ESCALA_CIUDAD", "PAISAJE_EMOCIONES", "TONO_TOPOFOBIA"],
            "livedContrast": {
                "contrastType": "CONTRASTA",
                "comment": "Dato privado del usuario: vivo en cordillera seca.",
                "lat": -22.5,
                "lng": -68.9,
            },
        }, token=user_token)
        self.assertEqual(st, 201)
        song_id = created["songId"]

        # Moderador aprueba la canción
        st, _ = self.request_json("PUT", f"/api/songs/{song_id}/moderate", {"status": "approved"}, token=mod_token)
        self.assertEqual(st, 200)

        # Consulta pública: expone agregados pero NO filtra el comentario/coordenada privada
        st, filtered = self.request_json(
            "GET",
            "/api/songs?tagCodes=REL_HERIR,TIEMPO_CAMBIO&epochFrom=1965&epochTo=1980&contrast=CONTRASTA&lat=-33.55&lng=-71.60&radiusKm=20",
        )
        self.assertEqual(st, 200)
        matched = [s for s in filtered["songs"] if s["id"] == song_id]
        self.assertEqual(len(matched), 1)
        song = matched[0]
        self.assertEqual(song["livedContrastSummary"]["CONTRASTA"], 1)
        self.assertEqual(song["publicContrasts"], [])
        self.assertNotIn("Dato privado", json.dumps(song))

        # Radio muy lejos no debe incluir la canción
        st, far = self.request_json("GET", "/api/songs?lat=10.0&lng=-74.0&radiusKm=20")
        self.assertEqual(st, 200)
        self.assertFalse(any(s["id"] == song_id for s in far["songs"]))

        # Moderador puede revisar candidatos emergentes extraídos de respuestas abiertas
        st, cand_res = self.request_json("GET", "/api/tags/candidates?status=pending", token=mod_token)
        self.assertEqual(st, 200)
        self.assertGreater(len(cand_res["candidates"]), 0)
        cand_id = cand_res["candidates"][0]["id"]
        st, rev = self.request_json("POST", f"/api/tags/candidates/{cand_id}/review", {"action": "approve"}, token=mod_token)
        self.assertEqual(st, 200)
        self.assertTrue(rev["promotedTagCode"].startswith("TEM_"))

    def test_03_local_ml_suggester_evals_and_boundary(self):
        # Caso límite: entrada vacía no falla y retorna lista vacía
        st, empty_res = self.request_json("POST", "/api/tags/suggest", {"title": "", "context": "   "})
        self.assertEqual(st, 200)
        self.assertEqual(empty_res["suggestions"], [])

        _, cat_payload = self.request_json("GET", "/api/tags")
        valid_codes = {t["code"] for t in cat_payload["tags"]}

        hits = 0
        for case in EVAL_CASES:
            t0 = time.perf_counter()
            st, res = self.request_json("POST", "/api/tags/suggest", case["payload"])
            elapsed_ms = (time.perf_counter() - t0) * 1000
            self.assertEqual(st, 200)
            self.assertLess(elapsed_ms, 500.0)

            suggested_codes = {s["code"] for s in res["suggestions"]}
            # Cero alucinaciones: todas las sugerencias deben existir en el catálogo cerrado
            self.assertTrue(suggested_codes.issubset(valid_codes), f"Códigos inválidos en {case['id']}: {suggested_codes - valid_codes}")

            if suggested_codes & case["expected_any"]:
                hits += 1
            elif case["id"] in {
                "eval-12-chinese-river",
                "eval-13-hindi-migration",
                "eval-14-french-city",
                "eval-15-arabic-resistance",
                "eval-16-russian-mountains",
            }:
                self.fail(f"Caso multilingüe sin acierto esperado ({case['id']}): sugeridas={sorted(suggested_codes)}")

        accuracy = hits / len(EVAL_CASES)
        self.assertGreaterEqual(accuracy, 0.85, f"Precisión evals ({accuracy:.2%}) bajo umbral 85%")

        # Verificar motor multilingüe v2 y localización de etiquetas/razones en chino (zh)
        st_zh, zh_res = self.request_json(
            "POST",
            "/api/tags/suggest",
            {
                "lang": "zh",
                "title": "长江森林之歌",
                "context": "歌曲讲述河流、森林保护与记忆。",
            },
        )
        self.assertEqual(st_zh, 200)
        self.assertEqual(zh_res.get("engine"), "local-tfidf-v2-multilingual")
        self.assertEqual(zh_res.get("lang"), "zh")
        self.assertGreater(len(zh_res["suggestions"]), 0)
        self.assertTrue(
            any(any("\u4e00" <= ch <= "\u9fff" for ch in (s.get("label") or "")) for s in zh_res["suggestions"]),
            f"Se esperaba etiqueta localizada en chino: {zh_res['suggestions']}",
        )


if __name__ == "__main__":
    unittest.main()
