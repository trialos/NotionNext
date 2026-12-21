import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { getPwaConfig, resolvePwaThemeColors } from '@/lib/pwa'
import { createSiteUrl, normalizeSiteUrl } from '@/lib/sitemap-utils'
import { useCurrentAlbum } from '@/lib/album/currentAlbum'
import { isHttpLink, loadExternalResource } from '@/lib/utils'
import Head from 'next/head'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'

/**
 * 页签标题覆盖：优先读 Notion 配置表（props，服务端与客户端同源），
 * 其次读 blog.config.js。两端取同一来源 —— 刻意不走 siteConfig：
 * 它在服务端读不到 Notion/主题配置（要等 useEffect 跑完），
 * 会让 SSR 与客户端算出的标题不一致，页签在 hydration 后闪一下。
 */
const titleOverride = (key, NOTION_CONFIG) =>
  NOTION_CONFIG?.[key] || BLOG?.[key] || ''

/**
 * 页面的Head头，有用于SEO
 * @param {*} param0
 * @returns
 */
const SEO = props => {
  const { children, siteInfo, post, NOTION_CONFIG } = props
  const PATH = siteConfig('PATH')
  const LINK = normalizeSiteUrl(
    (process.env.NEXT_PUBLIC_SITE_MODE ? process.env.NEXT_PUBLIC_LINK : null) ||
      siteConfig('LINK', siteInfo?.link, NOTION_CONFIG)
  )
  const SUB_PATH = siteConfig('SUB_PATH', '')
  let url = PATH?.length ? createSiteUrl(LINK, SUB_PATH) || LINK : LINK
  let image
  const router = useRouter()
  const globalCtx = useGlobal()
  const liveAlbum = useCurrentAlbum()
  const meta = getSEOMeta(
    liveAlbum ? { ...props, album: liveAlbum } : props,
    router,
    globalCtx?.locale
  )
  const isDarkMode = globalCtx?.isDarkMode
  const activeTheme = globalCtx?.theme
  const themeConfig = globalCtx?.THEME_CONFIG
  const webFontUrl = siteConfig('FONT_URL')
  const hasWebFontUrl = Array.isArray(webFontUrl)
    ? webFontUrl.filter(Boolean).length > 0
    : Boolean(webFontUrl)
  const hasGoogleFontsUrl = containsGoogleFontsUrl(webFontUrl)

  const BACKGROUND_DARK = siteConfig('BACKGROUND_DARK', '', NOTION_CONFIG)
  // 浏览器 chrome 底色（地址栏/状态栏）：首屏用这个值，
  // 深色模式切换后由下面的 effect 按页面实际底色重写
  const BROWSER_THEME_COLOR = siteConfig(
    'BROWSER_THEME_COLOR',
    BACKGROUND_DARK,
    NOTION_CONFIG
  )

  /**
   * theme-color 必须与页面底色一致，并跟随明暗切换。
   * 页面底色由主题的 CSS 变量决定（各主题不同），运行时读计算值最可靠、也与主题无关；
   * 深色模式是 class 驱动而非 prefers-color-scheme，所以只能在切换后重取。
   * 注意：meta 由 next/head 托管，命令式改属性会被下次渲染冲掉，
   * 因此这里读出颜色后写进 state，由 React 作为 content 属性下发。
   */
  const [browserColor, setBrowserColor] = useState(BROWSER_THEME_COLOR)
  useEffect(() => {
    const apply = () => {
      const rootBg = getComputedStyle(document.documentElement)
        .getPropertyValue('--cl-bg')
        .trim()
      const bodyBg = getComputedStyle(document.body).backgroundColor
      const next =
        rootBg ||
        (bodyBg && bodyBg !== 'rgba(0, 0, 0, 0)' && bodyBg !== 'transparent'
          ? bodyBg
          : '')
      if (next) setBrowserColor(next)
    }
    apply()
    // 主题样式是动态注入的，晚一点再取一次兜底
    const timer = window.setTimeout(apply, 250)
    return () => window.clearTimeout(timer)
  }, [isDarkMode])

  useEffect(() => {
    if (!hasWebFontUrl) return

    const timeoutId = window.setTimeout(() => {
      // 使用WebFontLoader字体加载
      loadExternalResource(
        'https://cdnjs.cloudflare.com/ajax/libs/webfont/1.6.28/webfontloader.js',
        'js'
      ).then(url => {
        const WebFont = window?.WebFont
        if (WebFont) {
          // console.log('LoadWebFont', webFontUrl)
          WebFont.load({
            custom: {
              // families: ['"LXGW WenKai"'],
              urls: webFontUrl
            }
          })
        }
      })
    }, 1500)

    return () => window.clearTimeout(timeoutId)
  }, [hasWebFontUrl, webFontUrl])

  // SEO关键词
  const KEYWORDS = siteConfig('KEYWORDS')
  let keywords = meta?.tags || KEYWORDS
  if (post?.tags && post?.tags?.length > 0) {
    keywords = post?.tags?.join(',')
  }
  if (meta) {
    const cleanMetaSlug = String(meta.slug || '').split('#')[0].split('?')[0]
    url = createSiteUrl(url, cleanMetaSlug) || url
    image = getAbsoluteImageUrl(meta.image || '/bg_image.jpg', LINK)
  }
  const siteMode = String(process.env.NEXT_PUBLIC_SITE_MODE || '').toLowerCase()
  const resolvedSiteInfo =
    siteMode === 'seo'
      ? {
          ...siteInfo,
          title: 'Tangly SEO & GEO Lab',
          description:
            '30 秒同步检测独立站技术 SEO 漏水点与 ChatGPT/Gemini/Perplexity AI 引用就绪度（GEO），配套《2026 SEO & GEO 实战 12 讲》边学边测。'
        }
      : siteMode === 'starter'
        ? {
            ...siteInfo,
            title: 'Tangly Launchpad · 一人公司商业工场',
            description:
              '3 分钟推演一人公司 MVP 商业闭环与三级定价，严选交付 Tangly OS 商业官网套件、深度 SEO/GEO 体检包与 1v1 架构诊断。'
          }
        : siteInfo
  const canonicalUrl = String(url || LINK).split('#')[0].split('?')[0].replace(/\/+$/, '') || LINK
  const hasThemeQueryParam =
    Boolean(router?.query?.theme) || /[?&]theme=/i.test(String(router?.asPath || ''))
  const robotsContent = hasThemeQueryParam
    ? 'noindex, follow'
    : meta?.robots || 'follow, index, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
  const TITLE = resolvedSiteInfo?.title || siteConfig('TITLE')
  const title = meta?.title || TITLE
  const description = meta?.description || `${resolvedSiteInfo?.description || ''}`
  const type = meta?.type === 'Post' ? 'article' : meta?.type || 'website'
  const ENABLE_RSS = siteConfig('ENABLE_RSS')
  // 订阅文件的绝对地址，与 lib/utils/rss.js 的静态输出路径保持一致
  const rssSubPath = String(SUB_PATH || '')
    .trim()
    .replace(/^\/+|\/+$/g, '')
  const rssUrl = createSiteUrl(
    rssSubPath ? `${LINK}/${rssSubPath}` : LINK,
    'rss/feed.xml'
  )
  const language =
    router?.locale || siteConfig('LANG', 'zh-CN', NOTION_CONFIG)
  const lang = String(language).replace('-', '_') // Facebook OpenGraph 要 zh_CN 這樣的格式才抓得到語言
  const category = Array.isArray(meta?.category)
    ? meta?.category?.[0]
    : meta?.category || KEYWORDS // section 主要是像是 category 這樣的分類，Facebook 用這個來抓連結的分類
  const favicon = siteConfig('BLOG_FAVICON')

  const SEO_BAIDU_SITE_VERIFICATION = siteConfig(
    'SEO_BAIDU_SITE_VERIFICATION',
    null,
    NOTION_CONFIG
  )

  const SEO_GOOGLE_SITE_VERIFICATION = siteConfig(
    'SEO_GOOGLE_SITE_VERIFICATION',
    null,
    NOTION_CONFIG
  )

  const BLOG_FAVICON = siteConfig('BLOG_FAVICON', null, NOTION_CONFIG)
  const pwaEnabled = siteConfig('PWA_ENABLE', false, NOTION_CONFIG)
  const pwaConfig = pwaEnabled
    ? getPwaConfig({ siteInfo, notionConfig: NOTION_CONFIG })
    : null
  const chromeColors = resolvePwaThemeColors({
    themeId: activeTheme,
    notionConfig: NOTION_CONFIG,
    themeConfig,
    fallbackLight: pwaEnabled ? pwaConfig?.themeColor : '#ffffff',
    fallbackDark: BACKGROUND_DARK
  })
  const metaThemeColor = isDarkMode
    ? chromeColors.dark
    : pwaEnabled
      ? pwaConfig.themeColor
      : chromeColors.light

  const COMMENT_WEBMENTION_ENABLE = siteConfig(
    'COMMENT_WEBMENTION_ENABLE',
    null,
    NOTION_CONFIG
  )

  const COMMENT_WEBMENTION_HOSTNAME = siteConfig(
    'COMMENT_WEBMENTION_HOSTNAME',
    null,
    NOTION_CONFIG
  )
  const COMMENT_WEBMENTION_AUTH = siteConfig(
    'COMMENT_WEBMENTION_AUTH',
    null,
    NOTION_CONFIG
  )
  const ANALYTICS_BUSUANZI_ENABLE = siteConfig(
    'ANALYTICS_BUSUANZI_ENABLE',
    null,
    NOTION_CONFIG
  )

  const FACEBOOK_PAGE = siteConfig('FACEBOOK_PAGE', null, NOTION_CONFIG)
  const TWITTER_SITE = siteConfig('TWITTER_SITE', '', NOTION_CONFIG)
  const TWITTER_CREATOR = siteConfig('TWITTER_CREATOR', '', NOTION_CONFIG)

  const AUTHOR = siteConfig('AUTHOR')
  return (
    <Head>
      <link rel='icon' href={favicon} />
      <title>{title}</title>
      <meta key='theme-color' name='theme-color' content={metaThemeColor} />
      <meta
        key='color-scheme'
        name='color-scheme'
        content={isDarkMode ? 'dark' : 'light'}
      />
      <meta
        name='theme-color'
        content={pwaEnabled ? pwaConfig.themeColor : browserColor}
      />
      <meta
        key='viewport'
        name='viewport'
        content='width=device-width, initial-scale=1.0, maximum-scale=5.0, minimum-scale=1.0, viewport-fit=cover'
      />
      <meta name='robots' content={robotsContent} />
      <meta charSet='UTF-8' />
      <meta name='format-detection' content='telephone=no' />
      <meta name='mobile-web-app-capable' content='yes' />
      <meta name='apple-mobile-web-app-capable' content='yes' />
      <meta
        key='apple-mobile-web-app-status-bar-style'
        name='apple-mobile-web-app-status-bar-style'
        content={isDarkMode ? 'black' : 'default'}
      />
      <meta name='apple-mobile-web-app-title' content={title} />
      {pwaEnabled && (
        <>
          <link rel='manifest' href='/manifest.json' />
          <meta name='application-name' content={pwaConfig.name} />
          <link rel='apple-touch-icon' href={pwaConfig.icon} />
        </>
      )}

      {/* 搜索引擎验证 */}
      {SEO_GOOGLE_SITE_VERIFICATION && (
        <meta
          name='google-site-verification'
          content={SEO_GOOGLE_SITE_VERIFICATION}
        />
      )}
      {SEO_BAIDU_SITE_VERIFICATION && (
        <meta
          name='baidu-site-verification'
          content={SEO_BAIDU_SITE_VERIFICATION}
        />
      )}

      {/* 基础SEO元数据 */}
      <link rel='canonical' href={canonicalUrl} />
      {/* RSS 自动发现：浏览器地址栏与阅读器依赖此声明 */}
      {ENABLE_RSS && rssUrl && (
        <link
          rel='alternate'
          type='application/rss+xml'
          title={`${TITLE} RSS`}
          href={rssUrl}
        />
      )}
      <meta name='keywords' content={keywords} />
      <meta name='description' content={description} />
      <meta name='author' content={AUTHOR} />
      <meta name='generator' content='NotionNext' />

      {/* 语言和地区 */}
      <meta httpEquiv='content-language' content={language} />
      <meta name='geo.region' content={siteConfig('GEO_REGION', 'CN')} />
      <meta name='geo.country' content={siteConfig('GEO_COUNTRY', 'CN')} />
      {/* Open Graph 元数据 */}
      <meta property='og:locale' content={lang} />
      <meta property='og:title' content={title} />
      <meta property='og:description' content={description} />
      <meta property='og:url' content={url} />
      <meta property='og:image' content={image} />
      <meta property='og:image:width' content='1200' />
      <meta property='og:image:height' content='630' />
      <meta property='og:image:alt' content={title} />
      <meta property='og:site_name' content={siteConfig('TITLE')} />
      <meta property='og:type' content={type} />

      {/* Twitter Card 元数据 */}
      <meta name='twitter:card' content='summary_large_image' />
      {TWITTER_SITE && <meta name='twitter:site' content={TWITTER_SITE} />}
      {TWITTER_CREATOR && (
        <meta name='twitter:creator' content={TWITTER_CREATOR} />
      )}
      <meta name='twitter:title' content={title} />
      <meta name='twitter:description' content={description} />
      <meta name='twitter:image' content={image} />
      <meta name='twitter:image:alt' content={title} />

      <link rel='icon' href={BLOG_FAVICON} />

      {COMMENT_WEBMENTION_ENABLE && (
        <>
          <link
            rel='webmention'
            href={`https://webmention.io/${COMMENT_WEBMENTION_HOSTNAME}/webmention`}
          />
          <link
            rel='pingback'
            href={`https://webmention.io/${COMMENT_WEBMENTION_HOSTNAME}/xmlrpc`}
          />
          {COMMENT_WEBMENTION_AUTH && (
            <link href={COMMENT_WEBMENTION_AUTH} rel='me' />
          )}
        </>
      )}

      {ANALYTICS_BUSUANZI_ENABLE && (
        <meta name='referrer' content='no-referrer-when-downgrade' />
      )}
      {/* 文章特定元数据 */}
      {meta?.type === 'Post' && (
        <>
          {meta.publishTime && (
            <meta property='article:published_time' content={meta.publishTime} />
          )}
          {meta.modifiedTime && (
            <meta
              property='article:modified_time'
              content={meta.modifiedTime}
            />
          )}
          <meta property='article:author' content={AUTHOR} />
          <meta property='article:section' content={category} />
          <meta property='article:tag' content={keywords} />
          {FACEBOOK_PAGE && (
            <meta property='article:publisher' content={FACEBOOK_PAGE} />
          )}
        </>
      )}

      {/* 结构化数据 */}
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            generateStructuredData(meta, siteInfo, canonicalUrl, image, AUTHOR, LINK)
          )
        }}
      />

      {/* DNS预取和预连接 */}
      {hasGoogleFontsUrl && (
        <link rel='dns-prefetch' href='//fonts.googleapis.com' />
      )}
      <link rel='dns-prefetch' href='//www.google-analytics.com' />
      <link rel='dns-prefetch' href='//www.googletagmanager.com' />
      {hasGoogleFontsUrl && (
        <link
          rel='preconnect'
          href='https://fonts.gstatic.com'
          crossOrigin='anonymous'
        />
      )}

      {children}
    </Head>
  )
}

