# AGENTS.md — NotionNext (Circle of Life) AI 协作准则

本项目为 Felix 的个人独立博客与摄影杂志站 **Circle of Life / 时光的弧线**（https://withcol.com），底层基于开源 NotionNext 深度二次开发。所有接入本项目的 AI 编码助手（Cursor、Windsurf、Claude Code、GitHub Copilot、Gemini、Codex 等）必须严格遵守本准则。

---

## 0. 核心宗旨：博主意志第一与敏捷协同

1. **博主是唯一裁决者**：
   - 本项目是博主 Felix 的个人独立创作空间。**博主拥有绝对的设计、架构与业务决定权**。
   - 文档中的规则用于**约束 AI 的盲目自作主张**，绝对不是用来束缚博主手脚的教条。当博主明确要求修改某项设计、重构模块或调整数据结构时，AI 应当高效、敏捷地配合执行，严禁拿既有规则教条式反驳博主。
2. **敏捷双轨制**：
   - **日常轻量任务**（调样式、修小 Bug、增减小功能）：直奔主题，快速完成，运行本地测试验证即可，坚决排斥形式主义流程。
   - **重大架构重构**：事先向博主汇报思路与最小改动范围，确认后再动手。

---

## 1. 生产发布与分支纪律（保护线上，解放本地）

1. **本地开发完全自由**：
   - 博主与 AI 在本地可以自由创建临时分支、进行破坏性测试或原型重构。
2. **远程推送严格约束（Vercel Hobby 单槽保护）**：
   - 用户为 Vercel Hobby 计划，**全账号同时只能运行 1 个构建任务**。
   - 严禁自行创建无关的 `feat/*` 推送到 GitHub 触发无意义的线上构建排队。
   - **生产分支唯一**：只有最终确认要上线的稳定成果，才合入并在博主明确批准后推送到 **`custom_theme`** 分支。
   - **一次任务一次 push**：坚决避免为了试错频繁推送触发构建挤压。

---

## 2. 视觉设计与私有知识库自动探测机制（强制执行，无需博主提醒）

1. **自动探测与全域路由（零心智负担）**：
   - AI 在执行任何涉及 UI、样式、排版、组件交互、页面优化或主题逻辑的任务时，**必须主动自动探测同级私有知识库**（探测路径：`../withcol-private` 或 `withcol-private/`）：
     - **若私有库存在（本地环境）**：AI **必须在动手前自动查阅** `withcol-private/docs/design-system/circlelife-DESIGN.md`（纸感视觉 Token、色值、排版标准）与 `withcol-private/docs/architecture/circlelife-THEME-ARCH.md`（展墙算法与交互架构），以此为最高权威基准。博主无需每次手动提醒；
     - **若私有库不存在（开源外部环境）**：回退至本仓库既有的默认代码实现与开源通用规范执行。
2. **支持博主自由演进与回写沉淀**：
   - 设计系统是“活的资产”。当博主提出视觉改造、版式实验或新元素尝试时，AI 应敏捷配合；在博主确认满意后，协助将沉淀的新 Token 同步回写至私有库的 `circlelife-DESIGN.md` 中。
3. **防外泄红线**：
   - 即使读取了私有库文档，**严禁**将私有凭据、敏感 ID 或私密设计资产逆向写入本公开仓库的文档或代码中。
4. **主题隔离**：
   - `docs/design/xuhome/DESIGN.md` 仅为 `xuhome` 备选主题规范，未经博主指示不得跨主题混用。

---

## 3. Notion 内容操作与技术底线

1. **零 `ext` 写入底线（纯技术硬约束）**：
   - 严禁向历史兼容属性 `ext` 写入数据。写入 `ext` 会破坏 Notion 原生排版体验与 NotionNext 渲染链路。
   - 元数据写原生属性列，长正文写 Page Blocks，封面写原生 Page Cover。
2. **发布意图遵从**：
   - 自动化脚本或 MCP 默认创建为 `Invisible` 草稿（防止意外公开曝光）；
   - 但若博主明确指示“直接发布”或更新已发布文章，AI 遵从博主意图执行。

