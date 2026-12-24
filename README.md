# Yuze-Li2026.github.io — Academic Homepage & Extensible CS/AI Portal

[![Live Site](https://img.shields.io/badge/Live%20Site-yuze--li2026.github.io-0f766e.svg)](https://yuze-li2026.github.io/)
[![CI & Deploy](https://github.com/Yuze-Li2026/Yuze-Li2026.github.io/actions/workflows/pages.yml/badge.svg)](https://github.com/Yuze-Li2026/Yuze-Li2026.github.io/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-1b3b6f.svg)](LICENSE)

Standalone personal academic website and unified CS & AI curriculum portal for **Yuze Li** (B.Eng. in Software Engineering, School of Software, Nanchang University) at **https://yuze-li2026.github.io/**.

> *Note on repository roles*: `Yuze-Li2026.github.io` hosts the standalone personal website and acts as the **single source of truth (`data/projects.json`)** for the entire ecosystem, whereas [`Yuze-Li2026`](https://github.com/Yuze-Li2026/Yuze-Li2026) is GitHub's special Profile README repository displayed at `https://github.com/Yuze-Li2026`.

## Zero-Friction Extensibility

All profile details, projects, publications, research/internship experience, honors/awards, and planned tracks live in **`data/projects.json`**. Empty arrays (`publications`, `experience`, `honors`) stay cleanly hidden and automatically render the moment you add entries:

```bash
# Add future honors, experience, or publications via CLI:
python scripts/manage.py add-honor --date "2027-05" --title-en "Award Name" --title-zh "奖项名称"
python scripts/manage.py add-experience --date "2027-07" --title-en "Research Intern" --title-zh "科研实习"
python scripts/manage.py add-publication --date "2027" --title-en "Paper Title" --url "https://arxiv.org/..."

# Validate manifest, avatar, SVG, llms.txt & sitemap.xml:
python scripts/validate.py
```
