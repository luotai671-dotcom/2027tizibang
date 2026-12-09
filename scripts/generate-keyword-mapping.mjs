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

const esc = (s) => `"${String(s || '').replace(/"/g, '""')}"`;

const rows = [];
const categoryPrimaryMap = {
  recommendations: '梯子推荐',
  brands: '梯子品牌评测',
  guides: '梯子选购指南',
  'network-tech': '线路技术',
  clients: '代理客户端教程',
  troubleshooting: '梯子故障排查',
};

const categoryUrlMap = {
  recommendations: '/recommendations/',
  brands: '/brands/',
  guides: '/guides/',
  'network-tech': '/network-tech/',
  clients: '/clients/',
  troubleshooting: '/troubleshooting/',
};

// Existing articles
const articlesDir = path.join(process.cwd(), 'src', 'content', 'articles');
for (const file of fs.readdirSync(articlesDir).filter((f) => f.endsWith('.mdx')).sort()) {
  const raw = fs.readFileSync(path.join(articlesDir, file), 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const slug = file.replace(/\.mdx$/, '');
  const links = [...new Set([...body.matchAll(/\]\((\/[^)#]+)/g)].map((m) => m[1]))].slice(0, 5);
  rows.push([
    `/articles/${slug}/`,
    meta.title,
    categoryPrimaryMap[meta.category] || '梯子推荐',
    meta.categoryLabel || '',
    meta.primaryKeyword || '',
    meta.searchIntent || '',
    categoryUrlMap[meta.category] || '/',
    links.join(' | '),
  ]);
}

// Existing 23 brand reviews
const reviewsDir = path.join(process.cwd(), 'src', 'content', 'brand-reviews');
for (const file of fs.readdirSync(reviewsDir).filter((f) => f.endsWith('.mdx')).sort()) {
  const raw = fs.readFileSync(path.join(reviewsDir, file), 'utf8');
  const { meta, body } = parseFrontmatter(raw);
  const links = [...new Set([...body.matchAll(/\]\((\/[^)#]+)/g)].map((m) => m[1]))].slice(0, 5);
  rows.push([
    `/brands/${meta.brandSlug}/`,
    meta.title,
    '梯子品牌评测',
    `${meta.brandName}评测`,
    meta.primaryKeyword || '',
    meta.searchIntent || '',
    '/brands/',
    links.join(' | '),
  ]);
}

// Planned 10 new gap articles
const planned = [
  ['/articles/clash-tun-connection-failure/', 'Clash TUN 模式无法连接排查：虚拟网卡驱动、服务模式与路由冲突修复', '代理客户端教程', 'Clash TUN模式', 'Clash TUN无法连接', '解决Clash开启TUN虚拟网卡后无法上网或服务模式安装失败的问题', '/clients/', '/articles/tun-mode-networking-guide/ | /articles/clash-verge-rev-guide/ | /articles/multi-client-conflict-resolution/'],
  ['/articles/shadowrocket-subscription-management/', 'Shadowrocket 订阅管理指南：自动更新、节点筛选与 SSL 报错处理', '代理客户端教程', 'Shadowrocket', 'Shadowrocket订阅管理', '掌握iOS小火箭订阅添加、后台自动更新、正则筛选节点与拉取报错修复', '/clients/', '/articles/shadowrocket-ios-guide/ | /articles/subscription-management-guide/ | /articles/subscription-update-failed/'],
  ['/articles/cn2-gia-vs-standard-lines/', 'CN2 GIA 与普通线路区别解析：电信 163、CN2 GT 与精品网路由对比', '线路技术', '线路对比', 'CN2 GIA区别', '对比电信163骨干网、CN2 GT与CN2 GIA的路由差异及与IEPL专线的区别', '/network-tech/', '/articles/dedicated-vs-standard-lines/ | /articles/iepl-dedicated-line/ | /articles/isp-carrier-routing-guide/'],
  ['/articles/reality-transport-mechanism/', 'Reality 传输机制原理解析：免域名证书抗主动探测与 SNI 伪装', '线路技术', 'VLESS传输', 'Reality传输机制', '深入理解Reality如何在无自有域名证书下借用真实TLS特征抵御主动探测', '/network-tech/', '/articles/vless-protocol-architecture/ | /articles/trojan-protocol-analysis/ | /articles/v2rayn-windows-guide/'],
  ['/articles/rule-vs-global-mode-guide/', '规则模式与全局模式区别：Rule、Global 与 Direct 适用场景详解', '梯子选购指南', '代理模式', '规则模式和全局模式区别', '弄清代理客户端Rule、Global与Direct三种出站模式的工作机制与切换时机', '/guides/', '/articles/rule-routing-configuration/ | /articles/abnormal-traffic-consumption/ | /articles/beginner-ladder-precautions/'],
  ['/articles/ipv6-compatibility-and-leak-fix/', '代理环境下的 IPv6 兼容性指南：双栈超时、泄漏防护与客户端设置', '梯子故障排查', 'IPv6兼容', '代理IPv6兼容性', '解决开启代理后因双栈IPv6导致的节点超时、地区风控暴露与客户端兼容问题', '/troubleshooting/', '/articles/node-timeout-troubleshooting/ | /articles/v2rayng-android-guide/ | /articles/streaming-and-ai-unlock-guide/'],
  ['/articles/dns-leak-testing-guide/', 'DNS 泄漏检测实战：验证工具、结果判读与本地运营商泄漏修复', '线路技术', 'DNS安全', 'DNS泄漏检测', '学会如何检测代理环境是否存在DNS泄漏并准确判读检测结果与修复', '/network-tech/', '/articles/dns-resolution-and-leak-prevention/ | /articles/dns-abnormal-troubleshooting/ | /articles/privacy-and-account-security/'],
  ['/articles/webrtc-leak-prevention/', 'WebRTC 泄漏原理解析与浏览器防真实 IP 暴露设置指南', '梯子选购指南', '网络安全与隐私', 'WebRTC泄漏防护', '理解WebRTC如何绕过代理探测真实IP并在Chrome/Edge/Firefox中有效防护', '/guides/', '/articles/privacy-and-account-security/ | /articles/dns-leak-testing-guide/ | /articles/streaming-and-ai-unlock-guide/'],
  ['/articles/https-certificate-verification/', 'HTTPS 与证书验证机制：为什么不应长期开启 skip-cert-verify', '线路技术', '网络安全与隐私', 'HTTPS证书验证安全', '解析TLS证书校验原理以及在代理客户端跳过证书验证带来的中间人劫持风险', '/network-tech/', '/articles/trojan-protocol-analysis/ | /articles/privacy-and-account-security/ | /articles/connection-failed-diagnosis/'],
  ['/articles/public-wifi-and-2fa-security/', '公共 Wi-Fi 使用风险与账号多因素认证（2FA）安全实践', '梯子选购指南', '网络安全与隐私', '公共WiFi代理与2FA安全', '防范机场酒店公共Wi-Fi嗅探风险并为代理账号与核心邮箱配置2FA双因素认证', '/guides/', '/articles/privacy-and-account-security/ | /articles/beginner-ladder-precautions/ | /articles/trojan-protocol-analysis/'],
];

for (const p of planned) rows.push(p);

const header = ['页面URL', '文章标题', '一级关键词', '二级关键词', '长尾关键词', '搜索意图', '对应上级专题', '相关内链'];
const csv = '\uFEFF' + [header, ...rows].map((r) => r.map(esc).join(',')).join('\n') + '\n';
fs.writeFileSync(path.join(process.cwd(), 'reports', 'keyword-mapping.csv'), csv, 'utf8');
console.log(`Generated reports/keyword-mapping.csv with ${rows.length} entries (${planned.length} new gap articles planned).`);
