/**
 * Circle of Life — article：TOC 细轨 + 文章封面/正文 + 文章返回 + 手机目录 fab/抽屉
 */
export const articleStyle = `
      /* —— TOC 细轨墨线 —— */
      #theme-circlelife .cl-toc {
        padding-left: 0.35rem;
        padding-right: 0.5rem;
      }
      #theme-circlelife .cl-toc-scroll {
        max-height: min(58vh, 22rem);
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
        scrollbar-color: color-mix(in srgb, var(--cl-text) 28%, transparent) transparent;
      }
      #theme-circlelife .cl-toc-scroll::-webkit-scrollbar {
        width: 5px;
        height: 0;
      }
      #theme-circlelife .cl-toc-scroll::-webkit-scrollbar-thumb {
        background: color-mix(in srgb, var(--cl-text) 28%, transparent);
        border-radius: 9999px;
      }
      #theme-circlelife .cl-toc-scroll::-webkit-scrollbar-track {
        background: transparent;
      }
      #theme-circlelife .cl-toc-nav {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
        padding: 0.25rem 0 0.55rem 0.55rem;
        margin-left: 0.45rem;
        border-left: 1px solid var(--cl-border);
      }
      #theme-circlelife .cl-toc-cursor {
        position: absolute;
        left: -3.5px;
        top: 0;
        width: 6px;
        height: 12px;
        margin-top: 0;
        border-radius: 9999px;
        background: var(--cl-accent);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--cl-accent) 22%, transparent);
        transition: transform 0.28s cubic-bezier(0.22, 0.61, 0.36, 1);
        pointer-events: none;
        z-index: 2;
      }
      #theme-circlelife .cl-toc-item {
        position: relative;
        display: block;
        padding: 0.34rem 0.45rem 0.34rem 0.75rem;
        margin-left: 0;
        border-left: 0;
        font-size: var(--cl-article-micro);
        line-height: 1.45;
        color: var(--cl-muted);
        background: transparent;
        transition:
          color 0.18s var(--cl-ease),
          transform 0.22s var(--cl-ease),
          opacity 0.18s var(--cl-ease);
      }
      #theme-circlelife .cl-toc-item:hover {
        color: var(--cl-text);
        transform: translateX(3px);
      }
      #theme-circlelife .cl-toc-item.is-active {
        color: var(--cl-text);
        font-weight: 600;
        transform: translateX(5px);
        background: transparent;
      }
      #theme-circlelife .cl-toc-item--h1 {
        font-size: calc(var(--cl-article-micro) + 0.0625rem);
        font-weight: 600;
        color: var(--cl-text);
      }
      #theme-circlelife .cl-toc-item--h2 {
        font-size: var(--cl-article-micro);
        font-weight: 500;
        color: var(--cl-muted);
      }
      #theme-circlelife .cl-toc-item--h2::before {
        content: '';
        position: absolute;
        left: 0.2rem;
        top: 0.55em;
        width: 0.45rem;
        height: 1px;
        background: color-mix(in srgb, var(--cl-text) 28%, transparent);
      }
      #theme-circlelife .cl-toc-item--h3 {
        font-size: var(--cl-article-micro);
        font-weight: 400;
        color: var(--cl-faint);
        opacity: 0.95;
      }
      #theme-circlelife .cl-toc-item--h3::before {
        content: '';
        position: absolute;
        left: 0.35rem;
        top: 0.6em;
        width: 0.35rem;
        height: 1px;
        background: color-mix(in srgb, var(--cl-text) 18%, transparent);
      }
      #theme-circlelife .cl-toc-item--h1.is-active {
        color: var(--cl-text);
      }
      #theme-circlelife .cl-toc-item--h2.is-active,
      #theme-circlelife .cl-toc-item--h3.is-active {
        color: var(--cl-text);
        opacity: 1;
      }
      #theme-circlelife .cl-toc-item-text {
        display: inline-block;
        max-width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      /* —— Article cover band：全屏形态全出血 / 回退卡片形态保留旧几何 —— */
      #theme-circlelife .cl-article-card {
        padding: 0;
      }
      #theme-circlelife .cl-article-cover {
        position: relative;
        height: var(--cl-article-cover-h);
        overflow: hidden;
        border-radius: 0;
        /* 容器底色 = 页面底色：遮罩让图片像素透明后透出的就是它，
           若用 paper-2 会在溶解区留下一条可见色带 */
        background: var(--cl-bg);
      }
      @media (max-width: 767px) {
        #theme-circlelife .cl-article-cover {
          height: 200px;
        }
      }
      #theme-circlelife .cl-article-cover-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center;
        display: block;
        /* 底边溶解：遮罩让照片像素自己透明、露出封面容器（= 页面底色）。
           与「盖一层色纱」的区别：纱是盖在照片上的实体，遮罩是照片真的没了。
           mask-size / mask-repeat 必须显式写全，漏写会让遮罩平铺 */
        -webkit-mask-image: var(--cl-article-cover-mask);
        mask-image: var(--cl-article-cover-mask);
        -webkit-mask-size: 100% 100%;
        mask-size: 100% 100%;
        -webkit-mask-repeat: no-repeat;
        mask-repeat: no-repeat;
      }
      /* 顶部极轻压暗：全出血形态下导航胶囊浮在图上，浅色头图时胶囊会与背景糊在一起，
         压一层极淡暗膜保证胶囊边界与文字始终可辨。只作用于全屏形态（卡片回退不渲染该节点） */
      #theme-circlelife .cl-article-cover-scrim {
        position: absolute;
        left: 0;
        right: 0;
        top: 0;
        height: var(--cl-article-cover-scrim-h);
        pointer-events: none;
        background: linear-gradient(
          180deg,
          var(--cl-article-cover-scrim) 0%,
          color-mix(in srgb, var(--cl-article-cover-scrim) 42%, transparent) 58%,
          transparent 100%
        );
      }
      /* 回退形态（CIRCLELIFE_ARTICLE_CARD=true）：旧卡片封面几何与 surface 渐隐 */
      #theme-circlelife .cl-article--card .cl-article-cover {
        border-radius: var(--cl-radius) var(--cl-radius) 0 0;
        height: 180px;
        /* 卡片形态的溶解终点是卡片自身底色 */
        background: var(--cl-surface);
      }
      @media (min-width: 768px) {
        #theme-circlelife .cl-article--card .cl-article-cover {
          height: 200px;
        }
      }
      @media (max-width: 640px) {
        #theme-circlelife .cl-article--card .cl-article-cover {
          height: 150px;
        }
      }
      #theme-circlelife .cl-article--card .cl-article-cover-img {
        -webkit-mask-image: var(--cl-article-cover-mask-card);
        mask-image: var(--cl-article-cover-mask-card);
      }

      /* —— 全屏文章壳：宽容器 + TOC 细轨（≥1280px 双栏，与归档宽屏同构） —— */
      #theme-circlelife .cl-article-shell {
        width: 100%;
        max-width: var(--cl-article-shell);
        margin-inline: auto;
        /* 全出血版面：gutter 兜底避让刘海/圆角安全区（横屏 notch） */
        padding-left: max(var(--cl-article-pad), env(safe-area-inset-left, 0px));
        padding-right: max(var(--cl-article-pad), env(safe-area-inset-right, 0px));
      }
      /* 无封面文章：壳顶让开悬浮胶囊导航带 */
      #theme-circlelife .cl-article-shell--no-cover {
        padding-top: calc(var(--cl-nav-band) + 1.25rem);
      }
      #theme-circlelife .cl-article-shell--toc {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
      }
      #theme-circlelife .cl-article-rail {
        display: none;
      }
      @media (min-width: 1280px) {
        #theme-circlelife .cl-article-shell--toc {
          grid-template-columns: var(--cl-article-rail) minmax(0, 1fr);
          column-gap: var(--cl-article-gap);
          align-items: start;
        }
        #theme-circlelife .cl-article-rail {
          display: block;
          position: sticky;
          top: calc(var(--cl-nav-band) + 1.5rem);
          align-self: start;
          max-height: calc(100vh - var(--cl-nav-band) - 3rem);
          overflow-y: auto;
          overscroll-behavior: contain;
          scrollbar-width: thin;
          /* 与加高后的封面 + hero 标题对齐 */
          padding-top: 3rem;
          /* 让位时 top 只切一次，跟着退场动画一起过渡（不是每帧计算） */
          transition: top 0.38s var(--cl-ease);
        }
        /* 导航让位后轨道上提：否则顶部会空出一条导航带的空档 */
        #theme-circlelife.cl-nav-parked .cl-article-rail {
          top: 1rem;
        }
      }
      #theme-circlelife .cl-article-main {
        min-width: 0;
        /* 宽壳内正文列以舒适测量宽封顶，剩余纸面即杂志页的留白边际。
           margin-inline:auto 让无目录（block 壳）文章也居中；有目录（grid 壳）时
           在 grid 列内居中，列宽本就等于测量宽，不会有视觉变化。
           width:100% 承重：cl-article-shell 是 grid，子项在 width:auto 下会按内容的
           min-content 宽度计算——含宽表格/长串的文章能撑到 601px，在 390px 手机上
           整页溢出、正文不换行。强制贴满 grid 列后正文回到 358px 正常换行，
           宽表格仍在自身 overflow-x:auto 容器内左右滑动，不再破版面。 */
        width: 100%;
        max-width: var(--cl-prose-measure);
        margin-inline: auto;
      }
      #theme-circlelife .cl-article-inner {
        position: relative;
        z-index: 1;
        padding: 1.5rem 0 0.5rem;
      }
      /* 回退形态：旧卡片内距 */
      #theme-circlelife .cl-article--card .cl-article-inner {
        padding: 1.5rem 1.25rem;
      }
      @media (min-width: 768px) {
        #theme-circlelife .cl-article--card .cl-article-inner {
          padding: 2.25rem 2rem;
        }
      }
      #theme-circlelife .cl-article-card .cl-article-hero {
        margin-top: 0;
      }

      /* 全屏文章：回顶与目录药丸共同贴宽容器内容右缘（与归档同款推导） */
      @media (min-width: 768px) {
        #theme-circlelife.cl-is-article {
          --cl-fab-right: max(
            calc(var(--cl-article-pad) + 0.5rem),
            calc(
              (100vw - var(--cl-article-shell)) / 2 + var(--cl-article-pad) + 0.5rem
            ),
            env(safe-area-inset-right, 0px)
          );
        }
      }

      /* —— Article：正文排版体系（纸感杂志 · 克制） —— */
      /* 目录/锚点跳转目标：跳转定位给吸顶栏留出空间 */
      #theme-circlelife .notion-h {
        scroll-margin-top: 5rem;
      }
      #theme-circlelife .cl-article-meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.35rem 0.15rem;
        font-family: var(--cl-font-mono);
        font-size: var(--cl-article-micro);
        letter-spacing: 0.04em;
        color: var(--cl-muted);
      }
      #theme-circlelife .cl-meta-author {
        color: var(--cl-text);
        font-weight: 500;
      }
      #theme-circlelife .cl-meta-category {
        margin-left: 0.15rem;
        font-family: var(--cl-font-body);
        font-size: var(--cl-article-micro);
        letter-spacing: 0.02em;
        text-transform: none;
      }
      /* 合集 chip 沿用归档目录视觉；桌面贴元信息行右端，手机整行落到第二行 */
      #theme-circlelife .cl-article-meta .cl-article-collection {
        margin-left: auto;
        padding-left: 0.55rem;
        font-size: var(--cl-article-micro);
      }
      @media (max-width: 767px) {
        #theme-circlelife .cl-article-meta .cl-article-collection {
          order: 0;
          flex: 0 0 100%;
          margin-left: 0;
        }
      }
      #theme-circlelife .cl-article-meta .cl-dot {
        color: var(--cl-faint);
        margin: 0 0.15rem;
      }

      #theme-circlelife .cl-article-hero {
        margin-bottom: 1.35rem;
        padding-bottom: 1.1rem;
        border-bottom: 1px solid var(--cl-border);
      }
      #theme-circlelife .cl-article-title {
        font-family: var(--cl-font-display-system);
        font-size: clamp(1.55rem, 3.8vw, 2.05rem);
        font-weight: 600;
        letter-spacing: -0.02em;
        line-height: 1.28;
        color: var(--cl-text);
        margin: 0 0 0.7rem;
        text-wrap: balance;
      }

      /* —— 正文容器：字号/行高/字族走 --cl-prose-* token —— */
      #theme-circlelife #article-wrapper.cl-prose-wrap {
        font-family: var(--cl-font-body);
        font-size: var(--cl-prose-size);
        line-height: var(--cl-prose-leading);
        color: var(--cl-text);
        contain: layout;
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion {
        color: var(--cl-text);
        font-size: inherit;
        line-height: inherit;
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-page-content-inner {
        padding: 0 !important;
      }
      /* 渲染路径优化：对深层长文 Notion Block 启用 content-visibility 跳过离屏布局排版，加速首次 Layout 与 Commit */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-page-content-inner > *:nth-child(n + 15),
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-page-content > *:nth-child(n + 15) {
        content-visibility: auto;
        contain-intrinsic-size: auto 60px;
      }

      /* —— 标题阶梯：衬线（间距交给上游 padding 单一来源）—— */
      #theme-circlelife #article-wrapper.cl-prose-wrap h1,
      #theme-circlelife #article-wrapper.cl-prose-wrap h2,
      #theme-circlelife #article-wrapper.cl-prose-wrap h3,
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-h {
        font-family: var(--cl-font-display-system);
        font-weight: 600;
        letter-spacing: -0.01em;
        line-height: 1.4;
        color: var(--cl-text);
        padding: 0;
        text-wrap: balance;
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-h1 {
        font-size: var(--cl-prose-h1);
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-h2 {
        font-size: var(--cl-prose-h2);
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-h3 {
        font-size: var(--cl-prose-h3);
      }

      /* —— 块间间距：单一来源 ——
         每个顶层块的间距只由这一条 margin-bottom 决定，margin-top 恒为 0，
         因此在 flex 容器里不会叠加；任何新块自动获得同样间距。
         24px 让块间视觉间距约 36px，略大于正文行距 32px，保住「块内紧、块间松」又不显得散。
         块内片段（callout/引用/折叠/多列）不是 main.notion 直接子元素，不受影响。 */
      #theme-circlelife #article-wrapper.cl-prose-wrap main.notion > * {
        margin-top: 0 !important;
        margin-bottom: 24px !important;
      }
      /* 连续有序列表是同一个逻辑列表被 Notion 拆成的多个 ol，项间不该有块间距 */
      #theme-circlelife #article-wrapper.cl-prose-wrap main.notion > .notion-list-numbered:has(+ .notion-list-numbered) {
        margin-bottom: 0 !important;
      }

      /* —— 段落节奏：仅保留首行缩进开关 —— */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-text {
        padding: 0;
        text-indent: var(--cl-prose-indent);
      }
      /* 免缩进：仅限块内片段上下文（引用/callout/折叠/多列）；顶层正文段一律缩进 */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-column-list .notion-text,
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-quote .notion-text,
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-callout .notion-text,
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-toggle .notion-text {
        text-indent: 0;
      }
      /* 开关 CIRCLELIFE_PROSE_INDENT=false：回到纯段距模式 */
      #theme-circlelife #article-wrapper.cl-prose-wrap.cl-indent-off .notion-text {
        text-indent: 0;
      }

      /* —— 链接：朱砂细下划线 —— */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-link {
        color: var(--cl-accent) !important;
        opacity: 1;
        border-bottom: 1px solid color-mix(in srgb, var(--cl-accent) 30%, transparent);
        transition: border-color 0.15s var(--cl-ease);
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-link:hover {
        border-bottom-color: var(--cl-accent);
      }

      /* —— 引用块：衬线 + 3px 朱砂左线 —— */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-quote {
        border-left: 3px solid var(--cl-accent);
        padding: 0.1em 0 0.1em 1rem;
        font-size: 1em;
        font-family: var(--cl-font-display-system);
        color: var(--cl-text);
      }

      /* —— callout：纸底轻框 —— */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-callout {
        border: 1px solid var(--cl-border);
        background: color-mix(in srgb, var(--cl-paper-2) 45%, var(--cl-surface));
        border-radius: var(--cl-radius-sm);
        padding: 0.85em 1em;
      }

      /* —— 代码块：等宽 + 纸二底 —— */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-code {
        font-family: var(--cl-font-mono);
        font-size: var(--cl-prose-code-size);
        line-height: var(--cl-prose-code-leading);
        background: var(--cl-paper-2) !important;
        border: 1px solid var(--cl-border);
        border-radius: var(--cl-radius-sm);
        padding: 1em 1.1em;
      }
      /* 代码块内层 code 不吃行内样式 */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-code code {
        background: transparent;
        border: 0;
        border-radius: 0;
        padding: 0;
        font-size: inherit;
        font-family: inherit;
        color: inherit;
      }
      /* 行内代码 */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-inline-code {
        font-family: var(--cl-font-mono);
        font-size: 0.88em;
        color: var(--cl-text);
        background: var(--cl-paper-2);
        border: 1px solid var(--cl-border);
        border-radius: var(--cl-radius-sm);
        padding: 0.1em 0.35em;
      }

      /* —— 列表：行距收敛、标记弱化（间距交给上游 padding）—— */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-list li {
        padding: 0.3em 0;
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-list li::marker {
        color: var(--cl-faint);
      }
      /* 有序列表紧凑化：Notion 把 1./2./3. 存成多个独立 ol，每个 ol 的 padding+margin
         会重复叠加，使列表项像分段。只针对正文直属的有序列表归零这三层空白，
         使其紧挨成列表；无序列表、段落、表格、折叠块均不受影响。
         保留最后一个 ol 的下边距，避免列表与后段贴死。 */
      #theme-circlelife #article-wrapper.cl-prose-wrap main.notion > .notion-list-numbered {
        padding-top: 0;
        padding-bottom: 0;
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap main.notion > .notion-list-numbered li {
        padding-top: 0;
        padding-bottom: 0;
      }

      /* —— 图片：圆角 + 图注居中（间距交给上游 padding）—— */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-image {
        border-radius: var(--cl-media-radius);
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-asset-caption {
        font-size: var(--cl-prose-caption-size);
        line-height: 1.6;
        color: var(--cl-muted);
        text-align: center;
        padding: 0.6em 0 0;
      }

      /* —— 分割线：居中短线 + 大留白 —— */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-hr {
        border: 0;
        padding: 0;
        background: var(--cl-border-strong);
        height: 1px;
        width: 3rem;
        margin: 2.4em auto;
      }

      /* —— 表格：细线克制 —— */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-simple-table {
        border: 1px solid var(--cl-border);
        border-collapse: collapse;
        font-size: 0.95em;
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-simple-table td,
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-simple-table th {
        border: 1px solid var(--cl-border);
        padding: 0.5em 0.75em;
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-simple-table-header-cell,
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-simple-table-header-row td {
        background: color-mix(in srgb, var(--cl-paper-2) 55%, var(--cl-surface));
        font-weight: 600;
      }

      /* —— 书签卡片 / 折叠块：轻描边 —— */
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-bookmark {
        border: 1px solid var(--cl-border);
        border-radius: var(--cl-radius-sm);
        background: var(--cl-surface);
        padding: 0.9em 1em;
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-toggle {
        padding: 0.3em 0;
      }
      #theme-circlelife #article-wrapper.cl-prose-wrap .notion-toggle > summary {
        cursor: pointer;
      }
      /* article back / 微信原文 —— 方案 A：字号放大、换黑体，字重保持 400 */
      #theme-circlelife .cl-article-back,
      #theme-circlelife .cl-article-origin {
        position: relative;
        display: inline-flex;
        align-items: center;
        box-sizing: border-box;
        min-height: 2.75rem; /* 44px 手机命中区 */
        color: var(--cl-text);
        font-family: var(--cl-font-body);
        font-size: var(--cl-article-action);
        font-weight: 400;
        letter-spacing: 0;
        cursor: pointer;
        transition: color 0.15s ease;
      }
      #theme-circlelife .cl-article-back {
        border: 0;
        background: transparent;
        padding: 0.35rem 0;
      }
      #theme-circlelife .cl-article-origin {
        padding-block: 0.35rem;
        text-decoration: none;
      }
      /* 悬停才长出 1px 细线；默认态保持纯文字，不加底色与边框 */
      #theme-circlelife .cl-article-back::after,
      #theme-circlelife .cl-article-origin::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: calc(50% - 0.75em);
        height: 1px;
        background: currentColor;
        transform: scaleX(0);
        transform-origin: left;
        transition: transform 0.22s cubic-bezier(0.22, 0.61, 0.36, 1);
        pointer-events: none;
      }
      #theme-circlelife .cl-article-back:hover,
      #theme-circlelife .cl-article-origin:hover {
        color: var(--cl-accent);
      }
      #theme-circlelife .cl-article-back:hover::after,
      #theme-circlelife .cl-article-origin:hover::after {
        transform: scaleX(1);
      }
      @media (min-width: 1024px) {
        #theme-circlelife .cl-article-back,
        #theme-circlelife .cl-article-origin {
          min-height: 2.25rem; /* 36px 桌面命中区 */
        }
      }
      /* 侧栏标题「目录」：限定文章页两种形态，避免影响其他页面的同名标题；目录条目仍走 micro */
      #theme-circlelife.cl-is-article .cl-article-rail > .cl-sidebar-title,
      #theme-circlelife.cl-article-card-mode .cl-toc-card--desktop > .cl-sidebar-title {
        font-size: 0.8125rem;
        letter-spacing: 0.12em;
        color: var(--cl-muted);
      }
      #theme-circlelife .cl-article-top-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 0.75rem;
      }
      #theme-circlelife .cl-article-back-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        margin-top: 1.5rem;
        padding-top: 0.85rem;
        border-top: 1px solid var(--cl-border);
      }
      /* mobile/tablet TOC fab + drawer */
      #theme-circlelife .cl-toc-fab {
        display: none;
        position: fixed;
        /* 与回顶共用右缘；目录在下、回顶在上 */
        right: var(--cl-fab-right);
        bottom: calc(1.75rem + env(safe-area-inset-bottom, 0px));
        z-index: 35;
        align-items: center;
        justify-content: center;
        min-height: 2.6rem;
        padding: 0.45rem 0.95rem;
        border-radius: 9999px;
        border: 1px solid var(--cl-border-strong);
        background: var(--cl-surface);
        color: var(--cl-text);
        font-size: 0.82rem;
        font-weight: 600;
        box-shadow: 0 6px 20px color-mix(in srgb, var(--cl-text) 12%, transparent);
        cursor: pointer;
      }
      /* 回退卡片形态：仅手机显示 fab（桌面侧栏已有目录） */
      @media (max-width: 767px) {
        #theme-circlelife .cl-toc-fab {
          display: inline-flex;
        }
      }
      /* 全屏形态：平板档 768–1279 也显示 fab（细轨仅 ≥1280） */
      @media (min-width: 768px) and (max-width: 1279px) {
        #theme-circlelife:not(.cl-article-card-mode) .cl-toc-fab {
          display: inline-flex;
        }
      }
      .cl-toc-drawer-root {
        position: fixed;
        inset: 0;
        z-index: 210;
        pointer-events: none;
        visibility: hidden;
        font-family: 'Hanken Grotesk', 'Noto Sans SC', system-ui, sans-serif;
        color: var(--cl-text);
      }
      .cl-toc-drawer-root.is-open {
        pointer-events: auto;
        visibility: visible;
      }
      .cl-toc-drawer-mask {
        position: absolute;
        inset: 0;
        border: 0;
        background: color-mix(in srgb, var(--cl-text) 40%, transparent);
        opacity: 0;
        transition: opacity 0.25s ease;
        cursor: pointer;
      }
      .cl-toc-drawer-root.is-open .cl-toc-drawer-mask {
        opacity: 1;
      }
      .cl-toc-drawer-panel {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        max-height: min(72vh, 32rem);
        background: var(--cl-bg);
        border-radius: 16px 16px 0 0;
        border-top: 1px solid var(--cl-border);
        padding: 0.85rem 1rem calc(1.5rem + env(safe-area-inset-bottom, 0px));
        transform: translateY(105%);
        transition: transform 0.3s cubic-bezier(0.22, 0.61, 0.36, 1);
        overflow: auto;
        overscroll-behavior: contain;
        -webkit-overflow-scrolling: touch;
        touch-action: pan-y;
        box-shadow: 0 -12px 40px color-mix(in srgb, var(--cl-text) 12%, transparent);
      }
      .cl-toc-drawer-root.is-open .cl-toc-drawer-panel {
        transform: translateY(0);
      }
      .cl-toc-drawer-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 0.65rem;
        padding-bottom: 0.55rem;
        border-bottom: 1px solid var(--cl-border);
      }
      .cl-toc-drawer-title {
        font-family: var(--cl-font-mono, ui-monospace, monospace);
        font-size: var(--cl-article-micro);
        letter-spacing: 0.12em;
        color: var(--cl-faint);
      }
      .cl-toc-drawer-list {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .cl-toc-drawer-item {
        display: block;
        width: 100%;
        text-align: left;
        border: 0;
        background: transparent;
        color: var(--cl-text);
        font-size: 0.95rem;
        line-height: 1.45;
        padding: 0.7rem 0.35rem;
        border-radius: 8px;
        cursor: pointer;
      }
      .cl-toc-drawer-item:hover,
      .cl-toc-drawer-item:active {
        background: color-mix(in srgb, var(--cl-accent-soft) 70%, transparent);
      }
      .cl-toc-drawer-item--h1 {
        font-weight: 600;
        font-size: 1rem;
        color: var(--cl-text);
      }
      .cl-toc-drawer-item--h2 {
        font-weight: 500;
        font-size: 0.92rem;
        color: var(--cl-muted);
        border-left: 2px solid color-mix(in srgb, var(--cl-text) 16%, transparent);
      }
      .cl-toc-drawer-item--h3 {
        font-weight: 400;
        font-size: 0.88rem;
        color: var(--cl-faint);
        border-left: 2px solid color-mix(in srgb, var(--cl-text) 10%, transparent);
      }
`
