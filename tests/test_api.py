import json
import os
import socketserver
import tempfile
import threading
import unittest
import urllib.error
import urllib.request

import server


class QuietHandler(server.MusicalAtlasHandler):
    """Silencia logs HTTP durante la ejecución de pruebas."""

    def log_message(self, format, *args):
        pass


class UnitCryptoTests(unittest.TestCase):
    """Pruebas unitarias de funciones de seguridad y contraseñas."""

    def test_password_hash_and_verify_boundaries(self):
        phash, salt = server.hash_password("claveSegura123")
        self.assertTrue(server.verify_password("claveSegura123", phash, salt))
        self.assertFalse(server.verify_password("claveIncorrecta", phash, salt))
        self.assertFalse(server.verify_password("", phash, salt))
        self.assertFalse(server.verify_password("claveSegura123", "", salt))


class ApiIntegrationTests(unittest.TestCase):
    """Pruebas de humo, particiones/límites e integración contra SQLite temporal aislado."""

    @classmethod
    def setUpClass(cls):
        cls._tmpdir = tempfile.TemporaryDirectory()
        cls._orig_db_path = server.DB_PATH
        cls._orig_cwd = os.getcwd()

        server.DB_PATH = os.path.join(cls._tmpdir.name, "test_atlas.db")
        os.chdir(server.BASE_DIR)
        server.init_db()

        socketserver.ThreadingTCPServer.allow_reuse_address = True
        cls.httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), QuietHandler)
        cls.port = cls.httpd.server_address[1]
        cls.base_url = f"http://127.0.0.1:{cls.port}"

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
                raw = resp.read().decode("utf-8")
                return resp.status, json.loads(raw)
        except urllib.error.HTTPError as err:
            with err:
                raw = err.read().decode("utf-8")
                return err.code, json.loads(raw)

    def login_as(self, username, password):
        status, payload = self.request_json("POST", "/api/auth/login", {"username": username, "password": password})
        self.assertEqual(status, 200)
        return payload["token"], payload["user"]

    def test_01_smoke_health_and_static_index(self):
        status, payload = self.request_json("GET", "/api/health")
        self.assertEqual(status, 200)
        self.assertEqual(payload["status"], "ok")
        self.assertEqual(payload["db"], "ok")
        self.assertGreater(payload["songs"], 0)

        with urllib.request.urlopen(f"{self.base_url}/", timeout=5) as resp:
            self.assertEqual(resp.status, 200)
            html = resp.read().decode("utf-8")
            self.assertIn("Atlas Musical Geográfico", html)

    def test_02_register_boundaries_and_login(self):
        # Límite inferior inválido (< 3 chars en username)
        status, _ = self.request_json("POST", "/api/auth/register", {
            "username": "ab",
            "displayName": "Nombre Sintético",
            "password": "abcd",
            "profileType": "Estudiante"
        })
        self.assertEqual(status, 400)

        # Caracteres inválidos en username
        status, _ = self.request_json("POST", "/api/auth/register", {
            "username": "ab$c",
            "displayName": "Nombre Sintético",
            "password": "abcd"
        })
        self.assertEqual(status, 400)

        # Contraseña corta (< 4 chars)
        status, _ = self.request_json("POST", "/api/auth/register", {
            "username": "abc",
            "displayName": "Nombre Sintético",
            "password": "123"
        })
        self.assertEqual(status, 400)

        # Registro válido justo en el borde (3 chars username, 4 chars password)
        status, reg = self.request_json("POST", "/api/auth/register", {
            "username": "abc",
            "displayName": "Usuario Prueba",
            "password": "1234",
            "profileType": "Estudiante"
        })
        self.assertEqual(status, 201)
        self.assertEqual(reg["user"]["role"], "user")

        # Duplicado debe fallar con 409
        status, _ = self.request_json("POST", "/api/auth/register", {
            "username": "abc",
            "displayName": "Otro Usuario",
            "password": "1234"
        })
        self.assertEqual(status, 409)

        # Login incorrecto -> 401
        status, _ = self.request_json("POST", "/api/auth/login", {"username": "abc", "password": "wrong"})
        self.assertEqual(status, 401)

    def test_03_song_submission_moderation_comments_and_role_guards(self):
        # Sin sesión no permite crear canción
        status, _ = self.request_json("POST", "/api/songs", {
            "title": "Canción Sin Sesión",
            "artist": "Intérprete",
            "ytLink": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "context": "Contexto de prueba"
        })
        self.assertEqual(status, 401)

        user_token, _ = self.login_as("docente", "docente123")
        mod_token, _ = self.login_as("moderador", "mod123")

        # Campos obligatorios incompletos -> 400
        status, _ = self.request_json("POST", "/api/songs", {
            "title": "",
            "artist": "Intérprete",
            "ytLink": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "context": "Contexto"
        }, token=user_token)
        self.assertEqual(status, 400)

        # Creación válida queda en pendiente (no visible en listado público)
        status, created = self.request_json("POST", "/api/songs", {
            "title": "Canto Sintético del Valle",
            "artist": "Artista de Prueba",
            "locality": "Valle Central",
            "geomType": "point",
            "lat": -33.45,
            "lng": -70.66,
            "biome": "Bosques y Matorrales Mediterráneos",
            "context": "Relación cultural con el valle agrícola.",
            "pedagogicalUse": "Actividad de geografía regional.",
            "ytLink": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
        }, token=user_token)
        self.assertEqual(status, 201)
        song_id = created["songId"]

        _, public_list = self.request_json("GET", "/api/songs")
        self.assertFalse(any(s["id"] == song_id for s in public_list["songs"]))

        # Un usuario común no puede moderar -> 403
        status, _ = self.request_json("PUT", f"/api/songs/{song_id}/moderate", {
            "status": "approved",
            "moderationNote": "Intento no autorizado"
        }, token=user_token)
        self.assertEqual(status, 403)

        # Moderador aprueba -> aparece en listado público
        status, _ = self.request_json("PUT", f"/api/songs/{song_id}/moderate", {
            "status": "approved",
            "moderationNote": "Aprobada en prueba de integración"
        }, token=mod_token)
        self.assertEqual(status, 200)

        _, public_after = self.request_json("GET", "/api/songs")
        self.assertTrue(any(s["id"] == song_id for s in public_after["songs"]))

        # Comentario vacío -> 400; comentario válido -> 201
        status, _ = self.request_json("POST", f"/api/songs/{song_id}/comments", {
            "content": "   "
        }, token=user_token)
        self.assertEqual(status, 400)

        status, _ = self.request_json("POST", f"/api/songs/{song_id}/comments", {
            "content": "Comentario pedagógico de prueba"
        }, token=user_token)
        self.assertEqual(status, 201)

        status, comments_payload = self.request_json("GET", f"/api/songs/{song_id}/comments")
        self.assertEqual(status, 200)
        self.assertEqual(len(comments_payload["comments"]), 1)

    def test_04_confidential_owner_reports_isolation(self):
        user_token, _ = self.login_as("docente", "docente123")
        mod_token, _ = self.login_as("moderador", "mod123")
        owner_token, _ = self.login_as("owner", "owner123")

        # Reporte confidencial dirigido al Owner
        status, rep = self.request_json("POST", "/api/reports", {
            "section": "Moderación",
            "issueType": "Abuso de moderación",
            "description": "Caso sintético confidencial para verificar aislamiento de visibilidad.",
            "targetType": "moderator",
            "ownerOnly": True
        }, token=user_token)
        self.assertEqual(status, 201)
        self.assertTrue(rep["ownerOnly"])

        # Moderador no debe ver reportes owner_only
        status, mod_reports = self.request_json("GET", "/api/reports", token=mod_token)
        self.assertEqual(status, 200)
        self.assertFalse(any(r["id"] == rep["reportId"] for r in mod_reports["reports"]))

        # Owner sí debe verlo en scope=owner
        status, owner_reports = self.request_json("GET", "/api/reports?scope=owner", token=owner_token)
        self.assertEqual(status, 200)
        self.assertTrue(any(r["id"] == rep["reportId"] for r in owner_reports["reports"]))


if __name__ == "__main__":
    unittest.main()
