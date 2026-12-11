"""Build the static dashboard into site/ from data/*.csv and the markdown folders.

Usage: python3 scripts/build_site.py [--serve]

Also runs consistency checks on the CSVs and prints warnings (the build never fails on them).
"""
import csv
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
DOC_FOLDERS = ("research", "plan", "knowledge", "knowledge-te")
GOALS = {"Knowledge", "Budget", "Quality", "Profit", "Marketing", "Competition", "Setup"}


def git(*args: str) -> str:
    try:
        return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        return ""


def repo_slug() -> str:
    if os.environ.get("GITHUB_REPOSITORY"):
        return os.environ["GITHUB_REPOSITORY"]
    m = re.search(r"github\.com[/:]([^/]+/[^/.]+)", git("remote", "get-url", "origin"))
    return m.group(1) if m else ""


def read_csv(name: str) -> list[dict]:
    p = ROOT / "data" / name
    if not p.exists():
        return []
    with p.open(newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def num(v) -> float:
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0.0


def check() -> list[str]:
    warn = []
    need = {
        "tasks.csv": {"id", "task", "goal", "due", "status"},
        "budget.csv": {"category", "kind", "planned", "actual"},
        "pricing.csv": {"product", "landed_cost", "markup_pct", "discount_pct"},
        "operating_costs.csv": {"item", "monthly"},
        "marketing_calendar.csv": {"date", "event", "budget", "phase", "status"},
    }
    for name, cols in need.items():
        p = ROOT / "data" / name
        if not p.exists():
            warn.append(f"{name}: missing")
            continue
        header = set(next(csv.reader(p.open(encoding="utf-8")), []))
        if cols - header:
            warn.append(f"{name}: missing columns {sorted(cols - header)}")

    tasks = read_csv("tasks.csv")
    ids = [t.get("id") for t in tasks]
    if len(ids) != len(set(ids)):
        warn.append("tasks.csv: duplicate ids")
    for t in tasks:
        if t.get("goal") not in GOALS:
            warn.append(f"tasks.csv: task {t.get('id')} has unknown goal {t.get('goal')!r}")
        if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", t.get("due", "")):
            warn.append(f"tasks.csv: task {t.get('id')} has bad due date {t.get('due')!r}")

    budget = read_csv("budget.csv")
    total = sum(num(r["planned"]) for r in budget)
    stock = sum(num(r["planned"]) for r in budget if r.get("kind") == "stock")
    reserve = sum(num(r["planned"]) for r in budget if r.get("kind") == "reserve")
    if total and reserve / total < 0.15:
        warn.append(f"budget.csv: reserve is {reserve / total:.1%} of total, below the 15% rule")
    inv = sum(num(r["budget"]) for r in read_csv("inventory_plan.csv"))
    if inv and inv != stock:
        warn.append(f"inventory_plan.csv: sums to {inv:,.0f} but budget.csv stock is {stock:,.0f}")
    shares = sum(num(r["share_pct"]) for r in read_csv("inventory_plan.csv"))
    if shares and shares != 100:
        warn.append(f"inventory_plan.csv: shares sum to {shares}%, not 100%")
    base = sum(num(r["base"]) for r in read_csv("budget_scenarios.csv"))
    if base and base != total:
        warn.append(f"budget_scenarios.csv: base totals {base:,.0f} but budget.csv totals {total:,.0f}")
    launch = sum(num(r["budget"]) for r in read_csv("marketing_calendar.csv") if r.get("phase") == "launch")
    mkt = sum(num(r["planned"]) for r in budget if r.get("category") == "Marketing")
    if launch > mkt:
        warn.append(f"marketing_calendar.csv: launch actions cost {launch:,.0f}, above the {mkt:,.0f} budget")
    return warn


def build() -> None:
    if SITE.exists():
        shutil.rmtree(SITE)
    shutil.copytree(ROOT / "site_src", SITE)
    manifest = {"repo": repo_slug(), "built": git("log", "-1", "--format=%cs"), "csv": [], "docs": [], "updated": {}}
    (SITE / "data").mkdir()
    for p in sorted((ROOT / "data").glob("*.csv")):
        shutil.copy(p, SITE / "data" / p.name)
        manifest["csv"].append(p.name)
        manifest["updated"][f"data/{p.name}"] = git("log", "-1", "--format=%cs", "--", str(p))
    for folder in DOC_FOLDERS:
        (SITE / folder).mkdir()
        for p in sorted((ROOT / folder).glob("*.md")):
            shutil.copy(p, SITE / folder / p.name)
            path = f"{folder}/{p.name}"
            manifest["docs"].append(path)
            manifest["updated"][path] = git("log", "-1", "--format=%cs", "--", str(p))
    manifest["warnings"] = check()
    (SITE / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False))
    print(f"built {SITE}: {len(manifest['csv'])} csv, {len(manifest['docs'])} docs")
    for w in manifest["warnings"]:
        print(f"warning: {w}")


if __name__ == "__main__":
    build()
    if "--serve" in sys.argv:
        import functools
        import http.server

        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(SITE))
        print("http://localhost:8000")
        http.server.ThreadingHTTPServer(("", 8000), handler).serve_forever()
