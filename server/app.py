"""Workout Tracker - Flask desktop backend.

The main copy of Derek's data lives in the private Claude page. This app keeps a
full local copy in SQLite so the tracker works on any PC without Claude:

* serves the same single-file front end (web/index.html), which talks to /api
* on start, loads Documents/WorkoutApp/backup.json (written by the installed
  Claude page) if it is newer than the last import
* "primary" mode: stop importing and treat this PC's database as the main copy

Data home: %USERPROFILE%/Documents/WorkoutApp (override with WORKOUT_HOME).
"""
from __future__ import annotations

import json
import os
import sqlite3
import threading
import time
from pathlib import Path

from flask import Flask, Response, abort, jsonify, request, send_from_directory

import updater

ROOT = Path(__file__).resolve().parent.parent
WEB = Path(os.environ.get("WORKOUT_WEB", ROOT / "web"))
HOME = Path(os.environ.get("WORKOUT_HOME", Path.home() / "Documents" / "WorkoutApp"))
_lock = threading.Lock()


def db_path() -> Path:
    return HOME / "workout.db"


def connect() -> sqlite3.Connection:
    HOME.mkdir(parents=True, exist_ok=True)
    con = sqlite3.connect(db_path())
    con.execute("CREATE TABLE IF NOT EXISTS docs (col TEXT, id TEXT, data TEXT NOT NULL, updated REAL NOT NULL, PRIMARY KEY (col, id))")
    con.execute("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)")
    return con


def meta_get(con, k, default=None):
    row = con.execute("SELECT v FROM meta WHERE k=?", (k,)).fetchone()
    return row[0] if row else default


def meta_set(con, k, v):
    con.execute("INSERT INTO meta(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v", (k, str(v)))


def put(con, col, doc_id, data):
    con.execute(
        "INSERT INTO docs(col,id,data,updated) VALUES(?,?,?,?) ON CONFLICT(col,id) DO UPDATE SET data=excluded.data, updated=excluded.updated",
        (col, doc_id, json.dumps(data), time.time()),
    )


def state(con) -> dict:
    logs = {r[0]: json.loads(r[1]) for r in con.execute("SELECT id, data FROM docs WHERE col='logs'")}
    cfg = con.execute("SELECT data FROM docs WHERE col='config' AND id='main'").fetchone()
    return {"config": json.loads(cfg[0]) if cfg else None, "logs": logs, "version": version(con)}


def version(con) -> str:
    row = con.execute("SELECT COUNT(*), COALESCE(MAX(updated),0) FROM docs").fetchone()
    return f"{row[0]}-{row[1]:.3f}"


def valid_backup(data) -> bool:
    return isinstance(data, dict) and data.get("app") == "workout" and isinstance(data.get("logs"), dict)


def import_backup(con, data: dict) -> int:
    """Replace config and the backup's days. Days only on this PC are kept."""
    if data.get("config") is not None:
        put(con, "config", "main", data["config"])
    for day, doc in data["logs"].items():
        put(con, "logs", str(day), doc)
    return len(data["logs"])


def auto_import() -> str:
    """Load backup.json written by the Claude page, if newer than the last import."""
    f = HOME / "backup.json"
    with _lock, connect() as con:
        if meta_get(con, "mode", "backup") == "primary":
            return "primary mode: skipped"
        if not f.exists():
            return "no backup file yet"
        mtime = f.stat().st_mtime
        if float(meta_get(con, "imported_mtime", 0)) >= mtime:
            return "up to date"
        try:
            data = json.loads(f.read_text(encoding="utf-8"))
        except (OSError, ValueError) as e:
            return f"unreadable backup: {e}"
        if not valid_backup(data):
            return "not a workout backup"
        n = import_backup(con, data)
        meta_set(con, "imported_mtime", mtime)
        meta_set(con, "imported_at", time.strftime("%Y-%m-%d %H:%M"))
        return f"imported {n} days"


def create_app() -> Flask:
    app = Flask(__name__, static_folder=None)
    app.config["IMPORT_STATUS"] = auto_import()

    @app.get("/")
    def index():
        return send_from_directory(WEB, "index.html")

    @app.get("/manifest.webmanifest")
    def manifest():
        return send_from_directory(WEB, "manifest.webmanifest", mimetype="application/manifest+json")

    @app.get("/icon.svg")
    def icon():
        return send_from_directory(WEB, "icon.svg", mimetype="image/svg+xml")

    @app.get("/anatomy/<path:name>")
    def anatomy(name):
        mt = "model/gltf-binary" if name.endswith(".glb") else None
        return send_from_directory(WEB / "anatomy", name, mimetype=mt, max_age=86400)

    @app.get("/api/health")
    def health():
        with connect() as con:
            return jsonify(ok=True, mode=meta_get(con, "mode", "backup"), imported_at=meta_get(con, "imported_at"),
                           import_status=app.config["IMPORT_STATUS"], home=str(HOME))

    @app.get("/api/state")
    def get_state():
        with connect() as con:
            return jsonify(state(con))

    @app.get("/api/version")
    def get_version():
        app.config["IMPORT_STATUS"] = auto_import()
        with connect() as con:
            return jsonify(version=version(con))

    @app.put("/api/logs/<day>")
    def put_log(day):
        if len(day) != 10:
            abort(400)
        body = request.get_json(silent=True)
        if not isinstance(body, dict):
            abort(400)
        with _lock, connect() as con:
            put(con, "logs", day, body)
        return jsonify(ok=True)

    @app.put("/api/config")
    def put_config():
        body = request.get_json(silent=True)
        if not isinstance(body, dict):
            abort(400)
        with _lock, connect() as con:
            put(con, "config", "main", body)
        return jsonify(ok=True)

    @app.get("/api/export")
    def export():
        with connect() as con:
            s = state(con)
        out = {"app": "workout", "version": 1, "exported": time.strftime("%Y-%m-%dT%H:%M:%S"), "config": s["config"], "logs": s["logs"]}
        return Response(json.dumps(out), mimetype="application/json",
                        headers={"Content-Disposition": f"attachment; filename=workout-backup-{time.strftime('%Y-%m-%d')}.json"})

    @app.post("/api/import")
    def import_route():
        data = request.get_json(silent=True)
        if not valid_backup(data):
            abort(400)
        with _lock, connect() as con:
            n = import_backup(con, data)
        return jsonify(ok=True, days=n)

    @app.post("/api/mode")
    def set_mode():
        mode = (request.get_json(silent=True) or {}).get("mode")
        if mode not in ("backup", "primary"):
            abort(400)
        with _lock, connect() as con:
            meta_set(con, "mode", mode)
        return jsonify(ok=True, mode=mode)

    @app.get("/api/update/status")
    def update_status():
        return jsonify(current=updater.current_version(), token=bool(updater.load_token(HOME)))

    @app.post("/api/update/token")
    def update_token():
        token = (request.get_json(silent=True) or {}).get("token", "")
        if not isinstance(token, str) or len(token) > 300:
            abort(400)
        updater.save_token(HOME, token)
        return jsonify(ok=True, token=bool(token.strip()))

    @app.get("/api/update/check")
    def update_check():
        info = updater.check(HOME)
        info.pop("asset", None)
        return jsonify(info)

    @app.post("/api/update/apply")
    def update_apply():
        return jsonify(updater.apply(HOME))

    return app


if __name__ == "__main__":
    # LAN access for the phone: WORKOUT_HOST=0.0.0.0 python server/app.py
    create_app().run(host=os.environ.get("WORKOUT_HOST", "127.0.0.1"), port=int(os.environ.get("WORKOUT_PORT", "8765")))
