#!/usr/bin/env node
// 同步根目录 README.md 里的统计数字：数字不再手写，改成从实际内容数出来。
//
// 用法：
//   node scripts/sync-readme.mjs           按实际内容改写 README 里的数字
//   node scripts/sync-readme.mjs --check   只检查；数字对不上或锚点找不到时退出码 1
//
// 口径：
//   原型数   prototypes.html 的 PROJECTS 里带 demo 链接的条目
//   笔记数   blog.html 的 POSTS 条目数
//   文章页数 posts/ 下的 *.html 文件数
//   Demo 数  lab/ 下有 index.html 的目录（crm-src 是源码工程，不算）
//   地址数   sitemap.xml 里的 <loc> 数

import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');

function arrayBlock(file, name) {
  const html = read(file);
  const m = new RegExp('const\\s+' + name + '\\s*=\\s*\\[([\\s\\S]*?)\\n\\s*\\];').exec(html);
  if (!m) throw new Error(file + ' 里找不到 ' + name + ' 数组');
  return m[1];
}

const counts = {
  prototypes: [...arrayBlock('prototypes.html', 'PROJECTS').matchAll(/demo:\s*(['"`])(.*?)\1/g)]
    .filter((m) => m[2].trim() !== '').length,
  posts: (arrayBlock('blog.html', 'POSTS').match(/date:\s*'/g) || []).length,
  postFiles: readdirSync(join(root, 'posts')).filter((f) => f.endsWith('.html')).length,
  demos: readdirSync(join(root, 'lab'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'crm-src' && existsSync(join(root, 'lab', d.name, 'index.html')))
    .length,
  sitemap: (read('sitemap.xml').match(/<loc>/g) || []).length
};

// 每个锚点只替换中间那组数字，前后文字不动；锚点找不到就报错，避免“静默不改”。
const targets = [
  { label: '原型数（栏目表）', re: /(前端原型 \| \[prototypes\.html\]\([^)]*\) \| )(\d+)( 个可运行的前端原型)/, value: counts.prototypes },
  { label: '笔记数（栏目表）', re: /(博客 \| \[blog\.html\]\([^)]*\) \+ `posts\/` \| )(\d+)( 篇笔记)/, value: counts.posts },
  { label: 'Demo 数（栏目表）', re: /(Demo \| \[lab\/\]\(lab\/\) \| )(\d+)( 个可交互 Demo)/, value: counts.demos },
  { label: '文章页数（目录树）', re: /(├── posts\/ +)(\d+)( 篇文章页)/, value: counts.postFiles },
  { label: 'Demo 数（目录树）', re: /(├── lab\/ +)(\d+)( 个 Demo)/, value: counts.demos },
  { label: 'sitemap 地址数', re: /(sitemap\.xml +站点地图（)(\d+)( 个地址）)/, value: counts.sitemap }
];

const check = process.argv.includes('--check');
let text = read('README.md');
const rows = [];
const problems = [];
const stale = [];

for (const t of targets) {
  const m = t.re.exec(text);
  if (!m) { problems.push('找不到锚点：' + t.label + '（README 的写法变了，需要同步改脚本）'); continue; }
  const current = Number(m[2]);
  rows.push({ 项目: t.label, README: current, 实际: t.value });
  if (current === t.value) continue;
  stale.push(t.label + '：README 写 ' + current + '，实际 ' + t.value);
  if (!check) text = text.replace(t.re, (_s, before, _num, after) => before + t.value + after);
}

console.table(rows);

if (counts.posts !== counts.postFiles) {
  console.warn('提示：blog.html 的 POSTS 有 ' + counts.posts + ' 条，posts/ 下有 ' + counts.postFiles + ' 个文件，' +
    '可能有未发布或缺页的条目。');
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

if (check) {
  if (stale.length) {
    console.error('README 里的数字已过期：\n' + stale.join('\n') + '\n跑 node scripts/sync-readme.mjs 修正。');
    process.exit(1);
  }
  console.log('README 里的数字都是最新的。');
  process.exit(0);
}

if (stale.length) {
  writeFileSync(join(root, 'README.md'), text, 'utf8');
  console.log('已更新：\n' + stale.join('\n'));
} else {
  console.log('README 里的数字已经是最新，无需改动。');
}
