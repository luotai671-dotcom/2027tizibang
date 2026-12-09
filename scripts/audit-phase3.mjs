import fs from 'node:fs';
import path from 'node:path';

const distDir = path.join(process.cwd(), 'dist');

function walkHtml(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full, list);
    } else if (entry.name.endsWith('.html')) {
      list.push(full);
    }
  }
  return list;
}

function toRouteUrl(filePath) {
  const rel = path.relative(distDir, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  return '/' + rel.replace(/index\.html$/, '');
}

const htmlFiles = walkHtml(distDir).sort();
const titles = new Map();
const descriptions = new Map();
const h1s = new Map();

const pageReports = [];
let deadInternalLinks = 0;
let missingAltCount = 0;
let unsafeExternalLinks = 0;
let sensitiveLeaks = 0;

const sensitivePatterns = [
  /\?token=[a-zA-Z0-9_-]{8,}/i,
  /sk-[a-zA-Z0-9]{20,}/,
  /ghp_[a-zA-Z0-9]{20,}/,
  /AKIA[0-9A-Z]{16}/,
];

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const route = toRouteUrl(file);

  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].trim() : '';

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const description = descMatch ? descMatch[1].trim() : '';

  const h1Matches = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) =>
    m[1].replace(/<[^>]+>/g, '').trim()
  );

  const canonicalMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
  const canonical = canonicalMatch ? canonicalMatch[1].trim() : '';

  const noindex = /<meta\s+name="robots"\s+content="[^"]*noindex/i.test(html);
  const hasOg = /<meta\s+property="og:title"/i.test(html) && /<meta\s+property="og:url"/i.test(html);

  const jsonLdTypes = [];
  for (const m of html.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const parsed = JSON.parse(m[1]);
      if (parsed['@type']) jsonLdTypes.push(parsed['@type']);
    } catch {
      jsonLdTypes.push('INVALID_JSON_LD');
    }
  }

  // Check images alt
  for (const m of html.matchAll(/<img\s+([^>]+)>/gi)) {
    if (!/\balt="[^"]+"/i.test(m[1])) {
      missingAltCount++;
    }
  }

  // Check internal links
  let pageLinks = 0;
  for (const m of html.matchAll(/<a\s+[^>]*href="([^"]+)"[^>]*>/gi)) {
    const href = m[1];
    if (href.startsWith('http://') || href.startsWith('https://')) {
      if (!href.startsWith('https://2027tizibang.click')) {
        const tag = m[0];
        if (!/rel="[^"]*noopener/i.test(tag)) {
          unsafeExternalLinks++;
        }
      }
    } else if (href.startsWith('/') && !href.startsWith('//')) {
      pageLinks++;
      const clean = href.split('#')[0].split('?')[0];
      const target = clean.endsWith('/')
        ? path.join(distDir, clean, 'index.html')
        : path.join(distDir, clean);
      if (!fs.existsSync(target)) {
        deadInternalLinks++;
      }
    }
  }

  for (const pat of sensitivePatterns) {
    if (pat.test(html)) sensitiveLeaks++;
  }

  if (title) titles.set(title, [...(titles.get(title) || []), route]);
  if (description) descriptions.set(description, [...(descriptions.get(description) || []), route]);
  if (h1Matches[0]) h1s.set(h1Matches[0], [...(h1s.get(h1Matches[0]) || []), route]);

  pageReports.push({
    route,
    title,
    descriptionLen: description.length,
    h1Count: h1Matches.length,
    h1: h1Matches[0] || '',
    canonical,
    noindex,
    hasOg,
    jsonLdTypes,
    pageLinks,
  });
}

// Check sitemap.xml
const sitemapPath = path.join(distDir, 'sitemap.xml');
const sitemapXml = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
const sitemapLocs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const isSitemapIndex = /<sitemapindex/i.test(sitemapXml);
const has404InSitemap = sitemapLocs.some((u) => u.includes('404'));
const uniqueLocs = new Set(sitemapLocs);

// Check robots.txt
const robotsTxt = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');

// Check asset sizes
function getDirSize(dir) {
  if (!fs.existsSync(dir)) return { bytes: 0, files: [] };
  let bytes = 0;
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = getDirSize(full);
      bytes += sub.bytes;
      files.push(...sub.files);
    } else {
      const size = fs.statSync(full).size;
      bytes += size;
      files.push({ name: path.relative(distDir, full).replace(/\\/g, '/'), size });
    }
  }
  return { bytes, files };
}

const astroAssets = getDirSize(path.join(distDir, '_astro'));
const pagefindAssets = getDirSize(path.join(distDir, 'pagefind'));
const diagramAssets = getDirSize(path.join(distDir, 'images', 'diagrams'));

const dupTitles = [...titles.entries()].filter(([, r]) => r.length > 1);
const dupDescs = [...descriptions.entries()].filter(([, r]) => r.length > 1);
const dupH1s = [...h1s.entries()].filter(([, r]) => r.length > 1);
const multiH1Pages = pageReports.filter((p) => p.h1Count !== 1);
const badCanonicals = pageReports.filter((p) => !p.noindex && !p.canonical.startsWith('https://2027tizibang.click'));

console.log(JSON.stringify({
  totalHtmlPages: htmlFiles.length,
  dupTitlesCount: dupTitles.length,
  dupDescsCount: dupDescs.length,
  dupH1sCount: dupH1s.length,
  multiH1PagesCount: multiH1Pages.length,
  badCanonicalsCount: badCanonicals.length,
  deadInternalLinks,
  missingAltCount,
  unsafeExternalLinks,
  sensitiveLeaks,
  sitemap: {
    exists: fs.existsSync(sitemapPath),
    isSitemapIndex,
    totalUrls: sitemapLocs.length,
    uniqueUrls: uniqueLocs.size,
    has404InSitemap,
    bytes: Buffer.byteLength(sitemapXml, 'utf8'),
  },
  robotsHasSitemap: robotsTxt.includes('https://2027tizibang.click/sitemap.xml'),
  assets: {
    astroTotalKB: +(astroAssets.bytes / 1024).toFixed(2),
    astroFiles: astroAssets.files,
    pagefindTotalKB: +(pagefindAssets.bytes / 1024).toFixed(2),
    diagramTotalKB: +(diagramAssets.bytes / 1024).toFixed(2),
  },
  sampleJsonLd: {
    home: pageReports.find((p) => p.route === '/')?.jsonLdTypes,
    article: pageReports.find((p) => p.route === '/articles/2027-ladder-buying-guide/')?.jsonLdTypes,
    category: pageReports.find((p) => p.route === '/recommendations/')?.jsonLdTypes,
  },
  pageReports,
}, null, 2));
