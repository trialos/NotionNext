/**
 * Circle of Life — 首页「文章合集」段
 *
 * 桌面 >1023px：标题栏（文章合集 + 全部文章 →）+ 单排书脊架（最多 4 本），
 * 悬停/聚焦/点击切换展开书脊，选中书脊变 surface，展开面板为合集序言 + 全部文章目录 + 进入合集。
 * 手机 ≤1023px：标题栏 + 竖向序言手风琴（默认全部收起，点开看完整序言 + 目录）。
 * 两套形态同挂，靠断点互斥。
 */

export const homeCollectionsStyle = `
  #theme-circlelife .cl-home-collections {
    max-width: var(--cl-wide-max);
    margin: var(--cl-home-section-pad) auto 0;
    padding-inline: var(--cl-wide-pad);
  }

  #theme-circlelife .cl-home-collections-top {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1rem;
    padding-bottom: 0.9rem;
    border-bottom: 1px solid var(--cl-border);
  }

  #theme-circlelife .cl-home-collections-kicker {
    margin: 0;
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    font-family: var(--cl-font-body);
    font-size: 0.8125rem;
    font-weight: 500;
    letter-spacing: 0.16em;
    color: var(--cl-muted);
  }

  #theme-circlelife .cl-home-collections-kicker::before {
    content: '';
    display: block;
    width: 2px;
    height: 0.95em;
    background: var(--cl-home-mark);
  }

  #theme-circlelife .cl-home-collections-all {
    flex: none;
    font-family: var(--cl-font-mono);
    font-size: 0.75rem;
    letter-spacing: 0.08em;
    color: var(--cl-muted);
    text-decoration: none;
    white-space: nowrap;
    transition: color var(--cl-dur) var(--cl-ease);
  }

  #theme-circlelife .cl-home-collections-all:hover {
    color: var(--cl-accent);
  }

  /* —— 桌面：单排书脊架 —— */
  #theme-circlelife .cl-home-collections-shelf {
    display: flex;
    align-items: stretch;
    height: 480px;
    border-bottom: 6px solid var(--cl-paper-2);
    background: var(--cl-bg);
    overflow: hidden;
  }

  #theme-circlelife .cl-home-collection {
    position: relative;
    flex: 0 0 92px;
    min-width: 0;
    display: flex;
    border-right: 1px solid var(--cl-border);
    background:
      linear-gradient(90deg, color-mix(in srgb, var(--cl-accent) 6%, transparent), transparent 36%),
      linear-gradient(180deg, var(--cl-surface), var(--cl-paper));
    overflow: hidden;
    transition: flex-basis 0.42s var(--cl-ease), background 0.3s var(--cl-ease);
  }

  #theme-circlelife .cl-home-collection.is-active {
    flex: 1 1 auto;
    background: var(--cl-surface);
    border-right-color: var(--cl-border-strong);
  }

  #theme-circlelife .cl-home-collection-tab {
    flex: 1 1 auto;
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 18px 0 14px;
    border: 0;
    background: none;
    cursor: pointer;
    color: inherit;
    font: inherit;
  }

  #theme-circlelife .cl-home-collection.is-active .cl-home-collection-tab {
    flex: 0 0 66px;
    width: 66px;
    border-right: 1px solid var(--cl-border);
  }

  #theme-circlelife .cl-home-collection-index {
    font-family: var(--cl-font-mono);
    font-size: 0.6875rem;
    letter-spacing: 0.08em;
    line-height: 1;
    color: var(--cl-faint);
  }

  #theme-circlelife .cl-home-collection-title {
    margin-top: 16px;
    writing-mode: vertical-rl;
    text-orientation: upright;
    font-family: var(--cl-font-display-system);
    font-size: clamp(1.25rem, 1.55vw, 1.6rem);
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.06em;
    white-space: nowrap;
    color: var(--cl-text);
    transition: color 0.25s var(--cl-ease);
  }

  #theme-circlelife .cl-home-collection-tab:hover .cl-home-collection-title,
  #theme-circlelife .cl-home-collection.is-active .cl-home-collection-title {
    color: var(--cl-accent);
  }

  #theme-circlelife .cl-home-collection-meta {
    margin-top: auto;
    font-family: var(--cl-font-mono);
    font-size: 0.625rem;
    letter-spacing: 0.08em;
    line-height: 1;
    color: var(--cl-faint);
    white-space: nowrap;
  }

  #theme-circlelife .cl-home-collection.is-active .cl-home-collection-meta {
    color: var(--cl-accent);
  }

  #theme-circlelife .cl-home-collection-panel {
    display: none;
    flex: 1 1 auto;
    min-width: 0;
    flex-direction: column;
    justify-content: center;
    padding: 28px 32px 24px 24px;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--cl-border-strong) transparent;
  }

  #theme-circlelife .cl-home-collection.is-active .cl-home-collection-panel {
    display: flex;
    animation: clHomeCollectionPanelIn 0.28s var(--cl-ease) both;
  }

  @keyframes clHomeCollectionPanelIn {
    from { opacity: 0; transform: translate3d(6px, 0, 0); }
    to { opacity: 1; transform: translate3d(0, 0, 0); }
  }

  #theme-circlelife .cl-home-collection-intro {
    position: relative;
    max-width: 560px;
    margin: 0 0 16px;
    padding-left: 18px;
    font-family: var(--cl-font-body);
    font-size: 15px;
    line-height: 1.8;
    color: var(--cl-muted);
    white-space: pre-line;
  }

  #theme-circlelife .cl-home-collection-intro::before {
    content: '';
    position: absolute;
    left: 0;
    top: 0.5em;
    bottom: 0.5em;
    width: 2px;
    background: var(--cl-accent);
  }

  #theme-circlelife .cl-home-collection-list {
    border-top: 1px solid var(--cl-border-strong);
  }

  #theme-circlelife .cl-home-collection-row {
    display: grid;
    grid-template-columns: 24px minmax(0, 1fr) auto;
    gap: 8px;
    align-items: baseline;
    padding: 9px 0;
    border-bottom: 1px solid var(--cl-border);
    color: inherit;
    text-decoration: none;
  }

  #theme-circlelife .cl-home-collection-row:hover .cl-home-collection-row-title {
    color: var(--cl-accent);
  }

  #theme-circlelife .cl-home-collection-row-no {
    font-family: var(--cl-font-mono);
    font-size: 0.75rem;
    color: var(--cl-accent);
  }

  #theme-circlelife .cl-home-collection-row-title {
    font-family: var(--cl-font-display-system);
    font-size: clamp(1rem, 1.2vw, 1.125rem);
    font-weight: 600;
    line-height: 1.45;
    color: var(--cl-text);
    transition: color 0.2s var(--cl-ease);
  }

  #theme-circlelife .cl-home-collection-row-date {
    font-family: var(--cl-font-mono);
    font-size: 0.6875rem;
    color: var(--cl-faint);
    white-space: nowrap;
  }

  #theme-circlelife .cl-home-collection-cta {
    align-self: flex-start;
    margin-top: 18px;
    font-family: var(--cl-font-mono);
    font-size: 0.75rem;
    letter-spacing: 0.06em;
    color: var(--cl-accent);
    text-decoration: none;
    transition: color 0.2s var(--cl-ease);
  }

  #theme-circlelife .cl-home-collection-cta:hover {
    color: var(--cl-text);
  }

  /* —— 手机：默认隐藏，≤1023px 接管 —— */
  #theme-circlelife .cl-home-collections-m {
    display: none;
  }

  @media (max-width: 1023px) {
    #theme-circlelife .cl-home-collections {
      display: none;
    }

    #theme-circlelife .cl-home-collections-m {
      display: flex;
      flex-direction: column;
      max-width: var(--cl-wide-max);
      margin: var(--cl-home-section-pad) auto 0;
      padding-inline: var(--cl-wide-pad);
    }

    #theme-circlelife .cl-home-collections-m .cl-home-collections-top {
      padding-bottom: 0.65rem;
    }

    #theme-circlelife .cl-home-collections-m .cl-home-collections-all {
      color: var(--cl-accent);
    }

    #theme-circlelife .cl-home-collections-m-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      margin-top: 0.75rem;
    }

    #theme-circlelife .cl-home-collection-m-item {
      border: 1px solid var(--cl-border);
      border-left: 3px solid var(--cl-border-strong);
      background: linear-gradient(180deg, var(--cl-surface), var(--cl-paper));
    }

    #theme-circlelife .cl-home-collection-m-item.is-active {
      border-color: var(--cl-border-strong);
      border-left-color: var(--cl-accent);
      background: var(--cl-surface);
    }

    #theme-circlelife .cl-home-collection-m-tab {
      width: 100%;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      gap: 0.375rem;
      padding: 11px 10px 10px;
      border: 0;
      background: none;
      text-align: left;
      cursor: pointer;
      color: inherit;
      font: inherit;
    }

    #theme-circlelife .cl-home-collection-m-top {
      display: flex;
      align-items: baseline;
      gap: 10px;
    }

    #theme-circlelife .cl-home-collection-m-title {
      font-family: var(--cl-font-display-system);
      font-size: 17px;
      font-weight: 600;
      line-height: 1.35;
      color: var(--cl-text);
    }

    #theme-circlelife .cl-home-collection-m-item.is-active .cl-home-collection-m-title {
      color: var(--cl-accent);
    }

    #theme-circlelife .cl-home-collection-m-meta {
      margin-left: auto;
      font-family: var(--cl-font-mono);
      font-size: 0.625rem;
      color: var(--cl-faint);
      white-space: nowrap;
    }

    #theme-circlelife .cl-home-collection-m-intro {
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

    #theme-circlelife .cl-home-collection-m-item.is-active .cl-home-collection-m-intro {
      display: block;
      -webkit-line-clamp: unset;
      overflow: visible;
    }

    #theme-circlelife .cl-home-collection-m-panel {
      display: none;
      padding: 0 10px 10px;
      border-top: 1px solid var(--cl-border);
    }

    #theme-circlelife .cl-home-collection-m-item.is-active .cl-home-collection-m-panel {
      display: block;
      animation: clHomeCollectionPanelIn 0.22s var(--cl-ease) both;
    }

    #theme-circlelife .cl-home-collection-m-row {
      display: grid;
      grid-template-columns: 22px minmax(0, 1fr) auto;
      gap: 7px;
      align-items: baseline;
      padding: 8px 0 8px 22px;
      border-bottom: 1px solid var(--cl-border);
      color: inherit;
      text-decoration: none;
    }

    #theme-circlelife .cl-home-collection-m-row:last-child {
      border-bottom: 0;
    }

    #theme-circlelife .cl-home-collection-m-row-no {
      font-family: var(--cl-font-mono);
      font-size: 0.625rem;
      color: var(--cl-accent);
    }

    #theme-circlelife .cl-home-collection-m-row-title {
      font-family: var(--cl-font-display-system);
      font-size: 15px;
      font-weight: 600;
      line-height: 1.4;
      color: var(--cl-text);
      transition: color 0.2s var(--cl-ease);
    }

    #theme-circlelife .cl-home-collection-m-row:hover .cl-home-collection-m-row-title,
    #theme-circlelife .cl-home-collection-m-row:active .cl-home-collection-m-row-title {
      color: var(--cl-accent);
    }

    #theme-circlelife .cl-home-collection-m-row-date {
      font-family: var(--cl-font-mono);
      font-size: 0.625rem;
      color: var(--cl-faint);
      white-space: nowrap;
    }

    #theme-circlelife .cl-home-collection-m-cta {
      display: inline-block;
      margin-top: 8px;
      padding-top: 8px;
      font-family: var(--cl-font-mono);
      font-size: 11px;
      letter-spacing: 0.04em;
      color: var(--cl-accent);
      text-decoration: none;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    #theme-circlelife .cl-home-collection,
    #theme-circlelife .cl-home-collection-title,
    #theme-circlelife .cl-home-collection-panel,
    #theme-circlelife .cl-home-collection-m-panel,
    #theme-circlelife .cl-home-collection-row-title,
    #theme-circlelife .cl-home-collection-m-row-title {
      transition: none !important;
      animation: none !important;
    }
  }
`
