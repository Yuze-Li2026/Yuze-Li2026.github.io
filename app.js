const STORAGE_LANG = 'yl_hub_lang_v1';
const STORAGE_THEME = 'yl_hub_theme_v1';

const UI = {
  en: {
    navSub: 'Nanchang University · SE',
    navPathway: 'Pathway',
    navProjects: 'Projects',
    navPrinciples: 'Principles',
    navRoadmap: 'Roadmap',
    navContact: 'Contact',
    kicker: 'Academic Portfolio · Open-Source CS & AI Self-Study Ecosystem',
    ctaFlagship: 'Launch Machine Learning Dojo ↗',
    ctaContact: 'Contact Me',
    ctaGithub: 'GitHub Profile ↗',
    statApps: 'Live Interactive Web Apps',
    statUnits: 'Lectures, Concepts & Units',
    statSources: 'Primary Sources & Papers',
    statDeps: 'Zero Black-Box ML Frameworks',
    secPathway: 'Curriculum Dependency Pathway',
    secPathwaySub: 'Click any stage to highlight its prerequisites and jump to its card.',
    secProjects: 'Open-Source Projects',
    all: 'All',
    math: 'Mathematics',
    algorithms: 'Algorithms',
    ml: 'Machine Learning',
    repoBtn: 'Repository ↗',
    featuredBadge: 'Flagship Workbench',
    prereqPrefix: 'Prereqs: ',
    rootHint: 'Entry point',
    secPubs: 'Publications & Preprints',
    secExp: 'Research & Experience',
    secHonors: 'Honors & Awards',
    secPrinciples: 'Engineering & Academic Principles',
    p1t: 'Primary-Source Grounding',
    p1d: 'Built directly on MIT OCW (6.042J / 18.06), classic textbooks (CS229, ISLP, PRML, Li Hang), and peer-reviewed papers—never fabricated summaries.',
    p2t: 'From-Scratch Pure NumPy',
    p2d: 'Core algorithms from Perceptron and Kernel SVM to Reverse-Mode Autograd, CNNs, Pre-LN Transformers, and Micro-GPT implemented without black-box frameworks.',
    p3t: 'Verifiable & Interactive',
    p3d: 'Every repository ships automated CI checks (math verifiers, DAG acyclicity, AST parity, mutation tests) and a zero-install GitHub Pages web interface.',
    secRoadmap: 'Living Roadmap — Next Tracks',
    secRoadmapSub: 'This site is 100% driven by data/projects.json; future projects, papers, awards, and internships plug in with zero HTML changes.',
    secContact: 'Contact & Academic Links',
    secContactSub: 'Feel free to reach out regarding open-source collaboration, CS/AI study exchange, or research opportunities.',
    lblGmail: 'Email (International)',
    lblQqMail: 'Email (QQ)',
    lblWechat: 'WeChat',
    lblQq: 'QQ',
    lblPhone: 'Phone (CN)',
    copy: 'Copy',
    copied: 'Copied',
  },
  zh: {
    navSub: '南昌大学 · 软件工程',
    navPathway: '课程依赖',
    navProjects: '开源项目',
    navPrinciples: '工程原则',
    navRoadmap: '后续扩展',
    navContact: '联系方式',
    kicker: '个人学术主页 · 开源 CS & AI 自学体系',
    ctaFlagship: '体验旗舰项目 Machine Learning Dojo ↗',
    ctaContact: '联系我',
    ctaGithub: 'GitHub 主页 ↗',
    statApps: '个零安装在线交互站点',
    statUnits: '篇讲义 / 概念 / 算法单元',
    statSources: '项一手经典文献与课程',
    statDeps: '零黑盒 ML 框架手写核心',
    secPathway: '课程依赖路线图',
    secPathwaySub: '点击任意节点可高亮其前置依赖，并定位到下方对应项目卡片。',
    secProjects: '开源项目总览',
    all: '全部',
    math: '数学基础',
    algorithms: '算法与数据结构',
    ml: '机器学习与大模型',
    repoBtn: '源码仓库 ↗',
    featuredBadge: '旗舰交互工作台',
    prereqPrefix: '前置：',
    rootHint: '课程起点',
    secPubs: '论文与技术报告',
    secExp: '科研与实习经历',
    secHonors: '荣誉与奖项',
    secPrinciples: '学术与工程原则',
    p1t: '一手权威溯源',
    p1d: '内容全部锚定 MIT OCW（6.042J / 18.06）、经典原著（CS229、ISLP、PRML、李航）与同行评审论文，拒绝 AI 编造的二手速成文本。',
    p2t: '纯 NumPy 从零实现',
    p2d: '从感知机、核 SVM 到反向自动微分、CNN、Pre-LN Transformer 与 Micro-GPT，剥离黑盒框架直面真实矩阵微积分与数值稳定性。',
    p3t: '自动化验证与免安装交互',
    p3d: '每个仓库均配备自动化 CI 校验（数值复核、DAG 无环检查、变异测试）以及开箱即用的 GitHub Pages 交互式网页应用。',
    secRoadmap: '持续扩展路线（Living Roadmap）',
    secRoadmapSub: '本网站完全由 data/projects.json 驱动；未来新增项目、论文、奖项或实习经历均无需改写前端代码，追加 JSON 即可自动展示。',
    secContact: '联系方式与交流',
    secContactSub: '欢迎就开源项目合作、CS/AI 自学交流或科研机会随时联系。',
    lblGmail: '常用邮箱 (Gmail)',
    lblQqMail: '国内邮箱 (QQ)',
    lblWechat: '微信 (WeChat)',
    lblQq: 'QQ',
    lblPhone: '手机 / 电话',
    copy: '复制',
    copied: '已复制',
  },
};

