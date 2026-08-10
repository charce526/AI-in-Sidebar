/**
 * sidebar.js — 侧边栏逻辑
 * 功能：AI 站点切换、iframe 加载、Prompt 接收与投递、i18n。
 *
 * Prompt 投递策略（按优先级）：
 *   1. 站点配置了 queryParam → URL 参数拼接
 *   2. postMessage → content.js 填入对话框
 */

(function () {
  'use strict';

  /* ---------- DOM ---------- */
  const siteSelect    = document.getElementById('site-select');
  const btnReload     = document.getElementById('btn-reload');
  const btnExternal   = document.getElementById('btn-external');
  const btnSettings   = document.getElementById('btn-settings');
  const aiFrame       = document.getElementById('ai-frame');
  const frameFallback = document.getElementById('frame-fallback');
  const btnFallback   = document.getElementById('btn-fallback-open');
  const promptBar     = document.getElementById('prompt-bar');
  const promptLabel   = document.getElementById('prompt-bar-label');
  const promptText    = document.getElementById('prompt-bar-text');
  const btnCopy       = document.getElementById('btn-copy-prompt');
  const btnDismiss    = document.getElementById('btn-dismiss-prompt');

  /* ---------- 状态 ---------- */
  let sites = [];
  let currentSite = null;
  let lastPrompt = '';
  let pendingPrompt = null;
  let frameReady = false;

  /* ================= 站点管理 ================= */

  async function loadSites() {
    sites = await getSites();
    await renderSelect();
  }

  async function renderSelect() {
    siteSelect.innerHTML = '';

    if (sites.length === 0) {
      const opt = document.createElement('option');
      opt.textContent = t('sidebarEmptySites');
      opt.disabled = true;
      siteSelect.appendChild(opt);
      showFallback(t('sidebarFallbackMsg'));
      return;
    }

    for (const site of sites) {
      const opt = document.createElement('option');
      opt.value = site.id;
      opt.textContent = site.name;
      siteSelect.appendChild(opt);
    }

    const startupSite = await getSetting('startupSite', 'last');
    const saved = localStorage.getItem('ai-sidebar-current');
    const targetId = startupSite === 'last' ? saved : startupSite;
    const target = sites.find(s => s.id === targetId) || sites[0];
    siteSelect.value = target.id;
    switchSite(target.id);
  }

  function switchSite(id) {
    const site = sites.find(s => s.id === id);
    if (!site) return;

    currentSite = site;
    localStorage.setItem('ai-sidebar-current', id);
    hideFallback();
    setSrc(site.url);
  }

  /* ================= iframe 加载 ================= */

  let loadTimer = null;

  function setSrc(url) {
    clearTimeout(loadTimer);
    frameReady = false;
    aiFrame.src = url;

    loadTimer = setTimeout(() => {
      showFallback(t('sidebarFallbackMsg'));
    }, 12000);
  }

  aiFrame.addEventListener('load', () => {
    clearTimeout(loadTimer);
    if (!aiFrame.src || aiFrame.src === 'about:blank') return;
    frameReady = true;
    hideFallback();

    if (pendingPrompt) {
      const { text, templateName } = pendingPrompt;
      pendingPrompt = null;
      deliverPrompt(text, templateName);
    }
  });

  function showFallback(msg) {
    frameFallback.querySelector('p').textContent = msg || t('sidebarFallbackMsg');
    frameFallback.classList.remove('hidden');
  }

  function hideFallback() {
    frameFallback.classList.add('hidden');
  }

  function openExternal() {
    let url = currentSite ? currentSite.url : 'about:blank';
    try {
      // 尝试取 iframe 当前实际地址（用户在 AI 站内导航后会变）
      const href = aiFrame.contentWindow.location.href;
      if (href && href !== 'about:blank') url = href;
    } catch (_) { /* 跨域无法读取，用初始地址 */ }
    chrome.tabs.create({ url });
  }

  /* ================= Prompt 投递 ================= */

  function deliverPrompt(text, templateName) {
    lastPrompt = text;

    if (currentSite && currentSite.queryParam) {
      const sep = currentSite.url.includes('?') ? '&' : '?';
      const url = currentSite.url + sep
        + encodeURIComponent(currentSite.queryParam) + '='
        + encodeURIComponent(text);
      setSrc(url);
      showPromptBar(templateName, text, t('sidebarPromptUrlSent'));
      return;
    }

    // postMessage → content.js 尝试填入，同时始终提供手动复制兜底。
    showPromptBar(templateName, text, t('sidebarPromptFillSent'));
    try {
      aiFrame.contentWindow.postMessage(
        { type: 'ai-sidebar-fill', text: text },
        '*'
      );
    } catch (_) { /* 跨域限制，忽略 */ }
  }

  function handlePrompt(text, templateName) {
    if (frameReady) {
      deliverPrompt(text, templateName);
    } else {
      pendingPrompt = { text, templateName };
    }
  }

  function showPromptBar(label, text, method) {
    promptLabel.textContent = `「${label}」${method}`;
    promptText.textContent = text;
    promptBar.classList.remove('hidden');
  }

  /* ---------- 监听 session storage ---------- */

  chrome.storage.onChanged.addListener(async (changes, area) => {
    if (area !== 'session' || !changes.pendingPrompt) return;

    const prompt = changes.pendingPrompt.newValue;
    if (!prompt) return;

    await chrome.storage.session.remove('pendingPrompt');
    if (Date.now() - prompt.ts > 10000) return;

    handlePrompt(prompt.text, prompt.templateName);
  });

  /* ---------- 监听 sync storage ---------- */

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.sites) {
      loadSites();
    }
  });

  /* ================= 事件绑定 ================= */

  siteSelect.addEventListener('change', () => switchSite(siteSelect.value));
  btnReload.addEventListener('click', () => {
    if (currentSite) setSrc(currentSite.url);
  });
  btnExternal.addEventListener('click', openExternal);
  btnFallback.addEventListener('click', openExternal);
  btnSettings.addEventListener('click', () => chrome.runtime.openOptionsPage());

  btnCopy.addEventListener('click', () => {
    if (lastPrompt) {
      navigator.clipboard.writeText(lastPrompt).catch(() => {});
      btnCopy.textContent = '✓';
      setTimeout(() => { btnCopy.textContent = t('sidebarCopy'); }, 1500);
    }
  });

  btnDismiss.addEventListener('click', () => {
    promptBar.classList.add('hidden');
  });

  /* ================= 初始化 ================= */

  (async () => {
    await initI18n();
    applyI18n();
    await loadSites();

    const result = await chrome.storage.session.get('pendingPrompt');
    if (result.pendingPrompt) {
      const prompt = result.pendingPrompt;
      chrome.storage.session.remove('pendingPrompt');
      if (Date.now() - prompt.ts < 10000) {
        pendingPrompt = { text: prompt.text, templateName: prompt.templateName };
      }
    }
  })();

})();
