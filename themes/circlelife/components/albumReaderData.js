import { buildSizedSource, computeTargetPixelWidth } from './imageSrcset'
import { getAlbumSlug } from '@/lib/album/paths'

/** 阅读器取图：正文/单张大图的兜底档 1024，缩略 512；S3/外链原样返回 */
export const READER_IMAGE_WIDTH = 1024
export const THUMB_IMAGE_WIDTH = 512

/**
 * 大图按「照片框实际显示宽 × DPR」选档，覆盖预生成的 1024 兜底档。
 * 没有框宽（首屏 / SSR）时保留 1024 档，避免误落到 256 档。
 */
export function selectReaderPhotoSrc(photo, frameWidth, dpr = 1) {
  if (!photo) return ''
  const width = Number(frameWidth)
  if (!(width > 0) || !photo.fullSrc) return photo.src
  const targetPx = computeTargetPixelWidth(width, dpr)
  return buildSizedSource(photo.fullSrc, targetPx) || photo.src
}

function firstString(value) {
  if (!value) return ''
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value) && value.length) {
    return typeof value[0] === 'string' ? String(value[0]).trim() : ''
  }
  return ''
}

/**
 * 小序分段：Notion 里靠手动回车分段（\n / \r\n）。
 * 连续空行与首尾空白一并收掉，只留下有内容的段落。
 */
export function splitIntroParagraphs(intro) {
  if (!intro || typeof intro !== 'string') return []
  return intro
    .replace(/\r\n?/g, '\n')
    .split(/\n+/)
    .map(paragraph => paragraph.trim())
    .filter(Boolean)
}

function uniqueCaption(caption, title, summary, description) {
  const c = firstString(caption)
  if (!c) return ''
  if (c === title || c === summary || c === description) return ''
  return c
}

/** Photo 页 → 阅读器照片（页面 images 已包含封面；无图时退回页面封面） */
function extractReaderPhotos(page) {
  const title = firstString(page?.title)
  const summary = firstString(page?.summary)
  const description = firstString(page?.description)
  const images = Array.isArray(page?.images)
    ? page.images.filter(image => image?.url)
    : []
  if (images.length) {
    return images.map((image, index) => ({
      id: image.id || `${page.id}-${index}`,
      url: image.url,
      caption: uniqueCaption(image.caption, title, summary, description),
      aspectRatio: Number(image.aspectRatio) > 0 ? Number(image.aspectRatio) : 0
    }))
  }
  const cover = page?.pageCoverThumbnail || page?.pageCover || ''
  if (!cover) return []
  return [
    {
      id: `${page.id}-cover`,
      url: cover,
      caption: uniqueCaption(page?.caption, title, summary, description),
      aspectRatio: 0
    }
  ]
}

function dateParts(page) {
  const raw =
    firstString(page?.publishDay) || firstString(page?.date?.start_date)
  const match = raw.match(/(\d{4})[.\-/](\d{1,2})/)
  if (match) {
    return {
      year: match[1],
      month: `${match[1]}.${String(match[2]).padStart(2, '0')}`
    }
  }
  const stamp = Number(page?.publishDate)
  if (Number.isFinite(stamp) && stamp > 0) {
    const d = new Date(stamp)
    if (!Number.isNaN(d.getTime())) {
      const year = String(d.getFullYear())
      return {
        year,
        month: `${year}.${String(d.getMonth() + 1).padStart(2, '0')}`
      }
    }
  }
  return { year: '', month: '' }
}

/**
 * Photo 页 → 阅读器专辑模型。
 * 一页一辑：summary（目录题眼）/ description（章页小序）/ 正文图片（Caption 已去重）。
 */
export function buildReaderAlbums(pages = []) {
  const list = (pages || []).filter(
    p =>
      p &&
      (p.type === 'Photo' || p.type === 'photo') &&
      (!p.status || p.status === 'Published')
  )
  list.sort((a, b) => (b.publishDate || 0) - (a.publishDate || 0))

  const albums = []
  for (const page of list) {
    const sourcePhotos = extractReaderPhotos(page)
    if (!sourcePhotos.length) continue
    const photos = sourcePhotos.map((photo, index) => ({
      id: photo.id || `${page.id}-${index}`,
      index,
      src: buildSizedSource(photo.url, READER_IMAGE_WIDTH) || photo.url,
      fullSrc: photo.url,
      thumbSrc: buildSizedSource(photo.url, THUMB_IMAGE_WIDTH) || photo.url,
      ratio: Number(photo.aspectRatio) > 0 ? Number(photo.aspectRatio) : 0,
      caption: firstString(photo.caption)
    }))
    const { year, month } = dateParts(page)
    const title = firstString(page.title) || '未命名影集'
    // 目录题眼只看 Summary；章页小序只看 Description，两者互不兜底
    const summary = firstString(page.summary)
    const intro = firstString(page.description)
    const introParagraphs = splitIntroParagraphs(intro)
    albums.push({
      id: page.id,
      slug: page.albumSlug || getAlbumSlug(page),
      title,
      summary,
      image: photos[0]?.src || '',
      intro,
      introParagraphs,
      year,
      month,
      count: photos.length,
      photos
    })
  }
  return albums
}

export function findReaderAlbumIndex(albums, slug) {
  if (!slug || !Array.isArray(albums)) return -1
  const value = String(slug).toLowerCase()
  const bySlug = albums.findIndex(
    album => String(album?.slug || '').toLowerCase() === value
  )
  if (bySlug >= 0) return bySlug
  // 兼容历史 deck 值（UUID）：只作为兜底，不再生成这种链接
  return albums.findIndex(album => String(album?.id || '').toLowerCase() === value)
}

/**
 * 阅读器 URL 约定：
 *   /album/<slug>  → 该辑章页（首页 / 搜索 / 分享进入，刷新回章页）
 *   /album         → 最近一辑章页
 * 不记单张照片；旧 query 里的 deck 只作兜底读取。
 */
export function parseReaderQuery(query = {}) {
  const read = key => {
    const raw = query?.[key]
    const value =
      typeof raw === 'string'
        ? raw
        : Array.isArray(raw)
          ? String(raw[0] || '')
          : ''
    return value.trim()
  }
  return {
    slug: read('slug'),
    deck: read('deck')
  }
}

/**
 * 外部导航换 slug 时才切辑；阅读器自己同步地址栏不应重复触发。
 * `lastQuerySlug` 记录上一次观察到的值，避免过渡期旧值反复切辑。
 */
export function resolveReaderRouteChange({
  querySlug,
  syncedSlug,
  currentSlug,
  lastQuerySlug
}) {
  if (!querySlug) return ''
  if (querySlug === lastQuerySlug) return ''
  if (querySlug === syncedSlug) return ''
  if (querySlug === currentSlug) return ''
  return querySlug
}
