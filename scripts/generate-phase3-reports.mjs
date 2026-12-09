import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const rawJson = execSync('node scripts/audit-phase3.mjs', { encoding: 'utf8', maxBuffer: 10 * 1024 * 1024 });
const audit = JSON.parse(rawJson.replace(/^\uFEFF/, ''));

const urlLines = [
  '# 2027梯子榜全站 URL 审计清单 (Final URL Audit)',
  '',
  '- **站点域名**：`https://2027tizibang.click`',
  '- **审计日期**：2026-12-10',
  `- **HTML 页面总数**：${audit.totalHtmlPages} 个（含 ${audit.sitemap.uniqueUrls} 个可索引页面 + 1 个 \`/404.html\`）`,
  `- **全站死链数**：${audit.deadInternalLinks}`,
  `- **Title / Description / H1 重复数**：${audit.dupTitlesCount} / ${audit.dupDescsCount} / ${audit.dupH1sCount}`,
  '',
  '---',
  '',
  '| 序号 | 页面 URL | Title | H1 数量 | Canonical 状态 | 索引状态 | JSON-LD 结构化数据 | 内链数 |',
  '| :---: | :--- | :--- | :---: | :---: | :---: | :--- | :---: |',
  ...audit.pageReports.map((p, i) => {
    const canonicalOk = p.noindex ? '不适用 (404)' : p.canonical.startsWith('https://2027tizibang.click') ? '正常' : '异常';
    const indexStatus = p.noindex ? '`noindex`' : '`index, follow`';
    const schemas = p.jsonLdTypes.length > 0 ? p.jsonLdTypes.join(', ') : '无';
    return `| ${i + 1} | \`${p.route}\` | ${p.title.replace(/\|/g, '\\|')} | ${p.h1Count} | ${canonicalOk} | ${indexStatus} | ${schemas} | ${p.pageLinks} |`;
  }),
  '',
];

fs.writeFileSync(path.join(process.cwd(), 'reports', 'final-url-audit.md'), urlLines.join('\n'), 'utf8');
console.log('Generated reports/final-url-audit.md with', audit.pageReports.length, 'routes.');
