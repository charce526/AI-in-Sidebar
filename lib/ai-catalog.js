/**
 * ai-catalog.js — AI 库：精选 AI 网站目录
 * 用户可在设置页浏览并一键添加到侧边栏。
 * 分类 key 对应 _locales 中的 cat* 消息。
 */

const AI_CATALOG = [
  /* ===== 对话聊天 ===== */
  { id: 'chatgpt',    name: 'ChatGPT',        url: 'https://chatgpt.com/',                  cat: 'chat',    queryParam: 'q' },
  { id: 'claude',     name: 'Claude',         url: 'https://claude.ai/new',                 cat: 'chat' },
  { id: 'gemini',     name: 'Gemini',         url: 'https://gemini.google.com/app',         cat: 'chat' },
  { id: 'grok',       name: 'Grok',           url: 'https://grok.com/',                     cat: 'chat' },
  { id: 'deepseek',   name: 'DeepSeek',       url: 'https://chat.deepseek.com/',            cat: 'chat' },
  { id: 'copilot',    name: 'Microsoft Copilot', url: 'https://copilot.microsoft.com/',     cat: 'chat' },
  { id: 'meta',       name: 'Meta AI',        url: 'https://www.meta.ai/',                  cat: 'chat' },
  { id: 'mistral',    name: 'Le Chat (Mistral)', url: 'https://chat.mistral.ai/chat',       cat: 'chat' },
  { id: 'perplexity', name: 'Perplexity',     url: 'https://www.perplexity.ai/',            cat: 'chat' },
  { id: 'pi',         name: 'Pi',             url: 'https://pi.ai/talk',                    cat: 'chat' },
  { id: 'poe',        name: 'Poe',            url: 'https://poe.com/',                      cat: 'chat' },
  { id: 'huggingchat',name: 'HuggingChat',    url: 'https://huggingface.co/chat/',          cat: 'chat' },
  { id: 'character',  name: 'Character.AI',   url: 'https://character.ai/',                 cat: 'chat' },
  { id: 'cohere',     name: 'Coral (Cohere)', url: 'https://coral.cohere.com/',             cat: 'chat' },

  /* ===== 国产 AI ===== */
  { id: 'doubao',     name: '豆包',           url: 'https://www.doubao.com/chat/',          cat: 'chinese' },
  { id: 'qwen',       name: '通义千问',       url: 'https://www.qianwen.com/',              cat: 'chinese' },
  { id: 'yuanbao',    name: '腾讯元宝',       url: 'https://yuanbao.tencent.com/',          cat: 'chinese' },
  { id: 'ernie',      name: '文心一言',       url: 'https://yiyan.baidu.com/',              cat: 'chinese' },
  { id: 'chatglm',    name: '智谱清言',       url: 'https://chatglm.cn/',                   cat: 'chinese' },
  { id: 'spark',      name: '讯飞星火',       url: 'https://xinghuo.xfyun.cn/',            cat: 'chinese' },
  { id: 'kimi',       name: 'Kimi',           url: 'https://kimi.moonshot.cn/',             cat: 'chinese' },
  { id: 'tiangong',   name: '天工 AI',        url: 'https://www.tiangong.cn/',              cat: 'chinese' },
  { id: 'hailuo',     name: '海螺 AI',        url: 'https://hailuoai.com/',                 cat: 'chinese' },
  { id: 'ai360',      name: '360 智脑',       url: 'https://ai.360.com/',                   cat: 'chinese' },

  /* ===== 编程开发 ===== */
  { id: 'v0',         name: 'v0 (Vercel)',    url: 'https://v0.dev/',                       cat: 'code' },
  { id: 'bolt',       name: 'Bolt.new',       url: 'https://bolt.new/',                     cat: 'code' },
  { id: 'replit',     name: 'Replit AI',      url: 'https://replit.com/',                   cat: 'code' },
  { id: 'phind',      name: 'Phind',          url: 'https://www.phind.com/',                cat: 'code' },
  { id: 'codeium',    name: 'Codeium',        url: 'https://codeium.com/',                  cat: 'code' },
  { id: 'cursor',     name: 'Cursor',         url: 'https://www.cursor.com/',               cat: 'code' },
  { id: 'lovable',    name: 'Lovable',        url: 'https://lovable.dev/',                  cat: 'code' },

  /* ===== 图像生成 ===== */
  { id: 'midjourney', name: 'Midjourney',     url: 'https://www.midjourney.com/',           cat: 'image' },
  { id: 'leonardo',   name: 'Leonardo AI',    url: 'https://leonardo.ai/',                  cat: 'image' },
  { id: 'ideogram',   name: 'Ideogram',       url: 'https://ideogram.ai/',                  cat: 'image' },
  { id: 'playground', name: 'Playground',     url: 'https://playground.com/',               cat: 'image' },
  { id: 'clipdrop',   name: 'Clipdrop',       url: 'https://clipdrop.co/',                  cat: 'image' },
  { id: 'flux',       name: 'FLUX (Replicate)', url: 'https://replicate.com/',             cat: 'image' },

  /* ===== 搜索研究 ===== */
  { id: 'you',        name: 'You.com',        url: 'https://you.com/',                      cat: 'search' },
  { id: 'consensus',  name: 'Consensus',      url: 'https://consensus.app/',                cat: 'search' },
  { id: 'elicit',     name: 'Elicit',         url: 'https://elicit.com/',                   cat: 'search' },
  { id: 'scite',      name: 'Scite',          url: 'https://scite.ai/',                     cat: 'search' },
  { id: 'wolfram',    name: 'Wolfram Alpha',  url: 'https://www.wolframalpha.com/',         cat: 'search' },

  /* ===== 写作助手 ===== */
  { id: 'jasper',     name: 'Jasper',         url: 'https://www.jasper.ai/',                cat: 'writing' },
  { id: 'copyai',     name: 'Copy.ai',        url: 'https://www.copy.ai/',                  cat: 'writing' },
  { id: 'grammarly',  name: 'Grammarly',      url: 'https://www.grammarly.com/',            cat: 'writing' },
  { id: 'quillbot',   name: 'QuillBot',       url: 'https://quillbot.com/',                 cat: 'writing' },
  { id: 'notionai',   name: 'Notion AI',      url: 'https://www.notion.so/product/ai',      cat: 'writing' },

  /* ===== 视频音乐 ===== */
  { id: 'runway',     name: 'Runway',         url: 'https://runwayml.com/',                 cat: 'media' },
  { id: 'suno',       name: 'Suno',           url: 'https://suno.com/',                     cat: 'media' },
  { id: 'udio',       name: 'Udio',           url: 'https://www.udio.com/',                 cat: 'media' },
  { id: 'pika',       name: 'Pika',           url: 'https://pika.art/',                     cat: 'media' },
  { id: 'kling',      name: '可灵 (Kling)',   url: 'https://klingai.com/',                  cat: 'media' },

  /* ===== 其他 ===== */
  { id: 'notebooklm', name: 'NotebookLM',     url: 'https://notebooklm.google.com/',        cat: 'other' },
  { id: 'gamma',      name: 'Gamma',          url: 'https://gamma.app/',                    cat: 'other' },
  { id: 'otter',      name: 'Otter.ai',       url: 'https://otter.ai/',                     cat: 'other' },
];

/** 分类顺序 */
const CATALOG_CATEGORIES = ['chat', 'chinese', 'code', 'image', 'search', 'writing', 'media', 'other'];
