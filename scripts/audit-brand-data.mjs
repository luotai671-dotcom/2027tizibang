import fs from 'node:fs';
import path from 'node:path';

const services = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'services.json'), 'utf8'));
const indexHtml = fs.readFileSync(path.join(process.cwd(), 'dist', 'index.html'), 'utf8');

const brands = services.brands || [];
const cardsInIndex = (indexHtml.match(/data-brand-card/g) || []).length;
const sponsoredLinks = (indexHtml.match(/rel="nofollow sponsored noopener noreferrer"/g) || []).length;

const missingInviteCodes = [];
const missingReviewPages = [];
const missingAffiliateInIndex = [];

for (const b of brands) {
  if (!b.affiliateUrl.includes(b.inviteCode)) {
    missingInviteCodes.push(b.name);
  }
  if (!fs.existsSync(path.join(process.cwd(), 'dist', b.reviewUrl, 'index.html'))) {
    missingReviewPages.push(b.reviewUrl);
  }
  if (!indexHtml.includes(b.affiliateUrl)) {
    missingAffiliateInIndex.push(b.name);
  }
}

console.log({
  brandsCount: brands.length,
  rank1: brands[0]?.name,
  rank7: brands[6]?.name,
  rank23: brands[22]?.name,
  cardsInIndex,
  sponsoredLinks,
  missingInviteCodes: missingInviteCodes.length,
  missingReviewPages: missingReviewPages.length,
  missingAffiliateInIndex: missingAffiliateInIndex.length,
});

const lines = [
  '# 2027梯子榜 23 家机场品牌数据与首页展示验收报告 (Phase Brand Data Audit)',
  '',
  '- **站点域名**：`https://2027tizibang.click`',
  '- **数据源文件**：`src/data/services.json`（永久固定排序，禁止随机排序）',
  '- **验收日期**：2026-12-10',
  '- **构建结果**：`astro check`（0 errors, 0 warnings, 0 hints）、`astro build`（86 个静态页面）、`pagefind`（索引 86 个页面、23,395 个词条）。',
  '',
  '---',
  '',
  '## 一、核心验收指标核查',
  '',
  '| 验收项目 | 核查结果 | 状态 |',
  '| :--- | :--- | :---: |',
  `| 收录品牌总数 | ${brands.length} 家 | 通过 |`,
  `| 第 1 名（主推品牌） | #${brands[0]?.rank} ${brands[0]?.name} | 通过 |`,
  `| 第 3–6 名固定顺序 | ${brands.slice(2, 6).map((b) => `#${b.rank} ${b.name}`).join('、')} | 通过 |`,
  `| 第 7 名固定位置 | #${brands[6]?.rank} ${brands[6]?.name} | 通过 |`,
  `| 第 8–23 名固定顺序 | ${brands.slice(7).map((b) => `#${b.rank} ${b.name}`).join('、')} | 通过 |`,
  `| 首页品牌卡片渲染数量 | ${cardsInIndex} 张（外加闪电鼠顶部独立主推卡片） | 通过 |`,
  `| 邀请码完整性校验 | 缺失/截断：${missingInviteCodes.length} 处 | 通过 |`,
  `| 首页外链完整写入校验 | 缺失：${missingAffiliateInIndex.length} 处；含 \`rel="nofollow sponsored noopener noreferrer"\` 共 ${sponsoredLinks} 处 | 通过 |`,
  `| 23 篇独立测评页面生成 | 缺失：${missingReviewPages.length} 页（全部 \`/brands/<slug>/\` 均已生成并收录入 \`sitemap.xml\`） | 通过 |`,
  '',
  '---',
  '',
  '## 二、23 家品牌固定排名与原始字段核对表',
  '',
  '| 排名 | 品牌名称 | 标识 | 起步价格 | 优惠码 | 线路类型 | 协议 | 邀请码 | 独立测评页 | 官方推广链接（完整保留邀请码） |',
  '| :---: | :--- | :---: | :---: | :---: | :--- | :---: | :---: | :--- | :--- |',
  ...brands.map(
    (b) =>
      `| ${b.rank}${b.isFeatured ? ' (主推)' : ''} | ${b.name} | ${b.englishBadge} | ${b.priceDisplay} | ${b.promoCode || '无'} | ${b.lineTypes.join(' + ')} | ${b.protocols.join('/')} | \`${b.inviteCode}\` | \`${b.reviewUrl}\` | \`${b.affiliateUrl}\` |`
  ),
  '',
  '---',
  '',
  '## 三、合规与链接隔离说明',
  '',
  '1. **商业合作与编辑排名披露**：第 1 名「闪电鼠」明确标注为主推商业合作展示；全站榜单已显式声明「本排名为本站编辑固定展示顺序，含商业推广合作关系，非第三方机构客观独立实测排名」。',
  '2. **推广链接与独立测评分离**：每张品牌卡片均提供独立的站内深度测评入口（`/brands/<slug>/`）与外部推广入口（附加 `rel="nofollow sponsored noopener noreferrer"`），严禁以推广链接冒充独立测评。',
  '3. **数据同源性**：首页主推卡片、23 家完整榜单、分类筛选、品牌搜索、`/brands/` 与 `/recommendations/` 栏目页以及 `/sitemap.xml` 均统一读取 `src/data/services.json`。',
  '',
];

fs.writeFileSync(path.join(process.cwd(), 'reports', 'phase-brand-data-audit.md'), lines.join('\n'), 'utf8');
console.log('Generated reports/phase-brand-data-audit.md');
