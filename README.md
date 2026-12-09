# 2027梯子榜 (2027 Ladder Ranking)

独立原创网络技术研究站与梯子评测知识库基础工程。

- **站点域名**：`https://2027tizibang.click`
- **构建模式**：静态站点生成 (SSG)
- **当前阶段**：第一阶段（基础框架、组件体系、数据模型与 SEO 基础设施）

## 技术栈

- **框架**：Astro 5
- **类型系统**：TypeScript (Strict)
- **样式系统**：Tailwind CSS v4（原创蓝白配色，支持亮色 / 暗色模式）
- **内容管理**：MDX + Astro Content Collections
- **站内搜索**：Pagefind（静态全文检索）
- **开源图标**：Lucide (`lucide-astro`)
- **自动部署**：GitHub Actions (`.github/workflows/deploy.yml`)

## 目录结构

```text
src/
  components/   # 公共可复用组件（Header, Footer, Sidebar, Breadcrumb 等）
  content/      # MDX 文章集合（Astro Content Collections）
  data/         # 结构化数据（brands.json, categories.json, navigation.json）
  layouts/      # 页面布局（BaseLayout, ArticleLayout）
  pages/        # 路由页面（首页 20 大模块、7 大栏目、RSS、单一 sitemap.xml、404）
  styles/       # 全局样式与暗色模式主题变量
public/
  icons/        # 站点图标
  images/       # 公共图片资源
  robots.txt    # 搜索引擎抓取规则
scripts/        # 工程辅助脚本（如开源许可证扫描）
reports/        # 阶段性构建与验收审计报告
```

## 常用命令

```bash
# 安装依赖
npm install

# 本地开发预览
npm run dev

# 类型检查
npm run check

# 静态构建并生成 Pagefind 搜索索引
npm run build

# 预览构建产物
npm run preview
```

## 数据与开源合规

- **零虚构数据原则**：`src/data/brands.json` 仅定义核验字段规范，不录入虚构品牌或模拟测试数据。
- **开源许可证**：详见 [LICENSES.md](./LICENSES.md)。
