import fs from 'node:fs';
import path from 'node:path';

const distDir = path.join(process.cwd(), 'dist');

function walk(dir, arr = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, arr);
    else if (e.name.endsWith('.html')) arr.push(p);
  }
  return arr;
}

const files = walk(distDir);
let deadLinks = 0;
let emptyHref = 0;
let hashOnlyHref = 0;
let nestedAnchors = 0;

for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  for (const m of html.matchAll(/<a\s+[^>]*href="([^"]*)"/gi)) {
    const href = m[1].trim();
    if (!href) emptyHref++;
    else if (href === '#') hashOnlyHref++;
    else if (href.startsWith('/') && !href.startsWith('//')) {
      const clean = href.split('#')[0].split('?')[0];
      const target = clean.endsWith('/')
        ? path.join(distDir, clean, 'index.html')
        : path.join(distDir, clean);
      if (!fs.existsSync(target)) deadLinks++;
    }
  }
  // Check for nested <a> inside <a> (no </a> between two <a )
  if (/<a\b[^>]*>(?:(?!<\/a>)[\s\S])*?<a\b/i.test(html)) {
    nestedAnchors++;
  }
}

console.log(JSON.stringify({
  totalPages: files.length,
  deadLinks,
  emptyHref,
  hashOnlyHref,
  nestedAnchors,
}, null, 2));