let data = null;
let lang = localStorage.getItem(STORAGE_LANG) || 'en';
let theme = localStorage.getItem(STORAGE_THEME) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let activeCat = 'all';
let selectedId = null;

function t(k) { return (UI[lang] || UI.en)[k] || k; }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

function applyTheme() {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_THEME, theme);
}

function applyNavLang() {
  localStorage.setItem(STORAGE_LANG, lang);
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.getElementById('lang-btn').textContent = lang === 'en' ? '中文' : 'EN';
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
}

function renderOptionalRecords(id, title, items) {
  if (!items || !items.length) return '';
  return `<section id="${id}" class="sec">
    <div class="sec-head"><h2>${title}</h2></div>
    <div class="record-list">
      ${items.map((it) => `
        <div class="record-item">
          <div>
            <strong>${esc(lang === 'en' ? (it.titleEn || it.title) : (it.titleZh || it.title))}</strong>
            ${it.detailEn || it.detailZh ? `<div style="font-size:13.6px;color:var(--ink-2);margin-top:2px;">${esc(lang === 'en' ? (it.detailEn || it.detailZh) : (it.detailZh || it.detailEn))}</div>` : ''}
            ${it.url ? `<div style="margin-top:4px;font-size:12.8px;"><a href="${esc(it.url)}" target="_blank" rel="noopener">${esc(it.url)} ↗</a></div>` : ''}
          </div>
          ${it.date ? `<span class="record-date">${esc(it.date)}</span>` : ''}
        </div>
      `).join('')}
    </div>
  </section>`;
}

