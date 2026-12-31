"""Build the bilingual, no-JavaScript homepage from the public manifest."""
from html import escape
import json
from urllib.parse import urlsplit


def e(value):
    return escape(str(value or ""), quote=True)


def https(value):
    parts = urlsplit(value)
    if parts.scheme != "https" or not parts.hostname or parts.username or parts.password:
        raise ValueError(f"Expected a public HTTPS link: {value}")
    return e(value)


def a(url, label):
    return f'<a href="{https(url)}">{e(label)}</a>'


def render_entries(entries, suffix, *, projects=False, learning=False):
    rows = []
    categories = {
        "math": ("Mathematical foundations", "数学基础"),
        "algorithms": ("Algorithms", "算法"),
        "ml": ("Machine learning", "机器学习"),
    }
    zh = suffix == "Zh"
    for i, item in enumerate(sorted(entries, key=lambda x: x.get("order", 0)), 1):
        links = []
        if item.get("repo"):
            links.append(a(item["repo"], "Repository" if not zh else "仓库"))
        if item.get("live"):
            links.append(a(item["live"], "Open resource ↗" if not zh else "在线阅读 ↗"))
        if projects:
            links.append(a(item["evidence"], "Results / evidence" if not zh else "结果 / 依据"))
        title = e(item["title" + suffix])
        summary = e(item["summary" + suffix])
        contribution = ""
        if projects:
            label = "Contribution" if not zh else "个人贡献"
            contribution = f'<p class="muted"><strong>{label}:</strong> {e(item["contribution" + suffix])}</p>'
        if learning:
            cat = categories.get(item.get("category"), ("Learning resource", "学习资源"))[int(zh)]
            rows.append(f'<li class="resource"><div class="resource-top"><span class="resource-index">{i:02d}</span><span class="category">{e(cat)}</span></div><h3>{title}</h3><p>{summary}</p><p class="resource-links">{"".join(links)}</p></li>')
        else:
            rows.append(f'<li><h3>{title}</h3><p>{summary}</p>{contribution}<p class="links">{" · ".join(links)}</p></li>')
    return ('<ul class="resource-grid">' if learning else '<ul class="entries">') + "\n".join(rows) + "</ul>"


def render_cv(entries, suffix):
    rows = []
    for item in entries:
        title = item.get("title" + suffix, "")
        detail = item.get("detail" + suffix, "")
        heading = a(item["url"], title) if item.get("url") else e(title)
        rows.append(f'<li><p class="muted">{e(item.get("date", ""))}</p><h3>{heading}</h3><p>{e(detail)}</p></li>')
    return '<ul class="entries">' + "".join(rows) + "</ul>"


def section(heading, content):
    return f'<section class="detail-section"><h2>{e(heading)}</h2>{content}</section>'


