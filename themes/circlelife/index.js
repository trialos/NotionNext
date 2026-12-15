'use client'

/**
 * Circle of Life 主题
 *
 * 基于 thoughtlite 骨架，视觉对齐 Null_Byte / 时光的弧线封面工具（theme-ink）。
 * 使用：Notion 配置中心或环境变量 THEME=circlelife
 */

import replaceSearchResult from '@/components/Mark'
import NotionIcon from '@/components/NotionIcon'
import NotionPage from '@/components/NotionPage'
import ShareBar from '@/components/ShareBar'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { isBrowser } from '@/lib/utils'
import { compressImage } from '@/lib/db/notion/mapImage'
import SmartLink from '@/components/SmartLink'
import dynamic from 'next/dynamic'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect, useMemo, useRef, useState } from 'react'
import ArchiveIndex from './components/ArchiveIndex'
import ArchiveCollections from './components/ArchiveCollections'
import BlogListArchive from './components/BlogListArchive'
import {
  ARCHIVE_ALL,
  buildArchiveFacets,
  filterArchivePosts,
  filterArchivePostsByCollection
} from './components/archiveFilter'
import {
  buildArchiveQuery,
  readArchiveQuery,
  resolveArchiveSelection
} from './components/archiveDeepLink'
import {
  readArchiveMemory,
  readArchivePage,
  writeArchiveMemory,
  writeArchivePage
} from './components/archiveMemory'
import { paginateArchiveMonths } from './components/archivePagination'
import { BlogListPage } from './components/BlogListPage'
import { BlogListScroll } from './components/BlogListScroll'
import AlbumReader from './components/AlbumReader'
import { isAlbumPath } from './components/albumRoute'
import { normalizeNavLinks, linkTitle } from './components/navConfig'
import LayoutAbout from './components/LayoutAbout'
import { AlbumUIProvider } from './components/albumContext'
import ArticleBack from './components/ArticleBack'
import BackToTop from './components/BackToTop'
import Catalog from './components/Catalog'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { resolveWechatOrigin } from './components/wechatOrigin'
import HomeTiltWall from './components/HomeTiltWall'
import HomeAlbumShowcase from './components/HomeAlbumShowcase'
import HomeAlbumShowcaseMobile from './components/HomeAlbumShowcaseMobile'
import HomeCollections from './components/HomeCollections'
import ListScrollMemory from './components/ListScrollMemory'
import MobileToc from './components/MobileToc'
import { PostLock } from './components/PostLock'
import { PostMeta } from './components/PostMeta'
import SearchInput from './components/SearchInput'
import { SideBar } from './components/SideBar'
import PageMast from './components/PageMast'
import MusicCover from './components/music/MusicCover'
import MusicShelf from './components/music/MusicShelf'
import NoteHead from './components/music/NoteHead'
import NcmLink from './components/music/NcmLink'
import TrackList from './components/music/TrackList'
import TlPageHero from './components/TlPageHero'
import CONFIG from './config'
import {
  buildSizedSource,
  computeTargetPixelWidth
} from './components/imageSrcset'
import { Style } from './style'

const Comment = dynamic(() => import('@/components/Comment'), { ssr: false })

/**
 * 基础布局框架
 * 1.其它页面都嵌入在LayoutBase中
 * 2.文章页可带侧栏；列表页与归档等大屏模块按各自布局展开
 * @returns {JSX.Element}
 * @constructor
 */
