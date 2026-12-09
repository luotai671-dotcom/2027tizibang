import fs from 'node:fs';
import path from 'node:path';

const reviewsDir = path.join(process.cwd(), 'src', 'content', 'brand-reviews');
const services = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'services.json'), 'utf8'));

const requiredSections = [
  '品牌基本资料',
  '公开套餐价格',
  '线路类型解析',
  'VLESS协议支持情况',
  '套餐与流量说明',
  '设备使用限制核查',
  '客户端兼容性',
  '适用场景分析',
  '购买前注意事项',
  '优势与局限',
  '公开信息核实情况',
  'FAQ',
  '编辑评测说明',
  '相关品牌对比',
  '延伸阅读',
];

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

function countEffectiveChars(body) {
  const cleaned = body
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```[a-z]*\r?\n?/gi, ''))
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*`|\-_=]/g, '')
    .replace(/\s+/g, '');
  const cjk = (cleaned.match(/[\u4e00-\u9fff]/g) || []).length;
  return { cjk, total: cleaned.length };
}

function shingles(text, k = 12) {
  const clean = text.replace(/\s+/g, '');
  const set = new Set();
  for (let i = 0; i <= clean.length - k; i += 4) {
    set.add(clean.slice(i, i + k));
  }
  return set;
}

if (!fs.existsSync(reviewsDir)) {
  console.log('No brand-reviews directory yet.');
  process.exit(0);
}

const files = fs.readdirSync(reviewsDir).filter((f) => f.endsWith('.mdx')).sort();
const kwMap = new Map();
const results = [];
const shingleMap = new Map();

for (const file of files) {
  const raw = fs.readFileSync(path.join(reviewsDir, file), 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const { cjk, total } = countEffectiveChars(body);
  const missing = requiredSections.filter((s) => !body.includes(s));
  const links = [...body.matchAll(/\]\((\/[^)]+)\)/g)].map((m) => m[1]);
  const hasHomeRankingLink = links.some((l) => l.includes('/#brands-ranking-section'));
  const hasBrandsHubLink = links.some((l) => l === '/brands/');

  const kw = meta.primaryKeyword || '(未设置)';
  kwMap.set(kw, [...(kwMap.get(kw) || []), file]);
  shingleMap.set(file, shingles(body));

  results.push({
    file,
    rank: Number(meta.rank || 0),
    brandName: meta.brandName || '',
    kw,
    cjk,
    total,
    missing,
    linksCount: links.length,
    hasHomeRankingLink,
    hasBrandsHubLink,
  });
}

results.sort((a, b) => a.rank - b.rank);

let maxSim = 0;
let maxPair = '';
for (let i = 0; i < results.length; i++) {
  for (let j = i + 1; j < results.length; j++) {
    const a = shingleMap.get(results[i].file);
    const b = shingleMap.get(results[j].file);
    let inter = 0;
    for (const s of a) if (b.has(s)) inter++;
    const union = a.size + b.size - inter;
    const sim = union > 0 ? inter / union : 0;
    if (sim > maxSim) {
      maxSim = sim;
      maxPair = `${results[i].file} <-> ${results[j].file}`;
    }
  }
}

const dupKws = [...kwMap.entries()].filter(([, arr]) => arr.length > 1);
console.log(`Audited ${results.length}/${services.brands.length} brand reviews:`);
for (const r of results) {
  const warns = [];
  if (r.missing.length) warns.push(`missing=[${r.missing.join(',')}]`);
  if (r.cjk < 2450) warns.push(`low_cjk=${r.cjk}`);
  if (!r.hasHomeRankingLink) warns.push('no_home_rank_link');
  if (!r.hasBrandsHubLink) warns.push('no_brands_hub_link');
  console.log(
    `#${r.rank} ${r.brandName} (${r.file}) | cjk=${r.cjk} total=${r.total} | kw="${r.kw}" | links=${r.linksCount}${warns.length ? ' | WARN: ' + warns.join(' ') : ''}`
  );
}
console.log('Duplicate keywords:', dupKws.length);
console.log(`Max pairwise shingle similarity: ${(maxSim * 100).toFixed(1)}% (${maxPair || 'N/A'})`);
