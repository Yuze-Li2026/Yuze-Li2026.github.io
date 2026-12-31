#!/usr/bin/env python3
"""Validate the public manifest and synchronize generated static site files."""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
import xml.etree.ElementTree as ET
from render import render_page, https

ROOT = Path(__file__).resolve().parent.parent


def generate_llms(data: dict) -> str:
    p = data["profile"]
    lines = [
        f"# {p['name']} ({p['nameZh']})", "",
        f"> {' '.join(p['bioEn'])}", "",
        f"- Affiliation: {p['affiliationEn']} ({p['degreeEn']})",
        f"- Website: {p['portalUrl']}", f"- GitHub: {p['githubUrl']}",
    ]
    if data.get("projects"):
        lines += ["", "## Selected projects"]
        for item in data["projects"]:
            lines += [
                f"- {item['titleEn']}: {item.get('repo', '')} — {item['summaryEn']}",
                f"  - Contribution: {item['contributionEn']}",
                f"  - Evidence: {item['evidence']}",
            ]
    if data.get("studyBase"):
        lines += ["", "## Open learning resources", "", data["learningDisclosureEn"]]
        if data.get("curriculumUrl"):
            lines += ["", f"Learning path: {data['curriculumUrl']}"]
        for item in data["studyBase"]:
            lines.append(f"- {item['titleEn']}: {item.get('live', '')} | {item.get('repo', '')} — {item['summaryEn']}")
    honors = [h for h in data.get("honors", []) if h.get("publish") is True]
    if honors:
        lines += ["", "## Awards"]
        for h in honors:
            lines.append(f"- {h.get('date', '')}: {h.get('titleEn', '')} — {h.get('detailEn', '')}")
    if data.get("publications"):
        lines += ["", "## Publications"]
        for pub in data["publications"]:
            lines.append(f"- {pub.get('date', '')}: {pub.get('titleEn', '')}")
    return "\n".join(lines) + "\n"


def generate_sitemap(data: dict) -> str:
    # Learning repositories maintain their own pages; this sitemap covers this homepage.
    root = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for page in (data["profile"]["portalUrl"], data["profile"]["portalUrl"] + "zh.html"):
        url = ET.SubElement(root, "url")
        ET.SubElement(url, "loc").text = page
    ET.indent(root, space="  ")
    return '<?xml version="1.0" encoding="UTF-8"?>\n' + ET.tostring(root, encoding="unicode") + "\n"


def validate_manifest(data: dict) -> None:
    def require(obj, keys, context):
        for key in keys:
            if not isinstance(obj.get(key), str) or not obj[key].strip():
                raise ValueError(f"Missing nonempty {key} in {context}")

    def asset(value):
        path = (ROOT / value).resolve()
        if not path.is_relative_to(ROOT) or not path.is_file():
            raise ValueError(f"Missing or invalid local asset: {value}")

    p = data["profile"]
    require(p, ("name", "nameZh", "avatar", "affiliationEn", "affiliationZh", "degreeEn", "degreeZh", "portalUrl", "githubUrl"), "profile")
    for key in ("portalUrl", "githubUrl"):
        https(p[key])
    asset(p["avatar"])
    for lang in ("En", "Zh"):
        if not isinstance(p.get("bio" + lang), list) or not all(isinstance(x, str) and x.strip() for x in p["bio" + lang]):
            raise ValueError(f"Invalid bio{lang}")
        require(data, ("learningDisclosure" + lang,), "learning disclosure")
    for key in ("projects", "studyBase", "education", "writing", "publications", "experience", "honors"):
        if not isinstance(data.get(key), list):
            raise ValueError(f"{key} must be a list")
    for item in data["education"]:
        require(item, ("schoolEn", "schoolZh", "detailEn", "detailZh", "periodEn", "periodZh"), "education")
    ids = set()
    for key in ("projects", "studyBase"):
        for item in data[key]:
            require(item, ("id", "titleEn", "titleZh", "summaryEn", "summaryZh"), key)
            if item["id"] in ids:
                raise ValueError(f"Duplicate entry ID: {item['id']}")
            ids.add(item["id"])
            if key == "projects":
                require(item, ("evidence", "contributionEn", "contributionZh"), "personal project")
                https(item["evidence"])
            elif not item.get("repo"):
                raise ValueError("Learning resources require a source repository")
            if item.get("preview"):
                asset(item["preview"])
            for link in ("repo", "live"):
                if item.get(link):
                    https(item[link])
    for key in ("publications", "experience", "writing", "honors"):
        for item in data[key]:
            require(item, ("titleEn", "titleZh"), key)
            if item.get("url"):
                https(item["url"])
    if data.get("curriculumUrl"):
        https(data["curriculumUrl"])
    ET.parse(ROOT / "favicon.svg")
    if not (ROOT / "styles.css").is_file():
        raise ValueError("Missing stylesheet")


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate and regenerate the academic homepage")
    parser.add_argument("--check", action="store_true", help="Fail on stale generated files")
    args = parser.parse_args()
    data = json.loads((ROOT / "data" / "projects.json").read_text(encoding="utf-8"))
    validate_manifest(data)
    expected = {"index.html": render_page(data), "zh.html": render_page(data, zh=True), "llms.txt": generate_llms(data), "sitemap.xml": generate_sitemap(data)}
    for filename, content in expected.items():
        path = ROOT / filename
        if args.check:
            if not path.exists() or path.read_text(encoding="utf-8") != content:
                print(f"[ERROR] {filename} is stale. Run: python scripts/validate.py", file=sys.stderr)
                return 1
        else:
            path.write_text(content, encoding="utf-8", newline="\n")
    print("[OK] Manifest and generated homepage validated")
    return 0


if __name__ == "__main__":
    sys.exit(main())