const LayoutBase = props => {
  const { children, post } = props
  const { fullWidth, locale } = useGlobal()
  const router = useRouter()
  const themeRootRef = useRef(null)
  const footerRef = useRef(null)
  const isAlbumPage =
    isAlbumPath(router?.pathname) || isAlbumPath(router?.asPath)

  const isAboutPage =
    router?.pathname === '/about' ||
    (typeof router?.asPath === 'string' &&
      router.asPath.split('?')[0].replace(/\/$/, '') === '/about')

  const isHomePage =
    (router?.pathname === '/' ||
      (typeof router?.asPath === 'string' &&
        router.asPath.split('?')[0].replace(/\/$/, '') === '')) &&
    !router?.query?.s

  const cleanPath =
    (typeof router?.asPath === 'string'
      ? router.asPath.split('?')[0].replace(/\/$/, '')
      : '') || ''
  const isArchivePage =
    router?.pathname === '/archive' ||
    cleanPath === '/archive' ||
    /^\/[a-z]{2}(?:-[A-Z]{2})?\/archive$/.test(cleanPath)

  // 音乐三个页面都走宽屏外壳；手记页会带 post（只为正文渲染与 SEO），
  // 因此 isArticlePage 必须排除音乐路由，否则会吃进文章封面全出血与目录侧栏
  const isMusicPage =
    (typeof router?.pathname === 'string' &&
      (router.pathname === '/music' ||
        router.pathname.startsWith('/music/'))) ||
    cleanPath === '/music' ||
    /^\/[a-z]{2}(?:-[A-Z]{2})?\/music(?:\/|$)/.test(cleanPath)

  const LAYOUT_VERTICAL =
    post && siteConfig('CIRCLELIFE_ARTICLE_LAYOUT_VERTICAL', false, CONFIG)

  const LAYOUT_SIDEBAR_REVERSE = siteConfig('LAYOUT_SIDEBAR_REVERSE', false)

  const sidebarOnlyPost = siteConfig(
    'CIRCLELIFE_SIDEBAR_ONLY_ON_POST',
    true,
    CONFIG
  )
  // 文章页全屏化（默认）：与影集/归档/关于同构的 wide 外壳，封面全出血、宽容器内自立双栏
  // CIRCLELIFE_ARTICLE_CARD=true 时回退旧卡片窄栏形态（含 LayoutBase 侧栏目录）
  const ARTICLE_CARD = siteConfig('CIRCLELIFE_ARTICLE_CARD', false, CONFIG)
  const isArticlePage =
    Boolean(post) && !isAlbumPage && !isAboutPage && !isMusicPage
  const wide =
    fullWidth ||
    isAlbumPage ||
    isAboutPage ||
    isHomePage ||
    isArchivePage ||
    isMusicPage ||
    (isArticlePage && !ARTICLE_CARD)
  // 与 SideBar 的渲染条件对齐：无目录的页面不预留侧栏槽，避免内容被空槽挤偏
  const hasDesktopToc = Boolean(post?.toc && post.toc.length > 2)
  const showSidebar =
    !wide &&
    (!sidebarOnlyPost || Boolean(post)) &&
    !LAYOUT_VERTICAL &&
    hasDesktopToc

  // 会话内记录最后一个非文章页，作为文章「返回」的兜底目标；
  // document.referrer 指向文档最后一次完整加载的页面，SPA 内不更新，不可靠
  useEffect(() => {
    if (typeof window === 'undefined') return
    if (post) return
    try {
      sessionStorage.setItem(
        'cl-list-last',
        window.location.pathname + window.location.search
      )
    } catch (_) {}
  }, [router.asPath, post])

  // 页脚进入视口时隐藏回顶与移动目录药丸（与影集浮动胶囊「触底避让」同思路）
  useEffect(() => {
    if (typeof window === 'undefined') return
    const root = themeRootRef.current
    const footer = footerRef.current
    if (!root || !footer) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        root.classList.toggle('cl-footer-inview', entry.isIntersecting)
      },
      { threshold: 0.15 }
    )
    observer.observe(footer)
    return () => {
      observer.disconnect()
      root.classList.remove('cl-footer-inview')
    }
  }, [router.asPath, isAboutPage])

  return (
    <AlbumUIProvider>
      <Head>
        <link rel='stylesheet' href='/fonts/fonts.css' />
      </Head>
      <div
        id='theme-circlelife'
        ref={themeRootRef}
        className={`${siteConfig('FONT_STYLE')} flex min-h-screen flex-col scroll-smooth${isAlbumPage ? ' cl-is-album' : ''}${isAboutPage ? ' cl-is-about' : ''}${isHomePage ? ' cl-is-home' : ''}${isArchivePage ? ' cl-is-archive' : ''}${isMusicPage ? ' cl-is-music' : ''}${isArticlePage && !ARTICLE_CARD ? ' cl-is-article' : ''}${isArticlePage && ARTICLE_CARD ? ' cl-article-card-mode' : ''}${showSidebar ? ' cl-has-sidebar' : ''}`}>
        <Style />

        {/* 跳过链接：键盘用户按一次 Tab 即可直达正文，视觉上常态隐藏 */}
        <a href='#main-content' className='cl-skip-link'>
          {locale?.COMMON?.SKIP_TO_CONTENT || '跳到正文'}
        </a>

        <Header {...props} />

        <div id='container-inner' className='relative z-10 w-full flex-1'>
          <div
            id='container-wrapper'
            className={`relative mx-auto flex justify-center ${
              isAlbumPage ||
              isAboutPage ||
              isHomePage ||
              isArchivePage ||
              isMusicPage ||
              (isArticlePage && !ARTICLE_CARD)
                ? 'max-w-none w-full flex-col items-stretch px-0 py-0'
                : `px-4 py-8 md:px-6 ${LAYOUT_SIDEBAR_REVERSE ? 'md:flex-row-reverse' : ''} ${
                    LAYOUT_VERTICAL
                      ? 'max-w-5xl flex-col items-center'
                      : showSidebar
                        ? 'max-w-5xl flex-col items-start gap-8 md:flex-row md:gap-10'
                        : 'max-w-3xl flex-col items-start'
                  }`
            }`}>
            <main
              id='main-content'
              tabIndex={-1}
              className={`min-w-0 flex-1 ${
                wide
                  ? 'w-full max-w-none'
                  : LAYOUT_VERTICAL
                    ? 'w-full max-w-5xl'
                    : 'w-full max-w-3xl'
              }`}>
              {/* 入场动效：统一由 styles/common.js 的纯 CSS 动画 clContentIn 承担
                （#main-content 上的 opacity 淡入，服务端与客户端输出一致）。
                原先这里用的是 headlessui <Transition> + translate-y-16：文章 / 归档
                等页会「从下往上」滑入，而影集 / 首页直接显示，两页观感不一致；且该
                transform 会给 position: fixed 的子元素（目录 fab、回顶按钮）造出
                包含块，动画期间回顶按钮实测漂移约 13px。按设计规范「只淡入、不位移」，
                此处统一改为不位移。 */}
              <div className='w-full'>
                {props.slotTop}
                {children}
              </div>
            </main>

            {showSidebar && (
              <div className='w-full flex-shrink-0 md:w-64 md:sticky cl-sidebar-sticky'>
                <SideBar {...props} />
              </div>
            )}

            {LAYOUT_VERTICAL && !wide && (
              <div className='flex w-full max-w-5xl flex-col justify-center space-y-0 px-0 md:flex-row md:space-x-2 md:space-y-0'>
                <SideBar {...props} />
              </div>
            )}
          </div>
        </div>

        {!isAboutPage && <Footer footerRef={footerRef} />}

        <BackToTop label={locale?.POST?.TOP || '返回顶部'} />
        <ListScrollMemory />
      </div>
    </AlbumUIProvider>
  )
}

/**
 * 首页
 * @param {*} props
 * @returns 此主题首页就是列表
 */
const LayoutIndex = props => {
  return <LayoutPostList {...props} />
}

/**
 * 文章列表
 * @param {*} props
 * @returns
 */
