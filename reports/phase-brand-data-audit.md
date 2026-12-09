# 2027梯子榜 23 家机场品牌数据与首页展示验收报告 (Phase Brand Data Audit)

- **站点域名**：`https://2027tizibang.click`
- **数据源文件**：`src/data/services.json`（永久固定排序，禁止随机排序）
- **验收日期**：2026-12-10
- **构建结果**：`astro check`（0 errors, 0 warnings, 0 hints）、`astro build`（86 个静态页面）、`pagefind`（索引 86 个页面、23,395 个词条）。

---

## 一、核心验收指标核查

| 验收项目 | 核查结果 | 状态 |
| :--- | :--- | :---: |
| 收录品牌总数 | 23 家 | 通过 |
| 第 1 名（主推品牌） | #1 闪电鼠 | 通过 |
| 第 3–6 名固定顺序 | #3 榴莲云、#4 神行加速、#5 云界线、#6 环球梯 | 通过 |
| 第 7 名固定位置 | #7 极连云 | 通过 |
| 第 8–23 名固定顺序 | #8 光速云、#9 光年梯、#10 隐形人、#11 飞V、#12 二猫云、#13 闪跃、#14 灵动云、#15 梯子云、#16 暮光加速、#17 浪网、#18 边缘节点、#19 速界、#20 瞬云、#21 云图、#22 鲲鹏加速、#23 星岛梦 | 通过 |
| 首页品牌卡片渲染数量 | 24 张（外加闪电鼠顶部独立主推卡片） | 通过 |
| 邀请码完整性校验 | 缺失/截断：0 处 | 通过 |
| 首页外链完整写入校验 | 缺失：0 处；含 `rel="nofollow sponsored noopener noreferrer"` 共 24 处 | 通过 |
| 23 篇独立测评页面生成 | 缺失：0 页（全部 `/brands/<slug>/` 均已生成并收录入 `sitemap.xml`） | 通过 |

---

## 二、23 家品牌固定排名与原始字段核对表

