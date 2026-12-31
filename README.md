# Academic homepage

Public homepage: [yuze-li2026.github.io](https://yuze-li2026.github.io/)

The site restores the original bilingual dossier and screenshot-based learning collection. Its static HTML shells use the original JavaScript renderer, theme controls and typography. It has no analytics. The default language is English; `zh.html` is the Chinese page, with language-specific metadata. The legacy `#zh` link still works. The public learning resources are explicitly AI-assisted and separate from personal projects or original research.

## Maintenance

Edit the public `data/projects.json`, then regenerate and validate the entry pages:

```bash
python scripts/validate.py
python scripts/validate.py --check
python scripts/test_site.py
# If an installed Chromium-compatible browser is available:
node scripts/capture_site.mjs _site/index.html site-preview # after staging the Pages bundle
python -m http.server 8000
```

Open `http://localhost:8000/` in a browser to review the layout. The generator produces `index.html`, `zh.html`, `llms.txt` and `sitemap.xml`; do not edit generated files independently. GitHub Pages deploys only the rendered site and required assets; only the public learning manifest, avatar and five learning-preview images are staged; no certificates or private contacts are deployed.

## Publication policy

- **Learning resources:** cite primary references in the repositories, disclose AI assistance, and describe actual content rather than personal mastery.
- **Personal projects:** add only verifiable work; require a description of the owner's contribution in both languages and a public results/evidence URL. Empty sections are omitted rather than promoted as placeholders.
- **Research and honors:** add only after confirming the underlying record, dates, role and permission to publish. Unconfirmed honor records and unnecessary certificate scans are not included in the current public tree or deployment. Git history is not rewritten.
- **Contact:** surface only an already-public, owner-approved contact method. Do not add private identifiers or certificate scans to the deployment.

`scripts/manage.py` provides optional CLI helpers; `scripts/manage.py add-project --help` lists the required evidence and contribution fields.
