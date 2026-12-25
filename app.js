const STORAGE_LANG = 'yl_lang_v4';
const STORAGE_THEME = 'yl_theme_v4';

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
    heroEmailCopied: 'Email (copied)',
    code: 'Code',
    cert: 'Certificate',
    emailGmail: 'Email (Gmail)',
    emailQq: 'Email (QQ)',
    wechat: 'WeChat',
    qq: 'QQ',
    phone: 'Phone',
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
    heroEmailCopied: '邮箱（已复制）',
    code: '仓库',
    cert: '证书',
    emailGmail: '邮箱 (Gmail)',
    emailQq: '邮箱 (QQ)',
    wechat: '微信',
    qq: 'QQ',
    phone: '电话',
    copy: '复制',
    copied: '已复制',
  },
};

let data = null;
let lang = safeGet(STORAGE_LANG, 'en');
let theme = safeGet(STORAGE_THEME, 'dark');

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
  document.title = lang === 'en' ? data.profile.name : `${data.profile.nameZh} · ${data.profile.name}`;
  document.getElementById('footer-copy').textContent = lang === 'en' ? `© 2026 ${data.profile.name}` : `© 2026 ${data.profile.nameZh}`;
}

function renderNav() {
  const links = [
    ['#about', t('navAbout')],
    ['#projects', t('navProjects')],
  ];
  if (data.publications?.length) links.splice(1, 0, ['#publications', t('navPubs')]);
  if (data.studyBase?.length) links.push(['#study', t('navStudy')]);
  if (data.writing?.length) links.push(['#writing', t('navWriting')]);
  if (data.experience?.length) links.push(['#experience', t('navExp')]);
  if (data.honors?.length) links.push(['#awards', t('navAwards')]);
  links.push(['#contact', t('navContact')]);

  document.getElementById('nav-links').innerHTML = links
    .map(([href, label]) => `<a href="${href}">${esc(label)}</a>`)
    .join('');
}

function renderEntrySection(id, heading, items, emptyText = '') {
  if ((!items || !items.length) && !emptyText) return '';
  return `<section id="${id}" class="section">
    <h2>${esc(heading)}</h2>
    ${items && items.length
      ? `<ul class="entry-list">
          ${items.map((pr) => `
            <li>
              <div class="entry-head">
                <span class="entry-title">${esc(lang === 'en' ? pr.titleEn : pr.titleZh)}</span>
                <span class="entry-links">
                  ${pr.live ? `<a href="${esc(pr.live)}" target="_blank" rel="noopener">[${esc(lang === 'en' ? (pr.liveLabelEn || 'Live') : (pr.liveLabelZh || '在线'))}]</a>` : ''}
                  ${pr.repo ? `<a href="${esc(pr.repo)}" target="_blank" rel="noopener">[${t('code')}]</a>` : ''}
                </span>
              </div>
              <p class="entry-desc">${esc(lang === 'en' ? pr.summaryEn : pr.summaryZh)}</p>
            </li>
          `).join('')}
        </ul>`
      : `<p class="empty-note">${esc(emptyText)}</p>`}
  </section>`;
}

function renderCvSection(id, heading, items) {
  if (!items || !items.length) return '';
  return `<section id="${id}" class="section">
    <h2>${esc(heading)}</h2>
    <ul class="cv-list">
      ${items.map((it) => {
        const title = lang === 'en' ? (it.titleEn || it.title) : (it.titleZh || it.title);
        const detail = lang === 'en' ? (it.detailEn || it.detailZh || '') : (it.detailZh || it.detailEn || '');
        const extras = [];
        if (it.url) extras.push(`<a href="${esc(it.url)}" target="_blank" rel="noopener">[Link]</a>`);
        if (it.certificate) {
          extras.push(`<button type="button" data-cert="${esc(it.certificate)}" data-cert-title="${esc(title)}">[${t('cert')}]</button>`);
        }
        return `<li class="cv-row">
          <span class="cv-date">${esc(it.date || '')}</span>
          <div class="cv-main">
            <strong>${esc(title)}</strong>
            ${extras.length ? ` <span class="entry-links">${extras.join(' ')}</span>` : ''}
            ${detail ? `<div class="cv-detail">${esc(detail)}</div>` : ''}
          </div>
        </li>`;
      }).join('')}
    </ul>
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
    c.wechat && ['', t('wechat'), c.wechat, null],
    c.qq && ['', t('qq'), c.qq, null],
    c.phone && ['', t('phone'), c.phone, null],
  ].filter(Boolean);

  document.getElementById('root').innerHTML = `
    <section id="about" class="intro">
      <div class="intro-body">
        ${headingHtml}
        <div class="bio">
          ${bio.map((para) => `<p>${esc(para)}</p>`).join('')}
        </div>
        <div class="inline-links">
          <a href="${esc(p.githubUrl)}" target="_blank" rel="noopener">GitHub</a>
          <span class="sep">/</span>
          <a href="#contact" id="hero-email" data-email="${esc(c.emailPrimary || '')}">${t('heroEmail')}</a>
          <span class="sep">/</span>
          <a href="#projects">${t('navProjects')}</a>
          <span class="sep">/</span>
          <a href="#study">${t('navStudy')}</a>
        </div>
      </div>
      <div class="portrait">
        <img src="${esc(p.avatar)}" alt="${esc(p.name)}" />
      </div>
    </section>

    <section class="section">
      <h2>${t('secEducation')}</h2>
      <ul class="cv-list">
        ${(data.education || []).map((ed) => `
          <li class="cv-row">
            <span class="cv-date">${esc(lang === 'en' ? ed.periodEn : ed.periodZh)}</span>
            <div class="cv-main">
              <strong>${esc(lang === 'en' ? ed.schoolEn : ed.schoolZh)}</strong>
              <div class="cv-detail">${esc(lang === 'en' ? ed.detailEn : ed.detailZh)}</div>
            </div>
          </li>
        `).join('')}
      </ul>
    </section>

    ${renderCvSection('publications', t('secPubs'), data.publications)}
    ${renderCvSection('experience', t('secExp'), data.experience)}
    ${renderEntrySection('projects', t('secProjects'), data.projects, t('emptyProjects'))}
    ${renderEntrySection('study', t('secStudy'), data.studyBase)}
    ${renderCvSection('writing', t('secWriting'), data.writing)}
    ${renderCvSection('awards', t('secAwards'), data.honors)}

    <section id="contact" class="section">
      <h2>${t('secContact')}</h2>
      <dl class="contact-list">
        ${contactRows.map(([rowId, label, val, href]) => `
          <dt${rowId ? ` id="${rowId}"` : ''}>${esc(label)}</dt>
          <dd${rowId ? ` data-row="${rowId}"` : ''}>
            ${href && href.startsWith('http')
              ? `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(val)}</a>`
              : href
                ? `<a href="${esc(href)}" class="email-link" data-copy-self="${esc(val)}">${esc(val)}</a>`
                : `<span>${esc(val)}</span>`}
            ${!href || href.startsWith('mailto:') ? `<button type="button" class="copy-inline" data-copy="${esc(val)}">${t('copy')}</button>` : ''}
          </dd>
        `).join('')}
      </dl>
    </section>
  `;

  const heroEmail = document.getElementById('hero-email');
  if (heroEmail) {
    heroEmail.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.getElementById('contact');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const row = document.querySelector('[data-row="primary-email"]');
      if (row) {
        row.classList.remove('flash');
        void row.offsetWidth;
        row.classList.add('flash');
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
  const res = await fetch('./data/projects.json?v=6');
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
