"""Sistema de notificaciones 100 % gratuito (bandeja SQLite interna + canal SMTP opcional vía .env)."""

from abc import ABC, abstractmethod
from email.message import EmailMessage
import os
import smtplib
import threading


class NotificationChannel(ABC):
    """Interfaz abstracta para canales de entrega de notificaciones (patrón Strategy / OCP)."""

    @abstractmethod
    def send(self, cursor, event: dict, recipients: list):
        raise NotImplementedError


class InAppSqliteChannel(NotificationChannel):
    """Persiste notificaciones internas por usuario en SQLite sin dependencias ni costos externos."""

    def send(self, cursor, event: dict, recipients: list):
        if not recipients:
            return
        category = (event.get("category") or "system").strip()[:40]
        title = (event.get("title") or "Notificación").strip()[:160]
        message = (event.get("message") or "").strip()[:400]
        link_area = (event.get("linkArea") or "map").strip()[:30]
        target_type = (event.get("targetType") or "").strip()[:40]
        target_id = event.get("targetId")
        created_at = event.get("createdAt") or ""

        seen_ids = set()
        for rec in recipients:
            uid = rec.get("id") if isinstance(rec, dict) else rec
            if not uid or uid in seen_ids:
                continue
            seen_ids.add(uid)
            cursor.execute(
                """
                INSERT INTO notifications (
                    user_id, category, title, message, link_area, target_type, target_id, is_read, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
                """,
                (uid, category, title, message, link_area, target_type, target_id, created_at),
            )


class SmtpEmailChannel(NotificationChannel):
    """Canal opcional por correo SMTP stdlib (solo activo cuando SMTP_ENABLED=true en .env)."""

    def is_enabled(self) -> bool:
        enabled = os.environ.get("SMTP_ENABLED", "false").strip().lower() in ("1", "true", "yes", "on")
        host = os.environ.get("SMTP_HOST", "").strip()
        user = os.environ.get("SMTP_USER", "").strip()
        return bool(enabled and host and user)

    def _smtp_settings(self):
        host = os.environ.get("SMTP_HOST", "").strip()
        try:
            port = int(os.environ.get("SMTP_PORT", "587").strip() or "587")
        except ValueError:
            port = 587
        user = os.environ.get("SMTP_USER", "").strip()
        password = os.environ.get("SMTP_PASSWORD", "").strip().replace(" ", "")
        sender = os.environ.get("SMTP_FROM", user).strip() or user
        use_ssl = os.environ.get("SMTP_USE_SSL", "").strip().lower() in ("1", "true", "yes", "on") or port == 465
        return host, port, user, password, sender, use_ssl

    def _open_smtp_connection(self):
        host, port, user, password, _sender, use_ssl = self._smtp_settings()
        smtp_cls = smtplib.SMTP_SSL if use_ssl else smtplib.SMTP
        smtp = smtp_cls(host, port, timeout=8)
        smtp.ehlo()
        if not use_ssl and smtp.has_extn("starttls"):
            smtp.starttls()
            smtp.ehlo()
        if password:
            smtp.login(user, password)
        return smtp

    def send_transactional_email(self, to_addr: str, subject: str, body: str):
        """Envía un correo transaccional inmediato (ej. código de recuperación) sin costo de SaaS."""
        clean_to = (to_addr or "").strip()
        if not clean_to or "@" not in clean_to or "." not in clean_to.split("@")[-1]:
            return False, "Correo de destino inválido."
        if not self.is_enabled():
            return False, "El envío SMTP no está habilitado (SMTP_ENABLED=false)."

        _, _, _, _, sender, _ = self._smtp_settings()
        msg = EmailMessage()
        msg["Subject"] = subject
        msg["From"] = sender
        msg["To"] = clean_to
        msg.set_content(body)

        try:
            with self._open_smtp_connection() as smtp:
                smtp.send_message(msg)
            return True, ""
        except Exception as exc:
            return False, str(exc)

    def send(self, cursor, event: dict, recipients: list):
        if not self.is_enabled():
            return

        _, _, _, _, sender, _ = self._smtp_settings()

        emails = []
        for rec in recipients:
            if not isinstance(rec, dict):
                continue
            addr = (rec.get("email") or "").strip()
            if addr and "@" in addr and "." in addr.split("@")[-1]:
                if addr not in emails:
                    emails.append(addr)

        if not emails:
            return

        subject = f"[Atlas Musical] {event.get('title') or 'Actualización'}"
        body = (
            f"{event.get('title') or 'Notificación'}\n\n"
            f"{event.get('message') or ''}\n\n"
            "Ingresa a Atlas Musical Geográfico para revisar el detalle completo."
        )

        def _dispatch():
            try:
                with self._open_smtp_connection() as smtp:
                    for to_addr in emails:
                        msg = EmailMessage()
                        msg["Subject"] = subject
                        msg["From"] = sender
                        msg["To"] = to_addr
                        msg.set_content(body)
                        smtp.send_message(msg)
            except Exception:
                # En pruebas locales o correos ficticios nunca bloquea ni falla la petición HTTP principal
                pass

        threading.Thread(target=_dispatch, daemon=True).start()


class NotificationDispatcher:
    """Coordina múltiples canales sin acoplar la lógica de negocio del servidor a un proveedor."""

    def __init__(self, channels=None):
        self.channels = list(channels) if channels is not None else [
            InAppSqliteChannel(),
            SmtpEmailChannel(),
        ]

    def notify(self, cursor, event: dict, recipients: list):
        if not recipients:
            return
        for channel in self.channels:
            channel.send(cursor, event, recipients)


def init_notifications_table(cursor):
    """Crea la tabla persistente de notificaciones internas si no existe."""
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        category TEXT NOT NULL DEFAULT 'system',
        title TEXT NOT NULL,
        message TEXT NOT NULL,
        link_area TEXT NOT NULL DEFAULT 'map',
        target_type TEXT DEFAULT '',
        target_id INTEGER,
        is_read INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read, id DESC)")


def serialize_notification_row(row) -> dict:
    return {
        "id": row["id"],
        "userId": row["user_id"],
        "category": row["category"],
        "title": row["title"],
        "message": row["message"],
        "linkArea": row["link_area"] or "map",
        "targetType": row["target_type"] or "",
        "targetId": row["target_id"],
        "isRead": bool(row["is_read"]),
        "createdAt": row["created_at"],
    }
