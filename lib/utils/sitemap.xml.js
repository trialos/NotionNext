import BLOG from '@/blog.config'
import fs from 'fs'
import path from 'path'
import { siteConfig } from '../config'
import {
  buildSitemapLoc,
  normalizeSitemapBaseUrl,
  toSitemapDateString
} from '../sitemap-utils'
import { isMusicType, sitePathOf } from '@/lib/music/paths'

// 分类页已退役：菜单行仍可能带着 /category 链接，不能再登记进 sitemap
export function isCategorySlug(slug) {
  const normalized = String(slug || '').replace(/^\/+/, '')
  return normalized === 'category' || normalized.startsWith('category/')
}

/**
 * 按 loc 去重：硬编码入口与菜单行会指向同一个地址（如 /archive），只保留第一条
 */
export function dedupeSitemapUrls(urls = []) {
  const seen = new Set()
  return urls.filter(item => {
    if (!item?.loc || seen.has(item.loc)) return false
    seen.add(item.loc)
    return true
  })
}

/**
 * 生成站点地图
 * @param {*} param0
 */
export function generateSitemapXml({ allPages, NOTION_CONFIG }) {
  const siteMode = String(process.env.NEXT_PUBLIC_SITE_MODE || '').toLowerCase()
  const link = normalizeSitemapBaseUrl(
    (siteMode ? process.env.NEXT_PUBLIC_LINK : null) ||
      siteConfig('LINK', BLOG.LINK, NOTION_CONFIG)
  )
  const dateNow = toSitemapDateString(new Date())

  if (siteMode === 'seo') {
    let lessons = []
    try {
      const p = path.resolve(process.cwd(), 'data', 'seo-playbook-12.json')
      if (fs.existsSync(p)) {
        const parsed = JSON.parse(fs.readFileSync(p, 'utf8'))
        lessons = Array.isArray(parsed.lessons) ? parsed.lessons : []
      }
    } catch {}
    const seoUrls = [
      { loc: buildSitemapLoc({ baseUrl: link }), lastmod: dateNow, changefreq: 'daily', priority: 1.0 },
      { loc: buildSitemapLoc({ baseUrl: link, slug: 'orders/lookup' }), lastmod: dateNow, changefreq: 'weekly' },
      ...lessons.map(l => ({
        loc: buildSitemapLoc({ baseUrl: link, slug: `playbook/${l.slug}` }),
        lastmod: dateNow,
        changefreq: 'weekly'
      }))
    ].filter(item => Boolean(item?.loc))
    const xml = createSitemapXml(seoUrls)
    try {
      fs.writeFileSync('sitemap.xml', xml)
      fs.writeFileSync('./public/sitemap.xml', xml)
    } catch {}
    return
  }

  if (siteMode === 'starter') {
    const starterUrls = [
      { loc: buildSitemapLoc({ baseUrl: link }), lastmod: dateNow, changefreq: 'daily', priority: 1.0 },
      { loc: buildSitemapLoc({ baseUrl: link, slug: 'orders/lookup' }), lastmod: dateNow, changefreq: 'weekly' }
    ].filter(item => Boolean(item?.loc))
    const xml = createSitemapXml(starterUrls)
    try {
      fs.writeFileSync('sitemap.xml', xml)
      fs.writeFileSync('./public/sitemap.xml', xml)
    } catch {}
    return
  }
  const urls = [
    {
      loc: buildSitemapLoc({ baseUrl: link }),
      lastmod: dateNow,
      changefreq: 'daily',
      priority: 1.0
    },
    {
      loc: buildSitemapLoc({ baseUrl: link, slug: 'archive' }),
      lastmod: dateNow,
      changefreq: 'daily',
      priority: 1.0
    },
    {
      loc: buildSitemapLoc({ baseUrl: link, slug: 'music' }),
      lastmod: dateNow,
      changefreq: 'daily',
      priority: 1.0
    },
    {
      loc: buildSitemapLoc({ baseUrl: link, slug: 'tag' }),
      lastmod: dateNow,
      changefreq: 'daily'
    }
  ].filter(item => Boolean(item?.loc))
  // 循环页面生成
  allPages?.forEach(post => {
    if (isCategorySlug(post?.slug)) return
    const loc = buildSitemapLoc({
      baseUrl: link,
      // 音乐行进自己的 /music/* 路径，登记裸 slug 会指向一个不该存在的文章路由
      slug: isMusicType(post.type) ? sitePathOf(post) : post?.slug
    })
    if (!loc) return

    urls.push({
      loc,
      lastmod: toSitemapDateString(post?.publishDay, dateNow),
      changefreq: 'daily'
    })
  })
  const xml = createSitemapXml(dedupeSitemapUrls(urls))
  try {
    fs.writeFileSync('sitemap.xml', xml)
    fs.writeFileSync('./public/sitemap.xml', xml)
  } catch (error) {
    console.warn('无法写入文件', error)
  }
}

/**
 * 生成站点地图
 * @param {*} urls
 * @returns
 */
function createSitemapXml(urls) {
  let urlsXml = ''
  urls.forEach(u => {
    urlsXml += `<url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    </url>
    `
  })

  return `
    <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
    xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
    xmlns:xhtml="http://www.w3.org/1999/xhtml"
    xmlns:mobile="http://www.google.com/schemas/sitemap-mobile/1.0"
    xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
    ${urlsXml}
    </urlset>
    `
}
