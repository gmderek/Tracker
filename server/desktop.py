"""Desktop launcher: runs the Flask app and opens it in its own window.

Uses pywebview for a native window (own icon, no browser bar). If pywebview is
not available it opens the default browser instead. Close the window to quit.
"""
from __future__ import annotations

import os
import socket
import sys
import threading
import time
import webbrowser
from pathlib import Path

if getattr(sys, "frozen", False):  # PyInstaller bundle
    os.environ.setdefault("WORKOUT_WEB", str(Path(sys._MEIPASS) / "web"))  # type: ignore[attr-defined]
    sys.path.insert(0, str(Path(sys._MEIPASS)))  # type: ignore[attr-defined]
else:
    sys.path.insert(0, str(Path(__file__).resolve().parent))

from app import create_app  # noqa: E402


def free_port(preferred: int = 8765) -> int:
    with socket.socket() as s:
        try:
            s.bind(("127.0.0.1", preferred))
            return preferred
        except OSError:
            s.bind(("127.0.0.1", 0))
            return s.getsockname()[1]


def main() -> None:
    port = free_port(int(os.environ.get("WORKOUT_PORT", "8765")))
    host = os.environ.get("WORKOUT_HOST", "127.0.0.1")
    app = create_app()
    threading.Thread(target=lambda: app.run(host=host, port=port, use_reloader=False), daemon=True).start()
    url = f"http://127.0.0.1:{port}/"
    time.sleep(0.8)
    try:
        import webview  # pywebview
    except ImportError:
        webbrowser.open(url)
        print(f"Workout Tracker running at {url} (Ctrl+C to quit)")
        try:
            while True:
                time.sleep(3600)
        except KeyboardInterrupt:
            return
    webview.create_window("Workout Tracker", url, width=1280, height=900, min_size=(380, 600))
    webview.start()


if __name__ == "__main__":
    main()