/**
 * 生成结构化数据
 * @param {*} meta
 * @param {*} siteInfo
 * @param {*} url
 * @param {*} image
 * @param {*} author
 * @returns
 */
export const generateStructuredData = (
  meta,
  siteInfo,
  url,
  image,
  author,
  siteUrl
) => {
  const siteMode = String(process.env.NEXT_PUBLIC_SITE_MODE || '').toLowerCase()
  const brandTitle =
    siteMode === 'seo'
      ? 'Tangly SEO & GEO Lab'
      : siteMode === 'starter'
        ? 'Tangly Launchpad · 一人公司商业工场'
        : siteInfo?.title
  const brandDescription =
    siteMode === 'seo'
      ? '30 秒同步检测独立站技术 SEO 漏水点与 ChatGPT/Gemini/Perplexity AI 引用就绪度（GEO），配套《2026 SEO & GEO 实战 12 讲》边学边测。'
      : siteMode === 'starter'
        ? '3 分钟推演一人公司 MVP 商业闭环与三级定价，严选交付 Tangly OS 商业官网套件、深度 SEO/GEO 体检包与 1v1 架构诊断。'
        : siteInfo?.description
  const baseData = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: brandTitle,
    description: brandDescription,
    url: siteUrl,
    author: {
      '@type': 'Person',
      name: author
    },
    publisher: {
      '@type': 'Organization',
      name: brandTitle,
      logo: {
        '@type': 'ImageObject',
        url: getAbsoluteImageUrl(siteInfo?.icon, siteUrl)
      }
    }
  }

  // 如果是文章页面，添加文章结构化数据
  if (meta?.type === 'Post') {
    return {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: meta.title,
      description: meta.description,
      image: image,
      url: url,
      datePublished: meta.publishTime,
      dateModified: meta.modifiedTime || meta.publishTime,
      author: {
        '@type': 'Person',
        name: author
      },
      publisher: {
        '@type': 'Organization',
        name: siteInfo?.title,
        logo: {
          '@type': 'ImageObject',
          url: getAbsoluteImageUrl(siteInfo?.icon, siteUrl)
        }
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': url
      },
      keywords: meta.tags?.join(', '),
      articleSection: meta.category
    }
  }

  return baseData
}

