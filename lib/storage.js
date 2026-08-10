/**
 * storage.js — 共享存储模块
 * 提供 AI 站点和 Prompt 模板的读写操作，基于 chrome.storage.sync。
 */

const DEFAULT_SITES = [
  { id: 'chatgpt',  name: 'ChatGPT',  url: 'https://chatgpt.com/',            queryParam: 'q' },
  { id: 'claude',   name: 'Claude',   url: 'https://claude.ai/new',           queryParam: '' },
  { id: 'gemini',   name: 'Gemini',   url: 'https://gemini.google.com/app',   queryParam: '' },
  { id: 'grok',     name: 'Grok',     url: 'https://grok.com/',               queryParam: '' },
  { id: 'doubao',   name: '豆包',      url: 'https://www.doubao.com/chat/',    queryParam: '' },
  { id: 'qwen',     name: '通义千问',  url: 'https://www.qianwen.com/',          queryParam: '' },
  { id: 'yuanbao',  name: '腾讯元宝',  url: 'https://yuanbao.tencent.com/',    queryParam: '' },
  { id: 'deepseek', name: 'DeepSeek', url: 'https://chat.deepseek.com/',      queryParam: '' },
];

const DEFAULT_TEMPLATES = [
  { id: 'translate-zh', name: '翻译成中文',   template: '请把下面的内容翻译成简体中文，保持原文意思和格式：\n{{text}}' },
  { id: 'translate-en', name: '翻译成英文',   template: 'Please translate the following content into English, preserving the original meaning and format:\n{{text}}' },
  { id: 'explain',      name: '解释一下',     template: '请用通俗易懂的语言解释下面这段内容：\n{{text}}' },
  { id: 'summarize',    name: '总结要点',     template: '请把下面这段内容总结成 3-5 条要点：\n{{text}}' },
  { id: 'polish',       name: '润色改写',     template: '请在保留原意的前提下润色并改写下面这段文字，让表达更清晰：\n{{text}}' },
  { id: 'extract',      name: '提取关键信息', template: '请从下面这段内容中提取关键信息（人名、日期、金额、结论等），用列表输出：\n{{text}}' },
  { id: 'explain-code', name: '解释代码',     template: '请逐步解释下面这段代码的功能与逻辑：\n```\n{{text}}\n```' },
  { id: 'ask-page',     name: '结合页面提问', template: '我正在阅读这篇文章（来源：{{title}}，链接：{{url}}）。请基于以下问题给出回答：\n问题：{{text}}' },
];

/* ---------- 通用读写 ---------- */

function getSites() {
  return chrome.storage.sync.get({ sites: DEFAULT_SITES }).then(r => r.sites);
}

function saveSites(sites) {
  return chrome.storage.sync.set({ sites });
}

function getTemplates() {
  return chrome.storage.sync.get({ templates: DEFAULT_TEMPLATES }).then(r => r.templates);
}

function saveTemplates(templates) {
  return chrome.storage.sync.set({ templates });
}

function getSetting(key, fallback) {
  return chrome.storage.sync.get({ [key]: fallback }).then(r => r[key]);
}

function saveSetting(key, value) {
  return chrome.storage.sync.set({ [key]: value });
}

/* ---------- 工具 ---------- */

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function resetAll() {
  return chrome.storage.sync.set({
    sites: structuredClone(DEFAULT_SITES),
    templates: structuredClone(DEFAULT_TEMPLATES),
    startupSite: 'last',
  });
}