const LayoutPostList = props => {
  const { tag, keyword } = props
  const router = useRouter()
  // 刊头描述：在自定义菜单（含子菜单）里找与当前标签同链接的行，取其 summary
  const menuSummaryFor = path => {
    const rows = []
    ;(props.customMenu || []).forEach(m => {
      if (m) rows.push(m)
      ;(m?.subMenus || []).forEach(s => s && rows.push(s))
    })
    const norm = p => {
      try {
        return decodeURIComponent(String(p || '')).replace(/\/$/, '')
      } catch (_) {
        return String(p || '').replace(/\/$/, '')
      }
    }
    const hit = rows.find(r => norm(r?.href) === norm(path))
    return hit?.summary || ''
  }
  const tagDesc = tag ? menuSummaryFor(`/tag/${tag}`) : ''
  const useTimeline =
    siteConfig('CIRCLELIFE_HOME_TIMELINE', true, CONFIG) &&
    !tag &&
    !keyword &&
    !router?.query?.s &&
    (router.pathname === '/' || router.pathname === '/page/[page]')

  // 首页与列表页分流：首页下半部已换成文章合集与精选影集段，
  // 列表容器（窄栏时间线）只留给 /page/[page]、/tag/* 等列表页。
  const isHome = router.pathname === '/'

  return (
    <>
      {tag ? (
        <PageMast
          eyebrow='标签'
          title={String(tag)}
          description={tagDesc || undefined}
        />
      ) : null}

      {useTimeline && (
        <HomeTiltWall
          homeCoverImages={props.homeCoverImages || []}
          // 题字只出现在首页：/page/[page] 同样有照片墙，但不重复出现题字
          showWallTitle={router.pathname === '/'}
        />
      )}

      {/* 首页「文章合集」段：合集内任意文章勾选「文章合集精选」→ 整个合集上首页。
          桌面悬停/点击书脊展开，手机竖向手风琴；仍排在精选影集段之前。 */}
      {isHome &&
        siteConfig('CIRCLELIFE_HOME_COLLECTION_SHOWCASE', true, CONFIG) &&
        Array.isArray(props.homeCollections) &&
        props.homeCollections.length > 0 && (
          <HomeCollections collections={props.homeCollections} />
        )}

      {/* 首页精选影集段：照片墙（Hero）与文章段之后。
          桌面静态版与手机 A 方案同挂，CSS 断点（≤1023px）二选一显示。 */}
      {router.pathname === '/' &&
        siteConfig('CIRCLELIFE_HOME_ALBUM_SHOWCASE', true, CONFIG) &&
        Array.isArray(props.homeAlbums) &&
        props.homeAlbums.length > 0 && (
          <>
            <HomeAlbumShowcase albums={props.homeAlbums} />
            <HomeAlbumShowcaseMobile albums={props.homeAlbums} />
          </>
        )}

      {!isHome && (
        <div
          className={
            useTimeline
              ? 'cl-home-content-container max-w-4xl mx-auto w-full px-4 md:px-6 py-12'
              : ''
          }>
          {siteConfig('POST_LIST_STYLE') === 'page' ? (
            <BlogListPage {...props} useTimeline={useTimeline} />
          ) : (
            <BlogListScroll {...props} useTimeline={useTimeline} />
          )}
        </div>
      )}
    </>
  )
}

/**
 * 文章详情页
 * @param {*} props
 * @returns
 */
