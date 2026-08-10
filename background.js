/**
 * background.js — Service Worker
 * 负责：右键菜单管理、侧边栏打开、Prompt 中转。
 *
 * Prompt 传递机制：
 *   右键菜单点击 → background 写入 chrome.storage.session("pendingPrompt")
 *   → 侧边栏通过 storage.onChanged 监听并消费（无需消息重试）
 */

importScripts('lib/storage.js');

/* ================= 安装 / 更新 ================= */

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    // 首次安装：写入默认配置
    await saveSites(structuredClone(DEFAULT_SITES));
    await saveTemplates(structuredClone(DEFAULT_TEMPLATES));
  }
  await migrateSiteUrls();
  await rebuildContextMenus();
  await syncHeaderRules();
});

/** 将已有用户配置中的千问旧地址迁移到当前官网。 */
async function migrateSiteUrls() {
  const sites = await getSites();
  let changed = false;

  for (const site of sites) {
    if (site.id === 'qwen' && /^https:\/\/tongyi\.aliyun\.com\/qianwen\/?/.test(site.url)) {
      site.url = 'https://www.qianwen.com/';
      changed = true;
    }
  }

  if (changed) await saveSites(sites);
}

/* ================= 右键菜单 ================= */

async function rebuildContextMenus() {
  await chrome.contextMenus.removeAll();

  // 用户关闭了右键菜单
  const { showContextMenu = true } = await chrome.storage.sync.get('showContextMenu');
  if (!showContextMenu) return;

  const templates = await getTemplates();

  // 父级菜单
  chrome.contextMenus.create({
    id: 'ai-sidebar-parent',
    title: chrome.i18n.getMessage('menuSendTo') || 'Send to AI in Sidebar',
    contexts: ['selection'],
  });

  // 子菜单：每个 prompt 模板一项
  for (const tpl of templates) {
    chrome.contextMenus.create({
      id: 'tpl-' + tpl.id,
      parentId: 'ai-sidebar-parent',
      title: tpl.name,
      contexts: ['selection'],
    });
  }

  // 分隔线 + 打开侧边栏
  chrome.contextMenus.create({
    id: 'ai-sidebar-sep',
    type: 'separator',
    parentId: 'ai-sidebar-parent',
    contexts: ['selection'],
  });

  chrome.contextMenus.create({
    id: 'ai-sidebar-open',
    parentId: 'ai-sidebar-parent',
    title: chrome.i18n.getMessage('menuOpen') || 'Open AI in Sidebar',
    contexts: ['selection'],
  });
}

// 模板变化时重建菜单；站点变化时同步 header 规则
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== 'sync') return;
  if (changes.templates || changes.showContextMenu) rebuildContextMenus();
  if (changes.sites) syncHeaderRules();
});

/* ================= declarativeNetRequest 动态规则 ================= */

const DYNAMIC_RULE_BASE_ID = 1000;

/**
 * 根据用户配置的站点列表，为所有域名创建动态 header 剥离规则。
 * 静态规则 (rules.json) 已覆盖默认 8 个域名，动态规则补充用户自定义域名。
 */
async function syncHeaderRules() {
  const sites = await getSites();

  // 提取所有域名（去重）
  const domains = new Set();
  for (const site of sites) {
    try {
      domains.add(new URL(site.url).hostname);
    } catch (_) { /* 无效 URL 跳过 */ }
  }

  // 清除旧动态规则
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const removeIds = existing.map(r => r.id);

  // 构建新规则：每个域名一条
  const addRules = [...domains].map((domain, i) => ({
    id: DYNAMIC_RULE_BASE_ID + i,
    priority: 1,
    action: {
      type: 'modifyHeaders',
      responseHeaders: [
        { header: 'X-Frame-Options', operation: 'remove' },
        { header: 'Content-Security-Policy', operation: 'remove' },
      ],
    },
    condition: {
      requestDomains: [domain],
      resourceTypes: ['sub_frame'],
    },
  }));

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: removeIds,
    addRules: addRules,
  });

  console.log('[AI in Sidebar] header-strip rules synced:',
    addRules.length, 'domains →', [...domains].join(', '));
}

/* ================= 菜单点击 ================= */

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  // 仅打开侧边栏
  if (info.menuItemId === 'ai-sidebar-open') {
    openSidePanel(tab);
    return;
  }

  // Prompt 模板
  if (typeof info.menuItemId === 'string' && info.menuItemId.startsWith('tpl-')) {
    // 必须在右键点击的用户手势仍有效时立即请求打开侧边栏。
    // 如果先等待 storage 读取，Chrome 可能拒绝 sidePanel.open()。
    const openPromise = openSidePanel(tab);
    const tplId = info.menuItemId.slice(4);
    const templates = await getTemplates();
    const tpl = templates.find(t => t.id === tplId);
    if (!tpl || !info.selectionText) return;

    const promptText = tpl.template
      .replace(/\{\{text\}\}/g, info.selectionText.trim())
      .replace(/\{\{url\}\}/g, tab ? tab.url || '' : '')
      .replace(/\{\{title\}\}/g, tab ? tab.title || '' : '');

    await openPromise;

    // 写入 session storage，侧边栏会监听并消费
    await chrome.storage.session.set({
      pendingPrompt: {
        text: promptText,
        templateName: tpl.name,
        ts: Date.now(),
      },
    });
  }
});

/* ================= 工具栏图标点击 → 打开侧边栏 ================= */

chrome.action.onClicked.addListener(async (tab) => {
  await openSidePanel(tab);
});

async function openSidePanel(tab) {
  try {
    if (tab && tab.windowId) {
      await chrome.sidePanel.open({ windowId: tab.windowId });
    }
  } catch (_) {
    // 部分 Chromium 版本不支持，忽略
  }
}
