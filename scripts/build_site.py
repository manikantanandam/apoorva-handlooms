"""Build the static dashboard into site/ from data/*.csv, research/*.md and plan/*.md.

Usage: python3 scripts/build_site.py [--serve]
"""
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"


def build() -> None:
    if SITE.exists():
        shutil.rmtree(SITE)
    shutil.copytree(ROOT / "site_src", SITE)
    manifest = {"csv": [], "docs": []}
    (SITE / "data").mkdir()
    for p in sorted((ROOT / "data").glob("*.csv")):
        shutil.copy(p, SITE / "data" / p.name)
        manifest["csv"].append(p.name)
    for folder in ("research", "plan", "knowledge", "knowledge-te"):
        (SITE / folder).mkdir()
        for p in sorted((ROOT / folder).glob("*.md")):
            shutil.copy(p, SITE / folder / p.name)
            manifest["docs"].append(f"{folder}/{p.name}")
    (SITE / "manifest.json").write_text(json.dumps(manifest, indent=2))
    print(f"built {SITE}: {len(manifest['csv'])} csv, {len(manifest['docs'])} docs")


if __name__ == "__main__":
    build()
    if "--serve" in sys.argv:
        import functools
        import http.server

        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(SITE))
        print("http://localhost:8000")
        http.server.ThreadingHTTPServer(("", 8000), handler).serve_forever()
