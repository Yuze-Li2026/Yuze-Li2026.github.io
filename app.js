const STORAGE_LANG = 'yl_lang_v2';
const STORAGE_THEME = 'yl_theme_v2';

const T = {
  en: {
    navAbout: 'About',
    navProjects: 'Projects',
    navWriting: 'Writing',
    navPubs: 'Publications',
    navExp: 'Experience',
    navAwards: 'Awards',
    navContact: 'Contact',
    secEducation: 'Education',
    secProjects: 'Selected Projects',
    secWriting: 'Writing',
    secPubs: 'Publications',
    secExp: 'Experience',
    secAwards: 'Awards',
    secContact: 'Contact',
    code: 'Code',
    cert: 'Certificate',
    emailGmail: 'Email (Gmail)',
    emailQq: 'Email (QQ)',
    wechat: 'WeChat',
    qq: 'QQ',
    phone: 'Phone',
    copy: 'copy',
    copied: 'copied',
    all: 'All',
    math: 'Mathematics',
    algorithms: 'Algorithms',
    ml: 'Machine Learning',
  },
  zh: {
    navAbout: '关于',
    navProjects: '项目',
    navWriting: '随笔',
    navPubs: '论文',
    navExp: '经历',
    navAwards: '奖项',
    navContact: '联系',
    secEducation: '教育背景',
    secProjects: '开源项目',
    secWriting: '笔记与随笔',
    secPubs: '发表与报告',
    secExp: '科研与实习',
    secAwards: '获奖经历',
    secContact: '联系方式',
    code: '源码',
    cert: '证书',
    emailGmail: '邮箱 (Gmail)',
    emailQq: '邮箱 (QQ)',
    wechat: '微信',
    qq: 'QQ',
    phone: '电话',
    copy: '复制',
    copied: '已复制',
    all: '全部',
    math: '数学',
    algorithms: '算法',
    ml: '机器学习',
  },
};

let data = null;
let lang = localStorage.getItem(STORAGE_LANG) || 'en';
let theme = localStorage.getItem(STORAGE_THEME) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let activeCat = 'all';

const t = (k) => (T[lang] || T.en)[k] || k;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function applyTheme() {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_THEME, theme);
}

function applyLangChrome() {
  localStorage.setItem(STORAGE_LANG, lang);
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
  if (data.writing?.length) links.push(['#writing', t('navWriting')]);
  if (data.publications?.length) links.push(['#publications', t('navPubs')]);
  if (data.experience?.length) links.push(['#experience', t('navExp')]);
  if (data.honors?.length) links.push(['#awards', t('navAwards')]);
  links.push(['#contact', t('navContact')]);

  document.getElementById('nav-links').innerHTML = links
    .map(([href, label]) => `<a href="${href}">${esc(label)}</a>`)
    .join('');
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
  const showFilter = data.projects.length >= 8;
  const projects = showFilter && activeCat !== 'all'
    ? data.projects.filter((item) => item.category === activeCat)
    : data.projects;

  const headingHtml = lang === 'en'
    ? `<h1>${esc(p.name)}</h1>`
    : `<h1>${esc(p.nameZh)}<span class="name-sub">${esc(p.name)}</span></h1>`;

  const affText = lang === 'en'
    ? `${p.degreeEn}, ${p.affiliationEn}`
    : `${p.affiliationZh} · ${p.degreeZh}`;

  const contactRows = [
    c.emailPrimary && [t('emailGmail'), c.emailPrimary, `mailto:${c.emailPrimary}`],
    c.emailSecondary && [t('emailQq'), c.emailSecondary, `mailto:${c.emailSecondary}`],
    ['GitHub', `github.com/${p.handle}`, p.githubUrl],
    c.wechat && [t('wechat'), c.wechat, null],
    c.qq && [t('qq'), c.qq, null],
    c.phone && [t('phone'), c.phone, null],
  ].filter(Boolean);

  document.getElementById('root').innerHTML = `
    <section id="about" class="intro">
      <div>
        ${headingHtml}
        <p class="affiliation">${esc(affText)}</p>
        <div class="bio">
          ${bio.map((para) => `<p>${esc(para)}</p>`).join('')}
        </div>
        <div class="inline-links">
          <a href="${esc(p.githubUrl)}" target="_blank" rel="noopener">GitHub</a>
          <span class="sep">/</span>
          <a href="mailto:${esc(c.emailPrimary)}">Email</a>
          <span class="sep">/</span>
          <a href="#projects">${t('navProjects')}</a>
          <span class="sep">/</span>
          <a href="#contact">${t('navContact')}</a>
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
    ${renderCvSection('writing', t('secWriting'), data.writing)}

    <section id="projects" class="section">
      <h2>${t('secProjects')}</h2>
      ${showFilter ? `<div class="minimal-filter">
        ${['all', 'math', 'algorithms', 'ml'].map((cat) => `<button type="button" class="${activeCat === cat ? 'active' : ''}" data-cat="${cat}">${t(cat)}</button>`).join('')}
      </div>` : ''}
      <ul class="entry-list">
        ${projects.map((pr) => `
          <li>
            <div class="entry-head">
              <span class="entry-title">${esc(lang === 'en' ? pr.titleEn : pr.titleZh)}</span>
              <span class="entry-links">
                <a href="${esc(pr.live)}" target="_blank" rel="noopener">[${esc(lang === 'en' ? pr.liveLabelEn : pr.liveLabelZh)}]</a>
                <a href="${esc(pr.repo)}" target="_blank" rel="noopener">[${t('code')}]</a>
              </span>
            </div>
            <p class="entry-desc">${esc(lang === 'en' ? pr.summaryEn : pr.summaryZh)}</p>
          </li>
        `).join('')}
      </ul>
    </section>

    ${renderCvSection('awards', t('secAwards'), data.honors)}

    <section id="contact" class="section">
      <h2>${t('secContact')}</h2>
      <dl class="contact-list">
        ${contactRows.map(([label, val, href]) => `
          <dt>${esc(label)}</dt>
          <dd>
            ${href ? `<a href="${esc(href)}" ${href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${esc(val)}</a>` : `<span>${esc(val)}</span>`}
            ${!href || href.startsWith('mailto:') ? `<button type="button" class="copy-inline" data-copy="${esc(val)}">${t('copy')}</button>` : ''}
          </dd>
        `).join('')}
      </dl>
    </section>
  `;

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

  document.querySelectorAll('.minimal-filter button').forEach((btn) => {
    btn.addEventListener('click', () => { activeCat = btn.dataset.cat; render(); });
  });
}

async function init() {
  applyTheme();
  const res = await fetch('./data/projects.json');
  data = await res.json();
  render();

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
