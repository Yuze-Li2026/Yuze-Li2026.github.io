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


def render_entries(entries, suffix, *, projects=False):
    rows = []
    for item in sorted(entries, key=lambda x: x.get("order", 0)):
        links = []
        if item.get("repo"):
            links.append(a(item["repo"], "Repository" if suffix == "En" else "仓库"))
        if item.get("live"):
            links.append(a(item["live"], "Read online" if suffix == "En" else "在线阅读"))
        if projects:
            links.append(a(item["evidence"], "Results / evidence" if suffix == "En" else "结果 / 依据"))
        title = e(item["title" + suffix])
        summary = e(item["summary" + suffix])
        contribution = ""
        if projects:
            label = "Contribution" if suffix == "En" else "个人贡献"
            contribution = f'<p class="muted"><strong>{label}:</strong> {e(item["contribution" + suffix])}</p>'
        rows.append(f'<li><h3>{title}</h3><p>{summary}</p>{contribution}<p class="links">{" · ".join(links)}</p></li>')
    return '<ul class="entries">' + "".join(rows) + "</ul>"


def render_cv(entries, suffix):
    rows = []
    for item in entries:
        title = item.get("title" + suffix, "")
        detail = item.get("detail" + suffix, "")
        heading = a(item["url"], title) if item.get("url") else e(title)
        rows.append(f'<li><p class="muted">{e(item.get("date", ""))}</p><h3>{heading}</h3><p>{e(detail)}</p></li>')
    return '<ul class="entries">' + "".join(rows) + "</ul>"


def section(heading, content):
    return f'<section><h2>{e(heading)}</h2>{content}</section>'


def render_language(data, zh=False):
    s = "Zh" if zh else "En"
    p = data["profile"]
    name = p["nameZh"] if zh else p["name"]
    alt = p["name"] if zh else p["nameZh"]
    tagline = "软件工程本科生" if zh else "Software Engineering Undergraduate"
    labels = {
        "education": "教育背景" if zh else "Education",
        "study": "开放学习资源" if zh else "Open learning resources",
        "projects": "个人作品" if zh else "Selected projects",
        "publications": "发表与报告" if zh else "Publications",
        "experience": "科研与实习" if zh else "Experience",
        "writing": "随笔" if zh else "Writing",
        "honors": "获奖经历" if zh else "Awards",
    }
    lang = "zh" if zh else "en"
    other = '<a href="#en" lang="en">English</a>' if zh else '<a href="#zh" lang="zh">中文</a>'
    links = [a(p["githubUrl"], "GitHub")]
    contacts = p.get("contacts", {})
    email = contacts.get("emailPrimary", "")
    if email:
        if email.count("@") != 1 or any(ch.isspace() for ch in email):
            raise ValueError("Invalid public contact email")
        links.append(f'<a href="mailto:{e(email)}">{"邮箱" if zh else "Email"}</a>')
    about = "".join(f"<p>{e(x)}</p>" for x in p["bio" + s])
    edu = "".join(f'<li><h3>{e(x["school" + s])}</h3><p>{e(x["detail" + s])}</p><p class="muted">{e(x["period" + s])}</p></li>' for x in data["education"])
    body = [
        f'<div id="{lang}" class="language" lang="{lang}" tabindex="-1">',
        f'<header class="top"><nav aria-label="{ "语言" if zh else "Language"}">{other}</nav><div class="identity"><img src="{e(p["avatar"])}" alt="" width="90" height="112"><div><h1>{e(name)} <span class="alternate">{e(alt)}</span></h1><p class="tagline">{e(tagline)} · {e(p["affiliation" + s])}</p><p class="links">{" · ".join(links)}</p></div></div></header>',
        '<main>',
        f'<div class="intro">{about}</div>',
        section(labels["education"], '<ul class="entries">' + edu + "</ul>"),
    ]
    if data.get("projects"):
        body.append(section(labels["projects"], render_entries(data["projects"], s, projects=True)))
    for key in ("publications", "experience"):
        if data.get(key):
            body.append(section(labels[key], render_cv(data[key], s)))
    if data.get("studyBase"):
        disclosure = f'<p class="disclosure">{e(data["learningDisclosure" + s])}</p>'
        curriculum = ""
        if data.get("curriculumUrl"):
            curriculum = f'<p class="links">{a(data["curriculumUrl"], "完整学习路径" if zh else "Integrated learning path")}</p>'
        body.append(section(labels["study"], disclosure + curriculum + render_entries(data["studyBase"], s)))
    if data.get("writing"):
        body.append(section(labels["writing"], render_cv(data["writing"], s)))
    honors = [h for h in data.get("honors", []) if h.get("publish") is True]
    if honors:
        body.append(section(labels["honors"], render_cv(honors, s)))
    body.append("</main>")
    source_url = p["githubUrl"] + "/Yuze-Li2026.github.io"
    body.append(f'<footer><span>{e(name)}</span><span>{a(source_url, "网页源码" if zh else "Website source")}</span></footer></div>')
    return "\n".join(body)


def render_page(data):
    p = data["profile"]
    description = "Yuze Li | Software engineering undergraduate at Nanchang University; interests in machine learning systems and computing foundations."
    structured = json.dumps({
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        "url": p["portalUrl"],
        "mainEntity": {
            "@type": "Person", "name": p["name"], "alternateName": p["nameZh"],
            "affiliation": {"@type": "CollegeOrUniversity", "name": "Nanchang University"},
            "sameAs": [p["githubUrl"]],
        },
    }, ensure_ascii=False).replace("<", "\\u003c")
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{e(p["name"])} | Software Engineering</title>
  <meta name="description" content="{e(description)}">
  <meta property="og:type" content="profile">
  <meta property="og:title" content="{e(p["name"])}">
  <meta property="og:description" content="{e(description)}">
  <meta property="og:url" content="{https(p["portalUrl"])}">
  <link rel="canonical" href="{https(p["portalUrl"])}">
  <link rel="icon" type="image/svg+xml" href="./favicon.svg">
  <link rel="stylesheet" href="./styles.css?v=21">
  <script type="application/ld+json">{structured}</script>
</head>
<body>
<div class="page">
{render_language(data, zh=True)}
{render_language(data)}
</div>
</body>
</html>
"""