function render() {
  const prof = data.profile;
  const byId = new Map(data.projects.map((p) => [p.id, p]));
  const selProj = selectedId ? byId.get(selectedId) : null;
  const selPrereqs = new Set(selProj ? selProj.prereqs : []);

  const filtered = data.projects.filter((p) => activeCat === 'all' || p.category === activeCat);
  const flagship = data.projects.find((p) => p.featured) || data.projects[data.projects.length - 1];
  const interests = lang === 'en' ? (prof.interestsEn || []) : (prof.interestsZh || []);
  const contacts = prof.contacts || {};

  const contactItems = [
    contacts.emailPrimary && { label: t('lblGmail'), value: contacts.emailPrimary, href: `mailto:${contacts.emailPrimary}` },
    contacts.emailSecondary && { label: t('lblQqMail'), value: contacts.emailSecondary, href: `mailto:${contacts.emailSecondary}` },
    contacts.wechat && { label: t('lblWechat'), value: contacts.wechat },
    contacts.qq && { label: t('lblQq'), value: contacts.qq },
    contacts.phone && { label: t('lblPhone'), value: contacts.phone },
  ].filter(Boolean);

  document.getElementById('root').innerHTML = `
    <section class="hero">
      <div class="hero-grid">
        <div class="avatar-col">
          <div class="avatar-frame">
            <img src="${esc(prof.avatar)}" alt="${esc(prof.name)} portrait" />
          </div>
          <span class="handle-pill">@${esc(prof.handle)}</span>
        </div>
        <div>
          <div class="kicker">${t('kicker')}</div>
          <h1>${esc(lang === 'en' ? prof.name : `${prof.name} (${prof.nameZh || prof.name})`)}</h1>
          <div class="affiliation-line">
            <span>${esc(lang === 'en' ? prof.affiliationEn : prof.affiliationZh)}</span>
            <span class="affiliation-sep">·</span>
            <span>${esc(lang === 'en' ? prof.degreeEn : prof.degreeZh)}</span>
          </div>
          <p class="hero-bio">${esc(lang === 'en' ? prof.bioEn : prof.bioZh)}</p>
          <div class="interest-row">
            ${interests.map((it) => `<span class="interest-tag">${esc(it)}</span>`).join('')}
          </div>
          <div class="hero-cta">
            <a class="btn-solid" href="${esc(flagship.live)}" target="_blank" rel="noopener">${t('ctaFlagship')}</a>
            <a class="btn-ghost" href="${esc(prof.githubUrl)}" target="_blank" rel="noopener">${t('ctaGithub')}</a>
            <a class="btn-ghost" href="#contact">${t('ctaContact')}</a>
          </div>
        </div>
      </div>

      <div class="stats-strip">
        <div class="stat-cell"><div class="stat-val">${data.projects.length}</div><div class="stat-lbl">${t('statApps')}</div></div>
        <div class="stat-cell"><div class="stat-val">224+</div><div class="stat-lbl">${t('statUnits')}</div></div>
        <div class="stat-cell"><div class="stat-val">39+</div><div class="stat-lbl">${t('statSources')}</div></div>
        <div class="stat-cell"><div class="stat-val">100%</div><div class="stat-lbl">${t('statDeps')}</div></div>
      </div>
    </section>

    <section id="pathway" class="sec">
      <div class="sec-head">
        <h2>${t('secPathway')}</h2>
        <span class="sec-sub">${t('secPathwaySub')}</span>
      </div>
      <div class="pathway-grid">
        ${data.projects.map((p) => {
          const isSel = selectedId === p.id;
          const isPre = selPrereqs.has(p.id);
          const hint = p.prereqs.length
            ? t('prereqPrefix') + p.prereqs.map((id) => `#${String(byId.get(id)?.order || '').padStart(2, '0')}`).join(', ')
            : t('rootHint');
          return `<button type="button" class="path-node ${isSel ? 'selected' : ''} ${isPre ? 'prereq' : ''}" data-pid="${esc(p.id)}">
            <div class="path-top">
              <span class="path-sym">${esc(p.symbol)}</span>
              <span class="path-num">${String(p.order).padStart(2, '0')}</span>
            </div>
            <div class="path-title">${esc(lang === 'en' ? p.titleEn : p.titleZh)}</div>
            <div class="path-hint">${esc(hint)}</div>
          </button>`;
        }).join('')}
      </div>
    </section>

    <section id="projects" class="sec">
      <div class="sec-head">
        <h2>${t('secProjects')} (${filtered.length})</h2>
        <div class="filter-row">
          ${['all', 'math', 'algorithms', 'ml'].map((c) => `
            <button type="button" class="filter-btn ${activeCat === c ? 'active' : ''}" data-cat="${c}">${t(c)}</button>
          `).join('')}
        </div>
      </div>
      <div class="projects-grid">
        ${filtered.map((p) => `
          <article id="card-${esc(p.id)}" class="proj-card ${p.featured ? 'featured' : ''} ${selectedId === p.id ? 'highlight' : ''}">
            <div class="proj-top">
              <span class="stage-tag">${esc(lang === 'en' ? p.stage : p.stageZh)}${p.featured ? ` · ${t('featuredBadge')}` : ''}</span>
              <span class="lic-tag">${esc(p.license)}</span>
            </div>
            <div class="proj-title-row">
              <span class="path-sym">${esc(p.symbol)}</span>
              <h3>${esc(lang === 'en' ? p.titleEn : p.titleZh)}</h3>
            </div>
            <p class="proj-desc">${esc(lang === 'en' ? p.summaryEn : p.summaryZh)}</p>
            <div class="chip-row">
              ${p.metrics.map((m) => `<span class="metric-chip">${esc(m)}</span>`).join('')}
            </div>
            <div class="chip-row">
              ${p.stack.map((s) => `<span class="stack-chip">${esc(s)}</span>`).join('')}
            </div>
            <div class="card-actions">
              <a class="btn-solid" href="${esc(p.live)}" target="_blank" rel="noopener">${esc(lang === 'en' ? p.liveLabelEn : p.liveLabelZh)} ↗</a>
              <a class="btn-ghost" href="${esc(p.repo)}" target="_blank" rel="noopener">${t('repoBtn')}</a>
            </div>
          </article>
        `).join('')}
      </div>
    </section>

    ${renderOptionalRecords('publications', t('secPubs'), data.publications)}
    ${renderOptionalRecords('experience', t('secExp'), data.experience)}
    ${renderOptionalRecords('honors', t('secHonors'), data.honors)}

    <section id="principles" class="sec">
      <div class="sec-head">
        <h2>${t('secPrinciples')}</h2>
      </div>
      <div class="three-col">
        <div class="info-card"><h3>01 · ${t('p1t')}</h3><p>${t('p1d')}</p></div>
        <div class="info-card"><h3>02 · ${t('p2t')}</h3><p>${t('p2d')}</p></div>
        <div class="info-card"><h3>03 · ${t('p3t')}</h3><p>${t('p3d')}</p></div>
      </div>
    </section>

    <section id="roadmap" class="sec">
      <div class="sec-head">
        <h2>${t('secRoadmap')}</h2>
        <span class="sec-sub">${t('secRoadmapSub')}</span>
      </div>
      <div class="three-col">
        ${data.plannedTracks.map((tr) => `
          <div class="info-card">
            <h3>${esc(lang === 'en' ? tr.titleEn : tr.titleZh)}</h3>
            <p>${esc(lang === 'en' ? tr.descEn : tr.descZh)}</p>
          </div>
        `).join('')}
      </div>
    </section>

    <section id="contact" class="sec">
      <div class="sec-head">
        <h2>${t('secContact')}</h2>
        <span class="sec-sub">${t('secContactSub')}</span>
      </div>
      <div class="contact-grid">
        ${contactItems.map((c) => `
          <div class="contact-card">
            <div class="contact-meta">
              <div class="contact-label">${esc(c.label)}</div>
              <div class="contact-val">${c.href ? `<a href="${esc(c.href)}">${esc(c.value)}</a>` : esc(c.value)}</div>
            </div>
            <button type="button" class="copy-btn" data-copy="${esc(c.value)}">${t('copy')}</button>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  document.querySelectorAll('.path-node').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pid = btn.dataset.pid;
      selectedId = selectedId === pid ? null : pid;
      activeCat = 'all';
      render();
      if (selectedId) {
        document.getElementById(`card-${selectedId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      selectedId = null;
      render();
    });
  });

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.classList.add('ok');
        btn.textContent = t('copied');
        setTimeout(() => { btn.classList.remove('ok'); btn.textContent = t('copy'); }, 1500);
      } catch {
        // Fallback ignore
      }
    });
  });
}

async function init() {
  applyTheme();
  applyNavLang();
  const res = await fetch('./data/projects.json');
  data = await res.json();
  render();

  document.getElementById('theme-btn').addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    applyTheme();
  });
  document.getElementById('lang-btn').addEventListener('click', () => {
    lang = lang === 'en' ? 'zh' : 'en';
    applyNavLang();
    render();
  });
}

init();
