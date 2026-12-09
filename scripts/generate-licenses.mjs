import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const pkgJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));

const directDeps = {
  ...(pkgJson.dependencies || {}),
  ...(pkgJson.devDependencies || {}),
};

function readPackageMeta(pkgName) {
  const pkgPath = path.join(rootDir, 'node_modules', pkgName, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    return null;
  }
  const data = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  return {
    name: data.name || pkgName,
    version: data.version || 'unknown',
    license: typeof data.license === 'string' ? data.license : data.license?.type || 'UNKNOWN',
    homepage: data.homepage || (typeof data.repository === 'string' ? data.repository : data.repository?.url) || '',
    description: data.description || '',
  };
}

function collectAllInstalled(nodeModulesDir) {
  const results = new Map();
  if (!fs.existsSync(nodeModulesDir)) return results;

  for (const entry of fs.readdirSync(nodeModulesDir)) {
    if (entry.startsWith('.')) continue;
    if (entry.startsWith('@')) {
      const scopeDir = path.join(nodeModulesDir, entry);
      for (const scopedPkg of fs.readdirSync(scopeDir)) {
        const fullName = `${entry}/${scopedPkg}`;
        const meta = readPackageMeta(fullName);
        if (meta) results.set(fullName, meta);
      }
    } else {
      const meta = readPackageMeta(entry);
      if (meta) results.set(entry, meta);
    }
  }
  return results;
}

const directList = Object.keys(directDeps)
  .sort()
  .map((name) => readPackageMeta(name))
  .filter(Boolean);

const allInstalled = collectAllInstalled(path.join(rootDir, 'node_modules'));
const licenseCounts = {};
for (const pkg of allInstalled.values()) {
  licenseCounts[pkg.license] = (licenseCounts[pkg.license] || 0) + 1;
}

const lines = [
  '# 开源许可证清单 (LICENSES)',
  '',
  '本项目（2027梯子榜 / 2027 Ladder Ranking）基于开源生态构建。以下为本仓库直接依赖与已安装依赖的许可证核查记录。',
  '',
  `核查时间：${new Date().toISOString().split('T')[0]}`,
  '',
  '## 一、核心直接依赖',
  '',
  '| 包名 | 版本 | 许可证 | 说明 |',
  '| :--- | :--- | :--- | :--- |',
  ...directList.map(
    (p) => `| \`${p.name}\` | ${p.version} | **${p.license}** | ${p.description.replace(/\|/g, '\\|')} |`
  ),
  '',
  '## 二、全部已安装依赖许可证分布统计',
  '',
  `共扫描 \`node_modules\` 顶层包 **${allInstalled.size}** 个：`,
  '',
  '| 许可证类型 | 数量 |',
  '| :--- | :--- |',
  ...Object.entries(licenseCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([lic, count]) => `| ${lic} | ${count} |`),
  '',
  '## 三、开源合规声明',
  '',
  '- 本站源代码（除第三方开源依赖外）采用 MIT 许可证。',
  '- 图标组件由 `lucide-astro`（ISC License）提供。',
  '- 站内静态搜索由 `pagefind`（MIT License）提供。',
  '- 网站框架由 `astro`（MIT License）与 `tailwindcss`（MIT License）提供。',
  '',
];

fs.writeFileSync(path.join(rootDir, 'LICENSES.md'), lines.join('\n'), 'utf8');
console.log(`Generated LICENSES.md with ${directList.length} direct dependencies and ${allInstalled.size} installed packages.`);