const LayoutSlug = props => {
  const { post, lock, validPassword } = props
  const router = useRouter()
  const { locale } = useGlobal()
  const waiting404 = siteConfig('POST_WAITING_TIME_FOR_404') * 1000
  // Notion Page 型页面（关于/往期整理等）用统一刊头；普通文章保持 hero+meta
  const isPage = post?.type === 'Page'
  const wechatOrigin = resolveWechatOrigin(post)
  const ARTICLE_CARD = siteConfig('CIRCLELIFE_ARTICLE_CARD', false, CONFIG)
  /**
   * 头图取图档位：SSR 先给 1024 档（移动端够用），挂载后按「显示宽 × DPR」升级。
   *
   * 为什么不用 srcset：Notion 代理在 srcset 选档路径下按 **CSS 宽度**出图、
   * 不吃 DPR → Retina 上头图差 2~3 倍像素（实测 440@DPR2 只拿到 343×343，
   * 而显示要 880×400）→ 被拉伸放大 → 发虚。直连 width URL 才严格按参数出图。
   */
  const [coverTier, setCoverTier] = useState(1024)
  useEffect(() => {
    const update = () => {
      const displayWidth = ARTICLE_CARD ? 768 : window.innerWidth
      setCoverTier(
        computeTargetPixelWidth(displayWidth, window.devicePixelRatio || 1)
      )
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [ARTICLE_CARD])
  useEffect(() => {
    // 404
    if (!post) {
      setTimeout(() => {
        if (isBrowser) {
          const article = document.querySelector(
            '#article-wrapper #notion-article'
          )
          if (!article) {
            router.push('/404').then(() => {
              console.warn('找不到页面', router.asPath)
            })
          }
        }
      }, waiting404)
    }
  }, [post])
  return (
    <>
      {lock ? (
        <PostLock validPassword={validPassword} />
      ) : (
        post &&
        (() => {
          const PROSE_INDENT = siteConfig(
            'CIRCLELIFE_PROSE_INDENT',
            true,
            CONFIG
          )
          const hasCover =
            siteConfig('CIRCLELIFE_ARTICLE_COVER', true, CONFIG) &&
            (post.pageCoverThumbnail || post.pageCover)
          const hasToc = Boolean(post.toc && post.toc.length > 2)

          // 封面取图：直连 Notion 的 width URL，档位按「显示宽 × DPR」自算。
          // （LazyImage 会把 width 改写封顶 1080 且不透传 srcSet，故封面直出 img）
          //
          // ⚠️ **不再走 srcset**（2026-10-24 实测）：Notion 代理在 srcset 选档路径下
          // 按 **CSS 宽度**出图、不吃 DPR → Retina 上每张头图都差 2~3 倍像素
          // （实测 440 宽 @DPR2 的头图只拿到 343×343，而显示要 880×400）→ 被拉伸放大 → 发虚。
          // 直连路径则严格按 `width` 参数出图，自己算档位就正好。
          const coverSrc = post.pageCover
            ? compressImage(post.pageCover, 1600)
            : post.pageCoverThumbnail
          const coverUrl = buildSizedSource(coverSrc, coverTier)

          const cover = hasCover ? (
            <div className='cl-article-cover'>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverUrl}
                alt=''
                className='cl-article-cover-img'
                fetchPriority='high'
                decoding='async'
                // Notion 自带的封面裁剪焦点（0=顶 0.5=中 1=底）：
                // 横幅是 3:1 长条，同一张图在这里的取景与首页 3:4 图版完全不同 ——
                // 此前站点写死居中，导致「在 Notion 里拖了头图却没反应」。
                style={{
                  objectPosition: `50% ${
                    (post.pageCoverPosition ?? 0.5) * 100
                  }%`
                }}
              />
              {/* 顶部极轻压暗：仅全屏形态。卡片回退形态封面小且不浮导航，不加此层 */}
              {!ARTICLE_CARD ? (
                <div className='cl-article-cover-scrim' aria-hidden='true' />
              ) : null}
            </div>
          ) : null

          const body = (
            <>
              <div className='cl-article-top-row'>
                <ArticleBack
                  className='cl-article-back--top'
                  postId={post?.id}
                />
                {wechatOrigin ? (
                  <a
                    className='cl-article-origin'
                    href={wechatOrigin}
                    target='_blank'
                    rel='noopener noreferrer'>
                    微信原文 <span aria-hidden='true'>↗</span>
                  </a>
                ) : null}
              </div>
              {isPage ? (
                <PageMast
                  title={post.title}
                  description={post.summary || undefined}
                  className='cl-page-mast--article'
                />
              ) : (
                <header className='cl-article-hero'>
                  <h1 className='cl-article-title'>
                    {siteConfig('POST_TITLE_ICON') && (
                      <NotionIcon icon={post.pageIcon} />
                    )}
                    {post.title}
                  </h1>
                  <PostMeta post={post} />
                </header>
              )}
              <div
                id='article-wrapper'
                className={`cl-prose-wrap${
                  PROSE_INDENT ? '' : ' cl-indent-off'
                }`}>
                <NotionPage post={post} />
                {siteConfig('CIRCLELIFE_SHOW_SHARE', false, CONFIG) ? (
                  <ShareBar post={post} />
                ) : null}
              </div>
              <div className='cl-article-back-row'>
                <ArticleBack
                  className='cl-article-back--bottom'
                  postId={post?.id}
                />
              </div>
              {siteConfig('CIRCLELIFE_SHOW_COMMENT', false, CONFIG) ? (
                <section
                  className='mt-8 border-t border-[var(--cl-border)] pt-6'
                  aria-label={locale?.COMMON?.COMMENTS || 'Comments'}>
                  <h2 className='cl-kicker mb-4 !text-[var(--cl-muted)]'>
                    {locale?.COMMON?.COMMENTS || '评论'}
                  </h2>
                  <Comment frontMatter={post} />
                </section>
              ) : null}
            </>
          )

          /* 回退形态：旧卡片窄栏（含 LayoutBase 侧栏目录） */
          if (ARTICLE_CARD) {
            return (
              <article className='cl-card cl-article-card cl-article--card overflow-hidden'>
                {cover}
                <div className='cl-article-inner'>{body}</div>
              </article>
            )
          }

          /* 全屏形态：全出血封面 + 宽容器双栏壳（TOC 细轨 + 正文列） */
          return (
            <article className='cl-article-page'>
              {cover}
              <div
                className={`cl-article-shell${
                  hasToc ? ' cl-article-shell--toc' : ''
                }${hasCover ? '' : ' cl-article-shell--no-cover'}`}>
                {hasToc && (
                  <div className='cl-article-rail'>
                    <h2 className='cl-sidebar-title'>目录</h2>
                    <Catalog toc={post.toc} />
                  </div>
                )}
                <div className='cl-article-main'>
                  <div className='cl-article-inner'>{body}</div>
                </div>
              </div>
            </article>
          )
        })()
      )}
      {post?.toc && post.toc.length > 2 ? <MobileToc toc={post.toc} /> : null}
    </>
  )
}

/**
 * 404页
 * @param {*} props
 * @returns
 */

/**
 * 影集：阅读器（章页 / 单张 / 目录抽屉 / 缩略）
 */
const LayoutAlbum = props => {
  const navLinks = useMemo(() => {
    const list = []
    if (props.customNav) list.push(...props.customNav)
    if (siteConfig('CUSTOM_MENU')) list.push(...(props.customMenu || []))
    const seen = new Set()
    return [
      { id: 'cl-album-home', title: '首页', name: '首页', href: '/' },
      ...normalizeNavLinks(list).all
    ]
      .filter(link => {
        // 目录抽屉本身就是影集总索引，不再重复挂「影集」入口
        if (isAlbumPath(link?.href)) return false
        const key = link?.href || link?.title || link?.name
        if (!key || seen.has(key)) return false
        seen.add(key)
        return true
      })
      .sort((a, b) => {
        // 目录抽屉底部固定顺序：首页、文章、音乐、关于；其余保持原序
        const rank = { 首页: 0, 文章: 1, 音乐: 2, 关于: 3 }
        const ra = rank[linkTitle(a)] ?? 99
        const rb = rank[linkTitle(b)] ?? 99
        return ra - rb
      })
  }, [props.customNav, props.customMenu])

  return (
    <AlbumReader
      pages={props.photos || []}
      navLinks={navLinks}
      initialAlbumSlug={props.initialAlbumSlug}
    />
  )
}

/**
 * 展架 A：唱片墙（专辑与单曲手记混排）
 */
const LayoutMusic = props => {
  const shelf = props.musicShelf || {
    items: [],
    annual: []
  }
  return (
    <div className='cl-music-page w-full'>
      <MusicShelf items={shelf.items} annual={shelf.annual} />
    </div>
  )
}

/**
 * 专辑页 D2：大封面 hero + 专辑手记条 + 带单曲封面的曲目表
 */
const LayoutMusicAlbum = props => {
  const music = props.music
  if (!music) return null
  const { album, tracks, tracksStatus, tracksError, notes } = music
  const listLabel = music.listLabel || '曲目'
  const leadNote = notes?.[0]
  const metaLine = [
    album.artist,
    album.year || '',
    album.trackCount ? `${album.trackCount} 首` : '',
    album.noteCount ? `${album.noteCount} 篇手记` : ''
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className='cl-music-page cl-music-album w-full'>
      <div className='cl-music-album-top'>
        <SmartLink href='/music' className='cl-music-back'>
          ← 唱片
        </SmartLink>
      </div>
      <section className='cl-music-hero'>
        <div className='cl-music-hero-cover'>
          <MusicCover
            src={album.cover}
            seed={album.id}
            title={album.title}
            alt={`${album.title} — 专辑封面`}
            priority
          />
        </div>
        <div className='cl-music-hero-main'>
          <p className='cl-music-kicker'>
            {[album.entryType || '专辑', album.year || '']
              .filter(Boolean)
              .join(' · ')}
          </p>
          <h1 className='cl-music-title'>{album.title}</h1>
          {metaLine ? <p className='cl-music-meta'>{metaLine}</p> : null}
          {album.summary ? (
            <p className='cl-music-desc'>{album.summary}</p>
          ) : null}
          {album.description && album.description !== album.summary ? (
            <p className='cl-music-album-desc'>{album.description}</p>
          ) : null}
          <div className='cl-music-facts'>
            {album.label ? <span>唱片公司：{album.label}</span> : null}
            {album.language ? <span>语言：{album.language}</span> : null}
          </div>
          <div className='cl-music-actions'>
            <NcmLink
              href={album.neteaseUrl}
              label={album.title}
              kind={album.entryType === '专辑' ? '专辑' : '歌单'}
            />
          </div>
        </div>
      </section>

      {leadNote ? (
        <div className='cl-music-note-strip'>
          <span className='cl-music-kicker'>专辑手记</span>
          <div className='cl-music-note-strip-main'>
            <h2 className='cl-music-note-strip-title'>
              <SmartLink href={leadNote.href}>{leadNote.title}</SmartLink>
            </h2>
            {leadNote.summary ? (
              <p className='cl-music-note-strip-text'>{leadNote.summary}</p>
            ) : null}
          </div>
          <SmartLink href={leadNote.href} className='cl-music-note-strip-cta'>
            阅读 →
          </SmartLink>
        </div>
      ) : null}

      <div className='cl-music-track-section'>
        <TrackList
          tracks={tracks}
          status={tracksStatus}
          error={tracksError}
          albumTitle={album.title}
          total={music.total}
          truncated={music.truncated}
          listLabel={listLabel}
        />
      </div>

      {/* 页脚一行：左返回展架、右同步时间。看完最后一首正好顺手往回走 */}
      <div className='cl-music-foot'>
        <SmartLink href='/music' className='cl-music-back'>
          ← 唱片
        </SmartLink>
        {tracksStatus === 'ok' && music.syncedAt ? (
          <span className='cl-music-synced'>
            {listLabel}同步于 {String(music.syncedAt).slice(0, 10)}
          </span>
        ) : null}
      </div>
    </div>
  )
}

/**
 * 手记页：歌/专上下文 + Notion 正文；正文之外的字段都来自行属性与快照，
 * 专辑即使下架也仍能渲染
 */
const LayoutMusicNote = props => {
  const { note, post } = props
  if (!note) return null
  const { context } = note

  return (
    <div className='cl-music-page cl-music-note w-full'>
      <div className='cl-music-note-wrap'>
        <div className='cl-music-note-top'>
          <SmartLink href={context.backHref}>
            ← {context.albumHref ? '返回专辑' : '唱片'}
          </SmartLink>
          <span>{note.note.date || ''}</span>
        </div>

        <NoteHead note={note.note} context={context} />

        <h1 className='cl-music-note-title'>{note.note.title}</h1>
        {note.note.summary ? (
          <p className='cl-music-note-sub'>{note.note.summary}</p>
        ) : null}

        <article id='article-wrapper' className='cl-prose-wrap'>
          {post ? <NotionPage post={post} /> : null}
        </article>

        <div className='cl-music-note-bottom'>
          <SmartLink href={context.backHref}>
            ← {context.albumHref ? '回到专辑' : '回到唱片'}
          </SmartLink>
          <NcmLink href={context.neteaseUrl} label={context.songTitle} />
        </div>
      </div>
    </div>
  )
}

const Layout404 = props => {
  const router = useRouter()
  useEffect(() => {
    // 延时3秒如果加载失败就返回首页
    setTimeout(() => {
      const article = isBrowser && document.getElementById('article-wrapper')
      if (!article) {
        router.push('/').then(() => {
          // console.log('找不到页面', router.asPath)
        })
      }
    }, 3000)
  }, [])

  return (
    <>
      <div className='cl-card mx-auto mt-24 max-w-md px-8 py-12 text-center'>
        <div className='text-[var(--cl-text)]'>
          <h1 className='inline-block border-r-2 border-[var(--cl-border)] mr-2 px-3 py-2 align-top text-2xl font-semibold'>
            <i className='mr-2 fas fa-spinner animate-spin' />
            404
          </h1>
          <div className='inline-block text-left h-32 leading-10 items-center text-[var(--cl-muted)]'>
            <p className='m-0 p-0 text-base'>页面无法加载，即将返回首页</p>
          </div>
        </div>
      </div>
    </>
  )
}

/**
 * 搜索页
 * @param {*} props
 * @returns
 */
const LayoutSearch = props => {
  const { keyword } = props
  const router = useRouter()
  const { locale } = useGlobal()
  useEffect(() => {
    if (isBrowser) {
      const container = document.getElementById('posts-wrapper')
      if (keyword && container) {
        replaceSearchResult({
          doms: container,
          search: keyword,
          target: {
            element: 'span',
            className: 'text-red-500 border-b border-dashed'
          }
        })
      }
    }
  }, [router, keyword])

  return (
    <>
      <TlPageHero
        eyebrow='搜索'
        title={keyword ? String(keyword) : locale?.NAV?.SEARCH || '搜索'}
      />
      <div className='mb-8'>
        <SearchInput {...props} />
      </div>
      <LayoutPostList {...props} />
    </>
  )
}

/** 归档每页展示的月份数：按整月切分，月份边界不拆 */
const ARCHIVE_MONTHS_PER_PAGE = 4

/**
 * 归档列表
 * @param {*} props
 * @returns 按照日期将文章分组排序
 */
const LayoutArchive = props => {
  const { archivePosts, archiveCollections = [], categoryNotes } = props
  const router = useRouter()
  // 记忆只在裸 /archive 的首次挂载应用一次；同一页面实例内的后续导航不再套用
  const memoryAppliedRef = useRef(false)
  const [activeCategoryKey, setActiveCategoryKey] = useState(ARCHIVE_ALL)
  const [activeTagKey, setActiveTagKey] = useState(ARCHIVE_ALL)
  const [activeCollectionName, setActiveCollectionName] = useState('')
  // 手机端筛选入口默认收起：由 ArchiveIndex 的 aria-expanded / hidden 控制面板，
  // 切分类/选标签不重置；桌面端左栏常显。
  const [tagIndexExpanded, setTagIndexExpanded] = useState(false)
  // 归档分页页码：首帧恒为 1（SSR/CSR 一致，无 hydration 不匹配），
  // 路由就绪后在 effect 里按签名恢复；翻页写 sessionStorage 供「返回归档」用。
  const [page, setPage] = useState(1)
  // null=尚未首次解析；否则为上次已应用的筛选签名，用于区分首次恢复与后续筛选变化
  const pageFilterSigRef = useRef(null)

  const facets = useMemo(() => buildArchiveFacets(archivePosts), [archivePosts])
  const filteredArchivePosts = useMemo(
    () =>
      activeCollectionName
        ? filterArchivePostsByCollection(archivePosts, activeCollectionName)
        : filterArchivePosts(archivePosts, activeCategoryKey, activeTagKey),
    [archivePosts, activeCategoryKey, activeTagKey, activeCollectionName]
  )
  const keys = useMemo(
    () =>
      Object.keys(filteredArchivePosts).sort((a, b) =>
        String(b).localeCompare(String(a), undefined, {
          sensitivity: 'base',
          numeric: true
        })
      ),
    [filteredArchivePosts]
  )
  // 归档按「整月」分页：月份边界不拆，4 个月一页（12 个月 → 3 页）。
  const {
    totalPage,
    safePage,
    months: visibleMonths
  } = useMemo(
    () => paginateArchiveMonths(keys, page, ARCHIVE_MONTHS_PER_PAGE),
    [keys, page]
  )
  // 页码恢复并入下方深链 effect：它解析出的 categoryKey/tagKey 才是「已稳定的筛选」，
  // 在那里比对记忆签名才不会在筛选解析前误判。此处不再单独决策。
  const filteredCount = useMemo(
    () =>
      Object.values(filteredArchivePosts).reduce(
        (total, posts) => total + posts.length,
        0
      ),
    [filteredArchivePosts]
  )
  // 深链入口：/archive?category=<名字>&tag=<名字> 或 /archive?collection=<合集名>。
  // URL 优先；collection 有效时进入合集视图，分类/标签让位。
  const {
    categoryName: queryCategory,
    tagName: queryTag,
    collectionName: queryCollection = ''
  } = readArchiveQuery(router.query)

  useEffect(() => {
    if (!router.isReady) return
    const storage = isBrowser ? window.sessionStorage : null
    const hasUrlFilter =
      queryCategory !== '' || queryTag !== '' || queryCollection !== ''

    if (!memoryAppliedRef.current) {
      memoryAppliedRef.current = true
      if (!hasUrlFilter) {
        const remembered = readArchiveMemory(storage)
        if (remembered) {
          const selection = resolveArchiveSelection(
            facets,
            remembered,
            archiveCollections
          )
          const isEmpty =
            selection.categoryKey === ARCHIVE_ALL &&
            selection.tagKey === ARCHIVE_ALL &&
            !selection.collectionName
          if (isEmpty) {
            writeArchiveMemory(storage, null)
          } else {
            router.replace(
              { pathname: router.pathname, query: selection.cleaned },
              undefined,
              { shallow: true, scroll: false }
            )
            return
          }
        }
      }
    }

    const selection = resolveArchiveSelection(
      facets,
      { category: queryCategory, tag: queryTag, collection: queryCollection },
      archiveCollections
    )
    const {
      categoryKey,
      tagKey,
      collectionName = '',
      cleaned,
      needsCleanup
    } = selection
    setActiveCategoryKey(prev => (prev === categoryKey ? prev : categoryKey))
    setActiveTagKey(prev => (prev === tagKey ? prev : tagKey))
    setActiveCollectionName(prev => (prev === collectionName ? prev : collectionName))

    const filterSig = `${collectionName}|${categoryKey}|${tagKey}`
    if (pageFilterSigRef.current === null) {
      pageFilterSigRef.current = filterSig
      const remembered = readArchivePage(storage)
      const rememberedQuery = remembered
        ? {
            category: remembered.category,
            tag: remembered.tag,
            collection: remembered.collection || ''
          }
        : null
      const expectedQuery = buildArchiveQuery(
        facets,
        categoryKey,
        tagKey,
        collectionName
      )
      const signatureMatches =
        rememberedQuery &&
        (rememberedQuery.category || '') === (expectedQuery.category || '') &&
        (rememberedQuery.tag || '') === (expectedQuery.tag || '') &&
        (rememberedQuery.collection || '') === (expectedQuery.collection || '')
      if (signatureMatches) setPage(remembered.page)
    } else if (pageFilterSigRef.current !== filterSig) {
      pageFilterSigRef.current = filterSig
      setPage(1)
    }

    if (needsCleanup) {
      router.replace({ pathname: router.pathname, query: cleaned }, undefined, {
        shallow: true,
        scroll: false
      })
    }
  }, [
    router.isReady,
    queryCategory,
    queryTag,
    queryCollection,
    facets,
    archiveCollections,
    router
  ])

  const syncArchiveQuery = (categoryKey, tagKey) => {
    const query = buildArchiveQuery(facets, categoryKey, tagKey)
    // 显式选择才写记忆；「全部」= 清空记忆
    writeArchiveMemory(isBrowser ? window.sessionStorage : null, query)
    const current = readArchiveQuery(router.query)
    const unchanged =
      (query.category || '') === current.categoryName &&
      (query.tag || '') === current.tagName &&
      (query.collection || '') === (current.collectionName || '')
    if (unchanged) return
    // 筛选真的变了才清页码记忆：重复点当前分类不应抹掉有效页码
    writeArchivePage(isBrowser ? window.sessionStorage : null, 0, null)
    // push：筛选切换进入历史，返回/前进可回到上一个筛选
    router.push({ pathname: router.pathname, query }, undefined, {
      shallow: true,
      scroll: false
    })
  }

  // 合集视图：URL 只保留 collection；replace 用于翻架时同步当前预览，不入历史。
  const syncCollectionQuery = (name, options = {}) => {
    const normalized = String(name || '').trim()
    const storage = isBrowser ? window.sessionStorage : null
    writeArchiveMemory(storage, normalized ? { collection: normalized } : {})
    const current = readArchiveQuery(router.query)
    if ((current.collectionName || '') === normalized) return
    writeArchivePage(storage, 0, null)
    const query = normalized ? { collection: normalized } : {}
    const method = options.replace ? 'replace' : 'push'
    router[method]({ pathname: router.pathname, query }, undefined, {
      shallow: true,
      scroll: false
    })
  }

  const activeCategory = facets.categories.find(
    category => category.key === activeCategoryKey
  )
  const activeCategoryName =
    activeCategoryKey === ARCHIVE_ALL ? '' : activeCategory?.name || '未分类'
  const activeScope =
    facets.scopes.get(activeCategoryKey) || facets.scopes.get(ARCHIVE_ALL)
  const activeTagName =
    activeTagKey === ARCHIVE_ALL
      ? ''
      : activeScope?.tags.find(tag => tag.key === activeTagKey)?.name || ''
  const activeCategoryNote =
    activeCategoryKey === ARCHIVE_ALL
      ? ''
      : categoryNotes?.[activeCategoryName] || ''

  // 展开 / 收起只由「展开」「收起」两个按钮驱动：
  // 切分类、选标签、清除筛选都不再重置展开态 —— 用户的显式选择在各分类之间保持
  // （2026-10 博主要求：默认收缩，用户点开就展开、点收就收起，一路保持）。
  // activeCategoryKey / activeTagKey 的写入只有三处：上面的 URL 深链 effect、
  // 下面两个显式操作；任何自动流程都不得改它们（AGENTS §4 默认态纪律）。
  const handleCategoryChange = key => {
    setActiveCategoryKey(key)
    setActiveTagKey(ARCHIVE_ALL)
    // 与筛选同批重置页码，避免 effect 在重渲染后才归零、闪一帧旧页内容
    setPage(1)
    syncArchiveQuery(key, ARCHIVE_ALL)
  }

  const handleTagChange = key => {
    setActiveTagKey(key)
    // 同上：显式筛选立即回到第 1 页
    setPage(1)
    syncArchiveQuery(activeCategoryKey, key)
  }

  // 「全部文章 / 文章合集」由点击确认；hover 不写 URL。
  const handleModeToggle = () => {
    if (activeCollectionName) {
      setActiveCollectionName('')
      setActiveCategoryKey(ARCHIVE_ALL)
      setActiveTagKey(ARCHIVE_ALL)
      setPage(1)
      syncArchiveQuery(ARCHIVE_ALL, ARCHIVE_ALL)
      return
    }
    const first = archiveCollections[0]?.name
    if (!first) return
    setActiveCollectionName(first)
    setActiveCategoryKey(ARCHIVE_ALL)
    setActiveTagKey(ARCHIVE_ALL)
    setPage(1)
    syncCollectionQuery(first)
  }

  // 翻页后把列表阶段区滚回视口顶部并接管焦点，
  // 避免用户（尤其键盘/读屏）停在已滚出视口的翻页按钮上。
  const stageRef = useRef(null)
  const goToPage = next => {
    const clamped = Math.min(Math.max(next, 1), totalPage)
    if (clamped === page) return
    setPage(clamped)
    // 记录页码 + 当前筛选签名，供从文章返回时恢复到这一页
    const currentQuery = buildArchiveQuery(
      facets,
      activeCategoryKey,
      activeTagKey,
      activeCollectionName
    )
    writeArchivePage(
      isBrowser ? window.sessionStorage : null,
      clamped,
      currentQuery
    )
    if (isBrowser && stageRef.current) {
      stageRef.current.focus({ preventScroll: true })
      stageRef.current.scrollIntoView({ block: 'start', behavior: 'smooth' })
    }
  }

  const hasPosts = facets.totalCount > 0
  const statusLabel =
    activeCategoryKey === ARCHIVE_ALL ? '全站归档文章' : activeCategoryName
  const stage = (
    <div
      className='cl-archive-stage w-full pb-16'
      ref={stageRef}
      role='region'
      aria-label='归档文章列表'
      tabIndex={-1}>
      {hasPosts && (
        <div
          className='cl-archive-stage__head'
          role='status'
          aria-live='polite'
          aria-atomic='true'>
          <span className='cl-archive-stage__label'>
            当前筛选：
            <strong>
              {statusLabel}
              {activeTagName ? ` / #${activeTagName}` : ''}
            </strong>
          </span>
          <span className='cl-archive-stage__count'>共 {filteredCount} 篇</span>
        </div>
      )}
      {visibleMonths.map(archiveTitle => (
        <BlogListArchive
          key={archiveTitle}
          archiveTitle={archiveTitle}
          archivePosts={filteredArchivePosts}
          activeTagName={activeTagName}
        />
      ))}
      {totalPage > 1 && (
        <nav className='cl-pager-bar' aria-label='归档分页导航'>
          <button
            type='button'
            className='cl-pager-link cl-pager-btn'
            onClick={() => goToPage(safePage - 1)}
            disabled={safePage <= 1}
            aria-label='上一页'>
            ← 上一页
          </button>
          <span className='cl-pager-pos' aria-live='polite'>
            <span className='cl-pager-pos-cur'>
              {String(safePage).padStart(2, '0')}
            </span>
            {' / '}
            {String(totalPage).padStart(2, '0')}
          </span>
          <button
            type='button'
            className='cl-pager-link cl-pager-btn'
            onClick={() => goToPage(safePage + 1)}
            disabled={safePage >= totalPage}
            aria-label='下一页'>
            下一页 →
          </button>
        </nav>
      )}
      {keys.length === 0 && (
        <p className='cl-archive-empty' role='status'>
          {hasPosts ? '没有符合筛选条件的文章' : '暂无归档文章'}
        </p>
      )}
    </div>
  )

  return (
    <div className='cl-archive-page w-full'>
      <TlPageHero
        eyebrow='ARTICLE · 时间线与脉络'
        title='心的轨迹'
        description='文字于我是心的位置'
        className='cl-page-mast--section cl-page-mast--archive'
      />
      <div className='cl-archive-mode-row'>
        <button
          type='button'
          className='cl-archive-mode-switch'
          aria-pressed={Boolean(activeCollectionName)}
          onClick={handleModeToggle}>
          <span
            className={`cl-archive-mode-opt${activeCollectionName ? '' : ' is-active'}`}>
            全部文章
          </span>
          <span
            className={`cl-archive-mode-opt${activeCollectionName ? ' is-active' : ''}`}>
            文章合集
          </span>
        </button>
      </div>
      {activeCollectionName ? (
        <ArchiveCollections
          collections={archiveCollections}
          activeName={activeCollectionName}
          onSelect={syncCollectionQuery}
        />
      ) : hasPosts ? (
        <ArchiveIndex
          facets={facets}
          activeCategoryKey={activeCategoryKey}
          activeTagKey={activeTagKey}
          activeCategoryName={activeCategoryName}
          activeCategoryNote={activeCategoryNote}
          activeTagName={activeTagName}
          expanded={tagIndexExpanded}
          onCategoryChange={handleCategoryChange}
          onTagChange={handleTagChange}
          onToggleExpanded={() => setTagIndexExpanded(value => !value)}>
          {stage}
        </ArchiveIndex>
      ) : (
        stage
      )}
    </div>
  )
}

/**
 * 标签列表
 * @param {*} props
 * @returns
 */
const LayoutTagIndex = props => {
  const { tagOptions } = props
  const { locale } = useGlobal()
  return (
    <>
      <TlPageHero eyebrow='导航' title={locale?.COMMON?.TAGS || '标签'} />
      <div id='tags-list' className='flex flex-wrap'>
        {tagOptions.map(tag => (
          <SmartLink
            key={tag.name}
            href={`/tag/${encodeURIComponent(tag.name)}`}
            className={`cl-chip notion-${tag.color}_background`}>
            <i className='fas fa-tag opacity-70' aria-hidden='true' />
            {tag.name}
            {tag.count ? (
              <span className='text-[var(--cl-faint)]'>({tag.count})</span>
            ) : null}
          </SmartLink>
        ))}
      </div>
    </>
  )
}

export {
  Layout404,
  LayoutArchive,
  LayoutBase,
  LayoutAlbum,
  LayoutAbout,
  LayoutIndex,
  LayoutMusic,
  LayoutMusicAlbum,
  LayoutMusicNote,
  LayoutPostList,
  LayoutSearch,
  LayoutSlug,
  LayoutTagIndex,
  CONFIG as THEME_CONFIG
}