def render_language(data, zh=False):
    s = "Zh" if zh else "En"
    p = data["profile"]
    name = p["nameZh"] if zh else p["name"]
    alt = p["name"] if zh else p["nameZh"]
    labels = {
        "study": "开放学习资源" if zh else "Open learning resources",
        "projects": "个人作品" if zh else "Selected projects",
        "publications": "发表与报告" if zh else "Publications",
        "experience": "科研与实习" if zh else "Experience",
        "writing": "随笔" if zh else "Writing",
        "honors": "获奖经历" if zh else "Awards",
    }
    lang = "zh" if zh else "en"
    other_lang = "en" if zh else "zh"
    other_name = "English" if zh else "中文"
    here_name = "中文" if zh else "EN"
    edu = data["education"][0] if data.get("education") else None
    path_url = data.get("curriculumUrl")
    nav_link = a(path_url, "学习路径" if zh else "Learning path") if path_url else ""
    affiliation = p["affiliation" + s]
    role = "软件工程本科生" if zh else "Software Engineering Undergraduate"
    cohort = "2025 级" if zh else "2025 cohort"
    interests = p.get("interests" + s, [])
    tags = "".join(f"<li>{e(item)}</li>" for item in interests)
    if zh:
        introduction = " ".join(p["bio" + s])
        cta = "查看完整学习路径"
        nav_label = "主导航"
        interest_label = "学习方向"
        resource_label = "学习资料"
        resource_intro = "从数学与算法基础，到统计学习和模型实现。"
    else:
        introduction = " ".join(p["bio" + s])
        cta = "Explore the learning path"
        nav_label = "Primary navigation"
        interest_label = "Academic interests"
        resource_label = "Study collection"
        resource_intro = "From mathematical and algorithmic foundations to statistical learning and model implementation."
    cta_link = f'<a class="primary-link" href="{https(path_url)}">{e(cta)} <span aria-hidden="true">↗</span></a>' if path_url else ""
    body = [
        f'<div id="{lang}" class="language" lang="{lang}" tabindex="-1">',
        '<header class="site-header">',
        f'<a class="wordmark" href="#{lang}" aria-label="{e(name)}"><span class="wordmark-mark" aria-hidden="true">YL</span><span>{e(name)}</span></a>',
        f'<nav aria-label="{nav_label}">{nav_link}{a(p["githubUrl"], "GitHub")}<div class="language-switch"><span aria-current="page">{here_name}</span><a href="{ "./index.html" if zh else "./zh.html" }" lang="{other_lang}">{other_name}</a></div></nav>',
        '</header>',
        '<main>',
        '<section class="hero" aria-label="' + ("个人简介" if zh else "Profile") + '">',
        '<div class="hero-copy">',
        f'<p class="eyebrow">{e(cohort)} <span aria-hidden="true">/</span> {e(role)}</p>',
        f'<h1>{e(name)} <span class="alternate" lang="{other_lang}">{e(alt)}</span></h1>',
        f'<p class="affiliation">{e(affiliation)}</p>',
        f'<p class="introduction">{e(introduction)}</p>',
        f'<div class="interest-block"><h2>{interest_label}</h2><ul class="interests">{tags}</ul></div>',
        f'<div class="hero-actions">{cta_link}<a class="secondary-link" href="{https(p["githubUrl"])}">GitHub <span aria-hidden="true">↗</span></a></div>',
        '</div>',
        f'<figure class="portrait"><img src="{e(p["avatar"])}" alt="{e(name)}" width="204" height="246"><figcaption>{e(name)} <span>·</span> {e(edu["school" + s] if edu else affiliation)}</figcaption></figure>',
        '</section>',
    ]
    if data.get("projects"):
        body.append(section(labels["projects"], render_entries(data["projects"], s, projects=True)))
    for key in ("publications", "experience"):
        if data.get(key):
            body.append(section(labels[key], render_cv(data[key], s)))
    if data.get("studyBase"):
        body += [
            '<section class="study-section">',
            f'<div class="section-intro"><div><p class="eyebrow">{resource_label}</p><h2>{labels["study"]}</h2><p>{resource_intro}</p></div>',
            f'<a class="section-link" href="{https(path_url)}">{"完整路线" if zh else "Full curriculum"} ↗</a></div>' if path_url else '</div>',
            render_entries(data["studyBase"], s, learning=True),
            f'<p class="provenance"><strong>{"资料说明" if zh else "Provenance"}.</strong> {e(data["learningDisclosure" + s])}</p>',
            '</section>',
        ]
    if data.get("writing"):
        body.append(section(labels["writing"], render_cv(data["writing"], s)))
    honors = [h for h in data.get("honors", []) if h.get("publish") is True]
    if honors:
        body.append(section(labels["honors"], render_cv(honors, s)))
    body.append("</main>")
    source_url = p["githubUrl"] + "/Yuze-Li2026.github.io"
    body.append(f'<footer><span>{e(name)} <span class="footer-divider">/</span> {e(edu["school" + s] if edu else affiliation)}</span><span>{a(source_url, "网页源码" if zh else "Website source")}</span></footer></div>')
    return "\n".join(body)


def render_page(data, *, zh=False):
    p = data["profile"]
    description = "李煜泽，南昌大学软件工程本科生，关注机器学习系统、算法与计算机科学数学基础。" if zh else "Yuze Li | Software engineering undergraduate at Nanchang University; interests in machine learning systems and computing foundations."
    title = f'{p["nameZh"]} | 软件工程' if zh else f'{p["name"]} | Software Engineering'
    language = "zh" if zh else "en"
    canonical = p["portalUrl"] + "zh.html" if zh else p["portalUrl"]
    content = render_language(data, zh=True) if zh else render_language(data, zh=True) + "\n" + render_language(data)
    structured = json.dumps({
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        "url": canonical,
        "mainEntity": {
            "@type": "Person", "name": p["name"], "alternateName": p["nameZh"],
            "affiliation": {"@type": "CollegeOrUniversity", "name": "Nanchang University"},
            "sameAs": [p["githubUrl"]],
        },
    }, ensure_ascii=False).replace("<", "\\u003c")
    return f"""<!doctype html>
<html lang="{language}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{e(title)}</title>
  <meta name="description" content="{e(description)}">
  <meta property="og:type" content="profile">
  <meta property="og:title" content="{e(title)}">
  <meta property="og:description" content="{e(description)}">
  <meta property="og:url" content="{https(canonical)}">
  <link rel="canonical" href="{https(canonical)}">
  <link rel="alternate" hreflang="en" href="{https(p["portalUrl"])}">
  <link rel="alternate" hreflang="zh" href="{https(p["portalUrl"] + "zh.html")}">
  <link rel="icon" type="image/svg+xml" href="./favicon.svg">
  <link rel="stylesheet" href="./styles.css?v=22">
  <script type="application/ld+json">{structured}</script>
</head>
<body>
<div class="page">
{content}
</div>
</body>
</html>
"""
