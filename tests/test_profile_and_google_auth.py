import json
import os
import socketserver
import sqlite3
import tempfile
import threading
import unittest
import urllib.error
import urllib.request
from unittest.mock import patch

import server


class QuietHandler(server.MusicalAtlasHandler):
    """Silencia logs HTTP durante la ejecución de pruebas."""

    def log_message(self, format, *args):
        pass


class ProfileAndGoogleAuthTests(unittest.TestCase):
    """Pruebas de edición de perfil, identidad pública, contribuyente y acceso Google (Paso 3)."""

    @classmethod
    def setUpClass(cls):
        cls._tmpdir = tempfile.TemporaryDirectory()
        cls._orig_db_path = server.DB_PATH
        cls._orig_cwd = os.getcwd()
        cls._orig_google_cid = server.GOOGLE_CLIENT_ID

        server.DB_PATH = os.path.join(cls._tmpdir.name, "test_paso3.db")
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
        server.GOOGLE_CLIENT_ID = cls._orig_google_cid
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
                raw = err.read().decode("utf-8")
                try:
                    payload = json.loads(raw) if raw else {}
                except Exception:
                    payload = {"raw": raw}
                return err.code, payload

    def test_01_profile_edit_name_mode_and_live_propagation(self):
        # Anónimo rechazado en PATCH /api/auth/profile
        status, _ = self.request_json("PATCH", "/api/auth/profile", {"country": "Chile"})
        self.assertEqual(status, 401)

        # Registro inicial con país y cargo
        status, reg = self.request_json("POST", "/api/auth/register", {
            "username": "investigador_sur",
            "displayName": "Dra. Sofía Mora",
            "profileType": "Investigador",
            "country": "Chile",
            "password": "clave_segura_99",
        })
        self.assertEqual(status, 201)
        token = reg["token"]
        self.assertEqual(reg["user"]["country"], "Chile")
        self.assertEqual(reg["user"]["publicName"], "Dra. Sofía Mora")

        # Validaciones de borde: cargo inválido o nombre muy corto
        status, _ = self.request_json("PATCH", "/api/auth/profile", {"displayName": "A"}, token=token)
        self.assertEqual(status, 400)
        status, _ = self.request_json("PATCH", "/api/auth/profile", {"profileType": "Hacker"}, token=token)
        self.assertEqual(status, 400)
        status, _ = self.request_json("PATCH", "/api/auth/profile", {"nameDisplayMode": "alias_invalido"}, token=token)
        self.assertEqual(status, 400)

        # Publica un comentario y verifica que inicialmente muestra nombre de registro
        status, com = self.request_json("POST", "/api/songs/1/comments", {"content": "Aporte inicial"}, token=token)
        self.assertEqual(status, 201)
        status, com_list = self.request_json("GET", "/api/songs/1/comments")
        self.assertEqual(status, 200)
        mine = [c for c in com_list["comments"] if c["userId"] == reg["user"]["id"]]
        self.assertEqual(mine[-1]["author"], "Dra. Sofía Mora")
        self.assertEqual(mine[-1]["authorCountry"], "Chile")

        # Envía una contribución: debe activar automáticamente isContributor = True
        status, sub = self.request_json("POST", "/api/songs", {
            "title": "Cueca del Estuario",
            "artist": "Conjunto Austral",
            "locality": "Valdivia, Chile",
            "lat": -39.81,
            "lng": -73.24,
            "terrain": "Estuario",
            "biome": "Bosque Templado Valdiviano",
            "tagCodes": ["REL_HABITAR", "ESCALA_CIUDAD"],
            "context": "Paisaje fluvial y lluvioso del sur.",
            "ytLink": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        }, token=token)
        self.assertEqual(status, 201)

        # Cambia en el perfil a mostrar @username, país Perú y cargo Docente
        status, upd = self.request_json("PATCH", "/api/auth/profile", {
            "displayName": "Sofía Mora Valdés",
            "country": "Perú",
            "profileType": "Docente",
            "nameDisplayMode": "username",
            "isContributor": True,
        }, token=token)
        self.assertEqual(status, 200)
        self.assertEqual(upd["user"]["publicName"], "@investigador_sur")
        self.assertEqual(upd["user"]["country"], "Perú")
        self.assertEqual(upd["user"]["profileType"], "Docente")
        self.assertTrue(upd["user"]["isContributor"])

        # Verifica propagación inmediata en comentarios existentes y canciones propias
        status, com_list2 = self.request_json("GET", "/api/songs/1/comments")
        mine2 = [c for c in com_list2["comments"] if c["userId"] == reg["user"]["id"]]
        self.assertEqual(mine2[-1]["author"], "@investigador_sur")
        self.assertEqual(mine2[-1]["authorCountry"], "Perú")
        self.assertTrue(mine2[-1]["authorIsContributor"])

        status, my_songs = self.request_json("GET", "/api/songs?mine=1", token=token)
        self.assertEqual(status, 200)
        self.assertTrue(my_songs["songs"][0]["submittedByName"].startswith("@investigador_sur"))
        self.assertEqual(my_songs["songs"][0]["submittedByCountry"], "Perú")
        self.assertTrue(my_songs["songs"][0]["submittedByIsContributor"])

    def test_02_google_auth_config_guard_and_idempotent_login(self):
        # Sin GOOGLE_CLIENT_ID -> googleEnabled False y POST /api/auth/google responde 503
        with patch.dict(os.environ, {"GOOGLE_CLIENT_ID": ""}, clear=False):
            server.GOOGLE_CLIENT_ID = ""
            status, cfg = self.request_json("GET", "/api/auth/config")
            self.assertEqual(status, 200)
            self.assertFalse(cfg["googleEnabled"])

            status, g_res = self.request_json("POST", "/api/auth/google", {"credential": "dummy"})
            self.assertEqual(status, 503)

        # Con GOOGLE_CLIENT_ID configurado y verificación mockeada
        fake_claims = {
            "sub": "google-sub-123456",
            "email": "ulises.geografia@example.org",
            "email_verified": "true",
            "name": "Ulises Sepúlveda",
            "picture": "https://example.org/avatar.png",
        }
        with patch.dict(os.environ, {"GOOGLE_CLIENT_ID": "test-client-id.apps.googleusercontent.com"}, clear=False):
            server.GOOGLE_CLIENT_ID = "test-client-id.apps.googleusercontent.com"
            status, cfg = self.request_json("GET", "/api/auth/config")
            self.assertEqual(status, 200)
            self.assertTrue(cfg["googleEnabled"])
            self.assertEqual(cfg["googleClientId"], "test-client-id.apps.googleusercontent.com")

            # Token inválido rechazado con 401
            with patch.object(server, "verify_google_id_token", return_value=None):
                status, bad = self.request_json("POST", "/api/auth/google", {"credential": "bad-token"})
                self.assertEqual(status, 401)

            # Primer login crea cuenta sin privilegios elevados; segundo login reutiliza la misma cuenta
            with patch.object(server, "verify_google_id_token", return_value=fake_claims):
                status1, login1 = self.request_json("POST", "/api/auth/google", {"credential": "valid-token"})
                self.assertEqual(status1, 200)
                self.assertEqual(login1["user"]["authProvider"], "google")
                self.assertEqual(login1["user"]["role"], "user")
                uid1 = login1["user"]["id"]

                status2, login2 = self.request_json("POST", "/api/auth/google", {"credential": "valid-token"})
                self.assertEqual(status2, 200)
                self.assertEqual(login2["user"]["id"], uid1)

    def test_03_users_schema_migration_preserves_legacy_rows(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            legacy_db = os.path.join(tmpdir, "legacy_users.db")
            conn = sqlite3.connect(legacy_db)
            conn.execute("""
                CREATE TABLE users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    username TEXT UNIQUE NOT NULL,
                    display_name TEXT NOT NULL,
                    password_hash TEXT NOT NULL,
                    salt TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'user',
                    profile_type TEXT NOT NULL DEFAULT 'Público General',
                    is_banned INTEGER NOT NULL DEFAULT 0,
                    ban_reason TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            conn.execute(
                "INSERT INTO users (username, display_name, password_hash, salt, role, profile_type) VALUES ('legacy_user', 'Usuario Legado', 'h', 's', 'user', 'Docente')"
            )
            conn.commit()
            conn.close()

            orig_db = server.DB_PATH
            try:
                server.DB_PATH = legacy_db
                server.init_db()
                conn = sqlite3.connect(legacy_db)
                cols = {r[1] for r in conn.execute("PRAGMA table_info(users)").fetchall()}
                self.assertTrue({"country", "is_contributor", "name_display_mode", "google_sub", "email", "recovery_email"}.issubset(cols))
                row = conn.execute("SELECT display_name, name_display_mode FROM users WHERE username = 'legacy_user'").fetchone()
                self.assertEqual(row[0], "Usuario Legado")
                self.assertEqual(row[1], "display_name")
                conn.close()
            finally:
                server.DB_PATH = orig_db

    def test_04_password_reset_via_backup_email_and_guards(self):
        import re
        from services.notifications import SmtpEmailChannel

        status, reg = self.request_json("POST", "/api/auth/register", {
            "username": "recupera_test",
            "displayName": "Camila Recupera",
            "email": "principal.camila@example.org",
            "recoveryEmail": "respaldo.camila@example.org",
            "password": "ClaveInicial_1",
        })
        self.assertEqual(status, 201)
        active_token = reg["token"]
        self.assertEqual(reg["user"]["recoveryEmail"], "respaldo.camila@example.org")

        # Validación de formato inválido en PATCH /api/auth/profile
        status, _ = self.request_json("PATCH", "/api/auth/profile", {"recoveryEmail": "no-es-correo"}, token=active_token)
        self.assertEqual(status, 400)

        # Con SMTP desactivado responde 503 honesto sin simular envío
        with patch.dict(os.environ, {"SMTP_ENABLED": "false"}, clear=False):
            status, no_smtp = self.request_json("POST", "/api/auth/password-reset/request", {"identifier": "recupera_test"})
            self.assertEqual(status, 503)
            self.assertIn("SMTP_ENABLED", no_smtp["error"])

        # Con SMTP habilitado envía al correo de respaldo (recoveryEmail) sin intervención del Owner
        sent_messages = []

        def fake_send(_self, to_addr, subject, body):
            sent_messages.append((to_addr, subject, body))
            return True, ""

        with patch.dict(
            os.environ,
            {"SMTP_ENABLED": "true", "SMTP_HOST": "smtp.example.org", "SMTP_USER": "no-reply@example.org"},
            clear=False,
        ):
            with patch.object(SmtpEmailChannel, "send_transactional_email", autospec=True, side_effect=fake_send):
                status, res_req = self.request_json(
                    "POST",
                    "/api/auth/password-reset/request",
                    {"identifier": "recupera_test"},
                )
                self.assertEqual(status, 200)
                self.assertEqual(len(sent_messages), 1)
                self.assertEqual(sent_messages[0][0], "respaldo.camila@example.org")
                m = re.search(r"(\d{6})", sent_messages[0][2])
                self.assertIsNotNone(m)
                reset_code = m.group(1)

        # Código incorrecto rechazado con 400
        wrong_code = "000000" if reset_code != "000000" else "999999"
        status, _ = self.request_json(
            "POST",
            "/api/auth/password-reset/confirm",
            {"identifier": "recupera_test", "code": wrong_code, "newPassword": "NuevaClave_2"},
        )
        self.assertEqual(status, 400)

        # Confirmación válida actualiza clave e invalida sesión previa
        status, ok_conf = self.request_json(
            "POST",
            "/api/auth/password-reset/confirm",
            {"identifier": "respaldo.camila@example.org", "code": reset_code, "newPassword": "NuevaClave_2"},
        )
        self.assertEqual(status, 200)

        status, me_after = self.request_json("GET", "/api/auth/me", token=active_token)
        self.assertEqual(status, 200)
        self.assertIsNone(me_after["user"])

        # No permite reutilizar el mismo código ni entrar con la clave antigua
        status, _ = self.request_json(
            "POST",
            "/api/auth/password-reset/confirm",
            {"identifier": "recupera_test", "code": reset_code, "newPassword": "OtraClave_3"},
        )
        self.assertEqual(status, 400)

        status, old_login = self.request_json("POST", "/api/auth/login", {"username": "recupera_test", "password": "ClaveInicial_1"})
        self.assertEqual(status, 401)

        status, new_login = self.request_json("POST", "/api/auth/login", {"username": "recupera_test", "password": "NuevaClave_2"})
        self.assertEqual(status, 200)
        self.assertEqual(new_login["user"]["username"], "recupera_test")

    def test_05_smtp_ehlo_starttls_handshake_order(self):
        """Verifica que SmtpEmailChannel ejecute EHLO antes de consultar has_extn('starttls')."""
        from services.notifications import SmtpEmailChannel

        calls = []

        class FakeSmtp:
            def __init__(self, host, port, timeout=8):
                self._ehlo_done = False
                self._tls_done = False
                calls.append(("init", host, port))

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return False

            def ehlo(self):
                self._ehlo_done = True
                calls.append(("ehlo", self._tls_done))

            def has_extn(self, name):
                # Igual que smtplib real: solo conoce extensiones tras ehlo()
                return self._ehlo_done and name == "starttls"

            def starttls(self):
                self._tls_done = True
                calls.append(("starttls",))

            def login(self, user, pwd):
                if not self._tls_done:
                    raise RuntimeError("STARTTLS required before AUTH")
                calls.append(("login", user, pwd))

            def send_message(self, msg):
                calls.append(("send_message", msg["To"]))

        with patch.dict(
            os.environ,
            {
                "SMTP_ENABLED": "true",
                "SMTP_HOST": "smtp.gmail.com",
                "SMTP_PORT": "587",
                "SMTP_USER": "atlas@example.org",
                "SMTP_PASSWORD": "abcd efgh ijkl mnop",
                "SMTP_FROM": "atlas@example.org",
            },
            clear=False,
        ):
            with patch("services.notifications.smtplib.SMTP", FakeSmtp):
                ok, err = SmtpEmailChannel().send_transactional_email(
                    "respaldo@example.org",
                    "Asunto prueba",
                    "Cuerpo prueba",
                )
        self.assertTrue(ok, err)
        self.assertEqual(
            calls,
            [
                ("init", "smtp.gmail.com", 587),
                ("ehlo", False),
                ("starttls",),
                ("ehlo", True),
                ("login", "atlas@example.org", "abcdefghijklmnop"),
                ("send_message", "respaldo@example.org"),
            ],
        )


if __name__ == "__main__":
    unittest.main()
