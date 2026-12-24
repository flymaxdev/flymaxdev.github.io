# flymaxdev.github.io

飞翔的麦克斯的个人站点。代码就是生命。

线上：https://flymaxdev.github.io/

## 这是什么

一个纯静态的个人站点，托管在 GitHub Pages。仓库就是发布源：往 `master` 推代码，线上就更新。没有构建步骤，没有后端，没有框架。

站点分六块：

| 栏目 | 页面 | 内容 |
| --- | --- | --- |
| 首页 | [index.html](https://flymaxdev.github.io/) | 简介与栏目入口 |
| 前端原型 | [prototypes.html](https://flymaxdev.github.io/prototypes.html) | 15 个可运行的前端原型，详情抽屉看问题 / 做法 / 结果 |
| 博客 | [blog.html](https://flymaxdev.github.io/blog.html) + `posts/` | 18 篇笔记：列表页按时间树 / 目录树组织，每篇有独立文章页 |
| 3D 展廊 | [three.html](https://flymaxdev.github.io/three.html) | 5 个 Three.js 作品，预览可暂停 |
| 百科入门 | [wiki.html](https://flymaxdev.github.io/wiki.html) | 47 条原创词条覆盖全栈（前端 / 后端 / 数据库 / 部署）+ Hello World 最小示例（7 条可在线运行）+ 12 步新手路线（进度存本地）+ 互动工坊（正则匹配器、二分查找演示）+ 大白话搜索 + 中英双语（工具栏「中文 / English」切换，摘要、正文、入门路径与关键词都有英文版，可直接搜英文）+ 配套实战（练手任务、站内成品链接、可复制的问 AI 提示词）+ 11 张内联 SVG 示意图，每条附官方出处 |
| 学习导航 | [links.html](https://flymaxdev.github.io/links.html) | 常回来的学习站点清单：分类筛选、搜索（名称 / 说明 / 标签 / 域名）、星标置顶、已访问记录、「随机一个」，星标与已访问存本地 |
| Demo | [lab/](lab/) | 20 个可交互 Demo 的页面与源码，说明见 [lab/README.md](lab/README.md) |

技术上两条线：六个主页面是手写的 HTML + CSS + 原生 JavaScript，样式和脚本全部内联；`lab/` 里的 Demo 多数也是静态页面，只有 CRM 是 Vue 3 + Vite 工程，源码在 `lab/crm-src/`，构建产物在 `lab/crm/`。

### 目录结构

```
.
├── index.html                    首页
├── prototypes.html               前端原型列表（数据：页面内 PROJECTS 数组）
├── blog.html                     博客树（数据：页面内 POSTS 数组）
├── three.html                    3D 展廊（数据：页面内 WORKS 数组）
├── wiki.html                     百科入门（数据：页面内 ENTRIES 数组）
├── links.html                    学习导航（数据：页面内 SITES 数组）
├── posts/                        18 篇文章页
├── lab/                          20 个 Demo、CRM 源码、本地化 three.js r187
├── assets/                       og-image.png、post.css
├── 404.html                      自定义 404 页
├── robots.txt                    爬虫规则
├── sitemap.xml                   站点地图（44 个地址）
├── baidu_verify_9BEVbomJkO.html  百度搜索资源平台验证文件
└── .nojekyll                     关闭 Jekyll 处理，按原样发布静态文件
```

### 技术要点

- **三主题**：`data-theme="dark | macaron | classic"`，选择存 `localStorage.homeTheme`。
- **3D**：three.js r187 已本地化到 `lab/vendor/three/`；WebGL 不可用或模块加载失败时给出文字提示，不留空白。
- **SEO**：每页独立 `title` / `description` / canonical / Open Graph / Twitter Card；首页带 Person + WebSite JSON-LD，文章页带 BlogPosting JSON-LD。
- **降级**：`prefers-reduced-motion` 下关闭入场动画与过渡。

## 怎么用

### 看站点

直接访问 https://flymaxdev.github.io/ 。六个主页面也可以双击 HTML 文件打开；`lab/` 里用 ES 模块的页面（5 个 3D 页面和 CRM）在 `file://` 下会被浏览器拦截，必须走本地服务。

### 本地预览

在仓库根目录任选其一：

```bash
npx serve .
python -m http.server 8099
```

### 发布

推送到 `master` 即上线，GitHub Pages 约 1–2 分钟生效。

```bash
git add -A
git commit -m "说明这次改了什么"
git push origin master
```

### 让搜索引擎收录

`robots.txt` 和 `sitemap.xml` 都在仓库里。新增页面后要把地址加进 `sitemap.xml`，再到 Google Search Console 和百度搜索资源平台各提交一次站点地图。根目录的 `baidu_verify_9BEVbomJkO.html` 是百度的验证文件，不要删。

## 如何二次开发

### 改现有内容

三个列表页的数据都是页面里的一个数组，改数组就行，不用动渲染代码。

| 想改什么 | 改哪里 |
| --- | --- |
| 首页文案 | `index.html` |
| 原型条目 | `prototypes.html` 的 `PROJECTS` |
| 笔记条目与链接 | `blog.html` 的 `POSTS` |
| 3D 作品条目 | `three.html` 的 `WORKS` |
| 百科词条 | `wiki.html` 的 `ENTRIES` |
| 百科新手路线 | `wiki.html` 的 `ROADMAP`（12 步，name 对应词条名） |
| 百科大白话搜索 | `wiki.html` 的 `ALIASES`（口语词 → 词条名） |
| 百科互动工坊 | `wiki.html` 的 `LABS` + `LAB_BY_NAME` |
| 百科英文一句话与英文关键词 | `wiki.html` 的 `EN`（键名对应词条名） |
| 百科语言切换 | 工具栏「中文 / English」，只影响已有英文的词条内容，选择存 `localStorage.wikiLang` |
| 百科英文正文与英文入门路径 | `wiki.html` 的 `EN_BODY`（`w` 对应「它是什么」，`h` 对应三步「入门路径」） |
| 百科示意图 | `wiki.html` 的 `DIAGRAMS`（内联 SVG，键名对应词条名，颜色走主题变量） |
| 百科练手任务与站内成品链接 | `wiki.html` 的 `PRACTICE`（`task` 必填，`links` 只写仓库里真实存在的页面） |
| 学习导航的站点 | `links.html` 的 `SITES`（`name` / `url` / `cat` / `glyph` / `desc` / `tags`，分类自动出现在筛选条） |
| 文章正文 | `posts/<slug>.html` |
| Demo 页面 | `lab/<slug>/` |
| CRM 的 Mock 数据 | `lab/crm-src/src/mock/crm.ts` |

### 加一篇博客

1. 复制 `posts/` 里任意一篇，改文件名（英文短横线，如 `my-new-post.html`）。
2. 改 `<title>`、`description`、canonical、`og:title` / `og:description` / `og:url`、JSON-LD 里的 `headline` / `datePublished` / `keywords`，以及正文和底部 `.pager` 的上下篇链接。
3. 在 `blog.html` 的 `POSTS` 里加一条：`date`（`YYYY-MM-DD`）、`category`、`title`、`desc`、`tags`、`read`（分钟）、`url`（指向文章页）。`url` 留空会显示「未发布」，不会生成死链。
4. 把地址加进 `sitemap.xml`。
5. **配一个 Canvas 动画演示页**：在 `lab/` 下新建 `<slug>/index.html`，正文按下面的「博客必须配演示页」一节写；`posts/<slug>.html` 只做导览与来源，正文不放文章页。
6. 在 `prototypes.html` 的 `PROJECTS` 里加一条，`demo` 指向演示页；在 `lab/README.md` 的目录表加一行。

### 博客必须配演示页

**这是本项目的硬性约定**：每篇博客都要有一个可运行的互动演示页，读者能看动画、能答题。正文写在演示页里，`posts/` 下的文章页只做导览——说明演示页里有什么、怎么用、结论依据在哪。

固定结构是「演示 → 结论 → 答题 → 来源」四段：

1. **演示**：Canvas 2D 分步动画，读者点「下一步」推进。一站一个画面、一句话结论。画面上只放短标签，说明文字放正文，窄屏才不会挤成一团。
2. **结论**：自己的判断，论据都附可点开的来源。
3. **答题**：每站 1–3 道单选，**选完立刻判分并展开解析**（即时答题，不设「全部作答后提交」的门槛）。每个选项都要写「错在哪」，资料型说明补在解析里。
4. **来源**：页面底部列出全部来源，注明核对日期。

技术要求：

- 引用 `../assets/lab.css`，读 `localStorage.homeTheme`，支持 `dark` / `macaron` / `classic` 三主题；Canvas 里的颜色从主题变量取，不写死色值。
- 不引入外部 CSS / JS，不依赖 CDN。
- 答题进度与演示进度存本地（`localStorage`），刷新不丢。
- 动效遵守 `prefers-reduced-motion`：开启时默认暂停在第一帧，由读者手动继续。
- 画面上出现的数字必须能追溯到来源；示意性的画面要标「示意」，别让读者当成实测数据。
- 演示能一步步走完，窄屏不溢出；WebGL 不可用或模块加载失败时给文字提示，不留空白。

结构范例是 `lab/llm-evolution/`（10 站演示 + 四把尺子 + 12 道题）、`lab/genai-modalities/`、`lab/frontend-frameworks/`。

### 加一个原型或 3D 作品

1. 在 `lab/` 下新建 `<slug>/index.html`，引用 `../assets/lab.css`；3D 页面从 `../vendor/three/` 引 three.js。
2. 在 `prototypes.html` 的 `PROJECTS`（或 `three.html` 的 `WORKS`）里加一条。`demo` / `repo` 留空会显示「待接入」，不会生成假链接；3D 作品的 `preview` 只能填 `cube` / `sphere` / `lattice` / `ring`。
3. 把地址加进 `sitemap.xml`。

### 加一个新页面

1. 复制一个现有列表页当骨架，保留三主题变量、主题初始化脚本和 `localStorage.homeTheme` 逻辑。
2. 在 `prototypes.html`、`blog.html`、`three.html`、`wiki.html`、`links.html` 的 `<nav class="nav-links">` 里各加一个链接，首页的栏目入口也加一个。
3. 补 `<title>`、`description`、canonical、Open Graph、Twitter Card。
4. 把地址加进 `sitemap.xml`。

### 同步 README 里的数字

README 里的原型数、笔记数、Demo 数、sitemap 地址数不要手写，改完内容后跑一次：

```bash
node scripts/sync-readme.mjs           # 按实际内容改写 README 里的数字
node scripts/sync-readme.mjs --check   # 只检查，对不上时退出码 1
```

统计口径写在脚本里：原型 = `PROJECTS` 里带 `demo` 的条目，笔记 = `POSTS` 条数，文章页 = `posts/*.html` 文件数，Demo = `lab/` 下有 `index.html` 的目录（不含 `crm-src`），地址 = `sitemap.xml` 里的 `<loc>` 数。README 的写法变了、脚本找不到锚点时会直接报错，不会静默跳过。

### 改主题和样式

主题变量是 CSS 自定义属性，定义在 10 个文件里：`index.html`、`prototypes.html`、`blog.html`、`three.html`、`wiki.html`、`links.html`、`404.html`、`assets/post.css`、`lab/assets/lab.css`、`lab/dataviz/index.html`。改一个主题色要同时改这 10 处，它们没有集中在一处。

### 重建 CRM

```bash
cd lab/crm-src
npm install
npm run dev      # 本地开发，http://localhost:5180/
npm run build    # 产物在 dist/
```

构建用了相对路径（`base: './'`），把 `dist/` 里的内容覆盖到 `lab/crm/` 即可上线。Mock 数据在 `src/mock/crm.ts`，类型在 `src/types/crm.ts`。

### 约定

- 页面不引入外部 CSS / JS；3D 依赖已本地化，不要改成 CDN。
- 链接宁可不渲染，也不要指向不存在的页面。
- 3D 页面在 WebGL 不可用或模块加载失败时给出文字提示，不留空白。
- 动效遵守 `prefers-reduced-motion`。
- **博客必须配 Canvas 动画演示 + 即时答题**：每篇博客都要在 `lab/` 下有一个可运行的演示页，结构是「演示 → 结论 → 答题 → 来源」，正文写在演示页里，`posts/` 下只做导览。详见上面「博客必须配演示页」一节。
- **即时答题**：选完立刻判分并展开解析，每个选项写清「错在哪」，不设「全部作答后提交」的门槛。
- 事实性数字、日期、版本号、引用、链接逐个打开核对，核对不到就写「未核实」或删掉，不靠语气把不确定说成确定。
