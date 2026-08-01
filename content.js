/**
 * content.js — 注入到 AI 站点的 Content Script
 *
 * 监听来自侧边栏 iframe 父窗口的 postMessage，
 * 找到当前页面的聊天输入框并填入文本。
 *
 * 消息格式：{ type: 'ai-sidebar-fill', text: '...' }
 */

(function () {
  'use strict';

  /* ================= 站点专属选择器 ================= */

  const SITE_SELECTORS = [
    // ChatGPT
    { host: 'chatgpt.com',           sels: ['#prompt-textarea'] },
    // Claude
    { host: 'claude.ai',             sels: ['div.ProseMirror[contenteditable="true"]', '.ProseMirror'] },
    // Gemini
    { host: 'gemini.google.com',     sels: ['.ql-editor', 'rich-textarea [contenteditable="true"]'] },
    // DeepSeek
    { host: 'deepseek.com',          sels: ['#chat-input', 'textarea'] },
    // Grok
    { host: 'grok.com',              sels: ['textarea', '[contenteditable="true"]'] },
    // 豆包
    { host: 'doubao.com',            sels: ['textarea', '[contenteditable="true"]'] },
    // 通义千问
    { host: 'tongyi.aliyun.com',     sels: ['textarea', '[contenteditable="true"]'] },
    // 腾讯元宝
    { host: 'yuanbao.tencent.com',   sels: ['textarea', '[contenteditable="true"]'] },
    // Copilot
    { host: 'copilot.microsoft.com', sels: ['textarea', '#searchbox'] },
    // Mistral
    { host: 'chat.mistral.ai',       sels: ['textarea', '[contenteditable="true"]'] },
  ];

  // 通用兜底选择器（按优先级）
  const GENERIC_SELECTORS = [
    'textarea',
    '[contenteditable="true"][role="textbox"]',
    '[contenteditable="true"]',
    '[role="textbox"]',
  ];

  /* ================= 查找输入框 ================= */

  function findChatInput() {
    const host = location.hostname;

    // 先尝试站点专属选择器
    for (const site of SITE_SELECTORS) {
      if (host === site.host || host.endsWith('.' + site.host)) {
        for (const sel of site.sels) {
          const el = document.querySelector(sel);
          if (el && isVisible(el)) return el;
        }
      }
    }

    // 兜底：通用选择器
    for (const sel of GENERIC_SELECTORS) {
      const els = document.querySelectorAll(sel);
      for (const el of els) {
        if (isVisible(el) && isEditable(el)) return el;
      }
    }

    return null;
  }

  function isVisible(el) {
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    const style = getComputedStyle(el);
    return style.display !== 'none' && style.visibility !== 'hidden';
  }

  function isEditable(el) {
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') return true;
    if (el.isContentEditable) return true;
    return false;
  }

  /* ================= 填入文本 ================= */

  function fillInput(el, text) {
    el.focus();

    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      // 用原生 setter 触发 React / Vue 等框架的状态更新
      const proto = el.tagName === 'TEXTAREA'
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (setter) {
        setter.call(el, text);
      } else {
        el.value = text;
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));

    } else if (el.isContentEditable) {
      // contenteditable（ChatGPT / Claude / Gemini 等）
      // execCommand 虽已废弃，但能正确触发各框架的事件链
      el.textContent = '';
      el.focus();
      const ok = document.execCommand('insertText', false, text);
      if (!ok || !el.textContent) {
        // 兜底
        el.textContent = text;
        el.dispatchEvent(new InputEvent('input', {
          bubbles: true,
          inputType: 'insertText',
          data: text,
        }));
      }
    }
  }

  /* ================= 带重试的填入 ================= */

  function tryFill(text, retries) {
    const input = findChatInput();
    if (input) {
      fillInput(input, text);
      return;
    }
    if (retries > 0) {
      setTimeout(() => tryFill(text, retries - 1), 600);
    }
  }

  /* ================= 监听 postMessage ================= */

  window.addEventListener('message', (event) => {
    // 只接受来自父窗口（侧边栏）的消息
    if (event.source !== window.parent) return;
    if (!event.data || event.data.type !== 'ai-sidebar-fill') return;

    const text = event.data.text;
    if (!text || typeof text !== 'string') return;

    // 最多重试 8 次（约 5 秒），等待 SPA 渲染完输入框
    tryFill(text, 8);
  });

})();
