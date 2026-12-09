import fs from 'node:fs';
import path from 'node:path';

const articlesDir = path.join(process.cwd(), 'src', 'content', 'articles');
const files = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.mdx') || f.endsWith('.md')).sort();

const requiredSections = ['核心结论', '原理说明', '实际操作步骤', '问题排查', 'FAQ', '延伸阅读'];

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: raw };
  const fmLines = match[1].split(/\r?\n/);
  const meta = {};
  for (const line of fmLines) {
    const kv = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (kv) {
      meta[kv[1]] = kv[2].replace(/^['"]|['"]$/g, '').trim();
    }
  }
  return { meta, body: match[2] };
}

function countEffectiveChars(body) {
  // Strip markdown syntax, links URLs, code fence markers, HTML tags, whitespace
  const cleaned = body
    .replace(/```[\s\S]*?```/g, (m) => m.replace(/```[a-z]*\r?\n?/gi, ''))
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*`|\-_=]/g, '')
    .replace(/\s+/g, '');
  const cjk = (cleaned.match(/[\u4e00-\u9fff]/g) || []).length;
  return { total: cleaned.length, cjk };
}

const keywordMap = new Map();
const results = [];

for (const file of files) {
  const raw = fs.readFileSync(path.join(articlesDir, file), 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const { cjk, total } = countEffectiveChars(body);

  const missingSections = requiredSections.filter((s) => !body.includes(s));
  const internalLinks = [...body.matchAll(/\]\((\/[^)]+)\)/g)].map((m) => m[1]);
  const images = [...body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map((m) => m[1]);
  if (meta.diagram) images.push(meta.diagram);

  const kw = meta.primaryKeyword || '(未设置)';
  if (kw !== '(未设置)') {
    keywordMap.set(kw, [...(keywordMap.get(kw) || []), file]);
  }

  results.push({
    file,
    title: meta.title || '',
    category: meta.category || '',
    primaryKeyword: kw,
    searchIntent: meta.searchIntent || '',
    cjk,
    total,
    missingSections,
    internalLinksCount: internalLinks.length,
    imagesCount: images.length,
  });
}

const duplicateKeywords = [...keywordMap.entries()].filter(([, list]) => list.length > 1);

console.log(`Audited ${results.length} articles:`);
for (const r of results) {
  const warn = [];
  if (r.missingSections.length > 0) warn.push(`missing=[${r.missingSections.join(',')}]`);
  if (r.internalLinksCount < 3) warn.push(`links=${r.internalLinksCount}`);
  if (r.cjk < 1450) warn.push(`low_cjk=${r.cjk}`);
  console.log(
    `- ${r.file} | cat=${r.category} | cjk=${r.cjk} | kw="${r.primaryKeyword}" | links=${r.internalLinksCount} | imgs=${r.imagesCount}${warn.length ? ' | WARN: ' + warn.join(' ') : ''}`
  );
}
if (duplicateKeywords.length > 0) {
  console.log('DUPLICATE KEYWORDS:', duplicateKeywords);
} else {
  console.log('Primary keywords uniqueness: PASS (0 duplicates)');
}
