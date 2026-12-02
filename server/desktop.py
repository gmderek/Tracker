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


# Title bar colours per app theme (caption, text) as #rrggbb; None = Windows default.
TITLE_COLORS = {
    "light": None,
    "medium": ("#16202c", "#e8eef4"),
    "dark": ("#0a1119", "#e8eef4"),
}


def _colorref(hex_rgb: str) -> int:
    r, g, b = int(hex_rgb[1:3], 16), int(hex_rgb[3:5], 16), int(hex_rgb[5:7], 16)
    return r | (g << 8) | (b << 16)  # COLORREF is 0x00BBGGRR


def paint_title_bar(hwnd: int, theme: str) -> bool:
    """Colour the native Windows title bar. Windows 11 gets the exact colour;
    Windows 10 gets its dark title bar for the dark themes. No-op elsewhere."""
    if sys.platform != "win32" or not hwnd:
        return False
    import ctypes
    from ctypes import wintypes

    dwm = ctypes.windll.dwmapi
    dwm.DwmSetWindowAttribute.argtypes = [wintypes.HWND, wintypes.DWORD, ctypes.c_void_p, wintypes.DWORD]

    def setattr_(attr: int, value: int) -> None:
        v = ctypes.c_uint32(value & 0xFFFFFFFF)
        dwm.DwmSetWindowAttribute(hwnd, attr, ctypes.byref(v), ctypes.sizeof(v))

    colors = TITLE_COLORS.get(theme)
    dark = 1 if colors else 0
    setattr_(20, dark)  # DWMWA_USE_IMMERSIVE_DARK_MODE (Win10 20H1+ / Win11)
    setattr_(19, dark)  # same attribute on older Windows 10 builds
    setattr_(35, _colorref(colors[0]) if colors else 0xFFFFFFFF)  # DWMWA_CAPTION_COLOR (Win11)
    setattr_(36, _colorref(colors[1]) if colors else 0xFFFFFFFF)  # DWMWA_TEXT_COLOR (Win11)
    # Nudge Windows 10 into redrawing the non-client area.
    ctypes.windll.user32.SetWindowPos(hwnd, 0, 0, 0, 0, 0, 0x0001 | 0x0002 | 0x0004 | 0x0020)  # NOSIZE|NOMOVE|NOZORDER|FRAMECHANGED
    return True


class DesktopApi:
    """Exposed to the page as window.pywebview.api."""

    def __init__(self) -> None:
        self._window = None

    def _hwnd(self) -> int:
        try:
            return int(self._window.native.Handle.ToInt64())  # WinForms form
        except Exception:
            pass
        try:
            import ctypes
            return int(ctypes.windll.user32.FindWindowW(None, "Workout Tracker") or 0)
        except Exception:
            return 0

    def set_theme(self, theme: str) -> bool:
        try:
            return paint_title_bar(self._hwnd(), str(theme))
        except Exception:
            return False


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
    api = DesktopApi()
    api._window = webview.create_window("Workout Tracker", url, width=1280, height=900, min_size=(380, 600), js_api=api)
    webview.start()


if __name__ == "__main__":
    main()
