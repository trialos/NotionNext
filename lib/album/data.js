/**
 * 影集页共用数据加载。
 *
 * /album 与 /album/[slug] 必须来自同一份 photos 数据与同一套短码规则，
 * 否则分享链接和阅读器会定位到不同专辑。
 */

import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { cleanPostSummaries, fetchGlobalAllData } from '@/lib/db/SiteDataApi'
import { loadPhotoImages } from '@/lib/db/notion/photoImages'
import { isPhotoPage } from '@/lib/album/paths'

const ALBUM_CACHE_TTL = 120 * 1000
let albumCache = { data: null, timestamp: 0 }

function albumRevalidate(data) {
  if (process.env.EXPORT) return undefined
  return siteConfig(
    'NEXT_REVALIDATE_SECOND',
    BLOG.NEXT_REVALIDATE_SECOND,
    data?.NOTION_CONFIG
  )
}

export async function loadAlbumPages({ from = 'album-index', locale } = {}) {
  const props = await fetchGlobalAllData({ from, locale })
  const all = props.allPages || []
  const photoPages = cleanPostSummaries(
    all.filter(page => isPhotoPage(page) && page.status === 'Published')
  )
  return { ...props, photoPages }
}

export async function enrichAlbumPages(photoPages, NOTION_CONFIG) {
  const batch = Math.max(
    1,
    Math.min(
      8,
      Number(
        siteConfig('CIRCLELIFE_ALBUM_FETCH_BATCH', 4, NOTION_CONFIG)
      ) || 4
    )
  )
  const enriched = []
  for (let i = 0; i < photoPages.length; i += batch) {
    const slice = photoPages.slice(i, i + batch)
    const parts = await Promise.all(
      slice.map(async page => {
        const images = await loadPhotoImages(page)
        return { ...page, images }
      })
    )
    enriched.push(...parts)
  }
  return enriched
}

export async function getAlbumPageProps({ from = 'album-index', locale } = {}) {
  const now = Date.now()
  if (albumCache.data && now - albumCache.timestamp < ALBUM_CACHE_TTL) {
    return {
      data: { ...albumCache.data },
      revalidate: albumRevalidate(albumCache.data)
    }
  }

  const loaded = await loadAlbumPages({ from, locale })
  const photos = await enrichAlbumPages(
    loaded.photoPages,
    loaded.NOTION_CONFIG
  )
  const data = { ...loaded, photos }
  delete data.allPages
  delete data.photoPages

  // 数据短暂为空时不要写缓存：否则一次失败会锁住 120 秒的空影集页
  albumCache = photos.length
    ? { data, timestamp: now }
    : { data: null, timestamp: 0 }
  return { data, revalidate: albumRevalidate(data) }
}
