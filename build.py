"""Build the single-file app.

web/index.html  -> full HTML document, served by the Flask desktop app
dist/artifact.html -> page content only, published as the private Claude page
"""
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "web" / "src"


def build() -> str:
    shell = (SRC / "shell.html").read_text(encoding="utf-8")
    css = (SRC / "style.css").read_text(encoding="utf-8")
    app = (SRC / "app.js").read_text(encoding="utf-8")
    assert app.startswith("{"), "app.js is one block; anatomy.js, stick.js and habits.js go inside it"
    js = (SRC / "library.js").read_text(encoding="utf-8") + "\n{\n" + (SRC / "anatomy.js").read_text(encoding="utf-8") + "\n" + (SRC / "stick.js").read_text(encoding="utf-8") + "\n" + (SRC / "habits.js").read_text(encoding="utf-8") + "\n" + app[1:]
    return shell.replace("/*CSS*/", css).replace("/*JS*/", js)


def main() -> None:
    body = build()
    (ROOT / "dist").mkdir(exist_ok=True)
    (ROOT / "dist" / "artifact.html").write_text(body, encoding="utf-8")
    head = ('<!doctype html><html lang="en"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
            '<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#16202c">'
            '</head><body>')
    (ROOT / "web" / "index.html").write_text(head + body + "</body></html>", encoding="utf-8")
    print("built", len(body), "bytes")


if __name__ == "__main__":
    main()
