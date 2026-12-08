import { getPublicPostBlockMap } from '@/lib/utils/publicPost'
import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import {
  cleanPostSummaries,
  fetchGlobalAllData,
  getPostBlocks
} from '@/lib/db/SiteDataApi'
import { loadPhotoImages, resolveHomeCoverImages } from '@/lib/db/notion/photoImages'
import { albumHref } from '@/lib/album/paths'
import { formatNotionBlock } from '@/lib/db/notion/getPostBlocks'
import { buildImageSources, buildSizedSource } from '@/themes/circlelife/components/imageSrcset'
import { isFeaturedAlbum, isFeaturedEntry } from '@/themes/circlelife/components/homeAlbumData'
import { generateRobotsTxt } from '@/lib/utils/robots.txt'
import { generateRss, shouldGenerateRssForLocale } from '@/lib/utils/rss'
import { generateSitemapXml } from '@/lib/utils/sitemap.xml'
import { DynamicLayout } from '@/themes/theme'
import Head from 'next/head'
import { generateRedirectJson } from '@/lib/utils/redirect'
import { checkDataFromAlgolia } from '@/lib/plugins/algolia'
import pLimit from 'p-limit'
import { adapterNotionBlockMap } from '@/lib/utils/notion.util'

/** 首页影集段的设计上限：1–4 辑；配置只能往下收，避免 5+ 辑进入未设计的版面 */
const HOME_ALBUM_LIMIT = 4

/** 首页精选文章段的设计上限：1–4 篇；题名轴按 4 栏等分设计，配置只能往下收 */
const HOME_ARTICLE_LIMIT = 4

/**
 * 首页布局
 * @param {*} props
 * @returns
 */
const Index = props => {
  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  // 首屏 LCP：只预加载首图一张。主题布局内的 Head 在本项目 SSR 阶段不生效，
  // 因此放在页面级 Head；图片本身由 LayoutIndex 渲染，这里不重复下载。
  // ⚠️ **不要**给 imagesrcset/imagesizes：Notion 代理在 srcset 选档路径下对同一个
  // URL 返回「预裁切小图」，而照片墙首图走的是直连 → 预加载与实际请求会落在两个
  // 不同 URL 上（白下载一份，且预加载的还是被裁过的图）。直连路径下 href 就是
  // 照片墙首图用的同一个 URL → 精确命中。
  const heroLcp = props.homeCoverImages?.[0]
  // ⚠️ 必须与 HomeTiltWall 首屏图 URL 完全一致（固定 512 档）：
  // 首屏图是倾斜缩小的装饰图，不按 DPR 选档；preload 与种子图同 URL，
  // 浏览器只下载一份。真正需要清晰的大图才走 DPR 自适应。
  const heroLcpSrc = heroLcp?.src
    ? buildSizedSource(heroLcp.src, 512)
    : null
  return (
    <>
      {heroLcpSrc ? (
        <Head>
          <link
            rel='preload'
            as='image'
            href={heroLcpSrc}
            fetchPriority='high'
          />
        </Head>
      ) : null}
      <DynamicLayout theme={theme} layoutName='LayoutIndex' {...props} />
    </>
  )
}

/**
 * SSG 获取数据
 * @returns
 */
