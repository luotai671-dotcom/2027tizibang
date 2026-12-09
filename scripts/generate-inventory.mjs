import fs from 'node:fs';
import path from 'node:path';

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].replace(/^['"]|['"]$/g, '').trim();
  }
  return { meta, body: match[2] };
}

function countChars(body) {
  const cleaned = body
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```[a-z]*\r?\n?/gi, ''))
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*`|\-_=]/g, '')
    .replace(/\s+/g, '');
  const cjk = (cleaned.match(/[\u4e00-\u9fff]/g) || []).length;
  return { cjk, total: cleaned.length };
}

function scanDir(dir, urlPrefix) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.mdx') || f.endsWith('.md')).sort();
  return files.map((file) => {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const { meta, body } = parseFrontmatter(raw);
    const { cjk, total } = countChars(body);
    const links = [...new Set([...body.matchAll(/\]\((\/[^)#]+)/g)].map((m) => m[1]))];
    const slug = file.replace(/\.mdx?$/, '');
    return {
      file,
      url: `${urlPrefix}${slug}/`,
      title: meta.title || slug,
      description: meta.description || '',
      category: meta.categoryLabel || meta.brandName || '品牌测评',
      primaryKeyword: meta.primaryKeyword || '-',
      searchIntent: meta.searchIntent || '-',
      cjk,
      total,
      links,
    };
  });
}

const articles = scanDir(path.join(process.cwd(), 'src', 'content', 'articles'), '/articles/');
const brandReviews = scanDir(path.join(process.cwd(), 'src', 'content', 'brand-reviews'), '/brands/');

const lines = [
  '# 2027梯子榜现有全站内容清单 (Existing Content Inventory)',
  '',
  '- **扫描日期**：2026-12-10',
  `- **专题与知识库文章 (` + '`src/content/articles/`' + `)**：${articles.length} 篇`,
  `- **品牌独立深度测评 (` + '`src/content/brand-reviews/`' + `)**：${brandReviews.length} 篇`,
  '- **静态栏目与合规页面 (`src/pages/`)**：首页 (`/`)、7 大栏目聚合页 (`/recommendations/`, `/brands/`, `/guides/`, `/network-tech/`, `/clients/`, `/troubleshooting/`, `/about/`)、品牌模板 (`/brands/template/`)、免责声明 (`/disclaimer/`)、隐私政策 (`/privacy/`)、404 (`/404.html`)、RSS (`/rss.xml`)、唯一 Sitemap (`/sitemap.xml`)。',
  '',
  '---',
  '',
  '## 一、专题与知识库文章清单 (51 篇)',
  '',
  '| 序号 | URL | 标题 | 分类 | 核心关键词 | 搜索意图 | 汉字/总字符 | 主要内链目标 |',
  '| :---: | :--- | :--- | :--- | :--- | :--- | :---: | :--- |',
  ...articles.map(
    (a, i) =>
      `| ${i + 1} | \`${a.url}\` | ${a.title} | ${a.category} | ${a.primaryKeyword} | ${a.searchIntent} | ${a.cjk} / ${a.total} | ${a.links.slice(0, 4).join(', ')} |`
  ),
  '',
  '---',
  '',
  '## 二、23 家品牌独立深度测评清单 (23 篇)',
  '',
  '| 序号 | URL | 标题 | 核心关键词 | 汉字/总字符 | 主要内链目标 |',
  '| :---: | :--- | :--- | :--- | :---: | :--- |',
  ...brandReviews.map(
    (b, i) =>
      `| ${i + 1} | \`${b.url}\` | ${b.title} | ${b.primaryKeyword} | ${b.cjk} / ${b.total} | ${b.links.slice(0, 4).join(', ')} |`
  ),
  '',
];

fs.writeFileSync(path.join(process.cwd(), 'reports', 'existing-content-inventory.md'), lines.join('\n'), 'utf8');
console.log(`Inventory generated: ${articles.length} articles + ${brandReviews.length} brand reviews.`);
