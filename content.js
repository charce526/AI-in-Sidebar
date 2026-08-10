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
    { host: 'qianwen.com',           sels: ['[data-slate-editor="true"][contenteditable="true"]'] },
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
      if (el.matches('[data-slate-editor="true"]')) {
        fillSlateEditor(el, text);
      } else {
        fillContentEditable(el, text);
      }
    }
  }

  /**
   * Slate 编辑器必须通过自身的粘贴事件更新内部 document model。
   * 直接改 contenteditable DOM 会出现“看得到文字，但发送的是旧内容”。
   */
  function fillSlateEditor(el, text) {
    el.focus();
    selectEditorContents(el);

    const transfer = new DataTransfer();
    transfer.setData('text/plain', text);
    const pasteEvent = new ClipboardEvent('paste', {
      bubbles: true,
      cancelable: true,
      composed: true,
      clipboardData: transfer,
    });

    // Slate 的 onPaste 会 preventDefault 并把数据写入编辑器状态。
    const handled = !el.dispatchEvent(pasteEvent);
    if (handled) return;

    // 某些 Slate 版本没有注册 paste handler，改走 beforeinput。
    const beforeInput = new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      composed: true,
      inputType: 'insertText',
      data: text,
    });
    const inputHandled = !el.dispatchEvent(beforeInput);
    if (!inputHandled) fillContentEditable(el, text);
  }

  function selectEditorContents(el) {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(el);
    selection.removeAllRanges();
    selection.addRange(range);
    document.dispatchEvent(new Event('selectionchange'));
    return selection;
  }

  /**
   * 替换 contenteditable 内容，同时让 React / Vue / ProseMirror / Lexical
   * 收到浏览器编辑操作产生的事件。不能先直接设置 textContent：那只会改变
   * 可见 DOM，编辑器内部状态仍可能保留旧值（千问会因此保持发送按钮禁用）。
   */
  function fillContentEditable(el, text) {
    el.focus();

    // 先通过 Selection 选中编辑器内容，再让浏览器执行替换。
    // 相比直接清空 textContent，这也能正确保留多行 Prompt（元宝）。
    const selection = selectEditorContents(el);

    let inserted = false;
    try {
      inserted = document.execCommand('insertText', false, text);
    } catch (_) { /* 使用下方兜底 */ }

    if (!inserted || !editableText(el)) {
      // 不支持 execCommand 的页面：更新 DOM 后显式通知框架。
      el.replaceChildren(document.createTextNode(text));
      el.dispatchEvent(new InputEvent('input', {
        bubbles: true,
        composed: true,
        inputType: 'insertFromPaste',
        data: text,
      }));
    } else {
      // 部分编辑器不会把 execCommand 的 input 事件冒泡到框架根节点，补发一次。
      el.dispatchEvent(new InputEvent('input', {
        bubbles: true,
        composed: true,
        inputType: 'insertText',
        data: text,
      }));
    }

    // 将光标放到末尾，行为与用户粘贴文本一致。
    const endRange = document.createRange();
    endRange.selectNodeContents(el);
    endRange.collapse(false);
    selection.removeAllRanges();
    selection.addRange(endRange);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function editableText(el) {
    return (el.innerText || el.textContent || '').trim();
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
