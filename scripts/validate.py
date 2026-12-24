#!/usr/bin/env python3
"""Validate data/projects.json, referenced images, SVG/HTML assets, and sync llms.txt & sitemap.xml."""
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
        f"# {p['name']} ({p['nameZh']})",
        "",
        f"> {' '.join(p['bioEn'])}",
        "",
        f"- Affiliation: {p['affiliationEn']} ({p['degreeEn']})",
        f"- Website: {p['portalUrl']}",
        f"- GitHub: {p['githubUrl']}",
        "",
        "## Selected Projects",
    ]
    for item in data["projects"]:
        lines.append(f"- {item['titleEn']}: {item['live']} | {item['repo']} — {item['summaryEn']}")
    if data.get("honors"):
        lines += ["", "## Awards"]
        for h in data["honors"]:
            lines.append(f"- {h.get('date', '')}: {h.get('titleEn', '')} — {h.get('detailEn', '')}")
    if data.get("publications"):
        lines += ["", "## Publications"]
        for pub in data["publications"]:
            lines.append(f"- {pub.get('date', '')}: {pub.get('titleEn', '')}")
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
    parser = argparse.ArgumentParser(description="Validate & sync Yuze-Li2026.github.io")
    parser.add_argument("--check", action="store_true", help="Fail if llms.txt or sitemap.xml is out of sync")
    args = parser.parse_args()

    data = json.loads((ROOT / "data" / "projects.json").read_text(encoding="utf-8"))
    projects = data.get("projects", [])
    assert len(projects) >= 5, f"Expected >= 5 projects, found {len(projects)}"

    avatar_rel = data["profile"].get("avatar", "").lstrip("./")
    assert avatar_rel and (ROOT / avatar_rel).exists(), f"Missing avatar asset: {avatar_rel}"

    for h in data.get("honors", []):
        cert = h.get("certificate", "").lstrip("./")
        if cert:
            assert (ROOT / cert).exists(), f"Missing certificate asset: {cert}"

    for key in ("writing", "publications", "experience", "honors"):
        assert isinstance(data.get(key, []), list), f"'{key}' must be a JSON array"

    ids = set()
    for pr in projects:
        for req in ("id", "titleEn", "titleZh", "repo", "live", "summaryEn", "summaryZh"):
            assert pr.get(req), f"Project missing required field '{req}': {pr}"
        assert pr["id"] not in ids, f"Duplicate project id: {pr['id']}"
        ids.add(pr["id"])

    ET.parse(ROOT / "favicon.svg")
    assert (ROOT / "index.html").exists() and (ROOT / "app.js").exists() and (ROOT / "styles.css").exists()

    llms_expected = generate_llms(data)
    sitemap_expected = generate_sitemap(data)

    llms_path = ROOT / "llms.txt"
    sitemap_path = ROOT / "sitemap.xml"

    if args.check:
        if not llms_path.exists() or llms_path.read_text(encoding="utf-8") != llms_expected:
            print("[ERROR] llms.txt out of sync. Run: python scripts/validate.py", file=sys.stderr)
            return 1
        if not sitemap_path.exists() or sitemap_path.read_text(encoding="utf-8") != sitemap_expected:
            print("[ERROR] sitemap.xml out of sync. Run: python scripts/validate.py", file=sys.stderr)
            return 1
    else:
        llms_path.write_text(llms_expected, encoding="utf-8", newline="\n")
        sitemap_path.write_text(sitemap_expected, encoding="utf-8", newline="\n")

    print(f"[OK] Validated {len(projects)} projects, avatar, certificates, favicon.svg, llms.txt & sitemap.xml")
    return 0


if __name__ == "__main__":
    sys.exit(main())
