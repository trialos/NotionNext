/**
 * Circle of Life — archive：归档页刊头、分类注记与编辑部式时间线
 */
export const archiveStyle = `
      #theme-circlelife .cl-archive-page {
        --cl-archive-date-col: 3.4rem;
        width: 100%;
        max-width: var(--cl-wide-max);
        min-width: 0;
        margin-inline: auto;
        /* 顶部间距自持（--cl-mast-top）：与影集页刊头落在同一条基线上，
           两页刊头切页不跳位。归档页已退出 #container-inner 的通用导航避让 */
        padding: var(--cl-mast-top) var(--cl-wide-pad) 0;
      }

      /* —— Archive mast：排版统一走 styles/mast.js 的 cl-page-mast--section，
             此处只保留归档专属的暖金竖线（styles/mast.js 内已声明） —— */

      /* —— 分类注记（select 选项的 description）——
             与筛选分类激活态同款：2px 朱砂左线 + accent-soft 淡渐变，
             只在选中具体分类时渲染，「全部」不出现。 */
      #theme-circlelife .cl-archive-note {
        margin: 0 0 1rem;
        padding: 9px 10px;
        border-left: 2px solid var(--cl-accent);
        background: linear-gradient(90deg, var(--cl-accent-soft), transparent 72%);
        font-family: var(--cl-font-display-system);
        font-size: 13px;
        line-height: 1.7;
        letter-spacing: 0.01em;
        color: var(--cl-muted);
        max-width: 34em;
        text-wrap: balance;
      }
      @media (min-width: 1024px) {
        #theme-circlelife .cl-archive-note {
          font-size: 13.5px;
          max-width: 34em;
        }
      }

      /* —— Filter body / tag rail —— */
      #theme-circlelife .cl-archive-body {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 1.5rem;
        align-items: start;
      }
      #theme-circlelife .cl-archive-main {
        min-width: 0;
      }

      /* —— 空标签提示 —— */
      #theme-circlelife .cl-archive-taghint {
        padding: 0.55rem 0 0.25rem;
        font-family: var(--cl-font-mono);
        font-size: 0.66rem;
        color: var(--cl-faint);
      }

      /* —— Stage status —— */
      #theme-circlelife .cl-archive-stage {
        min-width: 0;
      }
      #theme-circlelife .cl-archive-stage__head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 1rem;
        margin-bottom: 1.5rem;
        padding: 0.6rem 0;
        border-top: 1px solid var(--cl-border);
        border-bottom: 1px solid var(--cl-border);
        font-family: var(--cl-font-mono);
        font-size: 0.68rem;
        letter-spacing: 0.04em;
        color: var(--cl-muted);
      }
      #theme-circlelife .cl-archive-stage__label {
        min-width: 0;
      }
      #theme-circlelife .cl-archive-stage__label strong {
        font-weight: 500;
        color: var(--cl-text);
      }
      #theme-circlelife .cl-archive-stage__count {
        flex: none;
        color: var(--cl-faint);
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }

      /* —— Timeline —— */
      #theme-circlelife .cl-archive-section {
        scroll-margin-top: 5rem;
      }
      #theme-circlelife .cl-archive-section + .cl-archive-section {
        margin-top: 2.35rem;
      }
      #theme-circlelife .cl-archive-month {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        margin: 0 0 0.25rem;
        font-family: var(--cl-font-mono);
        font-size: 0.68rem;
        font-weight: 500;
        letter-spacing: 0.12em;
        color: var(--cl-faint);
        font-variant-numeric: tabular-nums;
      }
      #theme-circlelife .cl-archive-month::before {
        content: '';
        flex: none;
        width: 5px;
        height: 5px;
        background: var(--cl-accent);
      }
      #theme-circlelife .cl-archive-month::after {
        content: '';
        flex: 1 1 auto;
        height: 1px;
        margin-left: 0.15rem;
        background: var(--cl-border);
      }
      #theme-circlelife .cl-archive-list {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      #theme-circlelife .cl-archive-row {
        border-bottom: 1px solid var(--cl-border);
      }
      #theme-circlelife .cl-archive-row:last-child {
        border-bottom: 0;
      }
      #theme-circlelife .cl-archive-entry {
        display: grid;
        grid-template-columns: var(--cl-archive-date-col) minmax(0, 1fr);
        column-gap: 0.8rem;
        row-gap: 0.28rem;
        align-items: start;
        padding: 0.95rem 0;
      }
      #theme-circlelife .cl-archive-date {
        grid-column: 1;
        grid-row: 1;
        font-family: var(--cl-font-mono);
        font-size: 0.68rem;
        line-height: 1.5;
        color: var(--cl-faint);
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
      }
      #theme-circlelife .cl-archive-title-wrap {
        grid-column: 2;
        grid-row: 1;
        min-width: 0;
        margin: 0;
      }
      #theme-circlelife .cl-archive-meta {
        display: flex;
        flex-wrap: wrap;
        grid-column: 2;
        grid-row: 2;
        align-items: center;
        gap: 0.3rem 0.6rem;
        min-width: 0;
      }
      #theme-circlelife .cl-archive-entry-cat {
        display: inline-flex;
        align-items: center;
        padding: 0.08rem 0.42rem;
        border: 1px solid var(--cl-border);
        border-radius: 2px;
        background: color-mix(in srgb, var(--cl-paper-2) 55%, transparent);
        font-family: var(--cl-font-mono);
        font-size: 0.6rem;
        letter-spacing: 0.02em;
        color: var(--cl-muted);
        white-space: nowrap;
      }
      #theme-circlelife .cl-archive-tag {
        max-width: 100%;
        font-family: var(--cl-font-mono);
        font-size: 0.64rem;
        letter-spacing: 0.02em;
        color: var(--cl-faint);
        overflow-wrap: anywhere;
      }
      #theme-circlelife .cl-archive-tag.is-active {
        color: var(--cl-accent);
      }
      #theme-circlelife .cl-archive-empty {
        margin: 2rem 0;
        padding: 1.35rem 0;
        border-top: 1px solid var(--cl-border);
        border-bottom: 1px solid var(--cl-border);
        font-family: var(--cl-font-mono);
        font-size: 0.72rem;
        letter-spacing: 0.04em;
        color: var(--cl-faint);
        text-align: center;
      }

      @media (min-width: 768px) {
        #theme-circlelife .cl-archive-page {
          --cl-archive-date-col: 4.25rem;
        }
        #theme-circlelife .cl-archive-entry {
          grid-template-columns: var(--cl-archive-date-col) minmax(0, 1fr) auto;
          column-gap: 1rem;
          align-items: baseline;
        }
        #theme-circlelife .cl-archive-meta {
          grid-column: 3;
          grid-row: 1;
          max-width: 17rem;
          align-self: start;
          justify-content: flex-end;
        }
      }

      @media (min-width: 1024px) {
        #theme-circlelife .cl-archive-page {
          --cl-archive-date-col: 4.75rem;
        }
        #theme-circlelife .cl-archive-entry {
          padding: 1.05rem 0;
        }
        #theme-circlelife .cl-archive-main .cl-post-title {
          font-size: 1.08rem;
        }
        #theme-circlelife .cl-archive-meta {
          max-width: 20rem;
        }
      }

      @media (min-width: 1280px) {
        #theme-circlelife .cl-archive-body {
          grid-template-columns: minmax(17rem, 20rem) minmax(0, 1fr);
          column-gap: var(--cl-wide-gap);
        }
        #theme-circlelife .cl-archive-rail {
          position: sticky;
          top: calc(var(--cl-nav-band) + 1.5rem);
          align-self: start;
          min-width: 0;
          /* 让位时 top 只切一次，跟着退场动画一起过渡 */
          transition: top 0.38s var(--cl-ease);
        }
        /* 导航让位后轨道上提：否则顶部会空出一条导航带的空档 */
        #theme-circlelife.cl-nav-parked .cl-archive-rail {
          top: 1rem;
        }
      }

      @media (max-width: 640px) {
        #theme-circlelife .cl-archive-stage__head {
          font-size: 0.64rem;
        }
      }

      /* 宽屏归档：回顶与目录药丸共同贴宽容器内容右缘，而不是按 48rem 旧列表宽度 */
      @media (min-width: 768px) {
        #theme-circlelife.cl-is-archive {
          --cl-fab-right: max(
            calc(var(--cl-wide-pad) + 0.5rem),
            calc(
              (100vw - var(--cl-wide-max)) / 2 + var(--cl-wide-pad) + 0.5rem
            ),
            env(safe-area-inset-right, 0px)
          );
        }
      }
`
