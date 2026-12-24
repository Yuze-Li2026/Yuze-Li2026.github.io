#!/usr/bin/env python3
"""Validate data/projects.json, check SVG/HTML integrity, and sync llms.txt & sitemap.xml."""
from __future__ import annotations

import argparse
import json
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def generate_llms(data: dict) -> str:
    p = data["profile"]
    lines = [
        f"# {p['name']} ({p['handle']}) — Open-Source CS & Machine Learning Curriculum Hub",
        "",
        f"> {p['bioEn']}",
        "",
        f"- Portal: {p['portalUrl']}",
        f"- GitHub Profile: {p['githubUrl']}",
        "",
        "## Live Interactive Projects",
    ]
    for item in data["projects"]:
        lines.append(f"- [{item['stage']}] {item['titleEn']}: Live={item['live']} | Repo={item['repo']} — {item['summaryEn']}")
    lines += ["", "## Planned Future Tracks"]
    for tr in data.get("plannedTracks", []):
        lines.append(f"- {tr['titleEn']}: {tr['descEn']}")
    return "\n".join(lines) + "\n"


def generate_sitemap(data: dict) -> str:
    urls = [data["profile"]["portalUrl"]] + [item["live"] for item in data["projects"]]
    body = "\n".join(f"  <url><loc>{u}</loc></url>" for u in urls)
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        f"{body}\n"
        "</urlset>\n"
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate & sync Yuze-Li2026.github.io portal")
    parser.add_argument("--check", action="store_true", help="Fail if llms.txt or sitemap.xml is out of sync")
    args = parser.parse_args()

    data = json.loads((ROOT / "data" / "projects.json").read_text(encoding="utf-8"))
    projects = data.get("projects", [])
    assert len(projects) >= 5, f"Expected >= 5 projects, found {len(projects)}"

    ids = set()
    for pr in projects:
        for req in ("id", "order", "stage", "category", "symbol", "titleEn", "titleZh", "repo", "live", "summaryEn", "summaryZh"):
            assert pr.get(req), f"Project missing required field '{req}': {pr}"
        assert pr["id"] not in ids, f"Duplicate project id: {pr['id']}"
        ids.add(pr["id"])
        assert pr["repo"].startswith("https://github.com/"), f"Bad repo URL: {pr['repo']}"
        assert pr["live"].startswith("https://"), f"Bad live URL: {pr['live']}"

    ET.parse(ROOT / "favicon.svg")
    assert (ROOT / "index.html").exists() and (ROOT / "app.js").exists() and (ROOT / "styles.css").exists()

    llms_expected = generate_llms(data)
    sitemap_expected = generate_sitemap(data)

    llms_path = ROOT / "llms.txt"
    sitemap_path = ROOT / "sitemap.xml"

    if args.check:
        if not llms_path.exists() or llms_path.read_text(encoding="utf-8") != llms_expected:
            print("[ERROR] llms.txt is out of sync with data/projects.json. Run: python scripts/validate.py", file=sys.stderr)
            return 1
        if not sitemap_path.exists() or sitemap_path.read_text(encoding="utf-8") != sitemap_expected:
            print("[ERROR] sitemap.xml is out of sync with data/projects.json. Run: python scripts/validate.py", file=sys.stderr)
            return 1
    else:
        llms_path.write_text(llms_expected, encoding="utf-8")
        sitemap_path.write_text(sitemap_expected, encoding="utf-8")

    print(f"[OK] Validated {len(projects)} projects, favicon.svg, llms.txt, and sitemap.xml")
    return 0


if __name__ == "__main__":
    sys.exit(main())
