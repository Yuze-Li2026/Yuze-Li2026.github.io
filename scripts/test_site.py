#!/usr/bin/env python3
"""Smoke-test the generated entry point; optional installed Chromium visual-layout checks."""
import argparse
from html.parser import HTMLParser
from pathlib import Path
import shutil
import subprocess
import tempfile
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent


class SiteParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.links = []
        self.languages = set()
        self.scripts = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            assert attrs["id"] not in self.ids, f"Duplicate ID: {attrs['id']}"
            self.ids.add(attrs["id"])
        if "lang" in attrs:
            self.languages.add(attrs["lang"])
        if tag == "a":
            self.links.append(attrs["href"])
        if tag == "script":
            self.scripts.append(attrs.get("type"))


def static_check(html):
    parser = SiteParser()
    parser.feed(html)
    assert {"en", "zh"} <= parser.ids and {"en", "zh"} <= parser.languages
    assert parser.scripts == ["application/ld+json"], "Homepage must not require client scripts"
    assert "AI-assisted educational resources" in html
    assert "AI 辅助建设的学习资料" in html
    assert "Coming soon" not in html and "暂无，持续积累中" not in html
    for href in parser.links:
        if href.startswith("#"):
            assert href[1:] in parser.ids, f"Broken anchor: {href}"
        elif href in {"./index.html", "./zh.html"}:
            assert (ROOT / href).is_file(), f"Missing language page: {href}"
        else:
            assert urlsplit(href).scheme == "https", f"Unsafe navigation: {href}"
    for name in ("discrete-mathematics", "linear-algebra-map", "algorithm-atlas", "stat-learning-numpy", "machine-learning-dojo"):
        assert f"https://github.com/Yuze-Li2026/{name}" in parser.links
    zh_html = (ROOT / "zh.html").read_text(encoding="utf-8")
    zh_page = SiteParser()
    zh_page.feed(zh_html)
    assert '<html lang="zh">' in zh_html and "<title>李煜泽 | 软件工程</title>" in zh_html
    assert "zh" in zh_page.ids and "./index.html" in zh_page.links and "en" not in zh_page.ids
    assert "./zh.html" in parser.links
    print("[OK] Semantic entry point, standalone Chinese page, legacy language anchor, disclosure and learning links")


BROWSER_TEST = """<script>
(function() {
  const visible = x => getComputedStyle(document.getElementById(x)).display !== 'none';
  const check = (x, msg) => { if (!x) throw new Error(msg); };
  let result = document.createElement('p');
  result.id = 'test-result';
  try {
    check(visible('en') && !visible('zh'), 'Default language');
    location.hash = 'zh';
    check(visible('zh') && !visible('en'), 'Chinese switch');
    location.hash = 'en';
    check(visible('en') && !visible('zh'), 'English switch');
    check(document.documentElement.scrollWidth <= innerWidth, 'Horizontal overflow');
    check(document.querySelector('#en main').getBoundingClientRect().width > 0, 'Main content geometry');
    result.textContent = 'SITE_BROWSER_PASS';
  } catch (error) { result.textContent = 'SITE_BROWSER_FAIL: ' + error.message; }
  document.body.appendChild(result);
})();
</script>"""


def browser_check(html):
    binary = next((shutil.which(n) for n in ("google-chrome", "chromium", "chromium-browser") if shutil.which(n)), None)
    if not binary:
        raise RuntimeError("Installed Chromium-compatible browser required for --browser")
    with tempfile.TemporaryDirectory(prefix="homepage-smoke-") as temp:
        root = Path(temp)
        (root / "index.html").write_text(html.replace("</body>", BROWSER_TEST + "</body>"), encoding="utf-8")
        shutil.copyfile(ROOT / "styles.css", root / "styles.css")
        shutil.copyfile(ROOT / "favicon.svg", root / "favicon.svg")
        (root / "assets").mkdir()
        shutil.copyfile(ROOT / "assets" / "avatar.jpg", root / "assets" / "avatar.jpg")
        for width in (450, 1280):
            run = subprocess.run([
                binary, "--headless", "--disable-gpu", "--disable-dev-shm-usage",
                "--disable-background-networking", "--no-first-run", "--no-default-browser-check",
                "--no-sandbox", f"--user-data-dir={root / ('browser-' + str(width))}",
                f"--window-size={width},900", "--dump-dom", (root / "index.html").as_uri(),
            ], capture_output=True, text=True, timeout=60, check=True)
            assert '<p id="test-result">SITE_BROWSER_PASS</p>' in run.stdout, run.stdout[-1500:]
        print("[OK] Headless Chromium language switching, layout and overflow checks")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--browser", action="store_true")
    args = parser.parse_args()
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    static_check(html)
    if args.browser:
        browser_check(html)