const containsGoogleFontsUrl = fontUrl => {
  const urls = Array.isArray(fontUrl) ? fontUrl : [fontUrl]

  return urls.filter(Boolean).some(url => {
    try {
      return new URL(url).hostname === 'fonts.googleapis.com'
    } catch {
      return false
    }
  })
}

const getAbsoluteImageUrl = (image, siteUrl) => {
  if (typeof image !== 'string') return ''

  const rawImage = image.trim()
  if (!rawImage) return ''
  if (isHttpLink(rawImage) || rawImage.startsWith('data:')) {
    return rawImage
  }

  return createSiteUrl(siteUrl, rawImage) || rawImage
}

const getIsoTime = value => {
  if (!value) return undefined

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return undefined

  return date.toISOString()
}

/**
 * 获取SEO信息
 * @param {*} props
 * @param {*} router
 */
export const getSEOMeta = (props, router, locale) => {
  const { post, album, siteInfo, tag, page, NOTION_CONFIG } = props
  const keyword = router?.query?.s

  const TITLE = siteConfig('TITLE')
  switch (router.route) {
    case '/': {
      // 首页页签：优先用 HOME_TITLE 覆盖（品牌串），否则退回「站点标题 | 站点描述」
      const homeTitle = titleOverride('HOME_TITLE', NOTION_CONFIG)
      return {
        title: homeTitle || `${siteInfo?.title} | ${siteInfo?.description}`,
        description: `${siteInfo?.description}`,
        image: `${siteInfo?.pageCover}`,
        slug: '',
        type: 'website'
      }
    }
    case '/archive': {
      // 归档页页签：ARCHIVE_TITLE 覆盖（默认「文章」，与导航项同名），
      // 未配置时退回语言包里的「归档」
      const archiveTitle = titleOverride('ARCHIVE_TITLE', NOTION_CONFIG)
      return {
        title: archiveTitle
          ? `${archiveTitle} | ${siteInfo?.title}`
          : `${locale.NAV.ARCHIVE} | ${siteInfo?.title}`,
        description: `${siteInfo?.description}`,
        image: `${siteInfo?.pageCover}`,
        slug: 'archive',
        type: 'website'
      }
    }
    case '/about':
      // 关于页没有 post 属性，若走 default 分支会拼出「| loading」并覆盖主题自己的标题。
      // 这里显式给标题/描述，取值与主题 LayoutAbout 同源，两处产出完全一致。
      return {
        title: `${props.aboutTitle || locale.NAV.ABOUT} | ${siteInfo?.title}`,
        description: props.aboutSummary || `${siteInfo?.description}`,
        image: `${siteInfo?.pageCover}`,
        slug: 'about',
        type: 'website'
      }
    case '/page/[page]':
      return {
        title: `${page} | Page | ${siteInfo?.title}`,
        description: `${siteInfo?.description}`,
        image: `${siteInfo?.pageCover}`,
        slug: 'page/' + page,
        type: 'website'
      }
    case '/tag/[tag]':
    case '/tag/[tag]/page/[page]':
      return {
        title: `${tag} | ${locale.COMMON.TAGS} | ${siteInfo?.title}`,
        description: `${siteInfo?.description}`,
        image: `${siteInfo?.pageCover}`,
        slug: 'tag/' + tag,
        type: 'website'
      }
    case '/search':
      return {
        title: `${keyword || ''}${keyword ? ' | ' : ''}${locale.NAV.SEARCH} | ${siteInfo?.title}`,
        description: `${siteInfo?.description}`,
        image: `${siteInfo?.pageCover}`,
        slug: 'search',
        type: 'website'
      }
    case '/search/[keyword]':
    case '/search/[keyword]/page/[page]':
      return {
        title: `${keyword || ''}${keyword ? ' | ' : ''}${locale.NAV.SEARCH} | ${siteInfo?.title}`,
        description: TITLE,
        image: `${siteInfo?.pageCover}`,
        slug: 'search/' + (keyword || ''),
        type: 'website'
      }
    case '/playbook/[slug]':
      return {
        title: post
          ? `${post?.title} | Tangly SEO & GEO Lab`
          : 'Tangly SEO & GEO Lab',
        description: post?.summary || siteInfo?.description,
        type: 'Post',
        slug: post?.slug
          ? String(post.slug).replace(/^\/+/, '').startsWith('playbook/')
            ? String(post.slug).replace(/^\/+/, '')
            : `playbook/${String(post.slug).replace(/^\/+/, '')}`
          : 'playbook',
        image: post?.pageCoverThumbnail || `${siteInfo?.pageCover}`,
        category: post?.moduleTitle || post?.category || 'SEO & GEO 实战',
        tags: post?.tags || ['SEO', 'GEO', 'llms.txt', 'NotionNext'],
        publishDay: post?.publishDay,
        lastEditedDay: post?.lastEditedDay
      }
    case '/orders/lookup': {
      const siteMode = String(process.env.NEXT_PUBLIC_SITE_MODE || '').toLowerCase()
      const brandName =
        siteMode === 'seo'
          ? 'Tangly SEO & GEO Lab'
          : siteMode === 'starter'
            ? 'Tangly Launchpad'
            : siteInfo?.title || 'Tangly 1024'
      return {
        title: `已购订单与交付提取中心 | ${brandName}`,
        description: '凭订单邮箱或提取凭证码自助找回已购报告、Credits 额度与商业源码套件。',
        image: `${siteInfo?.pageCover || '/images/default.png'}`,
        slug: 'orders/lookup',
        robots: 'noindex, follow',
        type: 'website'
      }
    }
    case '/404':
      return {
        title: `${siteInfo?.title} | ${locale.NAV.PAGE_NOT_FOUND}`,
        image: `${siteInfo?.pageCover}`
      }
    case '/tag':
      return {
        title: `${locale.COMMON.TAGS} | ${siteInfo?.title}`,
        description: `${siteInfo?.description}`,
        image: `${siteInfo?.pageCover}`,
        slug: 'tag',
        type: 'website'
      }
    case '/category':
      return {
        title: `${locale.COMMON.CATEGORY} | ${siteInfo?.title}`,
        description: `${siteInfo?.description}`,
        image: `${siteInfo?.pageCover}`,
        slug: 'category',
        type: 'website'
      }
    case '/album':
      return {
        title: `${locale?.NAV?.ALBUM || '影集'} | ${siteInfo?.title}`,
        description: `${siteInfo?.description}`,
        image: `${siteInfo?.pageCover}`,
        slug: 'album',
        type: 'website'
      }
    case '/album/[slug]': {
      const slug = String(album?.slug || router?.query?.slug || '')
      return {
        title: `${album?.title || locale?.NAV?.ALBUM || '影集'} | ${siteInfo?.title}`,
        description: album?.summary || album?.description || siteInfo?.description,
        image: album?.image || siteInfo?.pageCover,
        slug: `album/${slug}`,
        type: 'website'
      }
    }
    case '/music':
      // 展架页签：MUSIC_TITLE 覆盖，未配置时给「我的音乐」（与刊头 h1 同源）
      return {
        title: `${titleOverride('MUSIC_TITLE', NOTION_CONFIG) || '我的音乐'} | ${siteInfo?.title}`,
        description: `${siteInfo?.description}`,
        image: `${siteInfo?.pageCover}`,
        slug: 'music',
        type: 'website'
      }
    case '/music/album/[album]': {
      // 音乐三页都必须显式给 slug：走 default 分支会用裸 row.slug，
      // 拼出 /<slug> 这种已被通用路由排除的路径 → canonical 指向 404
      const album = props.music?.album || {}
      // 标题里已经带上了名字就不再重复：同名专辑、以及「NotJabes的十二周年精选集」这类
      // 创建者名嵌在标题里的歌单，拼成「… · NotJabes | 站点」都很难看
      const artistPart =
        album.artist && !String(album.title || '').includes(album.artist)
          ? ` · ${album.artist}`
          : ''
      return {
        title: `${album.title || '专辑'}${artistPart} | ${siteInfo?.title}`,
        description:
          album.summary || album.description || `${siteInfo?.description}`,
        image: album.cover || `${siteInfo?.pageCover}`,
        slug: `music/album/${router?.query?.album || ''}`,
        type: 'website'
      }
    }
    case '/music/note/[note]': {
      const note = props.note?.note || {}
      const context = props.note?.context || {}
      return {
        title: `${note.title || '音乐手记'} | ${siteInfo?.title}`,
        description:
          note.summary ||
          [context.songTitle, context.albumTitle].filter(Boolean).join(' · ') ||
          `${siteInfo?.description}`,
        image: context.cover || `${siteInfo?.pageCover}`,
        slug: `music/note/${router?.query?.note || ''}`,
        type: 'article'
      }
    }
    default:
      const category = Array.isArray(post?.category)
        ? post?.category?.[0]
        : post?.category
      return {
        title: post
          ? `${post?.title} | ${siteInfo?.title}`
          : // 兜底：尚无 post 数据的路由（如临时跳转）显示站点标题 + loading；
            // 已知会命中此分支的页面（如 /about）已在上方单独处理，不会泄漏到页签
            `${siteInfo?.title} | loading`,
        description: post?.summary,
        type: post?.type,
        slug: post?.slug,
        image: post?.pageCoverThumbnail || `${siteInfo?.pageCover}`,
        category,
        tags: post?.tags,
        publishDay: post?.publishDay,
        lastEditedDay: post?.lastEditedDay,
        publishTime:
          getIsoTime(post?.publishDate) ||
          getIsoTime(post?.date?.start_date),
        modifiedTime: getIsoTime(post?.lastEditedTime || post?.lastEditedDate)
      }
  }
}

export default SEO
