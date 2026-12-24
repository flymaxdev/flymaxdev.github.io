# lab/

站内 Demo 的源码与构建产物，对应 `prototypes.html` 与 `three.html` 里的「演示」链接。

| 目录 | 内容 | 入口 |
| --- | --- | --- |
| `crm/` | CRM 后台的构建产物（由 `crm-src/` 构建） | `crm/index.html` |
| `crm-src/` | CRM 后台源码：Vue 3 + Vite + TypeScript + Element Plus | `npm install && npm run dev` |
| `tools/` | 效率工具：JSON / Base64 / URL 编码 / 时间戳 / 文本统计 | `tools/index.html` |
| `motion/` | 交互实验：磁吸按钮、拖拽排序、弹簧卡片、滚动进度 | `motion/index.html` |
| `table/` | 表格与筛选器 | `table/index.html` |
| `charts/` | 图表卡片：趋势线、漏斗、占比条 | `charts/index.html` |
| `form/` | 三步表单：分步校验、草稿暂存 | `form/index.html` |
| `keys/` | 全局快捷键与命令面板 | `keys/index.html` |
| `board/` | 拖拽看板 | `board/index.html` |
| `viewer/` | Three.js 模型查看器 | `viewer/index.html` |
| `particles/` | 粒子交互场景 | `particles/index.html` |
| `dataviz/` | 数据三维可视化 | `dataviz/index.html` |
| `shaders/` | 着色器材质试验 | `shaders/index.html` |
| `room/` | 室内漫游场景 | `room/index.html` |
| `llm-evolution/` | 大模型与 Agent 演进互动时间线：10 站 Canvas 动画 + 四把尺子 + 12 道选择题 | `llm-evolution/index.html` |
| `genai-modalities/` | 六种生成互动演示：7 站 Canvas 动画 + 六类对照表 + 12 道选择题（解读附来源） | `genai-modalities/index.html` |
| `frontend-frameworks/` | 前端框架的来时路互动演示：8 站 Canvas 动画 + 三问三答 + 判断清单 + 12 道选择题（解读附来源） | `frontend-frameworks/index.html` |
| `url-to-rendered-pixels/` | 从输入 URL 到看见画面互动演示：12 站 Canvas 动画（导航抓取 6 步 + 字节到像素 6 步）+ 12 道即时答题 | `url-to-rendered-pixels/index.html` |
| `third-party-oauth-login/` | 第三方授权登录互动演示：6 站 Canvas 动画（授权码流程）+ PKCE 校验器 + 8 道即时答题 | `third-party-oauth-login/index.html` |
| `cross-platform-desktop-build/` | 跨端构建互动演示：6 站 Canvas 动画（渲染层 / CI 矩阵 / 平台差异 / 安全 / 移动端）+ 五问选型自测 + 8 道即时答题 | `cross-platform-desktop-build/index.html` |
| `weclaw-agent-runtime/` | 腾讯 WeClaw 工程复盘互动解构：12 章 Canvas 动画 + 本地可行性对照表 + 17 道选择题（单文件，自带深色配色，不随站内主题切换） | `weclaw-agent-runtime/index.html` |
| `assets/` | 实验页共用样式 `lab.css` | — |
| `vendor/three/` | 本地化的 three.js r187（`three.module.js`、`three.core.js` 与 `addons/`） | — |

约定：

- 所有页面都是静态文件，用相对路径引用 `../assets/lab.css` 与 `../vendor/three/`，不依赖 CDN。
- 主题与主站一致：读取 `localStorage.homeTheme`，支持 `dark` / `macaron` / `classic`。
- 3D 页面在 WebGL 不可用或模块加载失败时给出文字提示，不留空白。
- 重新构建 CRM：在 `crm-src/` 执行 `npm run build`，把 `dist/` 覆盖到 `crm/`。