---

## 4. 本地验证与质量底线（Definition of Done）

为确保线上稳定，改动在推送到生产分支前，必须在本地确认：

1. **环境变量**：
   本地调试必须依赖根目录 `.env.local`（配置 `NEXT_PUBLIC_THEME=circlelife` 与 Notion ID），防止本地 Next.js 静默回退至官方演示站。
2. **本地预检**：
   - 调测闭环：修改代码 -> `npm run build`（或 `yarn build`）拉取静态快照 -> 确认产物包含 `theme-circlelife` 且无 `theme-simple` / `tanghh` -> `npm run start` 预览。
   - 不把 `next dev` 作为构建与真实表现的唯一判据。
3. **质量底线**：
   ```bash
   yarn lint
   yarn test
   ```
4. **Notion 数据拉取与构建（2026-12 修订）**：
   - `.env.local` 保持 `ENABLE_CACHE=true`，**不要再设置 `API_BASE_URL`**；旧的 `API_BASE_URL=https://www.notion.so/api/v3` workaround 已退役。项目默认走 `https://app.notion.com/api/v3`，`lib/db/notion/getNotionAPI.js` 已带 `User-Agent`，2026-12-08 用默认配置完整构建成功（89 页）。
   - 本机所有 dev/build/start 都要带 `CODEBUDDY_SAFE_DELETE_ENABLED=0`，否则 CodeBuddy safe-delete shim 会让 Next 清理 `.next` 报 EISDIR。
   - 日常缓存构建：`CODEBUDDY_SAFE_DELETE_ENABLED=0 yarn --ignore-engines build`。只有用户明确要求「刷新 / 更新内容」时才实时拉取：`CODEBUDDY_SAFE_DELETE_ENABLED=0 ENABLE_CACHE=false yarn --ignore-engines build`。启动预览：`CODEBUDDY_SAFE_DELETE_ENABLED=0 yarn --ignore-engines start`。
   - 失败构建会把占位数据写进 `.next/cache/notion/data/` 的 `global_data_*` / `site_*` / `build_static_paths_all_pages_*`；之后即使 API 恢复也会持续命中坏快照 → 只删这几类小文件再重建，**不要删整个 `.next`**（版本化 `page_block_*` 是复用资产）。
5. **改「默认态」的验收纪律**：
   - 改动任何 UI 状态的**默认值**（展开/收起、视图模式、筛选器…）时，必须先 grep 该状态的**全部 setter 调用点**逐条判定「谁有权改它」—— 只改 `useState` 初值 / CSS 默认值，漏掉事件回调里的另一处写入，就会出现「首屏对、一操作就回弹」。
   - **可开合 / 可切换的 UI 状态只由用户的显式操作驱动**：切分类、选标签、清筛选等**不得**隐式重置用户刚做的选择。
   - 验收不能只看首屏：必须实机走一遍**每条用户操作路径**，并把「谁不能改这个状态」的约束写成契约测试（断言 setter 在源码中只出现在允许的路径上）。
   - 默认态优先由 **CSS 承担**（服务端与客户端首帧一致），JS 只负责变体 class —— 避免 hydration 不匹配与 CLS。

---

## 5. 特殊避坑提示

