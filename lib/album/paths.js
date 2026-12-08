/**
 * 影集独立路径工具。
 *
 * Notion 的「生成短码」按钮会把 8 位十六进制写入 slug 属性；未点击按钮时，
 * 数据层会沿用页面 UUID 生成 slug。这里统一决定对外路径：
 *   有短码 → /album/<短码>
 *   无短码或短码异常 → /album/<UUID>
 *
 * 短码冲突时不猜谁优先，两边都回退到 UUID，避免两个页面抢同一个地址。
 */

const SHORT_SLUG_PATTERN = /^[a-f0-9]{8}$/i
const UUID_PATTERN =
  /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i

export function isPhotoPage(page) {
  return page?.type === 'Photo' || page?.type === 'photo'
}

function lastSegment(value) {
  if (typeof value !== 'string') return ''
  if (/^https?:\/\//i.test(value)) return ''
  return value.split('/').filter(Boolean).pop() || ''
}

/**
 * 计算影集对外路径使用的 slug。优先使用 Notion 按钮生成的 8 位短码；
 * 否则回退到 Notion 页面 UUID。
 */
export function getAlbumSlug(page) {
  const candidate = lastSegment(page?.slug)
  if (SHORT_SLUG_PATTERN.test(candidate)) return candidate.toLowerCase()
  if (UUID_PATTERN.test(candidate)) return candidate.toLowerCase()

  const id = typeof page?.id === 'string' ? page.id : ''
  if (UUID_PATTERN.test(id)) return id.toLowerCase()

  return candidate || id
}

/** 影集卡片、搜索结果、阅读器地址栏统一使用这个入口。 */
export function albumHref(page) {
  const slug = getAlbumSlug(page)
  return slug ? `/album/${encodeURIComponent(slug)}` : '/album'
}

/**
 * 给一批页面写入稳定的 albumSlug。
 * 短码重复时，重复项统一回退 UUID；这样既保留短码优先，也不会静默串页。
 */
export function withUniqueAlbumSlugs(pages) {
  if (!Array.isArray(pages)) return pages

  const photos = pages.filter(isPhotoPage)
  const counts = new Map()
  for (const page of photos) {
    const slug = getAlbumSlug(page)
    counts.set(slug, (counts.get(slug) || 0) + 1)
  }

  return pages.map(page => {
    if (!isPhotoPage(page)) return page
    const slug = getAlbumSlug(page)
    if ((counts.get(slug) || 0) > 1 && UUID_PATTERN.test(page?.id || '')) {
      return { ...page, albumSlug: page.id.toLowerCase() }
    }
    return { ...page, albumSlug: slug }
  })
}

/** URL 上的 slug → 具体影集页面。albumSlug 缺失时按同一规则现算。 */
export function findAlbumPageBySlug(pages, slug) {
  if (!slug || !Array.isArray(pages)) return null
  const target = String(slug).trim().toLowerCase()
  return (
    pages.find(
      page =>
        isPhotoPage(page) &&
        String(page.albumSlug || getAlbumSlug(page)).toLowerCase() === target
    ) || null
  )
}
