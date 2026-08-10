# AI in Sidebar (AI在左右)

> 将 AI 网站停靠在浏览器侧边栏，浏览网页的同时与 AI 对话。
> Dock AI websites in your browser sidebar. Chat with AI while browsing.

![icon](icons/icon128.png)

## 功能特性 / Features

- **侧边栏 AI 对话** — 在浏览器侧边栏中直接打开 ChatGPT、Claude、Gemini、DeepSeek 等 AI 网站，无需切换标签页
- **右键快捷发送** — 选中网页文本后右键，一键翻译、解释、总结、润色，自动填入 AI 对话框
- **AI 站点库** — 内置 55+ 热门 AI 站点，一键添加到侧边栏
- **多语言** — 支持 English、简体中文、繁體中文、日本語、한국어，可手动切换
- **高度可定制** — 自定义站点、排序、Prompt 模板，支持 `{{text}}` `{{url}}` `{{title}}` 占位符
- **兼容所有 Chromium 浏览器** — Chrome、Edge、Brave、Arc 等

## 截图 / Screenshots

### 侧边栏对话
![sidebar](screenshots/sidebar.png)

### 右键菜单
![context-menu](screenshots/context-menu.png)

### 设置页面
![settings](screenshots/settings.png)

## 安装 / Installation

### 方式一：从扩展商店安装（推荐）

- **Microsoft Edge Add-ons**：[AI in Sidebar](https://microsoftedge.microsoft.com/addons/detail/nafplkjaholfgifolndegnapcacpioac)

### 方式二：开发者模式加载

1. 下载本仓库源码或 Release 中的 `.zip` 压缩包并解压
2. 打开浏览器，访问 `chrome://extensions`（Edge 为 `edge://extensions`）
3. 开启右上角「开发者模式」
4. 点击「加载已解压的扩展程序」，选择解压后的文件夹
5. 工具栏出现扩展图标即安装成功

### 方式三：从 Release 安装

1. 前往 [Releases](https://github.com/charce526/AI-in-Sidebar/releases) 下载最新 `.zip`
2. 解压后按上述步骤加载

## 使用指南 / Usage

### 打开侧边栏

点击浏览器工具栏的扩展图标，侧边栏将打开并加载上次使用的 AI 站点。

### 切换 AI 站点

侧边栏顶部的下拉列表可快速切换不同的 AI 网站。

### 右键发送文本

1. 在任意网页上选中一段文本
2. 右键 → 「发送到 AI在左右」（英文环境为 "Send to AI in Sidebar"）
3. 选择操作（翻译、解释、总结等）
4. 文本自动填入侧边栏中当前 AI 的对话输入框

### 内置 Prompt 模板

| 模板 | 说明 |
|------|------|
| 翻译成中文 | 将选中文本翻译为简体中文 |
| 翻译成英文 | 将选中文本翻译为英文 |
| 解释一下 | 用通俗语言解释选中内容 |
| 总结要点 | 总结为 3-5 条要点 |
| 润色改写 | 保留原意，优化表达 |
| 提取关键信息 | 提取人名、日期、金额、结论等 |
| 解释代码 | 逐步解释代码功能与逻辑 |
| 结合页面提问 | 附带页面标题和链接进行提问 |

模板支持三个占位符：
- `{{text}}` — 选中的文本
- `{{url}}` — 当前页面地址
- `{{title}}` — 当前页面标题

### 设置

点击侧边栏工具栏的 ⚙ 齿轮图标进入设置页面，包含三个页签：

- **AI 站点** — 管理已配置的站点（拖拽排序、增删改），右侧 AI 站点库可一键添加
- **右键菜单** — 开关右键菜单、管理 Prompt 模板
- **关于** — 版本信息、作者、隐私说明

## 权限说明 / Permissions

| 权限 | 用途 |
|------|------|
| `sidePanel` | 在浏览器侧边栏中显示 AI 网站 |
| `contextMenus` | 添加右键菜单项 |
| `storage` | 保存站点配置和 Prompt 模板 |
| `declarativeNetRequest` | 移除 AI 网站的 iframe 嵌入限制（X-Frame-Options / CSP） |
| `host_permissions (<all_urls>)` | 为任意域名的 AI 站点剥离响应头，支持用户自定义站点 |

## 隐私 / Privacy

- 本扩展**不直接提供**任何 AI 服务，所有 AI 能力均由第三方网站提供
- 本扩展**不收集、不存储、不传输**任何用户数据
- 所有配置仅保存在浏览器本地存储（`chrome.storage.sync`）中

## 项目结构 / Structure

```
AI-in-Sidebar/
├── manifest.json          # 扩展清单 (MV3)
├── background.js          # Service Worker（右键菜单、规则管理）
├── content.js             # Content Script（填入 AI 对话框）
├── rules.json             # declarativeNetRequest 静态规则
├── lib/
│   ├── storage.js         # 存储模块（站点 & 模板 CRUD）
│   ├── i18n.js            # 多语言辅助模块
│   └── ai-catalog.js      # AI 站点库数据（55+ 站点）
├── sidebar/               # 侧边栏 UI
├── options/               # 设置页 UI
├── icons/                 # 扩展图标
├── _locales/              # 多语言文件（en/zh_CN/zh_TW/ja/ko）
└── scripts/               # 开发工具
```

## 作者 / Author

**charce526** — [GitHub](https://github.com/charce526)

## 许可证 / License

Apache License 2.0
