/**
 * options.js — 设置页逻辑（页签版）
 * 页签：AI 站点（左右布局） / 右键菜单 / 关于
 */

(function () {
  'use strict';

  /* ================= 页签切换 ================= */

  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
  });

  /* ================= DOM ================= */

  const siteList    = document.getElementById('site-list');
  const siteForm    = document.getElementById('site-form');
  const siteEditId  = document.getElementById('site-edit-id');
  const siteName    = document.getElementById('site-name');
  const siteUrl     = document.getElementById('site-url');
  const siteParam   = document.getElementById('site-param');
  const btnAddSite  = document.getElementById('btn-add-site');
  const siteSubmit  = document.getElementById('site-submit');
  const siteCancel  = document.getElementById('site-cancel');

  const tplList     = document.getElementById('tpl-list');
  const tplForm     = document.getElementById('tpl-form');
  const tplEditId   = document.getElementById('tpl-edit-id');
  const tplName     = document.getElementById('tpl-name');
  const tplText     = document.getElementById('tpl-text');
  const btnAddTpl   = document.getElementById('btn-add-tpl');
  const tplSubmit   = document.getElementById('tpl-submit');
  const tplCancel   = document.getElementById('tpl-cancel');

  const ctxToggle   = document.getElementById('ctx-toggle');
  const btnReset    = document.getElementById('btn-reset');
  const libFilters  = document.getElementById('lib-filters');
  const libGrid     = document.getElementById('lib-grid');
  const startupSite = document.getElementById('startup-site');

  /* ================= 状态 ================= */

  let sites = [];
  let templates = [];
  let libFilter = 'all';

  /* ================= 工具 ================= */

  function esc(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function domainOf(url) {
    try { return new URL(url).hostname; } catch { return url; }
  }

  /* ================= 站点列表 ================= */

  function renderSites() {
    siteList.innerHTML = '';
    renderStartupSite();

    if (sites.length === 0) {
      siteList.innerHTML = `<li class="empty-state">${esc(t('optionsEmptySites'))}</li>`;
      return;
    }

    sites.forEach((site, idx) => {
      const li = document.createElement('li');
      li.draggable = true;
      li.dataset.index = idx;

      li.innerHTML = `
        <span class="drag-handle">⠿</span>
        <div class="item-info">
          <div class="item-name">${esc(site.name)}</div>
          <div class="item-detail">${esc(site.url)}</div>
        </div>
        <div class="item-actions">
          <button data-action="edit" data-index="${idx}">${esc(t('optionsEdit'))}</button>
          <button data-action="del" data-index="${idx}" class="del">${esc(t('optionsDelete'))}</button>
        </div>
      `;
      siteList.appendChild(li);
    });

  }

  async function renderStartupSite() {
    const selected = await getSetting('startupSite', 'last');
    startupSite.innerHTML = '';

    const lastOption = document.createElement('option');
    lastOption.value = 'last';
    lastOption.textContent = t('optionsStartupLast');
    startupSite.appendChild(lastOption);

    for (const site of sites) {
      const option = document.createElement('option');
      option.value = site.id;
      option.textContent = site.name;
      startupSite.appendChild(option);
    }

    startupSite.value = sites.some(site => site.id === selected) ? selected : 'last';
    if (startupSite.value !== selected) await saveSetting('startupSite', 'last');
  }

  startupSite.addEventListener('change', () => {
    saveSetting('startupSite', startupSite.value);
  });

  /* ================= 模板列表 ================= */

  function renderTemplates() {
    tplList.innerHTML = '';

    if (templates.length === 0) {
      tplList.innerHTML = `<li class="empty-state">${esc(t('optionsEmptyTpls'))}</li>`;
      return;
    }

    templates.forEach((tpl, idx) => {
      const li = document.createElement('li');
      li.draggable = true;
      li.dataset.index = idx;

      const preview = tpl.template.replace(/\n/g, ' ↵ ').slice(0, 60);

      li.innerHTML = `
        <span class="drag-handle">⠿</span>
        <div class="item-info">
          <div class="item-name">${esc(tpl.name)}</div>
          <div class="item-detail">${esc(preview)}</div>
        </div>
        <div class="item-actions">
          <button data-action="edit" data-index="${idx}">${esc(t('optionsEdit'))}</button>
          <button data-action="del" data-index="${idx}" class="del">${esc(t('optionsDelete'))}</button>
        </div>
      `;
      tplList.appendChild(li);
    });
  }

  /* ================= 拖拽排序 ================= */

  function bindDrag(listEl, getArr, saveFn) {
    let dragIdx = null;

    listEl.addEventListener('dragstart', (e) => {
      const li = e.target.closest('li[data-index]');
      if (!li) return;
      dragIdx = parseInt(li.dataset.index, 10);
      li.classList.add('dragging');
      e.dataTransfer.effectAllowed = 'move';
    });

    listEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      const li = e.target.closest('li[data-index]');
      listEl.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
      if (li && parseInt(li.dataset.index, 10) !== dragIdx) li.classList.add('drag-over');
    });

    listEl.addEventListener('dragleave', (e) => {
      const li = e.target.closest('li[data-index]');
      if (li) li.classList.remove('drag-over');
    });

    listEl.addEventListener('drop', (e) => {
      e.preventDefault();
      const li = e.target.closest('li[data-index]');
      if (!li || dragIdx === null) return;
      const dropIdx = parseInt(li.dataset.index, 10);
      if (dropIdx === dragIdx) return;
      const arr = getArr();
      const [moved] = arr.splice(dragIdx, 1);
      arr.splice(dropIdx, 0, moved);
      dragIdx = null;
      listEl.querySelectorAll('.drag-over, .dragging').forEach(el => el.classList.remove('drag-over', 'dragging'));
      saveFn();
    });

    listEl.addEventListener('dragend', () => {
      dragIdx = null;
      listEl.querySelectorAll('.drag-over, .dragging').forEach(el => el.classList.remove('drag-over', 'dragging'));
    });
  }

  /* ================= 站点 CRUD ================= */

  function openSiteForm(site) {
    siteForm.classList.remove('hidden');
    if (site) {
      siteEditId.value = site.id;
      siteName.value = site.name;
      siteUrl.value = site.url;
      siteParam.value = site.queryParam || '';
    } else {
      siteEditId.value = '';
      siteName.value = '';
      siteUrl.value = '';
      siteParam.value = '';
    }
    siteSubmit.textContent = t('optionsSave');
    siteName.focus();
  }

  function closeSiteForm() { siteForm.classList.add('hidden'); }

  async function saveSitesAndRender() {
    await saveSites(sites);
    renderSites();
    renderLibrary();
  }

  siteForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = siteName.value.trim();
    const url = siteUrl.value.trim();
    const param = siteParam.value.trim();
    if (!name || !url) return;

    if (siteEditId.value) {
      const site = sites.find(s => s.id === siteEditId.value);
      if (site) { site.name = name; site.url = url; site.queryParam = param; }
    } else {
      sites.push({ id: uid(), name, url, queryParam: param });
    }
    await saveSitesAndRender();
    closeSiteForm();
  });

  btnAddSite.addEventListener('click', () => openSiteForm(null));
  siteCancel.addEventListener('click', closeSiteForm);

  siteList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const idx = parseInt(btn.dataset.index, 10);
    if (btn.dataset.action === 'edit') openSiteForm(sites[idx]);
    else if (btn.dataset.action === 'del') { sites.splice(idx, 1); saveSitesAndRender(); }
  });

  /* ================= 模板 CRUD ================= */

  function openTplForm(tpl) {
    tplForm.classList.remove('hidden');
    if (tpl) {
      tplEditId.value = tpl.id;
      tplName.value = tpl.name;
      tplText.value = tpl.template;
    } else {
      tplEditId.value = '';
      tplName.value = '';
      tplText.value = '';
    }
    tplSubmit.textContent = t('optionsSave');
    tplName.focus();
  }

  function closeTplForm() { tplForm.classList.add('hidden'); }

  async function saveTemplatesAndRender() {
    await saveTemplates(templates);
    renderTemplates();
  }

  tplForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = tplName.value.trim();
    const text = tplText.value.trim();
    if (!name || !text) return;

    if (tplEditId.value) {
      const tpl = templates.find(x => x.id === tplEditId.value);
      if (tpl) { tpl.name = name; tpl.template = text; }
    } else {
      templates.push({ id: uid(), name, template: text });
    }
    await saveTemplatesAndRender();
    closeTplForm();
  });

  btnAddTpl.addEventListener('click', () => openTplForm(null));
  tplCancel.addEventListener('click', closeTplForm);

  tplList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const idx = parseInt(btn.dataset.index, 10);
    if (btn.dataset.action === 'edit') openTplForm(templates[idx]);
    else if (btn.dataset.action === 'del') { templates.splice(idx, 1); saveTemplatesAndRender(); }
  });

  /* ================= 右键菜单开关 ================= */

  async function loadCtxToggle() {
    const { showContextMenu = true } = await chrome.storage.sync.get('showContextMenu');
    ctxToggle.checked = showContextMenu;
  }

  ctxToggle.addEventListener('change', () => {
    chrome.storage.sync.set({ showContextMenu: ctxToggle.checked });
  });

  /* ================= AI 站点库 ================= */

  function renderLibFilters() {
    libFilters.innerHTML = '';

    const mkBtn = (key, label) => {
      const btn = document.createElement('button');
      btn.className = 'lib-filter' + (libFilter === key ? ' active' : '');
      btn.textContent = label;
      btn.addEventListener('click', () => { libFilter = key; renderLibFilters(); renderLibrary(); });
      return btn;
    };

    libFilters.appendChild(mkBtn('all', t('optionsLibName')));
    for (const cat of CATALOG_CATEGORIES) {
      libFilters.appendChild(mkBtn(cat, t('cat' + cat.charAt(0).toUpperCase() + cat.slice(1))));
    }
  }

  function renderLibrary() {
    libGrid.innerHTML = '';
    const siteUrls = new Set(sites.map(s => s.url));
    const list = libFilter === 'all' ? AI_CATALOG : AI_CATALOG.filter(i => i.cat === libFilter);

    for (const item of list) {
      const added = siteUrls.has(item.url);
      const card = document.createElement('div');
      card.className = 'lib-card' + (added ? ' added' : '');
      card.innerHTML = `
        <div class="lib-card-info">
          <span class="lib-card-name">${esc(item.name)}</span>
          <span class="lib-card-domain">${esc(domainOf(item.url))}</span>
        </div>
        <button class="lib-add-btn" ${added ? 'disabled' : ''}>
          ${added ? esc(t('optionsLibAdded')) : esc(t('optionsLibAdd'))}
        </button>
      `;
      if (!added) {
        card.querySelector('.lib-add-btn').addEventListener('click', async () => {
          sites.push({ id: item.id || uid(), name: item.name, url: item.url, queryParam: item.queryParam || '' });
          await saveSitesAndRender();
        });
      }
      libGrid.appendChild(card);
    }
  }

  /* ================= 关于 ================= */

  function renderAbout() {
    const ver = chrome.runtime.getManifest().version;
    document.getElementById('about-version').textContent = `${t('aboutVersion')} ${ver}`;
  }

  /* ================= 恢复默认 ================= */

  btnReset.addEventListener('click', async () => {
    if (!confirm(t('optionsResetConfirm'))) return;
    await resetAll();
    sites = structuredClone(DEFAULT_SITES);
    templates = structuredClone(DEFAULT_TEMPLATES);
    renderSites();
    renderTemplates();
    renderLibrary();
    ctxToggle.checked = true;
    startupSite.value = 'last';
    chrome.storage.sync.set({ showContextMenu: true });
  });

  /* ================= 语言选择 ================= */

  const langSelect = document.getElementById('lang-select');

  async function initLangPicker() {
    const { uiLocale = 'auto' } = await chrome.storage.sync.get('uiLocale');

    for (const loc of SUPPORTED_LOCALES) {
      const opt = document.createElement('option');
      opt.value = loc.code;
      // auto 选项显示翻译后的「跟随浏览器」，其余显示各语言原生名称
      opt.textContent = loc.code === 'auto' ? t('langAuto') : loc.label;
      if (loc.code === uiLocale) opt.selected = true;
      langSelect.appendChild(opt);
    }

    langSelect.addEventListener('change', async () => {
      await chrome.storage.sync.set({ uiLocale: langSelect.value });
      location.reload();
    });
  }

  /* ================= 初始化 ================= */

  async function init() {
    await initI18n();
    applyI18n();
    document.title = t('optionsTitle');

    sites = await getSites();
    templates = await getTemplates();

    bindDrag(siteList, () => sites, saveSitesAndRender);
    bindDrag(tplList, () => templates, saveTemplatesAndRender);

    renderSites();
    renderTemplates();
    renderLibFilters();
    renderLibrary();
    renderAbout();
    loadCtxToggle();
    initLangPicker();
  }

  init();

})();
