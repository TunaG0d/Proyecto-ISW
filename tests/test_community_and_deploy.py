import http.server
import json
import os
import shutil
import tempfile
import threading
import unittest
import urllib.error
import urllib.request

import server


class CommunityDeployAndSecurityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls._tmpdir = tempfile.TemporaryDirectory()
        cls._orig_db = server.DB_PATH
        cls._orig_uploads = server.UPLOADS_DIR
        cls._orig_wd = os.getcwd()

        server.DB_PATH = os.path.join(cls._tmpdir.name, "test_community.db")
        server.UPLOADS_DIR = os.path.join(cls._tmpdir.name, "uploads")
        os.chdir(server.BASE_DIR)
        server.init_db()

        cls.httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), server.MusicalAtlasHandler)
        cls.port = cls.httpd.server_address[1]
        cls.thread = threading.Thread(target=cls.httpd.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()
        os.chdir(cls._orig_wd)
        server.DB_PATH = cls._orig_db
        server.UPLOADS_DIR = cls._orig_uploads
        try:
            cls._tmpdir.cleanup()
        except Exception:
            pass

    def url(self, path: str) -> str:
        return f"http://127.0.0.1:{self.port}{path}"

    def request_json(self, path: str, method: str = "GET", payload=None, token: str = None):
        headers = {}
        data = None
        if payload is not None:
            data = json.dumps(payload).encode("utf-8")
            headers["Content-Type"] = "application/json"
        if token:
            headers["Authorization"] = f"Bearer {token}"
        req = urllib.request.Request(self.url(path), data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=5) as resp:
                return resp.status, json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as err:
            with err:
                raw = err.read().decode("utf-8", errors="ignore")
                try:
                    return err.code, json.loads(raw)
                except Exception:
                    return err.code, {"raw": raw}

    def login_as(self, username: str, password: str) -> str:
        status, body = self.request_json("/api/auth/login", "POST", {"username": username, "password": password})
        self.assertEqual(status, 200)
        return body["token"]

    def test_01_static_whitelist_blocks_sensitive_files(self):
        for secret_path in ("/database.db", "/.env", "/server.py", "/services/taxonomy.py", "/../server.py"):
            req = urllib.request.Request(self.url(secret_path), method="GET")
            with self.assertRaises(urllib.error.HTTPError) as ctx:
                urllib.request.urlopen(req, timeout=5)
            with ctx.exception:
                self.assertIn(ctx.exception.code, (403, 404), f"Se expuso {secret_path}")

        with urllib.request.urlopen(self.url("/js/workspace_ui.js"), timeout=5) as ok_resp:
            self.assertEqual(ok_resp.status, 200)

    def test_02_library_multipart_upload_magic_validation_and_moderation(self):
        user_token = self.login_as("docente", "docente123")
        mod_token = self.login_as("moderador", "mod123")

        # 1) Rechazar archivo falso (.pdf sin firma %PDF-)
        boundary = "----AtlasBoundaryTest123"
        fake_body = (
            f"--{boundary}\r\nContent-Disposition: form-data; name=\"title\"\r\n\r\nDocumento Falso\r\n"
            f"--{boundary}\r\nContent-Disposition: form-data; name=\"summary\"\r\n\r\nResumen suficientemente largo para probar.\r\n"
            f"--{boundary}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"malicioso.pdf\"\r\n"
            f"Content-Type: application/pdf\r\n\r\nMZ_NOT_A_PDF\r\n"
            f"--{boundary}--\r\n"
        ).encode("utf-8")
        req_fake = urllib.request.Request(
            self.url("/api/library"),
            data=fake_body,
            method="POST",
            headers={
                "Authorization": f"Bearer {user_token}",
                "Content-Type": f"multipart/form-data; boundary={boundary}",
            },
        )
        with self.assertRaises(urllib.error.HTTPError) as ctx_fake:
            urllib.request.urlopen(req_fake, timeout=5)
        with ctx_fake.exception:
            self.assertEqual(ctx_fake.exception.code, 400)

        # 2) Subir PDF real válido -> entra en pending y bloquea lectura pública hasta aprobar
        valid_pdf = b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n"
        valid_body = (
            f"--{boundary}\r\n"
            f"Content-Disposition: form-data; name=\"title\"\r\n\r\nEstudio Geomusical Real\r\n"
            f"--{boundary}\r\n"
            f"Content-Disposition: form-data; name=\"authors\"\r\n\r\nProf. Rojas\r\n"
            f"--{boundary}\r\n"
            f"Content-Disposition: form-data; name=\"summary\"\r\n\r\nDocumento validado sobre territorios andinos.\r\n"
            f"--{boundary}\r\n"
            f"Content-Disposition: form-data; name=\"file\"; filename=\"estudio.pdf\"\r\n"
            f"Content-Type: application/pdf\r\n\r\n"
        ).encode("utf-8") + valid_pdf + f"\r\n--{boundary}--\r\n".encode("utf-8")

        req_ok = urllib.request.Request(
            self.url("/api/library"),
            data=valid_body,
            method="POST",
            headers={
                "Authorization": f"Bearer {user_token}",
                "Content-Type": f"multipart/form-data; boundary={boundary}",
            },
        )
        with urllib.request.urlopen(req_ok, timeout=5) as resp_ok:
            self.assertEqual(resp_ok.status, 201)
            created = json.loads(resp_ok.read().decode("utf-8"))
        item = created["item"]
        self.assertEqual(item["status"], "pending")
        self.assertTrue(item["hasFile"])

        # Visitante no puede descargar archivo mientras esté pendiente
        with self.assertRaises(urllib.error.HTTPError) as ctx_pending:
            urllib.request.urlopen(self.url(item["fileUrl"]), timeout=5)
        with ctx_pending.exception:
            self.assertEqual(ctx_pending.exception.code, 403)

        # Moderador aprueba -> visitante ya puede descargar el PDF real
        st_mod, _ = self.request_json(f"/api/library/{item['id']}/moderate", "PUT", {"status": "approved"}, token=mod_token)
        self.assertEqual(st_mod, 200)
        with urllib.request.urlopen(self.url(item["fileUrl"]), timeout=5) as resp_pdf:
            self.assertEqual(resp_pdf.status, 200)
            self.assertEqual(resp_pdf.headers.get("Content-Type"), "application/pdf")
            self.assertTrue(resp_pdf.read().startswith(b"%PDF-"))

    def test_03_forum_threads_posts_and_guest_guard(self):
        st_guest, _ = self.request_json("/api/forum/threads", "POST", {"title": "Sin sesion", "body": "Debe fallar sin login"})
        self.assertEqual(st_guest, 401)

        user_token = self.login_as("docente", "docente123")
        mod_token = self.login_as("moderador", "mod123")
        st_create, created = self.request_json(
            "/api/forum/threads",
            "POST",
            {"title": "Debate sobre relieves costeros", "body": "Compartamos ejemplos para clases de geografía."},
            token=user_token,
        )
        self.assertEqual(st_create, 201)
        tid = created["threadId"]

        st_reply, _ = self.request_json(f"/api/forum/threads/{tid}/posts", "POST", {"content": "Excelente propuesta!"}, token=user_token)
        self.assertEqual(st_reply, 201)

        # Fijado personal solo aplica para la cuenta que lo marca
        st_pin, pin_res = self.request_json(f"/api/forum/threads/{tid}/pin", "POST", token=user_token)
        self.assertEqual(st_pin, 200)
        self.assertTrue(pin_res["userPinned"])

        st_doc_list, doc_list = self.request_json("/api/forum/threads", token=user_token)
        self.assertEqual(st_doc_list, 200)
        self.assertEqual(doc_list["threads"][0]["id"], tid)
        self.assertTrue(doc_list["threads"][0]["userPinned"])

        st_mod_list, mod_list = self.request_json("/api/forum/threads", token=mod_token)
        self.assertEqual(st_mod_list, 200)
        mod_match = next(x for x in mod_list["threads"] if x["id"] == tid)
        self.assertFalse(mod_match["userPinned"])

        # Popularidad basada en interacción (likes + respuestas)
        st_like, like_res = self.request_json(f"/api/forum/threads/{tid}/like", "POST", token=mod_token)
        self.assertEqual(st_like, 200)
        self.assertTrue(like_res["userLiked"])
        self.assertEqual(like_res["likesCount"], 1)
        self.assertTrue(like_res["isPopular"])

        st_pop, pop_list = self.request_json("/api/forum/threads?sort=popular")
        self.assertEqual(st_pop, 200)
        self.assertEqual(pop_list["threads"][0]["id"], tid)
        self.assertTrue(pop_list["threads"][0]["isPopular"])

        st_det, det = self.request_json(f"/api/forum/threads/{tid}", token=user_token)
        self.assertEqual(st_det, 200)
        self.assertEqual(len(det["posts"]), 1)
        self.assertTrue(det["thread"]["isPopular"])

        # Hilo originado desde una canción + comentario (puente Comentarios <-> Foro)
        st_linked, linked = self.request_json(
            "/api/forum/threads",
            "POST",
            {
                "title": "Debate vinculado a Sube a Nacer Conmigo Hermano",
                "body": "> \"Gran referencia cordillerana\" — Prof. Rojas\n\nAnalicemos su escala.",
                "relatedSongId": 1,
                "relatedCommentId": 99,
            },
            token=user_token,
        )
        self.assertEqual(st_linked, 201)
        st_by_song, by_song = self.request_json("/api/forum/threads?songId=1")
        self.assertEqual(st_by_song, 200)
        self.assertEqual(len(by_song["threads"]), 1)
        self.assertEqual(by_song["threads"][0]["relatedSongId"], 1)
        self.assertEqual(by_song["threads"][0]["relatedCommentId"], 99)
        self.assertTrue(len(by_song["threads"][0]["relatedSongTitle"]) > 0)

    def test_04_owner_promotion_last_owner_guard_and_transfer(self):
        owner_token = self.login_as("owner", "owner123")
        # Registrar cuenta nueva del profesor y traspasar propiedad
        st_reg, reg = self.request_json(
            "/api/auth/register",
            "POST",
            {"displayName": "Prof. Ulises", "username": "profe.ulises", "profileType": "Docente", "password": "claveProfe2026"},
        )
        self.assertEqual(st_reg, 201)
        profe_id = reg["user"]["id"]
        profe_token = reg["token"]

        # Nombrar co-owner
        st_prom, prom = self.request_json(f"/api/users/{profe_id}/role", "PUT", {"role": "owner"}, token=owner_token)
        self.assertEqual(st_prom, 200)
        self.assertIn("Propietario", prom["message"])

        # Transferir propiedad desde owner -> profe.ulises (owner actual pasa a moderator)
        st_tr, tr = self.request_json(
            f"/api/users/{profe_id}/transfer-owner",
            "POST",
            {"demoteSelfTo": "moderator"},
            token=owner_token,
        )
        self.assertEqual(st_tr, 200)
        self.assertEqual(tr["demotedSelfTo"], "moderator")

        # Ahora el profesor (único Owner activo) NO puede degradarse a sí mismo a user (quedaría 0 owners)
        st_last, last_body = self.request_json(f"/api/users/{profe_id}/role", "PUT", {"role": "user"}, token=profe_token)
        self.assertEqual(st_last, 403)
        self.assertIn("al menos 1 Propietario", last_body["error"])

    def test_05_production_mode_disables_demo_auth_and_seeds_env_owner(self):
        with tempfile.TemporaryDirectory() as prod_dir:
            orig_db = server.DB_PATH
            orig_demo_seed = server.ENABLE_DEFAULT_DEMO_SEED
            orig_env = {k: os.environ.get(k) for k in (
                "APP_ENV", "ENABLE_DEMO_AUTH", "SEED_OWNER_USERNAME", "SEED_OWNER_PASSWORD", "SEED_OWNER_NAME"
            )}
            try:
                server.DB_PATH = os.path.join(prod_dir, "prod.db")
                server.ENABLE_DEFAULT_DEMO_SEED = False
                os.environ["APP_ENV"] = "production"
                os.environ["ENABLE_DEMO_AUTH"] = "false"
                os.environ["SEED_OWNER_USERNAME"] = "prof.titular"
                os.environ["SEED_OWNER_PASSWORD"] = "ClaveUniv2026Segura"
                os.environ["SEED_OWNER_NAME"] = "Prof. Titular"
                server.init_db()

                st_cfg, cfg = self.request_json("/api/auth/config")
                self.assertEqual(st_cfg, 200)
                self.assertFalse(cfg["demoAuthEnabled"])

                # Cuentas débiles de desarrollo NO existen en producción
                st_weak, _ = self.request_json("/api/auth/login", "POST", {"username": "moderador", "password": "mod123"})
                self.assertEqual(st_weak, 401)

                # Cuenta Owner configurada vía .env sí entra con rol owner
                st_own, own_body = self.request_json("/api/auth/login", "POST", {"username": "prof.titular", "password": "ClaveUniv2026Segura"})
                self.assertEqual(st_own, 200)
                self.assertEqual(own_body["user"]["role"], "owner")

                # En producción, registro directo de moderator/owner sin código .env es rechazado (403)
                st_block, _ = self.request_json("/api/auth/register", "POST", {
                    "displayName": "Intento Mod",
                    "username": "intento.mod",
                    "email": "intento.mod@gmail.com",
                    "password": "ClaveUser2026",
                    "role": "moderator",
                })
                self.assertEqual(st_block, 403)

                # Con MOD_INVITE_CODE en .env válido sí permite crear Moderador y entrar usando el correo
                os.environ["MOD_INVITE_CODE"] = "UNIV-MOD-2026"
                st_bad_code, _ = self.request_json("/api/auth/register", "POST", {
                    "displayName": "Mod Fallido",
                    "username": "mod.bad",
                    "email": "mod.bad@gmail.com",
                    "password": "ClaveUser2026",
                    "role": "moderator",
                    "roleCode": "WRONG",
                })
                self.assertEqual(st_bad_code, 403)

                st_mod_ok, mod_reg = self.request_json("/api/auth/register", "POST", {
                    "displayName": "Mod Autorizado",
                    "username": "mod.ok",
                    "email": "mod.ok@gmail.com",
                    "password": "ClaveUser2026",
                    "role": "moderator",
                    "roleCode": "UNIV-MOD-2026",
                })
                self.assertEqual(st_mod_ok, 201)
                self.assertEqual(mod_reg["user"]["role"], "moderator")
                self.assertEqual(mod_reg["user"]["email"], "mod.ok@gmail.com")

                st_mail_login, mail_body = self.request_json("/api/auth/login", "POST", {
                    "username": "mod.ok@gmail.com",
                    "password": "ClaveUser2026",
                })
                self.assertEqual(st_mail_login, 200)
                self.assertEqual(mail_body["user"]["username"], "mod.ok")
            finally:
                os.environ.pop("MOD_INVITE_CODE", None)
                server.DB_PATH = orig_db
                server.ENABLE_DEFAULT_DEMO_SEED = orig_demo_seed
                for k, v in orig_env.items():
                    if v is None:
                        os.environ.pop(k, None)
                    else:
                        os.environ[k] = v

    def test_06_notifications_in_app_and_health_version(self):
        st_h, health = self.request_json("/api/health")
        self.assertEqual(st_h, 200)
        self.assertEqual(health.get("version"), server.APP_VERSION)

        # Invitado rechazado en /api/notifications
        st_anon, _ = self.request_json("/api/notifications")
        self.assertEqual(st_anon, 401)

        user_token = self.login_as("docente", "docente123")
        mod_token = self.login_as("moderador", "mod123")

        # Crear canción -> moderador la aprueba -> autor recibe notificación interna sin costo
        st_song, created_song = self.request_json("/api/songs", "POST", {
            "title": "Canto Fluvial Test",
            "artist": "Coro Universitario",
            "ytLink": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "context": "Canción de prueba sobre el río Bío-Bío para validar notificaciones.",
            "lat": -36.82,
            "lng": -73.04,
            "releaseYear": 2020,
            "tagCodes": ["REL_HABITAR", "ESCALA_REGION"],
        }, token=user_token)
        self.assertEqual(st_song, 201)
        sid = created_song["songId"]

        st_mod, _ = self.request_json(f"/api/songs/{sid}/moderate", "PUT", {
            "status": "approved",
            "note": "Aprobada en prueba.",
        }, token=mod_token)
        self.assertEqual(st_mod, 200)

        # Moderador comenta en la canción -> autor también recibe notificación de discusión
        st_cmt, _ = self.request_json(f"/api/songs/{sid}/comments", "POST", {
            "content": "Excelente contexto fluvial.",
        }, token=mod_token)
        self.assertEqual(st_cmt, 201)

        st_notifs, notifs_res = self.request_json("/api/notifications", token=user_token)
        self.assertEqual(st_notifs, 200)
        self.assertEqual(notifs_res["emailDeliveryMode"], "in_app_only")
        self.assertGreaterEqual(notifs_res["unreadCount"], 2)
        first_id = notifs_res["notifications"][0]["id"]

        # Marcar una leída y luego todas leídas
        st_one, _ = self.request_json(f"/api/notifications/{first_id}/read", "POST", token=user_token)
        self.assertEqual(st_one, 200)
        st_after_one, after_one = self.request_json("/api/notifications", token=user_token)
        self.assertEqual(st_after_one, 200)
        self.assertEqual(after_one["unreadCount"], notifs_res["unreadCount"] - 1)

        st_all, _ = self.request_json("/api/notifications/read-all", "POST", token=user_token)
        self.assertEqual(st_all, 200)
        st_zero, after_zero = self.request_json("/api/notifications", token=user_token)
        self.assertEqual(st_zero, 200)
        self.assertEqual(after_zero["unreadCount"], 0)

    def test_07_role_hierarchy_enforced_across_deletes_and_edits(self):
        user_token = self.login_as("docente", "docente123")
        mod_token = self.login_as("moderador", "mod123")
        owner_token = self.login_as("owner", "owner123")

        # 1) Owner publica canción, comentario, recurso de Biblioteca e hilo/respuesta de Foro
        st_osong, osong = self.request_json("/api/songs", "POST", {
            "title": "Tema Oficial del Propietario",
            "artist": "Autor Owner",
            "ytLink": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "context": "Canción de referencia institucional creada por Owner.",
            "lat": -33.45,
            "lng": -70.65,
            "tagCodes": ["REL_HABITAR"],
        }, token=owner_token)
        self.assertEqual(st_osong, 201)
        osong_id = osong["songId"]

        st_ocmt, ocmt = self.request_json(f"/api/songs/{osong_id}/comments", "POST", {
            "content": "Nota oficial del Propietario.",
        }, token=owner_token)
        self.assertEqual(st_ocmt, 201)
        ocmt_id = ocmt["commentId"]

        st_olib, olib = self.request_json("/api/library", "POST", {
            "title": "Documento del Propietario",
            "authors": "Propietario",
            "summary": "Publicación oficial de prueba para validar jerarquía de borrado.",
            "externalUrl": "https://example.org/owner-doc",
        }, token=owner_token)
        self.assertEqual(st_olib, 201)
        olib_id = olib["item"]["id"]

        st_othread, othread = self.request_json("/api/forum/threads", "POST", {
            "title": "Hilo del Propietario",
            "body": "Debate oficial creado por el Owner.",
        }, token=owner_token)
        self.assertEqual(st_othread, 201)
        othread_id = othread["threadId"]

        # Moderador NO puede editar, moderar ni eliminar contenido del Owner -> 403
        st, _ = self.request_json(f"/api/songs/{osong_id}", "PUT", {"title": "Editado por Mod"}, token=mod_token)
        self.assertEqual(st, 403)
        st, _ = self.request_json(f"/api/songs/{osong_id}/moderate", "PUT", {"status": "hidden"}, token=mod_token)
        self.assertEqual(st, 403)
        st, _ = self.request_json(f"/api/songs/{osong_id}", "DELETE", token=mod_token)
        self.assertEqual(st, 403)
        st, _ = self.request_json(f"/api/comments/{ocmt_id}", "DELETE", token=mod_token)
        self.assertEqual(st, 403)
        st, _ = self.request_json(f"/api/library/{olib_id}/moderate", "PUT", {"status": "hidden"}, token=mod_token)
        self.assertEqual(st, 403)
        st, _ = self.request_json(f"/api/library/{olib_id}", "DELETE", token=mod_token)
        self.assertEqual(st, 403)
        st, _ = self.request_json(f"/api/forum/threads/{othread_id}/moderate", "PUT", {"status": "hidden"}, token=mod_token)
        self.assertEqual(st, 403)
        st, _ = self.request_json(f"/api/forum/threads/{othread_id}", "DELETE", token=mod_token)
        self.assertEqual(st, 403)

        # 2) Usuario común SÍ puede editar y borrar su propia canción, pero NO la del Owner
        st_usong, usong = self.request_json("/api/songs", "POST", {
            "title": "Aporte Propio Usuario",
            "artist": "Docente",
            "ytLink": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            "context": "Prueba de edición y borrado propio del usuario.",
            "lat": -33.46,
            "lng": -70.64,
            "tagCodes": ["REL_HABITAR"],
        }, token=user_token)
        self.assertEqual(st_usong, 201)
        usong_id = usong["songId"]

        st, _ = self.request_json(f"/api/songs/{osong_id}", "DELETE", token=user_token)
        self.assertEqual(st, 403)
        st, _ = self.request_json(f"/api/songs/{usong_id}", "PUT", {"title": "Aporte Editado por Autor"}, token=user_token)
        self.assertEqual(st, 200)
        st, _ = self.request_json(f"/api/songs/{usong_id}", "DELETE", token=user_token)
        self.assertEqual(st, 200)

        # 3) Owner SÍ puede eliminar cualquier elemento
        st, _ = self.request_json(f"/api/comments/{ocmt_id}", "DELETE", token=owner_token)
        self.assertEqual(st, 200)
        st, _ = self.request_json(f"/api/library/{olib_id}", "DELETE", token=owner_token)
        self.assertEqual(st, 200)
        st, _ = self.request_json(f"/api/forum/threads/{othread_id}", "DELETE", token=owner_token)
        self.assertEqual(st, 200)
        st, _ = self.request_json(f"/api/songs/{osong_id}", "DELETE", token=owner_token)
        self.assertEqual(st, 200)


if __name__ == "__main__":
    unittest.main()