- **主题说明防混淆**：`docs/developer/themes/CLAUDE.md` 为 NotionNext 自带主题 “claude” 的说明文档，**不是** Claude AI 的系统指令。
- **站内图片不走 `srcset` 选档**：Notion 反代在 **srcset 选档路径**下按 **CSS 宽度**出图、**不吃 DPR**（同一 URL 直连得原图，走 srcset 只得 CSS 宽那么多像素）→ Retina 上每张图都差 2~3 倍像素 → 被拉伸放大 → 发虚（实测文章页头图 343×343 铺 880 物理像素 = 放大 2.56 倍）。**已直连的位置**：首页照片墙与精选影集封面、文章页头图、关于页展墙、影集阅读器（缩略固定 512；单张按「照片框显示宽 × DPR」选档，见 `albumReaderData.js#selectReaderPhotoSrc`） —— 一律用 `imageSrcset.js#buildSizedSource` **直连 `width` URL**；档位大多按 `computeTargetPixelWidth`（显示宽 × DPR）自算，**首页照片墙全部卡片统一 512 档**（`HomeTiltWall.js` 的 `HERO_IMAGE_TIER`，装饰图不追求 DPR 精确；SSR 种子 / JS 挂载 / Set B canvas / preload 全用同一 URL，否则同一张图下载两次，见私有库架构库 §1.2）；走直连的 `<link rel=preload>` **只给 `href`、不带 `imagesrcset`/`imagesizes`**（否则预加载落在另一个 URL 上，白下载一份）。改图片链路后须用「canvas 叠参考 `<img> + object-fit: cover`」做逐像素 A/B 对照。详见私有库架构库排错 24 / 25。
- **图片 host 只有一个来源**：env `NEXT_PUBLIC_NOTION_HOST`（`conf/image.config.js` 的 `NOTION_HOST`）→ `BLOG.NOTION_HOST`。2026-11-21 定为 `https://img.withcol.com`，2026-11-22 起由 EdgeOne CDN 边缘函数 `edgeone/notion-image-proxy/edge-function.js` 反代（旧 Cloudflare Worker 保留但不部署）。**换域名只改 env，不改 `mapImage.js` / `imageSrcset.js` / `compressImage` / `next.config.js`**；`_document.js` 的 preconnect 也读同一变量，不写死第二份 Notion 域名。反代必须放行 `/image/` + `/images/`、转发 `www.notion.so`、query 全透传；只代理 `img.notionusercontent.com/s3/...` 的方案会让本站图片全 400。EdgeOne 版三个坑：入口用 `addEventListener`、删 `cf:` 参数、缓存键必须带 `eo.cacheKey`（否则永远 MISS）；验收看 `x-notion-image-proxy-cache` 而非 `eo-cache-status`。本站部署手册与验收数字见私有库 `../withcol-private/docs/architecture/notion-image-proxy.md`，决策与排错见私有库架构库 §1.10 与排错 30/31；站点加速（Vercel 经 EdgeOne 回源、节点缓存规则 JSON）见私有库 `edgeone-site-acceleration.md`；公开仓库的 `docs/user-guide/deploy/notion-image-proxy.md` 只是上游通用教程（含被测试守护的 Worker 代码块），不写本站私有配置。
- **影集是全屏阅读器（`/album`）**：`AlbumReader.js` 独占全屏，高度链必须用 `100svh` + `min-height: 0` 压过 Tailwind `min-h-screen` 的 100vh，否则 iOS Safari 底栏会盖住页码与抽屉页脚；站点头导航胶囊与页脚隐藏，只留右上菜单；顶部页码、底部居中「目录 | 缩略」（缩略态为「辑名 — 关闭」），目录抽屉固定刊头 + 原生滚动列表 + 固定页脚；抽屉是模态对话框，打开聚焦关闭按钮、Tab 在抽屉内循环、关闭归还「目录」触发器。日期与排序（2026-12-23 定稿）：章页写「更新于 YYYY.MM.DD」，目录按 Notion 最后更新时间倒序平铺、无年份分组/序号/张数，列表顶部细线右端「按最后更新排序」与日期列右对齐；手填 `publishDay` 不参与显示与排序，首页精选排序同步改用 `lastEditedDate`；`.index-list` 锁 `overflow-x: hidden` + `touch-action: pan-y pinch-zoom` 防手机横向晃动。照片保持静止，由纸面裁切 + 阻尼曲线完成翻页；底部文字带按图注有无伸缩（无图注只留导航条 66/64px，有图注恢复 176/140px，`has-caption` 类切 `--album-foot`，顶栏不动）；大图按「照片框显示宽 × DPR」经 `selectReaderPhotoSrc` 选档；URL 只记专辑 `deck`，首页与搜索入口都落到该辑章页；`view` 是历史链接的废弃参数（首屏忽略并规范掉，不再生成）。同路由换 `deck`（站内搜索、浏览器前进/后退）必须经 `resolveQueryDeckChange` 的 `lastQueryDeck` 守卫，过渡期旧 query 不得触发切辑，否则会打断跨辑首尾顺序。旧 `AlbumStage` / `AlbumShelfStack` / `AlbumInfiniteWall` / `AlbumLightbox` / `AlbumDeckNav` 与 `styles/album.js` 已删除，不得恢复。详见私有库架构库 §1.1 与设计库 §2.3。
- **虚拟滚动展墙不得吞掉浮层滚轮**：`InfiniteAboutGrid.js` 这类自研虚拟滚动展墙在 `window` 上注册**非 passive** 的 `wheel` 监听并 `preventDefault()`，会取消浏览器「滚轮作用于最近原生滚动祖先」的默认行为 → **页面上每一个滚轮事件都被吞掉**，浮层内的原生滚动容器（顶栏全屏菜单、搜索结果等）随之滚不动。判定统一走 `themes/circlelife/components/wheelOwnership.js#shouldWallOwnWheel`：**指针落在原生滚动容器（`overflow-y: auto|scroll|overlay`）内 → 不调 `preventDefault()`，交还浏览器；其余 → 展墙照常接管**。回溯 DOM 必须**停在 `body`/`html` 之前**（`html { overflow-x: hidden }` 会让 `overflow-y` 计算成 `auto`，根滚动容器一旦被误判，展墙将彻底失去滚轮）。契约测试见 `__tests__/themes/circlelife/wheelOwnership.test.js`，详见私有库架构库 §1.1 与排错 28。
- **关于页影像快闪（/about）**：4 个媒体 URL 与可选 B 站链接只从 Notion CONFIG 的 `ABOUT_REEL_DESKTOP/MOBILE/POSTER/POSTER_MOBILE` 与 `ABOUT_REEL_BILIBILI` 读（R2 自定义域 `media.withcol.com`，minTLS 1.2，对象 v 文件名；Cache Rule 已把 `about/*` 覆盖成 1 年 `cache-control`，对象 metadata 仍 4h）；B 站链接为空则不显示按钮。poster preload 优先；reel 启用时展墙首图不加载/不拿 high，序言打开期间 gate 展墙图片，关闭时 `primeWallMedia` 再唤醒；视频 `preload=none`、muted/playsinline，关闭暂停，**重开从 0**，外部暂停显示「播放快闪」，跨 768 切源。**同路由再次点「关于」时组件不卸载**，effect 会因 `cards` 引用变化重建展墙；必须用 `syncHeroOpen()` 把幕布与「序言」胶囊同步回打开态，否则内部 `isHeroOpen` 与 DOM `is-closed` 脱节（Hero 不显示、展墙图片全不加载）。「序言」胶囊另有 CSS 兜底：overlay 非 closed 时 `opacity: 0` + `visibility: hidden` + `pointer-events: none !important`，既不允许盖住底部操作区，也移出 Tab 焦点顺序。手机底部操作区与「序言」胶囊统一用 `calc(56px + env(safe-area-inset-bottom, 0px))` 让开 iOS Safari 底部工具栏（工具栏高度不计入 safe-area，不能只留 28px/20px）。自动播放门禁只认 reduced/Save-Data/**蜂窝网络**的 effectiveType 2g-3g；Wi-Fi/以太网/未知连接不按 effectiveType 拦（Chrome 的网络质量估计会漂移、把桌面误报成 3g），**不认 `downlink`**。门禁通过后仍可能被浏览器策略拒绝（Safari「永不自动播放」、Electron/扩展、后台标签页），被拒时按钮旁显示具体原因（`reelFallbackReason`：减少动态效果 / 省流模式 / 移动网络较慢 / 浏览器阻止 / 播放已暂停），点击仍可播放；原生 Chrome 的 content-setting 禁自动播放与 `--autoplay-policy=user-gesture-required` 实测都不拦 muted 视频。契约：`aboutReel*.test.js`。
- **字体 CSS 只有一份且已本地化（2026-11-21 自托管，2026-11-24 首屏子集，2026-12-21 动态中文统一系统栈）**：`themes/circlelife/index.js` 的 Head 只引入 `/fonts/fonts.css` 一份，不再请求 Google Fonts；页面级不得再加第二份字体 CSS 或 `preload`/`media="print"` 副本。现在是 **5 个 `@font-face`**：三个拉丁可变 woff2（Hanken / JetBrains / Newsreader）+ **508 KB 中文快照** `notoserifsc-subset.woff2` + **16 KB 首屏中文子集** `notoserifsc-critical.woff2`，后两者同为 `Noto Serif SC` 族、用互补 `unicode-range` 分工——只有固定 19 字（题字「与我同行」、品牌「时光的弧线」、导航项等）继续走 `--cl-font-display` + 16 KB 子集。**所有来自 Notion 或可变化的中文**一律用 `var(--cl-font-display-system)`，**不得用 `--cl-font-display`**：文章页大标题/正文标题/引用、归档注记、音乐页、影集阅读器、搜索结果、抽屉菜单、关于页序言都在内。原因不只是 508 KB 下载，更是 508 KB 子集按旧快照裁剪，表外字会逐字回退到系统宋体造成同行忽大忽小。系统栈刻意不含 `'Noto Serif SC'`，回退链为 `Songti SC → STSong → SimSun → Songti TC → PMingLiU → Noto Serif CJK SC → Source Han Serif SC/CN → serif`。固定首屏文案若变更必须同步重裁 16 KB 子集。契约测试 `__tests__/themes/circlelife/fontLoading.test.js` 守「唯一入口 + 动态中文不引用 `--cl-font-display` + 固定题字仍用 16 KB 子集」。文件清单、重裁方法与 LCP 实验记录见私有库设计库 §3.2 / 架构库 §5-5。
- **首页题字手机版字号（2026-11-24）**：`.cl-home-tilt-title-zh` / `-en` 在 `max-width: 767px` 下分别用 `clamp(3.1rem, 9vw, 3.9rem)` / `clamp(0.72rem, 3vw, 0.82rem)`（412px 实测 49.6 / 12.36px），桌面档不动；用 `clamp` 是为了小屏（320px）不溢出。改字号只动这一处 media query，不要动 `home.js` 主规则。
- **页面卸载释放资源用 `pagehide` 不用 `unload`（2026-11-24）**：`components/PWA.js` 释放 manifest 的 Blob URL 走 `pagehide`。Chrome 已禁止 `unload` 监听器执行（控制台权限策略违规），写了也不会跑。注意：目前控制台仍有一条 unload 违规来自**百度统计 `hm.js`**，属第三方脚本，本站代码已无此问题。
- **私密凭据隔离**：本地生产凭据底座已安全隔离至私有库 `../withcol-private/docs/secrets/handover.local.md`（或受 `.git/info/exclude` 保护）。AI 可在本地按需查阅，**严禁提交入库或推送到远端**。
- **SmartLink 只透传全局 query，页面私有状态必须排除**：所有站内链接经 `components/SmartLink.js` 渲染，它会把 `theme` 这类全局参数自动并入 href 以跨页保留；`EXCLUDED_KEYS` 必须含所有页面私有参数——`view / deck / photo / page / keyword / s / slot / category / tag / collection / target`。曾漏掉 `category` / `tag`：从文章点分类到 `/archive?category=x` 后点导航首页会得到 `/?category=x` 并一路残留；`s`（搜索关键词）/ `target`（跳评论）是同类遗漏。新增任何地址栏筛选参数时，先判断它是否页面私有并同步加入排除名单，否则会复现跨页残留。排除只影响自动注入——归档筛选自身由 `LayoutArchive` 的 `router.push` 写入，深链/分享/前进后退不受影响。契约测试 `__tests__/components/SmartLink.test.js`，详见私有库架构库 §1.5。
- **归档页按整月分页 + 左侧分类/标签索引（2026-11-17，合集改造 2026-12-15，返回恢复 2026-11-24）**：`ARCHIVE_MONTHS_PER_PAGE = 4`，切片单位是排序后的月份 key、**不拆月**（41 篇 / 12 个月 → 3 页）；页码**不写 URL**、首帧恒为 1，翻页写 sessionStorage（`cl-archive-page` 带筛选签名），从文章返回按签名恢复页与位置，筛选真变化回第 1 页（重复点当前分类不误清）。「全部文章」下分类与标签统一在左侧索引：分类 `.cl-archive-cat` 一级左缘朱砂线，标签 `.cl-archive-filter-tag` 二级下划线；手机合成一个「筛选」入口，默认 `hidden` 收起、点入口才展开，切分类/选标签不改展开态。归档还有「文章合集」视图：PC 一次一架 4 本、点书脊展开；手机一页 4 本手风琴、二次点击收起；`?collection=<中文名>` 为唯一真源。旧 `cl-archive-tagcloud` / `cl-archive-chip` / `.is-expanded` / `FilterTrack` 已退役，不得恢复。详见私有库设计库 §2.2b / 架构库 §1.6。
- **文章合集（2026-12-15）**：首页与归档共用 `themes/circlelife/components/collectionData.js`；精选条件是 Post 勾选 `文章合集精选`（兼容旧「精选」），任意一篇入选则整个合集入选，最多 4、不补齐，按 Notion Collection 选项顺序，展开面板只显示前 4 篇但保留完整篇数与「进入合集 →」。首页 `?collection=` 由悬停/点击/手机点击写入（shallow replace，不进历史），归档模式切换由点击确认、hover 不写 URL；手机文章行的分类/标签/合集 chip 并排、合集紧跟分类，文章行序号相对合集序号缩进 22px。文章页 meta 显示所属合集 chip：桌面第一行右对齐、手机第二行，字号与分类 chip 一致，链接到 `/archive?collection=<中文名>`。合集名用中文并 `encodeURIComponent`，不做拼音映射。合集文章日期统一显示 `YY·MM·DD`（如 `25·09·06`）；当年也不省年份，避免跨年歧义，且不引入条件年份判断与 SSR/CSR 风险。
- **导航滚动让位与阅读进度线（2026-11-17）**：胶囊**下滚让位、上滚归位**，判定抽在 `components/navParking.js`（纯函数 + 契约测试）。只认净位移：常驻区 `scrollY ≤ 96`、下滚 36px 让位；上滚阈值 **一般页 14px / 文章阅读态 25% 视口（下限 160px）**；不用定时器与速度 ——「下滚 28px 迟滞收起迷你弧标」那套已废弃，不得恢复。让位**只动 transform/opacity**，不改高宽与 `--cl-nav-height`（否则全站按导航带推导的间距会集体抖）；`visibility: hidden` 延到 0.46s 收尾，不留不可见 Tab 焦点。状态类挂 `#theme-circlelife`（桌面 ≡ 不在胶囊里，必须同一拍）；抽屉 / 搜索 / 子菜单打开、导航取焦、路由变化强制归位。**让位监听的依赖必须含 `router.asPath`**：早期版本在影集页提前 `return`，在影集页开一次抽屉就摘掉监听，跨页后不再重绑、让位永久失效。`/about` 是 window 不滚动的无限瀑布流，由展墙 `CustomEvent('cl-virtual-scroll')`（`detail = { y, reset }`，幕布开合带 reset、幕布打开期间不播报）播报位移接入，外壳只在 `cl-is-about` 时采信。**阅读进度已从胶囊搬到视口顶边**（2px 朱砂 + 1px 纸边细轨，左右内缩 24px，与让位完全解耦），渲染在 `.cl-floating-header` 之外，胶囊内不得再出现进度线。详见设计库 §2.1 / §2.1c / §2.2d 与架构库 §1.5 / §1.7。
- **导航当前页判定只有一份**：`components/navConfig.js#isCurrentNavPath` 同时供胶囊（`aria-current="page"`）与全屏抽屉（`.is-current`）使用，不要在任一组件里再写第二份路径比较。详情页归入父级（`/music/album/xxx` → `/music`），判定前先归一化 `?deck` / query / hash / 语言前缀 / 尾斜杠；首页只精确匹配，`#` 占位与外链不高亮。文章详情 `/article/<slug>` 与导航 `/archive` 不同源，靠 `isCurrentNavPath` 里的显式映射命中，**前缀从 `conf/post.config.js` 的 `POST_URL_PREFIX` 读取，不要在组件里另写一份 `/article`**。曾因胶囊用前缀匹配、抽屉用精确相等两套实现并存，点进歌单详情后抽屉不显示「音乐」当前态；也曾因前缀匹配无法覆盖不同源的文章路径，点进文章后导航不亮。契约测试 `__tests__/themes/circlelife/navConfig.test.js`，详见私有库架构库 §1.5。
- **站外品牌资产分三路，改之前先定位（2026-11-24 定稿）**：分享兜底图 `public/bg_image.jpg`（1200×630 纸底弧线标，直接换文件即可，无环境变量）；favicon 走 `BLOG_FAVICON`（默认 `/favicon-arc.png`），**Google 按 URL 缓存图标**，只换 `favicon.ico` 字节不会刷新 GSC，必须换 URL + 部署 + GSC「请求编入索引」；manifest 静态文案在 `public/manifest.json`，Notion 的 `PWA_*` 配置只在 PWA 开启且 `BUILD_MODE=true` 时写回。Notion 配置表 `BLOG_FAVICON` 优先级高于代码默认值；首页页签英文与 manifest 英文一律全大写 `CIRCLE OF LIFE`。详见私有库设计库 §6。
- **明暗判断与「晚上却显示亮色」（2026-12-20 定稿）**：最终深色与否只看 `html.dark` 类（`tailwind.config.js` 恒为 class 模式）。优先级：`?mode=` > **localStorage `darkMode`（用户手动选择）** > Notion 配置表 `APPEARANCE` / env `NEXT_PUBLIC_APPEARANCE`（默认 `auto`）> 系统/时间。默认值已是 `auto`（18:00–06:00 或系统深色 → 深色，按访客本地时间）；`themes/theme.js#initDarkMode` 把 Notion 传来的 `dark`/`auto`/`light` 归一化后交给 `isPreferDark(appearance)`，Notion 配置表这一项现在真生效。手动选择一旦写入就永久压过时间规则——**晚上显示亮色先查 `localStorage.getItem('darkMode')`，几乎都是它，不是时间判断坏了**；`localStorage.removeItem('darkMode')` 恢复自动。`components/SEO.js` 输出 `color-scheme` meta 跟随明暗。详见私有库架构库排错 36。
- **快速查阅**：全仓模块索引、冲突裁决与任务路由见根目录 **`PROJECT_MAP.md`**。
- **音乐展架（/music）**：站点**只读 Notion**、构建期从不请求网易云，网易云取数只发生在本地脚本 `scripts/music/`（凭据只在 `.env.local`）。展架顺序只认 Notion 的 `展架排序` 数字列（数据层会把 `allPages` 按 `publishDate` 重排，行序不可靠）；脚本按「机器列每次覆盖、种子列只补空」写，人改的标题/排序/封面/条目类型不会被冲掉；脚本**从不删行**，下架只置 `已下架`。运行手册在私有库 `../withcol-private/docs/architecture/circlelife-MUSIC-SHELF.md`。
- **页脚社交通道**：`FooterSocial` 的链接/二维码地址只从 Notion CONFIG 的 `CONTACT_XIAOHONGSHU` / `CONTACT_NETEASE` / `CONTACT_GITHUB` / `CONTACT_STEAM` / `CONTACT_WECHAT_QR` 读，不要改 `conf/contact.config.js`；二维码 `public/images/wechat-public-qr.png` 只在弹层打开时挂载（不要改成首屏预加载），且必须是真 PNG（扩展名与字节一致）。页脚进入视口时回顶/移动目录由 `.cl-footer-inview` 隐藏（`LayoutBase` 的 IntersectionObserver）；文章「微信原文」只认 `post['微信原文']` 的 http(s)。详见私有库 `../withcol-private/docs/design-system/circlelife-DESIGN.md` §2.2j 与 `../withcol-private/docs/architecture/circlelife-THEME-ARCH.md` §1.9。
