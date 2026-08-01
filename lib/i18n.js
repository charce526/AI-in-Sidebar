/**
 * i18n.js — 多语言辅助模块
 * 支持手动切换语言（覆盖浏览器默认），也支持 auto 跟随浏览器。
 *
 * 用法：
 *   await initI18n();       // 页面加载时调用一次
 *   t('someKey')            // 取翻译文本
 *   applyI18n()             // 批量翻译 data-i18n / data-i18n-title 元素
 */

let _messages = null;

const SUPPORTED_LOCALES = [
  { code: 'auto',  label: '🌐' },
  { code: 'en',    label: 'English' },
  { code: 'zh_CN', label: '简体中文' },
  { code: 'zh_TW', label: '繁體中文' },
  { code: 'ja',    label: '日本語' },
  { code: 'ko',    label: '한국어' },
];

async function initI18n() {
  const { uiLocale } = await chrome.storage.sync.get('uiLocale');
  if (uiLocale && uiLocale !== 'auto') {
    try {
      const url = chrome.runtime.getURL(`_locales/${uiLocale}/messages.json`);
      const resp = await fetch(url);
      _messages = await resp.json();
    } catch (_) {
      _messages = null;
    }
  }
}

function t(key) {
  if (_messages && _messages[key]) return _messages[key].message;
  return chrome.i18n.getMessage(key) || key;
}

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    el.title = t(el.dataset.i18nTitle);
  });
}
