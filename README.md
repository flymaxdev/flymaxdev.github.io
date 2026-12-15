# flymaxdev.github.io

飞翔的麦克斯的个人站点。代码就是生命。

**线上：https://flymaxdev.github.io/**

纯静态站点，托管在 GitHub Pages，仓库即发布源：推送到 `master` 后自动上线。

## 页面

| 页面 | 内容 |
| --- | --- |
| [首页](https://flymaxdev.github.io/) | 简介与栏目入口 |
| [前端原型](https://flymaxdev.github.io/prototypes.html) | 8 个可运行的前端原型，按分类筛选，详情抽屉看问题 / 做法 / 结果 |
| [博客树](https://flymaxdev.github.io/blog.html) | 12 篇笔记，时间树与目录树两种视图，可搜索、按分类 / 年份 / 标签过滤 |
| [Three.js 展廊](https://flymaxdev.github.io/three.html) | 5 个 3D 作品卡，预览可暂停，详情看场景 / 实现 / 降级 |
| [lab/](lab/) | 13 个 Demo 的页面与源码，说明见 [lab/README.md](lab/README.md) |
| [posts/](posts/) | 12 篇文章页，共用 [assets/post.css](assets/post.css) |

## 目录结构

```
.
├── index.html                    首页
├── prototypes.html               前端原型列表（数据：页面内 PROJECTS 数组）
├── blog.html                     博客树（数据：页面内 POSTS 数组）
├── three.html                    3D 展廊（数据：页面内 WORKS 数组）
├── posts/                        12 篇文章页
├── lab/                          13 个 Demo、CRM 源码、本地化 three.js r187
├── assets/                       og-image.png、post.css
├── 404.html                      自定义 404 页
├── robots.txt                    爬虫规则
├── sitemap.xml                   站点地图（29 个地址）
├── baidu_verify_9BEVbomJkO.html  百度搜索资源平台验证文件
└── .nojekyll                     关闭 Jekyll 处理，按原样发布静态文件
```

## 技术

- **无构建**：HTML + CSS + 原生 JavaScript，样式与脚本全部写在页面里，不引入外部 CSS / JS。
- **三主题**：`data-theme="dark | macaron | classic"`，变量定义在各页 `<style>` 与 `assets/post.css`，选择存 `localStorage.homeTheme`。
- **3D**：three.js r187 已本地化到 `lab/vendor/three/`；WebGL 不可用或模块加载失败时给出文字提示，不留空白。
- **CRM Demo**：Vue 3 + Vite + TypeScript + Element Plus，源码在 `lab/crm-src/`，构建产物在 `lab/crm/`。
- **SEO**：每页独立 `title` / `description` / canonical / Open Graph / Twitter Card；首页带 Person + WebSite JSON-LD，文章页带 BlogPosting JSON-LD。
- **降级**：`prefers-reduced-motion` 下关闭入场动画与过渡。

## 本地预览

在仓库根目录任选其一：

```bash
npx serve .
python -m http.server 8099
```

首页与三个列表页可以直接双击打开；`lab/` 里用 ES 模块的页面（5 个 3D 页面和 CRM）在 `file://` 下会被浏览器拦截，必须走本地服务。

## 发布

```bash
git add -A
git commit -m "说明这次改了什么"
git push origin master
```

线上通常 1–2 分钟内生效。

## 改内容

| 想改什么 | 改哪里 |
| --- | --- |
| 首页文案 | `index.html` |
| 原型条目 | `prototypes.html` 的 `PROJECTS` |
| 笔记条目与链接 | `blog.html` 的 `POSTS` |
| 3D 作品条目 | `three.html` 的 `WORKS` |
| 文章正文 | `posts/<slug>.html` |
| Demo 页面 | `lab/<slug>/`，约定见 `lab/README.md` |

新增页面后，把地址加进 `sitemap.xml`。
