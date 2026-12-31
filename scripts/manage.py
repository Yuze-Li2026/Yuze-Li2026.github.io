#!/usr/bin/env python3
"""CLI helper to extend data/projects.json without editing HTML or CSS.

Examples:
  python scripts/manage.py list
  python scripts/manage.py add-project --id my-tool --title-en "My Tool" --title-zh "我的工具" --summary-en "..." --summary-zh "..." --repo "https://github.com/Yuze-Li2026/my-tool" --evidence "https://..." --contribution-en "..." --contribution-zh "..."
  python scripts/manage.py add-study --id csapp-notes --title-en "CSAPP Notes" --title-zh "CSAPP 笔记" --summary-en "..." --summary-zh "..." --repo "https://..."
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
from validate import validate_manifest

ROOT = Path(__file__).resolve().parent.parent
MANIFEST = ROOT / "data" / "projects.json"


def save_and_validate(data: dict) -> None:
    validate_manifest(data)
    MANIFEST.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    subprocess.run([sys.executable, str(ROOT / "scripts" / "validate.py")], check=True)


def append_cv(section: str, args: argparse.Namespace) -> None:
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
    if section == "honors":
        item["publish"] = args.publish
    data.setdefault(section, []).insert(0, item)
    save_and_validate(data)
    print(f"[manage] Added entry to '{section}' and re-synced llms.txt & sitemap.xml")


def append_entry(section: str, args: argparse.Namespace) -> None:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    items = data.setdefault(section, [])
    order = max((x.get("order", 0) for x in data.get("studyBase", []) + data.get("projects", [])), default=0) + 1
    item = {
        "id": args.id,
        "order": order,
        "category": args.category,
        "symbol": args.symbol,
        "shortTitle": args.short_title or args.title_en,
        "subTitle": args.sub_title or args.category,
        "metricShort": args.metric,
        "accent": args.accent,
        "titleEn": args.title_en,
        "titleZh": args.title_zh or args.title_en,
        "repo": args.repo,
        "live": args.live,
        "liveLabelEn": args.live_label_en,
        "liveLabelZh": args.live_label_zh,
        "summaryEn": args.summary_en,
        "summaryZh": args.summary_zh or args.summary_en,
    }
    if getattr(args, "preview", ""):
        item["preview"] = args.preview
    if section == "projects":
        item.update(evidence=args.evidence, contributionEn=args.contribution_en, contributionZh=args.contribution_zh)
    items.append(item)
    save_and_validate(data)
    print(f"[manage] Added '{args.id}' to '{section}' and re-synced llms.txt & sitemap.xml")


def list_entries() -> None:
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    for key in ("projects", "studyBase", "publications", "experience", "writing", "honors"):
        arr = data.get(key, [])
        print(f"{key} ({len(arr)}):")
        for item in arr:
            label = item.get("id") or item.get("date") or "-"
            print(f"  - [{label}] {item.get('titleEn', '')}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Manage entries in data/projects.json")
    sub = parser.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list", help="List all sections and entries")

    for cmd, section in (("add-project", "projects"), ("add-study", "studyBase")):
        p = sub.add_parser(cmd, help=f"Add an entry to {section}")
        p.add_argument("--id", required=True)
        p.add_argument("--title-en", required=True)
        p.add_argument("--title-zh", default="")
        p.add_argument("--summary-en", required=True)
        p.add_argument("--summary-zh", default="")
        p.add_argument("--repo", default="")
        p.add_argument("--live", default="")
        p.add_argument("--live-label-en", default="Live")
        p.add_argument("--live-label-zh", default="在线")
        p.add_argument("--category", default="systems")
        p.add_argument("--symbol", default="λ")
        p.add_argument("--short-title", default="")
        p.add_argument("--sub-title", default="")
        p.add_argument("--metric", default="")
        p.add_argument("--accent", default="#1b3b6f")
        p.add_argument("--preview", default="")
        if section == "projects":
            p.add_argument("--evidence", required=True, help="Public reproducible results or report")
            p.add_argument("--contribution-en", required=True)
            p.add_argument("--contribution-zh", required=True)
        p.set_defaults(handler=lambda a, s=section: append_entry(s, a))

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
            p.add_argument("--publish", action="store_true", help="Publish only after confirming the factual record")
        p.set_defaults(handler=lambda a, s=section: append_cv(s, a))

    args = parser.parse_args()
    if args.cmd == "list":
        list_entries()
    else:
        args.handler(args)
    return 0


if __name__ == "__main__":
    sys.exit(main())
