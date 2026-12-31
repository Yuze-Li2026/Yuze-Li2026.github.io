#!/usr/bin/env python3
"""Validate the restored original homepage shell and safe public manifest."""
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
data = json.loads((ROOT / "data/projects.json").read_text(encoding="utf-8"))
for lang, path in [("en","index.html"),("zh","zh.html")]:
    html = (ROOT / path).read_text(encoding="utf-8")
    assert f'<html lang="{lang}"' in html
    assert 'app.js?v=24' in html and 'styles.css?v=24' in html
    assert 'id="root"' in html and 'id="theme-btn"' in html
    assert 'id="lang-btn"' in html
assert data["profile"].get("contacts", {}) == {}, "Do not publish private contact data"
assert not data.get("honors"), "No unverified or sensitive award data"
assert data.get("curriculumUrl", "").startswith("https://github.com/")
assert "AI-assisted" in data["learningDisclosureEn"] and "AI" in data["learningDisclosureZh"]
assert len(data["studyBase"]) == 5
assert all((ROOT / item["preview"]).is_file() for item in data["studyBase"])
print("[OK] Original entry shells, public manifest, language and preview assets")
