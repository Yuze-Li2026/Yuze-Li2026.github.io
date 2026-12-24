# Yuze-Li2026.github.io — Open-Source CS & AI Curriculum Portal

[![Live Portal](https://img.shields.io/badge/Live%20Portal-yuze--li2026.github.io-0f766e.svg)](https://yuze-li2026.github.io/)
[![CI](https://github.com/Yuze-Li2026/Yuze-Li2026.github.io/actions/workflows/pages.yml/badge.svg)](https://github.com/Yuze-Li2026/Yuze-Li2026.github.io/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1b3b6f.svg)](LICENSE)

Data-driven personal academic portfolio & CS/AI open-source learning hub at **https://yuze-li2026.github.io/**.

## Zero-Friction Extensibility

All projects, curriculum dependency edges, metrics, and planned tracks live in a single manifest: **`data/projects.json`**.

To add a new open-source CS/AI repository in the future:
1. Append one entry to `data/projects.json`.
2. Run `python scripts/validate.py` (auto-syncs `llms.txt` and `sitemap.xml` and validates schema).
3. Push to `main` — GitHub Actions validates and deploys to `https://yuze-li2026.github.io/`.
