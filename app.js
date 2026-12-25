const STORAGE_LANG = 'yl_lang_v4';
const STORAGE_THEME = 'yl_theme_v5';

function safeGet(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}
function safeSet(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

const T = {
  en: {
    navAbout: 'About',
    navProjects: 'Projects',
    navStudy: 'Foundations',
    navWriting: 'Writing',
    navPubs: 'Publications',
    navExp: 'Experience',
    navAwards: 'Awards',
    navContact: 'Contact',
    secEducation: 'Education',
    secProjects: 'Projects',
    secStudy: 'Foundations',
    secWriting: 'Writing',
    secPubs: 'Publications',
    secExp: 'Experience',
    secAwards: 'Awards',
    secContact: 'Contact',
    emptyProjects: 'Coming soon.',
    heroEmail: 'Email',
    heroEmailCopied: 'Copied Gmail',
    code: 'GitHub',
    cert: 'Certificate',
    emailGmail: 'Email (Gmail)',
    emailQq: 'Email (QQ)',
    copy: 'copy',
    copied: 'copied',
  },
  zh: {
    navAbout: '关于',
    navProjects: '作品集',
    navStudy: '知识体系',
    navWriting: '随笔',
    navPubs: '论文',
    navExp: '经历',
    navAwards: '奖项',
    navContact: '联系',
    secEducation: '教育背景',
    secProjects: '作品集',
    secStudy: '知识体系',
    secWriting: '随笔',
    secPubs: '发表与报告',
    secExp: '科研与实习',
    secAwards: '获奖经历',
    secContact: '联系方式',
    emptyProjects: '暂无，持续积累中。',
    heroEmail: '邮箱',
    heroEmailCopied: '已复制 Gmail',
    code: '仓库',
    cert: '查看证书',
    emailGmail: '邮箱 (Gmail)',
    emailQq: '邮箱 (QQ)',
    copy: '复制',
    copied: '已复制',
  },
};

let data = null;
let lang = safeGet(STORAGE_LANG, 'en');
let theme = safeGet(STORAGE_THEME, 'light');

const t = (k) => (T[lang] || T.en)[k] || k;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function applyTheme() {
  document.documentElement.setAttribute('data-theme', theme);
  safeSet(STORAGE_THEME, theme);
}

function applyLangChrome() {
  safeSet(STORAGE_LANG, lang);
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.getElementById('lang-btn').textContent = lang === 'en' ? '中文' : 'EN';
  document.getElementById('brand-name').textContent = lang === 'en' ? data.profile.name : data.profile.nameZh;
  document.title = lang === 'en' ? data.profile.name : `${data.profile.nameZh} · ${data.profile.name}`;
  document.getElementById('footer-copy').textContent = lang === 'en' ? `© 2026 ${data.profile.name}` : `© 2026 ${data.profile.nameZh}`;
}

function renderNav() {
  const links = [
    ['#about', t('navAbout')],
  ];
  if (data.honors?.length) links.push(['#awards', t('navAwards')]);
  if (data.publications?.length) links.push(['#publications', t('navPubs')]);
  if (data.experience?.length) links.push(['#experience', t('navExp')]);
  if (data.studyBase?.length) links.push(['#study', t('navStudy')]);
  links.push(['#projects', t('navProjects')]);
  if (data.writing?.length) links.push(['#writing', t('navWriting')]);
  links.push(['#contact', t('navContact')]);

  document.getElementById('nav-links').innerHTML = links
    .map(([href, label]) => `<a href="${href}">${esc(label)}</a>`)
    .join('');
}

function renderShowcaseRow(item, idx) {
  const title = lang === 'en' ? item.titleEn : item.titleZh;
  const summary = lang === 'en' ? item.summaryEn : item.summaryZh;
  const liveLabel = lang === 'en' ? (item.liveLabelEn || 'Open') : (item.liveLabelZh || '在线浏览');
  const num = String(item.order || idx + 1).padStart(2, '0');
  const glyph = item.symbol ? `${num} · ${item.symbol}` : num;
  const metric = item.metricShort || '';
  const targetUrl = item.live || item.repo || '#';

  return `<article class="showcase-row">
    ${item.preview ? `
      <a class="row-media" href="${esc(targetUrl)}" target="_blank" rel="noopener" aria-label="${esc(title)}">
        <img src="${esc(item.preview)}" alt="${esc(title)}" loading="lazy" />
      </a>
    ` : ''}
    <div class="row-body">
      <div class="row-top">
        <div class="row-title-group">
          <span class="row-glyph">${esc(glyph)}</span>
          <h3 class="row-title">${esc(title)}</h3>
        </div>
        ${metric ? `<span class="row-metric">${esc(metric)}</span>` : ''}
      </div>
      <p class="row-desc">${esc(summary)}</p>
      <div class="row-actions">
        ${item.live ? `<a class="card-btn accent" href="${esc(item.live)}" target="_blank" rel="noopener">${esc(liveLabel)} ↗</a>` : ''}
        ${item.repo ? `<a class="card-btn" href="${esc(item.repo)}" target="_blank" rel="noopener">${t('code')}</a>` : ''}
      </div>
    </div>
  </article>`;
}

function renderShowcaseSection(id, heading, items, emptyText = '') {
  if ((!items || !items.length) && !emptyText) return '';
  return `<section id="${id}" class="section">
    <div class="section-head">
      <h2>${esc(heading)}</h2>
      ${items && items.length ? `<span class="section-count">${items.length}</span>` : ''}
    </div>
    ${items && items.length
      ? `<div class="showcase-list">${items.map((item, idx) => renderShowcaseRow(item, idx)).join('')}</div>`
      : `<div class="empty-slot">${esc(emptyText)}</div>`}
  </section>`;
}

function renderSimpleListSection(id, heading, items) {
  if (!items || !items.length) return '';
  return `<section id="${id}" class="section">
    <div class="section-head">
      <h2>${esc(heading)}</h2>
      <span class="section-count">${items.length}</span>
    </div>
    <div class="simple-list">
      ${items.map((it) => {
        const title = lang === 'en' ? (it.titleEn || it.title) : (it.titleZh || it.title);
        const detail = lang === 'en' ? (it.detailEn || it.detailZh || '') : (it.detailZh || it.detailEn || '');
        return `<div class="simple-item">
          <span class="simple-date">${esc(it.date || '')}</span>
          <div>
            <div class="ledger-title">${it.url ? `<a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(title)} ↗</a>` : esc(title)}</div>
            ${detail ? `<div class="ledger-detail">${esc(detail)}</div>` : ''}
          </div>
        </div>`;
      }).join('')}
    </div>
  </section>`;
}

function render() {
  applyLangChrome();
  renderNav();

  const p = data.profile;
  const bio = lang === 'en' ? p.bioEn : p.bioZh;
  const c = p.contacts || {};

  const headingHtml = lang === 'en'
    ? `<h1>${esc(p.name)}</h1>`
    : `<h1>${esc(p.nameZh)}<span class="name-sub">${esc(p.name)}</span></h1>`;

  const contactRows = [
    c.emailPrimary && ['primary-email', t('emailGmail'), c.emailPrimary, `mailto:${c.emailPrimary}`],
    c.emailSecondary && ['', t('emailQq'), c.emailSecondary, `mailto:${c.emailSecondary}`],
    ['', 'GitHub', `github.com/${p.handle}`, p.githubUrl],
  ].filter(Boolean);

  document.getElementById('root').innerHTML = `
    <section id="about" class="masthead">
      <div class="hero-body">
        ${headingHtml}
        <div class="bio">
          ${bio.map((para) => `<p>${esc(para)}</p>`).join('')}
        </div>
        <div class="hero-actions">
          <a class="pill-btn primary" href="${esc(p.githubUrl)}" target="_blank" rel="noopener">GitHub ↗</a>
          <a class="pill-btn" href="#contact" id="hero-email" data-email="${esc(c.emailPrimary || '')}">${t('heroEmail')}</a>
          <a class="pill-btn" href="#study">${t('navStudy')}</a>
          <a class="pill-btn" href="#projects">${t('navProjects')}</a>
        </div>
      </div>
      <div class="portrait-frame">
        <img src="${esc(p.avatar)}" alt="${esc(p.name)}" />
      </div>
    </section>

    <section class="ledger-section" id="awards">
      <div class="ledger-card">
        ${(data.education || []).map((ed) => `
          <div class="ledger-row" id="education">
            <span class="ledger-kicker">${t('secEducation')}</span>
            <div class="ledger-main">
              <div class="ledger-title">${esc(lang === 'en' ? ed.schoolEn : ed.schoolZh)}</div>
              <div class="ledger-detail">${esc(lang === 'en' ? ed.detailEn : ed.detailZh)}</div>
            </div>
            <span class="meta-tag">${esc(lang === 'en' ? ed.periodEn : ed.periodZh)}</span>
          </div>
        `).join('')}
        ${(data.honors || []).map((h, i) => {
          const title = lang === 'en' ? h.titleEn : h.titleZh;
          const detail = lang === 'en' ? h.detailEn : h.detailZh;
          return `<div class="ledger-row">
            <span class="ledger-kicker">${i === 0 ? t('secAwards') : ''}</span>
            <div class="ledger-main">
              <div class="ledger-title">${esc(title)}</div>
              ${detail ? `<div class="ledger-detail">${esc(detail)}</div>` : ''}
              <div class="ledger-meta">
                ${h.date ? `<span class="meta-tag">${esc(h.date)}</span>` : ''}
                ${h.certificate ? `<button type="button" class="cert-link-btn" data-cert="${esc(h.certificate)}" data-cert-title="${esc(title)}">${t('cert')} ↗</button>` : ''}
              </div>
            </div>
            ${h.certificate ? `
              <button type="button" class="cert-thumb" data-cert="${esc(h.certificate)}" data-cert-title="${esc(title)}" aria-label="${esc(t('cert'))}">
                <img src="${esc(h.certificate)}" alt="${esc(title)}" loading="lazy" />
              </button>
            ` : '<span></span>'}
          </div>`;
        }).join('')}
      </div>
    </section>

    ${renderSimpleListSection('publications', t('secPubs'), data.publications)}
    ${renderSimpleListSection('experience', t('secExp'), data.experience)}
    ${renderShowcaseSection('study', t('secStudy'), data.studyBase)}
    ${renderShowcaseSection('projects', t('secProjects'), data.projects, t('emptyProjects'))}
    ${renderSimpleListSection('writing', t('secWriting'), data.writing)}

    <section id="contact" class="section">
      <div class="section-head">
        <h2>${t('secContact')}</h2>
      </div>
      <div class="contact-plate">
        ${contactRows.map(([rowId, label, val, href]) => `
          <div class="contact-cell"${rowId ? ` data-row="${rowId}"` : ''}>
            <span class="contact-label">${esc(label)}</span>
            <div class="contact-value-row">
              ${href && href.startsWith('http')
                ? `<a class="contact-val" href="${esc(href)}" target="_blank" rel="noopener">${esc(val)} ↗</a>`
                : `<a class="contact-val" href="${esc(href)}" data-copy-self="${esc(val)}">${esc(val)}</a>`}
              ${href && href.startsWith('mailto:') ? `<button type="button" class="copy-pill" data-copy="${esc(val)}">${t('copy')}</button>` : ''}
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  const heroEmail = document.getElementById('hero-email');
  if (heroEmail) {
    heroEmail.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById('contact');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const cell = document.querySelector('[data-row="primary-email"]');
      if (cell) {
        cell.classList.remove('flash');
        void cell.offsetWidth;
        cell.classList.add('flash');
      }
      const addr = heroEmail.dataset.email;
      if (addr && navigator.clipboard) {
        navigator.clipboard.writeText(addr).then(() => {
          heroEmail.textContent = t('heroEmailCopied');
          setTimeout(() => { heroEmail.textContent = t('heroEmail'); }, 1800);
        }).catch(() => {});
      }
    });
  }

  document.querySelectorAll('[data-copy-self]').forEach((a) => {
    a.addEventListener('click', () => {
      const btn = a.parentElement?.querySelector('[data-copy]');
      if (navigator.clipboard) {
        navigator.clipboard.writeText(a.dataset.copySelf).then(() => {
          if (btn) {
            btn.textContent = t('copied');
            setTimeout(() => { btn.textContent = t('copy'); }, 1400);
          }
        }).catch(() => {});
      }
    });
  });

  document.querySelectorAll('[data-cert]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('cert-img').src = btn.dataset.cert;
      document.getElementById('cert-title').textContent = btn.dataset.certTitle;
      document.getElementById('cert-modal').showModal();
    });
  });

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = t('copied');
        setTimeout(() => { btn.textContent = t('copy'); }, 1400);
      } catch {}
    });
  });
}

async function init() {
  applyTheme();
  const res = await fetch('./data/projects.json?v=10');
  data = await res.json();
  render();

  const certModal = document.getElementById('cert-modal');
  certModal.addEventListener('click', (e) => {
    if (e.target === certModal) certModal.close();
  });

  document.getElementById('theme-btn').addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();
  });
  document.getElementById('lang-btn').addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    render();
  });
}

init();
