/**
 * 影集路径判定：/album 主场与 /album/<slug> 分享页都算影集。
 * 阅读器的 slug 解析在 albumReaderData.js。
 */
export function isAlbumPath(pathnameOrHref) {
  if (!pathnameOrHref || typeof pathnameOrHref !== 'string') return false
  try {
    const path = pathnameOrHref.startsWith('http')
      ? new URL(pathnameOrHref).pathname
      : pathnameOrHref.split('?')[0].split('#')[0]
    const clean = path.replace(/\/$/, '')
    return (
      clean === '/album' ||
      clean.startsWith('/album/') ||
      /^\/[a-z]{2}(?:-[A-Z]{2})?\/album(?:\/|$)/.test(clean)
    )
  } catch (_) {
    const clean = pathnameOrHref.split('?')[0].split('#')[0].replace(/\/$/, '')
    return (
      clean === '/album' ||
      clean.startsWith('/album/') ||
      /^\/[a-z]{2}(?:-[A-Z]{2})?\/album(?:\/|$)/.test(clean)
    )
  }
}

/** 切辑时同步地址栏：非默认语言补上 locale 前缀，避免下一步导航丢语言。 */
export function albumReaderPath(slug, locale, defaultLocale) {
  if (!slug) return '/album'
  const prefix =
    locale && defaultLocale && locale !== defaultLocale ? `/${locale}` : ''
  return `${prefix}/album/${encodeURIComponent(slug)}`
}
