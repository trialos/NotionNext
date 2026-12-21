/**
 * Circle of Life — 归档页「全部文章 / 文章合集」视图切换与合集书架
 *
 * 刊头下方只留一条横线，两个选项坐在线上；当前项用短朱砂线覆盖。
 * 全部文章：分类+标签统一在左栏/手机筛选入口。
 * 文章合集：PC 一次一架（4 本），书脊点击原地展开；手机一页 4 本手风琴。
 */

export const archiveCollectionsStyle = `
  #theme-circlelife .cl-archive-mode-row {
    display: flex;
    align-items: stretch;
    margin: 0 0 14px;
    border-bottom: 1px solid var(--cl-border);
  }

  #theme-circlelife .cl-archive-mode-switch {
    position: relative;
    display: inline-grid;
    grid-template-columns: repeat(2, max-content);
    column-gap: 36px;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    font-family: var(--cl-font-display-system);
    font-size: 18px;
    font-weight: 500;
    line-height: 1.3;
    color: var(--cl-muted);
  }

  #theme-circlelife .cl-archive-mode-opt {
    position: relative;
    padding: 6px 2px 11px;
    color: var(--cl-muted);
    transition: color 0.2s var(--cl-ease);
  }

  #theme-circlelife .cl-archive-mode-opt.is-active {
    color: var(--cl-accent);
    font-weight: 600;
  }

  #theme-circlelife .cl-archive-mode-opt::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: -1px;
    height: 2px;
    background: transparent;
    transition: background 0.2s var(--cl-ease);
  }

  #theme-circlelife .cl-archive-mode-opt.is-active::after {
    background: var(--cl-accent);
  }

  #theme-circlelife .cl-archive-mode-switch:hover .cl-archive-mode-opt:not(.is-active) {
    color: var(--cl-text);
  }

  /* —— 全部文章：左栏分类 + 二级标签 —— */
  #theme-circlelife .cl-archive-body {
    display: grid;
    grid-template-columns: 250px minmax(0, 1fr);
    gap: 34px;
    align-items: start;
  }

  #theme-circlelife .cl-archive-rail {
    padding-right: 24px;
    border-right: 1px solid var(--cl-border);
    background: transparent;
  }

  #theme-circlelife .cl-archive-rail-tags {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  #theme-circlelife .cl-archive-rail-title {
    margin: 0 0 6px;
    padding-bottom: 9px;
    border-bottom: 1px solid var(--cl-border-strong);
    font-family: var(--cl-font-mono);
    font-size: 10px;
    letter-spacing: 0.13em;
    color: var(--cl-faint);
  }

  #theme-circlelife .cl-archive-rail-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  #theme-circlelife .cl-archive-rail-divider {
    height: 1px;
    margin: 18px 0 16px;
    background: var(--cl-border);
  }

  #theme-circlelife .cl-archive-cat {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    width: 100%;
    padding: 9px 10px;
    border: 0;
    border-left: 2px solid transparent;
    background: none;
    cursor: pointer;
    font-family: var(--cl-font-body);
    font-size: 14px;
    color: var(--cl-muted);
    transition: color 0.2s var(--cl-ease), background 0.2s var(--cl-ease);
  }

  #theme-circlelife .cl-archive-cat:hover {
    background: var(--cl-paper);
    color: var(--cl-text);
  }

  #theme-circlelife .cl-archive-cat.is-active {
    border-left-color: var(--cl-accent);
    background: linear-gradient(90deg, var(--cl-accent-soft), transparent 72%);
    color: var(--cl-accent);
  }

  #theme-circlelife .cl-archive-filter-tag {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    padding: 7px 10px;
    border: 0;
    background: none;
    cursor: pointer;
    font-family: var(--cl-font-body);
    font-size: 15px;
    color: var(--cl-muted);
    transition: color 0.2s var(--cl-ease);
  }

  #theme-circlelife .cl-archive-filter-tag:hover {
    color: var(--cl-text);
  }

  #theme-circlelife .cl-archive-filter-tag.is-active {
    color: var(--cl-accent);
  }

  #theme-circlelife .cl-archive-filter-tag.is-active .cl-archive-filter-tag-label {
    padding-bottom: 1px;
    border-bottom: 1px solid var(--cl-accent);
  }

  #theme-circlelife .cl-archive-cat-count,
  #theme-circlelife .cl-archive-filter-tag-count {
    font-family: var(--cl-font-mono);
    font-size: 10px;
    color: var(--cl-faint);
    font-variant-numeric: tabular-nums;
  }

  #theme-circlelife .cl-archive-cat.is-active .cl-archive-cat-count,
  #theme-circlelife .cl-archive-filter-tag.is-active .cl-archive-filter-tag-count {
    color: var(--cl-accent);
    opacity: 0.75;
  }

  #theme-circlelife .cl-archive-note {
    max-width: 34em;
    font-size: 15px;
    line-height: 1.8;
  }

  #theme-circlelife .cl-archive-tag {
    font-size: 11px;
  }

  #theme-circlelife .cl-archive-collection-chip {
    padding-left: 9px;
    border-left: 2px solid var(--cl-accent);
    color: var(--cl-accent);
    font-family: var(--cl-font-mono);
    font-size: 11px;
    letter-spacing: 0.04em;
    text-decoration: none;
    white-space: nowrap;
  }

  #theme-circlelife .cl-archive-collection-chip:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  /* 文章行：日期 | 大分类（预留列） | 标题 | 右对齐标签/合集 */
  #theme-circlelife .cl-archive-entry {
    grid-template-columns: 76px 92px minmax(0, 1fr) auto;
    column-gap: 14px;
  }

  /* 桌面次级容器透明，分类与元信息仍直接参与四列网格 */
  #theme-circlelife .cl-archive-entry-sub {
    display: contents;
  }

  #theme-circlelife .cl-archive-entry-cat {
    grid-column: 2;
    grid-row: 1;
    justify-self: start;
    width: max-content;
    max-width: 100%;
    font-size: 11px;
  }

  #theme-circlelife .cl-archive-title-wrap {
    grid-column: 3;
    grid-row: 1;
  }

  #theme-circlelife .cl-archive-meta {
    grid-column: 4;
    grid-row: 1;
    justify-content: flex-end;
  }

  /* 手机端两行：日期 + 标题；分类 + 合集 + Tags 共用整行，合集紧跟分类 */
  @media (max-width: 767px) {
    #theme-circlelife .cl-archive-entry {
      grid-template-columns: 48px minmax(0, 1fr);
      gap: 6px 12px;
    }

    #theme-circlelife .cl-archive-date {
      grid-column: 1;
      grid-row: 1;
    }

    #theme-circlelife .cl-archive-title-wrap {
      grid-column: 2 / -1;
      grid-row: 1;
    }

    #theme-circlelife .cl-archive-entry-sub {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 4px;
      grid-column: 2 / -1;
      grid-row: 2;
      min-width: 0;
    }

    #theme-circlelife .cl-archive-entry-cat {
      grid-column: auto;
      grid-row: auto;
    }

    #theme-circlelife .cl-archive-meta {
      grid-column: auto;
      grid-row: auto;
      flex: 1 1 auto;
      justify-content: flex-start;
      gap: 3px 4px;
    }

    #theme-circlelife .cl-archive-tag {
      font-size: 9.5px;
    }

    #theme-circlelife .cl-archive-collection-chip {
      order: -1;
      padding-left: 6px;
      font-size: 11px;
    }
  }

  /* —— PC：文章合集书架 —— */
  #theme-circlelife .cl-archive-coll-shelf {
    display: flex;
    align-items: stretch;
    height: 480px;
    border-bottom: 5px solid var(--cl-paper-2);
    background: var(--cl-bg);
    overflow: hidden;
  }

  #theme-circlelife .cl-archive-coll-book {
    flex: 0 0 100px;
    min-width: 0;
    display: flex;
    border-right: 1px solid var(--cl-border);
    background:
      linear-gradient(90deg, color-mix(in srgb, var(--cl-accent) 6%, transparent), transparent 36%),
      linear-gradient(180deg, var(--cl-surface), var(--cl-paper));
    overflow: hidden;
    transition: flex-basis 0.42s var(--cl-ease), background 0.3s var(--cl-ease);
  }

  #theme-circlelife .cl-archive-coll-book.is-active {
    flex: 1 1 auto;
    background: var(--cl-surface);
    border-right-color: var(--cl-border-strong);
  }

  #theme-circlelife .cl-archive-coll-spine {
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 14px 0 12px;
    border: 0;
    background: none;
    cursor: pointer;
    color: inherit;
    font: inherit;
  }

  #theme-circlelife .cl-archive-coll-book.is-active .cl-archive-coll-spine {
    flex: 0 0 76px;
    width: 76px;
    border-right: 1px solid var(--cl-border);
  }

  #theme-circlelife .cl-archive-coll-spine-no {
    font-family: var(--cl-font-mono);
    font-size: 10px;
    letter-spacing: 0.08em;
    color: var(--cl-faint);
  }

  #theme-circlelife .cl-archive-coll-spine-title {
    margin-top: 12px;
    writing-mode: vertical-rl;
    text-orientation: upright;
    font-family: var(--cl-font-display-system);
    font-size: clamp(1.5rem, 1.9vw, 2rem);
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.06em;
    white-space: nowrap;
    color: var(--cl-text);
    transition: color 0.25s var(--cl-ease);
  }

  #theme-circlelife .cl-archive-coll-spine:hover .cl-archive-coll-spine-title,
  #theme-circlelife .cl-archive-coll-book.is-active .cl-archive-coll-spine-title {
    color: var(--cl-accent);
  }

  #theme-circlelife .cl-archive-coll-spine-meta {
    margin-top: auto;
    font-family: var(--cl-font-mono);
    font-size: 10px;
    color: var(--cl-faint);
    white-space: nowrap;
  }

  #theme-circlelife .cl-archive-coll-detail {
    display: none;
    flex: 1 1 auto;
    min-width: 0;
    flex-direction: column;
    padding: 24px 28px 22px 22px;
    overflow: hidden;
  }

  #theme-circlelife .cl-archive-coll-book.is-active .cl-archive-coll-detail {
    display: flex;
    animation: clArchiveCollIn 0.26s var(--cl-ease) both;
  }

  @keyframes clArchiveCollIn {
    from { opacity: 0; transform: translate3d(-6px, 0, 0); }
    to { opacity: 1; transform: translate3d(0, 0, 0); }
  }

  #theme-circlelife .cl-archive-coll-intro {
    position: relative;
    flex: none;
    max-width: 620px;
    margin: 0 0 18px;
    padding-left: 18px;
    font-family: var(--cl-font-body);
    font-size: 15px;
    line-height: 1.8;
    color: var(--cl-muted);
    white-space: pre-line;
  }

  #theme-circlelife .cl-archive-coll-intro::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0.5em;
    bottom: 0.5em;
    width: 2px;
    background: var(--cl-accent);
  }

  #theme-circlelife .cl-archive-coll-list {
    flex: 1 1 auto;
    min-height: 0;
    padding-right: 8px;
    border-top: 1px solid var(--cl-border-strong);
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--cl-border-strong) transparent;
  }

  #theme-circlelife .cl-archive-coll-list::-webkit-scrollbar { width: 6px; }
  #theme-circlelife .cl-archive-coll-list::-webkit-scrollbar-track { background: transparent; }
  #theme-circlelife .cl-archive-coll-list::-webkit-scrollbar-thumb {
    border-radius: 3px;
    background: var(--cl-border-strong);
  }

  #theme-circlelife .cl-archive-coll-row {
    display: grid;
    grid-template-columns: 28px minmax(0, 1fr) auto;
    gap: 10px;
    align-items: baseline;
    padding: 11px 0;
    border-bottom: 1px solid var(--cl-border);
    color: inherit;
    text-decoration: none;
  }

  #theme-circlelife .cl-archive-coll-row:hover .cl-archive-coll-row-title {
    color: var(--cl-accent);
  }

  #theme-circlelife .cl-archive-coll-row-no {
    font-family: var(--cl-font-mono);
    font-size: 12px;
    color: var(--cl-accent);
  }

  #theme-circlelife .cl-archive-coll-row-title {
    font-family: var(--cl-font-display-system);
    font-size: clamp(1.0625rem, 1.3vw, 1.25rem);
    font-weight: 600;
    line-height: 1.45;
    color: var(--cl-text);
    transition: color 0.2s var(--cl-ease);
  }

  #theme-circlelife .cl-archive-coll-row-date {
    font-family: var(--cl-font-mono);
    font-size: 11px;
    color: var(--cl-faint);
    white-space: nowrap;
  }

  #theme-circlelife .cl-archive-coll-pager,
  #theme-circlelife .cl-archive-coll-m-pager {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 18px;
    margin: 22px 0 18px;
    font-family: var(--cl-font-mono);
    font-size: 12px;
    color: var(--cl-muted);
  }

  #theme-circlelife .cl-archive-coll-pager button,
  #theme-circlelife .cl-archive-coll-m-pager button {
    min-width: 44px;
    min-height: 40px;
    padding: 8px 12px;
    border: 1px solid var(--cl-border);
    border-radius: 2px;
    background: transparent;
    cursor: pointer;
    font-family: var(--cl-font-mono);
    font-size: 18px;
    line-height: 1;
    color: var(--cl-muted);
    transition: color 0.2s var(--cl-ease), border-color 0.2s var(--cl-ease);
  }

  #theme-circlelife .cl-archive-coll-pager button:hover:not(:disabled),
  #theme-circlelife .cl-archive-coll-m-pager button:hover:not(:disabled) {
    color: var(--cl-accent);
    border-color: var(--cl-accent);
  }

  #theme-circlelife .cl-archive-coll-pager button:disabled,
  #theme-circlelife .cl-archive-coll-m-pager button:disabled {
    opacity: 0.25;
    cursor: default;
  }

  /* —— 手机 —— */
  #theme-circlelife .cl-archive-m-filter,
  #theme-circlelife .cl-archive-coll-m {
    display: none;
  }

  @media (max-width: 1023px) {
    #theme-circlelife .cl-archive-mode-switch {
      display: grid;
      grid-template-columns: 1fr 1fr;
      column-gap: 18px;
      width: 100%;
      font-size: 16px;
    }

    #theme-circlelife .cl-archive-body {
      display: block;
    }

    #theme-circlelife .cl-archive-rail,
    #theme-circlelife .cl-archive-coll-shelf,
    #theme-circlelife .cl-archive-coll-pager {
      display: none;
    }

    #theme-circlelife .cl-archive-m-filter,
    #theme-circlelife .cl-archive-coll-m {
      display: block;
    }

    #theme-circlelife .cl-archive-m-filterbar {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      padding: 8px 2px 10px;
      margin-bottom: 8px;
      border: 0;
      background: none;
      cursor: pointer;
      color: inherit;
      font-size: 13px;
    }

    #theme-circlelife .cl-archive-m-filterbar-label {
      flex: none;
      font-family: var(--cl-font-mono);
      font-size: 13px;
      color: var(--cl-muted);
    }

    #theme-circlelife .cl-archive-m-filterbar-value {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 13px;
      color: var(--cl-accent);
    }

    #theme-circlelife .cl-archive-m-filterbar-action {
      margin-left: auto;
      flex: none;
      font-family: var(--cl-font-mono);
      font-size: 13px;
      color: var(--cl-accent);
    }

    #theme-circlelife .cl-archive-m-filterpanel {
      padding: 0 0 8px;
    }

    #theme-circlelife .cl-archive-m-filtergroup + .cl-archive-m-filtergroup {
      margin-top: 8px;
      padding-top: 10px;
      border-top: 1px solid var(--cl-border);
    }

    #theme-circlelife .cl-archive-m-filtergroup-title {
      display: block;
      margin-bottom: 4px;
      padding: 0 2px;
      font-family: var(--cl-font-mono);
      font-size: 9px;
      letter-spacing: 0.1em;
      color: var(--cl-faint);
    }

    #theme-circlelife .cl-archive-m-tagwrap {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 14px;
      padding: 4px 8px 6px;
    }

    #theme-circlelife .cl-archive-m-tagwrap .cl-archive-filter-tag {
      width: auto;
      padding: 2px 0;
      font-family: var(--cl-font-mono);
      font-size: 12px;
    }

    #theme-circlelife .cl-archive-m-tagwrap .cl-archive-filter-tag-count {
      display: none;
    }

    #theme-circlelife .cl-archive-note {
      max-width: none;
      margin: 12px 0 18px;
      font-size: 13.5px;
      line-height: 1.75;
      text-wrap: wrap;
      white-space: normal;
    }

    #theme-circlelife .cl-archive-coll-m-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    #theme-circlelife .cl-archive-coll-m-item {
      border: 1px solid var(--cl-border);
      border-left: 3px solid var(--cl-border-strong);
      background: linear-gradient(180deg, var(--cl-surface), var(--cl-paper));
    }

    #theme-circlelife .cl-archive-coll-m-item.is-active {
      border-color: var(--cl-border-strong);
      border-left-color: var(--cl-accent);
      background: var(--cl-surface);
    }

    #theme-circlelife .cl-archive-coll-m-tab {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 6px;
      padding: 11px 10px 10px;
      border: 0;
      background: none;
      text-align: left;
      cursor: pointer;
      color: inherit;
      font: inherit;
    }

    #theme-circlelife .cl-archive-coll-m-top {
      display: flex;
      align-items: baseline;
      gap: 10px;
    }

    #theme-circlelife .cl-archive-coll-m-title {
      font-family: var(--cl-font-display-system);
      font-size: 17px;
      font-weight: 600;
      line-height: 1.35;
      color: var(--cl-text);
    }

    #theme-circlelife .cl-archive-coll-m-item.is-active .cl-archive-coll-m-title {
      color: var(--cl-accent);
    }

    #theme-circlelife .cl-archive-coll-m-meta {
      margin-left: auto;
      font-family: var(--cl-font-mono);
      font-size: 10px;
      color: var(--cl-faint);
      white-space: nowrap;
    }

    #theme-circlelife .cl-archive-coll-m-intro {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      padding-left: 21px;
      font-family: var(--cl-font-body);
      font-size: 12.5px;
      line-height: 1.65;
      color: var(--cl-muted);
      white-space: pre-line;
      overflow-wrap: anywhere;
    }

    #theme-circlelife .cl-archive-coll-m-item.is-active .cl-archive-coll-m-intro {
      display: block;
      -webkit-line-clamp: unset;
      overflow: visible;
    }

    #theme-circlelife .cl-archive-coll-m-panel {
      display: none;
      padding: 0 10px 10px;
      border-top: 1px solid var(--cl-border);
    }

    #theme-circlelife .cl-archive-coll-m-item.is-active .cl-archive-coll-m-panel {
      display: block;
      animation: clArchiveCollIn 0.22s var(--cl-ease) both;
    }

    #theme-circlelife .cl-archive-coll-m-row {
      display: grid;
      grid-template-columns: 22px minmax(0, 1fr) auto;
      gap: 7px;
      align-items: baseline;
      padding: 8px 0 8px 22px;
      border-bottom: 1px solid var(--cl-border);
      color: inherit;
      text-decoration: none;
    }

    #theme-circlelife .cl-archive-coll-m-row:last-child {
      border-bottom: 0;
    }

    #theme-circlelife .cl-archive-coll-m-row-no {
      font-family: var(--cl-font-mono);
      font-size: 10px;
      color: var(--cl-accent);
    }

    #theme-circlelife .cl-archive-coll-m-row-title {
      font-family: var(--cl-font-display-system);
      font-size: 15px;
      font-weight: 600;
      line-height: 1.4;
      color: var(--cl-text);
    }

    #theme-circlelife .cl-archive-coll-m-row:hover .cl-archive-coll-m-row-title {
      color: var(--cl-accent);
    }

    #theme-circlelife .cl-archive-coll-m-row-date {
      font-family: var(--cl-font-mono);
      font-size: 10px;
      color: var(--cl-faint);
      white-space: nowrap;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    #theme-circlelife .cl-archive-coll-book,
    #theme-circlelife .cl-archive-coll-detail,
    #theme-circlelife .cl-archive-coll-m-panel,
    #theme-circlelife .cl-archive-coll-row-title,
    #theme-circlelife .cl-archive-coll-m-row-title {
      transition: none !important;
      animation: none !important;
    }
  }
`