| 排名 | 品牌名称 | 标识 | 起步价格 | 优惠码 | 线路类型 | 协议 | 邀请码 | 独立测评页 | 官方推广链接（完整保留邀请码） |
| :---: | :--- | :---: | :---: | :---: | :--- | :---: | :---: | :--- | :--- |
| 1 (主推) | 闪电鼠 | SDS | 8元/月起 | sd88 | IEPL + 内网专线 | VLESS | `m28TvPVX` | `/brands/shandianshu/` | `https://chenpin.shandianshuaff.com/#/?code=m28TvPVX` |
| 2 | 大佬云 | DLY | 8元/月起 | dly88 | IEPL | VLESS | `GQ6CL6Km` | `/brands/dalaoyun/` | `https://chenpin01.dalaoyunaff.com/#/?code=GQ6CL6Km` |
| 3 | 榴莲云 | LLY | 8元/月起 | ll88 | IEPL | VLESS | `7pdjs9zt` | `/brands/liulianyun/` | `https://chenpingan.liulianyunaff.com/#/?code=7pdjs9zt` |
| 4 | 神行加速 | SXJS | 15元/月起 | sx0077 | IEPL | VLESS | `RZ48f9wP` | `/brands/shenxingjiasu/` | `https://chenpingan01.shenxingaff.com/#/?code=RZ48f9wP` |
| 5 | 云界线 | YJX | 15元/月起 | yjx888 | IEPL | VLESS | `rTCMGvQT` | `/brands/yunjiexian/` | `https://chenpinga.yunjiexianaff.com/#/?code=rTCMGvQT` |
| 6 | 环球梯 | HQT | 8元/月起 | hq66 | 内网专线 + IEPL | VLESS | `FGCcYdFo` | `/brands/huanqiuti/` | `https://chenpingan01.huanqiutiaff.com/#/?code=FGCcYdFo` |
| 7 | 极连云 | JLY | 18元/月起 | jly888 | IEPL | VLESS | `6h2TMD5b` | `/brands/jilianyun/` | `https://haozevpn.jlyvipaff.com/#/?code=6h2TMD5b` |
| 8 | 光速云 | GSY | 15元/月起 | 无 | IPLC 专线 | VLESS | `vELLETdq` | `/brands/guangsuyun/` | `https://hu8jnfv.gsyvipaff.com/#/?code=vELLETdq` |
| 9 | 光年梯 | GNT | 10元/月起 | 无 | IEPL | VLESS | `rN3ybxa7` | `/brands/guangnianti/` | `https://gnt001.gntvipaff.cc/#/?code=rN3ybxa7` |
| 10 | 隐形人 | YXR | 24元/月起 | yxr888 | IPLC 专线 | VLESS | `8msgQBgl` | `/brands/yinxingren/` | `https://lw.invisibleaff.com/#/?code=8msgQBgl` |
| 11 | 飞V | FLYV | 25元/月起 | fly1111 | IEPL | VLESS | `MfoDYZhb` | `/brands/feiv/` | `https://xz.flyvaff.com/#/?code=MfoDYZhb` |
| 12 | 二猫云 | EMY | 25元/月起 | 无 | IEPL | VLESS | `Vf45aB7S` | `/brands/ermaoyun/` | `https://server.ermaotztz3.homes/#/?code=Vf45aB7S` |
| 13 | 闪跃 | SY | 24元/月起 | shanyue | IEPL | VLESS | `vIqdvntr` | `/brands/shanyue/` | `https://koolykh88.flashleapaff.com/#/?code=vIqdvntr` |
| 14 | 灵动云 | LDY | 20元/月起 | ld888 | IPLC 专线 | VLESS | `o90hdEVFl` | `/brands/lingdongyun/` | `https://xv.lingdongaff.com/#/?code=o90hdEVFl` |
| 15 | 梯子云 | TZY | 25元/月起 | 2hy85 | IPLC 专线 | VLESS | `F0toRraB` | `/brands/tiziyun/` | `https://hz.ladderaff.com/#/?code=F0toRraB` |
| 16 | 暮光加速 | MGJS | 20元/月起 | mm88 | IPLC 专线 | VLESS | `AwUDlUfF` | `/brands/muguangjiasu/` | `https://njn.twilightaff.com/#/?code=AwUDlUfF` |
| 17 | 浪网 | LW | 30元/月起 | lw888 | IPLC 专线 | VLESS | `SYKgKyc7` | `/brands/langwang/` | `https://sa.wavenetaff.com/#/?code=SYKgKyc7` |
| 18 | 边缘节点 | BYJD | 22元/月起 | xk808 | 未知（原始资料未标明） | VLESS | `papME7sh` | `/brands/bianyuanjiedian/` | `https://wep.edgenovaaff.com/#/?code=papME7sh` |
| 19 | 速界 | SJ | 15元/月起 | sujie80 | IPLC 专线 | VLESS | `ll8LjYBJ` | `/brands/sujie/` | `https://pygllc.speedworldaff.cc/#/?code=ll8LjYBJ` |
| 20 | 瞬云 | SYUN | 20元/月起 | 无 | IPLC 专线 | VLESS | `weN73kGq` | `/brands/shunyun/` | `https://ddd.jichang.best/#/register?code=weN73kGq` |
| 21 | 云图 | YT | 20元/月起 | 无 | IPLC 专线 | VLESS | `BKvuyYJI` | `/brands/yuntu/` | `https://super.ytjcok.org/#/register?code=BKvuyYJI` |
| 22 | 鲲鹏加速 | KPJS | 15元/月起 | 无 | IPLC 专线 | VLESS | `oBWoiCcv` | `/brands/kunpengjiasu/` | `https://kunpengjiasu.com/#/register?code=oBWoiCcv` |
| 23 | 星岛梦 | XDM | 20元/月起 | 无 | IPLC 专线 | VLESS | `lSVhHFnY` | `/brands/xingdaomeng/` | `https://rweqr.xdmttt4.click/#/?code=lSVhHFnY` |

---

## 三、合规与链接隔离说明

1. **商业合作与编辑排名披露**：第 1 名「闪电鼠」明确标注为主推商业合作展示；全站榜单已显式声明「本排名为本站编辑固定展示顺序，含商业推广合作关系，非第三方机构客观独立实测排名」。
2. **推广链接与独立测评分离**：每张品牌卡片均提供独立的站内深度测评入口（`/brands/<slug>/`）与外部推广入口（附加 `rel="nofollow sponsored noopener noreferrer"`），严禁以推广链接冒充独立测评。
3. **数据同源性**：首页主推卡片、23 家完整榜单、分类筛选、品牌搜索、`/brands/` 与 `/recommendations/` 栏目页以及 `/sitemap.xml` 均统一读取 `src/data/services.json`。
