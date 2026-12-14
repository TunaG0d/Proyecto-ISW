FROM python:3.11-slim

WORKDIR /app

# Copiar código fuente de la aplicación (sin bases ni archivos locales sensibles)
COPY server.py index.html styles.css app.js countries.json ./
COPY js/ ./js/
COPY leaflet/ ./leaflet/
COPY services/ ./services/

RUN mkdir -p /data /data/uploads && \
    adduser --disabled-password --gecos "" atlas && \
    chown -R atlas:atlas /app /data

USER atlas

ENV HOST=0.0.0.0
ENV PORT=8000
ENV APP_ENV=production
ENV ENABLE_DEMO_AUTH=false
ENV ENABLE_DEFAULT_DEMO_SEED=false
ENV DB_PATH=/data/database.db
ENV UPLOADS_DIR=/data/uploads

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=4)"

CMD ["python", "-u", "server.py"]