export async function getStaticProps(req) {
  const { locale } = req
  const from = 'index'
  const props = await fetchGlobalAllData({ from, locale })
  if (process.env.NODE_ENV === 'development') {
    const configTheme = BLOG.THEME
    const notionTheme = props?.NOTION_CONFIG?.THEME || null
    const finalTheme = siteConfig('THEME', BLOG.THEME, props?.NOTION_CONFIG)
    const source = notionTheme ? 'notion:config' : 'blog/env:config'
    console.log(
      '[ThemeResolver][server-static-props]',
      JSON.stringify({
        route: '/',
        configTheme,
        notionTheme,
        finalTheme,
        source
      })
    )
  }
  const POST_PREVIEW_LINES = siteConfig(
    'POST_PREVIEW_LINES',
    8,
    props?.NOTION_CONFIG
  )
  const POST_PREVIEW_MAX_COUNT = siteConfig(
    'POST_PREVIEW_MAX_COUNT',
    4,
    props?.NOTION_CONFIG
  )
  const POST_LIST_PREVIEW = siteConfig(
    'POST_LIST_PREVIEW',
    false,
    props?.NOTION_CONFIG
  )
  props.posts = props.allPages?.filter(
    page => page.type === 'Post' && page.status === 'Published'
  )

  // 处理分页
  const POST_LIST_STYLE = siteConfig(
    'POST_LIST_STYLE',
    'page',
    props?.NOTION_CONFIG
  )
  if (POST_LIST_STYLE === 'scroll') {
    // 滚动列表默认给前端返回所有数据
  } else if (POST_LIST_STYLE === 'page') {
    props.posts = props.posts?.slice(
      0,
      siteConfig('POSTS_PER_PAGE', 12, props?.NOTION_CONFIG)
    )
  }

  // 预览文章内容
  if (POST_LIST_PREVIEW) {
    const previewLimit = pLimit(
      siteConfig('POST_PREVIEW_CONCURRENCY', 5, props?.NOTION_CONFIG)
    )
    const previewTargets = props.posts.filter(
      post => !post.password || post.password === ''
    ).slice(0, POST_PREVIEW_MAX_COUNT)
    await Promise.all(
      previewTargets.map(post =>
        previewLimit(async () => {
          const rawBlockMap = await getPostBlocks(post.id, 'slug', POST_PREVIEW_LINES)
          post.blockMap = getPublicPostBlockMap(post, adapterNotionBlockMap(rawBlockMap), props.allPages)
          if (post.blockMap?.block) {
            post.blockMap.block = formatNotionBlock(post.blockMap.block)
          }
        })
      )
    )
  }
  const isBuildLifecycle = ['build', 'export'].includes(
    process.env.npm_lifecycle_event
  )
  if (isBuildLifecycle) {
    // 生成robotTxt
    generateRobotsTxt(props)
    // 生成Feed订阅
    if (shouldGenerateRssForLocale({ locale })) {
      await generateRss(props)
    }
    // 生成
    generateSitemapXml(props)
    // 检查数据是否需要从algolia删除
    await checkDataFromAlgolia(props)
    if (siteConfig('UUID_REDIRECT', false, props?.NOTION_CONFIG)) {
      // 生成重定向 JSON
      generateRedirectJson(props)
    }
  }

  // 生成全文索引 - 仅在 yarn build 时执行 && process.env.npm_lifecycle_event === 'build'

  if (!POST_LIST_PREVIEW) {
    props.posts = cleanPostSummaries(props.posts)
  }
  props.latestPosts = cleanPostSummaries(props.latestPosts)
  // 首页「精选影集」段：只显示 Notion「精选」勾选的影集，最多取
  // CIRCLELIFE_HOME_ALBUM_COUNT 辑（默认 4）；配置只能往下收，硬上限 4
  // （1–4 辑的版面已设计）。**不用最新影集补齐**。
  // 只下发封面 + 张数/日期，不再下发正文图 URL 或无人消费的 summary。
  const homeAlbumCount = Math.min(
    HOME_ALBUM_LIMIT,
    Math.max(
      1,
      Number(
        siteConfig(
          'CIRCLELIFE_HOME_ALBUM_COUNT',
          HOME_ALBUM_LIMIT,
          props?.NOTION_CONFIG
        )
      ) || HOME_ALBUM_LIMIT
    )
  )
  const filmBatch = Math.max(
    1,
    Math.min(
      8,
      Number(
        siteConfig('CIRCLELIFE_ALBUM_FETCH_BATCH', 4, props?.NOTION_CONFIG)
      ) || 4
    )
  )
  const byDateDesc = (a, b) => (b.publishDate || 0) - (a.publishDate || 0)
  const allPhotoPages = cleanPostSummaries(
    (props.allPages || []).filter(
      p =>
        p &&
        (p.type === 'Photo' || p.type === 'photo') &&
        p.status === 'Published'
    )
  )
  const orderedPhotoPages = allPhotoPages
    .filter(isFeaturedAlbum)
    .sort(byDateDesc)
    .slice(0, homeAlbumCount)
  const homeAlbums = []
  for (let i = 0; i < orderedPhotoPages.length; i += filmBatch) {
    const slice = orderedPhotoPages.slice(i, i + filmBatch)
    const parts = await Promise.all(
      slice.map(async p => {
        const images = (await loadPhotoImages(p)).filter(im => im?.url)
        const cover = images[0]
        if (!cover) return null
        return {
          id: p.id,
          name: p.title,
          href: albumHref(p),
          date: p.publishDay || '',
          count: images.length,
          cover: { src: buildSizedSource(cover.url, 1024) }
        }
      })
    )
    homeAlbums.push(...parts.filter(Boolean))
  }
  props.homeAlbums = homeAlbums

  // —— 首页下半部：精选文章章 + 收尾「近期」段 ——
  // 与影集段同源的规则：Notion「精选」勾选优先。但文章侧**只显示勾选的**，
  // 不用最新文章补齐 —— 精选是博主的手动策展，补齐会稀释这个信号。
  // 题名轴按 4 栏设计：配置只能往下收，硬上限 4（1–4 篇的版面已设计），
  // 超过 4 篇勾选也不会进入未设计的 5+ 栏。
  const homeArticleCount = Math.min(
    HOME_ARTICLE_LIMIT,
    Math.max(
      1,
      Number(
        siteConfig(
          'CIRCLELIFE_HOME_ARTICLE_COUNT',
          HOME_ARTICLE_LIMIT,
          props?.NOTION_CONFIG
        ) || HOME_ARTICLE_LIMIT
      )
    )
  )
  const allPostPages = cleanPostSummaries(
    (props.allPages || []).filter(
      p => p && p.type === 'Post' && p.status === 'Published'
    )
  )
  const featuredPosts = allPostPages
    .filter(isFeaturedEntry)
    .sort(byDateDesc)
    .slice(0, homeArticleCount)
  props.homeArticles = featuredPosts.map(p => {
    // 首页图版的图源：优先「首页封面」（3:4 成品图，构图完全可控、与文章页横幅彻底解耦），
    // 没有则回落页面封面（并按 Notion 自带的裁剪焦点定位）。
    const fromHome = Boolean(p.homeCover)
    const coverSrc = fromHome
      ? p.homeCover
      : p.pageCover || p.pageCoverThumbnail || ''
    // 图版只有 420px 宽 → 1024 档足够；不要 2048 档（651KB，纯浪费）
    // ⚠️ sizes 的移动端档必须是**实际渲染宽度**：图版已改成满屏出血（100vw，
    // 不是内容列宽）。写旧的 242px 会让浏览器按 242×DPR 选档 —— DPR2 的
    // iPhone 只拿到 512 档，却被拉伸到 880 物理像素 → 图版发虚（真踩过）。
    const sources = buildImageSources(coverSrc, {
      sizes: '(max-width: 1023px) 100vw, 420px',
      widths: [512, 1024]
    })
    return {
      id: p.id,
      href: p.href,
      title: p.title,
      summary: p.summary || '',
      category: p.category || '',
      publishDay: p.publishDay || '',
      publishDate: p.publishDate || 0,
      // undefined 不能被 JSON 序列化（会直接让 build 挂在 prerender 阶段）
      readTime: p.readTime || 0,
      cover: {
        src: sources.src,
        srcSet: sources.srcSet,
        sizes: sources.sizes,
        // Notion 自带的封面裁剪焦点（0=顶 0.5=中 1=底）。
        // 用了独立的「首页封面」时不适用 —— 那是 3:4 成品图，居中即可。
        pos: fromHome ? 0.5 : (p.pageCoverPosition ?? 0.5),
        fromHome
      }
    }
  })

  // 首页首屏照片墙图源：按 homecover 语义解析，私有页面 ID 只从服务端环境变量注入
  props.homeCoverImages = await resolveHomeCoverImages(props.allPages || [], {
    pageId: process.env.CIRCLELIFE_HOME_COVER_PAGE_ID
  })
  delete props.allPages

  return {
    props,
    revalidate: process.env.EXPORT
      ? undefined
      : siteConfig(
          'NEXT_REVALIDATE_SECOND',
          BLOG.NEXT_REVALIDATE_SECOND,
          props.NOTION_CONFIG
        )
  }
}

export default Index
