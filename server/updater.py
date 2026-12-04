"""Self-update from GitHub releases ("Pull + refresh").

Each push to main builds WorkoutTracker.exe and publishes it as a release tagged
v1.0.<build number>. The repo is private, so checking needs a read-only GitHub
token, stored only on this PC in Documents/WorkoutApp/update.json.

* exe install: download the new exe next to the running one, then a small
  batch file waits for this process to exit, swaps the files and restarts.
* source install (start.cmd): `git pull`, rebuild web/index.html, restart.
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path

REPO = "gmderek/Workout"
API = f"https://api.github.com/repos/{REPO}/releases/latest"
ROOT = Path(__file__).resolve().parent.parent


def current_version() -> str:
    base = Path(getattr(sys, "_MEIPASS", ROOT))
    for p in (base / "version.txt", ROOT / "version.txt"):
        if p.exists():
            return p.read_text(encoding="utf-8").strip()
    return "dev"


def _parse(v: str) -> tuple:
    try:
        return tuple(int(x) for x in v.lstrip("v").split("."))
    except ValueError:
        return (0,)


def settings_path(home: Path) -> Path:
    return home / "update.json"


def load_token(home: Path) -> str | None:
    try:
        return json.loads(settings_path(home).read_text(encoding="utf-8")).get("token") or None
    except (OSError, ValueError):
        return None


def save_token(home: Path, token: str) -> None:
    home.mkdir(parents=True, exist_ok=True)
    settings_path(home).write_text(json.dumps({"token": token.strip()}), encoding="utf-8")


def _get(url: str, token: str, accept: str = "application/vnd.github+json"):
    req = urllib.request.Request(url, headers={"Accept": accept, "Authorization": f"Bearer {token}",
                                               "User-Agent": "workout-tracker-updater", "X-GitHub-Api-Version": "2022-11-28"})
    return urllib.request.urlopen(req, timeout=30)


def check(home: Path) -> dict:
    cur = current_version()
    token = load_token(home)
    if not token:
        return {"ok": False, "current": cur, "error": "no_token"}
    try:
        with _get(API, token) as r:
            rel = json.loads(r.read())
    except urllib.error.HTTPError as e:
        return {"ok": False, "current": cur, "error": f"GitHub said {e.code}" + (" (check the token)" if e.code in (401, 403, 404) else "")}
    except (urllib.error.URLError, TimeoutError) as e:
        return {"ok": False, "current": cur, "error": f"can't reach GitHub: {e}"}
    latest = rel.get("tag_name", "")
    asset = next((a for a in rel.get("assets", []) if a.get("name") == "WorkoutTracker.exe"), None)
    return {"ok": True, "current": cur, "latest": latest, "published": rel.get("published_at"),
            "notes": (rel.get("body") or "")[:2000], "asset": asset and asset.get("url"),
            "available": cur == "dev" or _parse(latest) > _parse(cur), "frozen": bool(getattr(sys, "frozen", False))}


EXE_NAME = "WorkoutTracker.exe"


def _swap_script(pid: int, ppid: int, exe: Path, new: Path, target: Path, log: Path | None = None) -> str:
    """Batch file run after the app exits: replace WorkoutTracker.exe with the download in place
    (so taskbar and desktop shortcuts keep working), start it once, and tidy up.

    * The one-file exe runs as two processes (launcher + app), so it waits for both.
    * Any other copy of the app still running holds the exe open, so after 10 s it closes them.
    * It keeps retrying the swap for up to a minute (antivirus can hold a fresh download briefly).
    * If the swap still fails it deletes the download and reopens the old version, so nothing is left behind.
    * Each step is written to update.log next to the database for troubleshooting.
    `ping` is the pause because `timeout` fails in a window-less process."""
    q = lambda p: f'"{p}"'
    L = f" >> {q(log)} 2>&1" if log else " >nul 2>&1"
    say = (lambda m: f"echo %date% %time% {m}{L}")
    lines = [
        "@echo off",
        "set n=0",
        "set w=0",
        say(f"update: waiting for the app (pid {pid}) to close"),
        ":wait",
        "set /a w+=1",
        f"if %w% geq 15 taskkill /F /PID {pid} /PID {ppid} /T{L}",
        f'tasklist /FI "PID eq {pid}" 2>nul | find " {pid} " >nul && (ping -n 2 127.0.0.1 >nul & goto wait)',
        f'tasklist /FI "PID eq {ppid}" /FI "IMAGENAME eq {exe.name}" 2>nul | find " {ppid} " >nul && (ping -n 2 127.0.0.1 >nul & goto wait)',
        ":move",
        f"move /Y {q(new)} {q(target)}{L}",
        "if not errorlevel 1 goto started",
        "set /a n+=1",
        say("update: exe busy, retrying"),
        f"if %n% equ 10 taskkill /F /IM {exe.name} /T{L}",
        f"if %n% equ 10 if /I not {q(exe.name)}=={q(target.name)} taskkill /F /IM {target.name} /T{L}",
        "if %n% geq 60 goto failed",
        "ping -n 2 127.0.0.1 >nul",
        "goto move",
        ":started",
        say("update: installed, starting"),
        f'start "" {q(target)}',
        "ping -n 3 127.0.0.1 >nul",
        # tidy up copies left by older versions of the updater (WorkoutTracker.new.exe, .new.new.exe ...)
        f"del /F /Q {q(target.with_name('WorkoutTracker.new*.exe'))} >nul 2>&1",
    ]
    if exe.resolve() != target.resolve() and not exe.name.startswith("WorkoutTracker.new"):
        lines += [f"del /F /Q {q(exe)} >nul 2>&1"]
    lines += ["exit /b", ":failed", say("update: could not replace the exe, keeping the old version"),
              f"del /F /Q {q(new)} >nul 2>&1",
              f'tasklist /FI "IMAGENAME eq {exe.name}" 2>nul | find /I "{exe.name}" >nul || start "" {q(exe)}', "exit /b"]
    return "\r\n".join(lines) + "\r\n"


def _restart_later(cmd: list[str], delay: float = 1.0) -> None:
    def go():
        time.sleep(delay)
        # CREATE_NO_WINDOW, not DETACHED_PROCESS: a detached cmd has no console, so every tasklist/find it
        # runs opens its own console window and the pipe between them can hang (1.0.11 stuck on "waiting").
        flags = getattr(subprocess, "CREATE_NO_WINDOW", 0) | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0)
        subprocess.Popen(cmd, creationflags=flags, close_fds=True)
        os._exit(0)
    threading.Thread(target=go, daemon=True).start()


def apply(home: Path) -> dict:
    info = check(home)
    if not info.get("ok"):
        return info
    if getattr(sys, "frozen", False):
        if not info.get("asset"):
            return {"ok": False, "error": "latest release has no WorkoutTracker.exe"}
        exe = Path(sys.executable)
        # Always install as WorkoutTracker.exe in this folder, whatever the running copy is called,
        # so updates overwrite one file instead of piling up as .new.exe copies.
        target = exe.with_name(EXE_NAME)
        new = exe.with_name("WorkoutTracker.download.tmp")
        with _get(info["asset"], load_token(home), "application/octet-stream") as r, open(new, "wb") as f:
            while chunk := r.read(1 << 20):
                f.write(chunk)
        bat = Path(tempfile.gettempdir()) / "workout_update.cmd"
        bat.write_text(_swap_script(os.getpid(), os.getppid(), exe, new, target, home / "update.log"), encoding="utf-8")
        _restart_later(["cmd", "/c", str(bat)])
        return {"ok": True, "updated_to": info["latest"], "restarting": True}
    # running from source
    pull = subprocess.run(["git", "-C", str(ROOT), "pull", "--ff-only"], capture_output=True, text=True)
    if pull.returncode != 0:
        return {"ok": False, "error": "git pull failed: " + (pull.stderr or pull.stdout)[-400:]}
    subprocess.run([sys.executable, str(ROOT / "build.py")], capture_output=True)
    _restart_later([sys.executable, str(ROOT / "server" / "desktop.py")])
    return {"ok": True, "updated_to": "latest source", "restarting": True, "log": pull.stdout[-400:]}
