import json
import os
import tempfile
import time
from pathlib import Path

import pytest


@pytest.fixture()
def client(monkeypatch):
    home = Path(tempfile.mkdtemp())
    monkeypatch.setenv("WORKOUT_HOME", str(home))
    import importlib
    import app as appmod
    importlib.reload(appmod)
    c = appmod.create_app().test_client()
    c.home = home
    c.mod = appmod
    return c


def backup(days):
    return {"app": "workout", "version": 1, "config": {"repAdd": 3}, "logs": days}


def test_health_and_empty_state(client):
    assert client.get("/api/health").json["ok"]
    s = client.get("/api/state").json
    assert s["logs"] == {} and s["config"] is None


def test_put_log_and_config_roundtrip(client):
    client.put("/api/logs/2026-12-01", json={"entries": {"p_1": {"ex": "rdl"}}})
    client.put("/api/config", json={"holdSec": 2})
    s = client.get("/api/state").json
    assert s["logs"]["2026-12-01"]["entries"]["p_1"]["ex"] == "rdl"
    assert s["config"]["holdSec"] == 2


def test_rejects_bad_input(client):
    assert client.put("/api/logs/bad", json={}).status_code == 400
    assert client.put("/api/config", data="x").status_code == 400
    assert client.post("/api/import", json={"app": "other"}).status_code == 400


def test_auto_import_from_backup_file(client):
    (client.home / "backup.json").write_text(json.dumps(backup({"2026-12-01": {"bw": 250}})))
    assert client.mod.auto_import() == "imported 1 days"
    assert client.mod.auto_import() == "up to date"
    assert client.get("/api/state").json["logs"]["2026-12-01"]["bw"] == 250


def test_primary_mode_skips_import(client):
    client.post("/api/mode", json={"mode": "primary"})
    (client.home / "backup.json").write_text(json.dumps(backup({"2026-12-02": {}})))
    assert client.mod.auto_import().startswith("primary")


def test_export_matches_import_format(client):
    client.put("/api/logs/2026-12-03", json={"notes": "ok"})
    data = json.loads(client.get("/api/export").data)
    assert data["app"] == "workout" and "2026-12-03" in data["logs"]
    assert client.post("/api/import", json=data).json["days"] == 1


def test_serves_front_end(client):
    r = client.get("/")
    assert r.status_code == 200 and b"<title>Tracker</title>" in r.data and b"habits.js" not in r.data and b"vHabits" in r.data


def test_update_token_and_check(client, monkeypatch):
    import updater
    assert client.get("/api/update/status").json["token"] is False
    assert client.get("/api/update/check").json["error"] == "no_token"
    client.post("/api/update/token", json={"token": "abc"})
    assert client.get("/api/update/status").json["token"] is True

    class R:
        def __init__(self, body): self.body = body
        def read(self): return self.body
        def __enter__(self): return self
        def __exit__(self, *a): return False
    rel = {"tag_name": "v1.0.9", "assets": [{"name": "WorkoutTracker.exe", "url": "u"}], "body": "notes"}
    monkeypatch.setattr(updater, "_get", lambda *a, **k: R(json.dumps(rel).encode()))
    monkeypatch.setattr(updater, "current_version", lambda: "v1.0.3")
    info = client.get("/api/update/check").json
    assert info["available"] is True and info["latest"] == "v1.0.9" and "asset" not in info
    monkeypatch.setattr(updater, "current_version", lambda: "v1.0.9")
    assert client.get("/api/update/check").json["available"] is False


def test_update_swap_script_installs_under_fixed_name(tmp_path):
    import updater
    exe = tmp_path / "WorkoutTracker.new.new.exe"
    new = tmp_path / "WorkoutTracker.download.tmp"
    target = tmp_path / "WorkoutTracker.exe"
    s = updater._swap_script(111, 222, exe, new, target)
    assert f'move /Y "{new}" "{target}"' in s
    assert f'start "" "{target}"' in s
    assert "WorkoutTracker.new*.exe" in s
    assert "timeout" not in s  # fails in a window-less process
    assert 'IMAGENAME eq WorkoutTracker.new.new.exe' in s
