#!/usr/bin/env python3
"""CLI helper to extend data/projects.json without editing HTML or CSS.

Examples:
  python scripts/manage.py add-writing --date "2027.01" --title-en "Notes on Matrix Calculus" --url "https://..."
  python scripts/manage.py add-honor --date "2027.05" --title-en "National Scholarship" --title-zh "国家奖学金"
  python scripts/manage.py add-experience --date "2027.07" --title-en "Research Intern" --title-zh "科研实习"
  python scripts/manage.py add-publication --date "2027" --title-en "Paper Title" --url "https://arxiv.org/abs/..."
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "data" / "projects.json"


def append_record(section: str, args: argparse.Namespace) -> None:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    item = {
        "date": args.date,
        "titleEn": args.title_en,
        "titleZh": args.title_zh or args.title_en,
        "detailEn": args.detail_en,
        "detailZh": args.detail_zh or args.detail_en,
    }
    if args.url:
        item["url"] = args.url
    if getattr(args, "certificate", ""):
        item["certificate"] = args.certificate
    data.setdefault(section, []).insert(0, item)
    MANIFEST.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    subprocess.run([sys.executable, str(ROOT / "scripts" / "validate.py")], check=True)
    print(f"[manage] Added entry to '{section}' and re-synced llms.txt & sitemap.xml")


def main() -> int:
    parser = argparse.ArgumentParser(description="Manage entries in data/projects.json")
    sub = parser.add_subparsers(dest="cmd", required=True)
    for cmd, section in (
        ("add-writing", "writing"),
        ("add-honor", "honors"),
        ("add-experience", "experience"),
        ("add-publication", "publications"),
    ):
        p = sub.add_parser(cmd, help=f"Add an entry to {section}")
        p.add_argument("--date", required=True)
        p.add_argument("--title-en", required=True)
        p.add_argument("--title-zh", default="")
        p.add_argument("--detail-en", default="")
        p.add_argument("--detail-zh", default="")
        p.add_argument("--url", default="")
        if section == "honors":
            p.add_argument("--certificate", default="")
        p.set_defaults(section=section)

    args = parser.parse_args()
    append_record(args.section, args)
    return 0


if __name__ == "__main__":
    sys.exit(main())
