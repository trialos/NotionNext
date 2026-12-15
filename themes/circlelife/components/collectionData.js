import { isFeaturedEntry } from './homeAlbumData'

/**
 * 首页「文章合集」/ 归档合集共用的纯数据构建。
 *
 * 数据来源：
 * - Post 的 `collection` 字段（Notion Collection 单选）
 * - Collection 选项的 `description` 作为合集序言
 * - `文章合集精选`（旧名「精选」）checkbox：合集内任意一篇已发布文章勾选，
 *   则整个合集进入首页候选；调用方负责按 type=Post 前置过滤。
 *
 * 规则：
 * - 合集顺序优先按 Notion Collection 选项顺序；不在选项里的陈旧值按最新文章日期兜底排在后面
 * - 没有已发布文章的合集不产出
 * - 合集内文章按 publishDate 倒序
 */

export const HOME_COLLECTION_LIMIT = 4

export function normalizeCollectionName(value) {
  return typeof value === 'string' ? value.trim() : ''
}

export function collectionNameOf(post) {
  const raw = post?.collection
  if (Array.isArray(raw)) {
    return normalizeCollectionName(raw[0])
  }
  return normalizeCollectionName(raw)
}

function normalizeArticle(post) {
  return {
    id: post?.id || '',
    title: post?.title || '',
    href: post?.href || '',
    category: post?.category || '',
    publishDay: post?.publishDay || '',
    publishDate: Number(post?.publishDate) || 0,
    featured: Boolean(isFeaturedEntry(post))
  }
}

function normalizeOptions(collectionOptions) {
  const list = Array.isArray(collectionOptions) ? collectionOptions : []
  const seen = new Set()
  const result = []
  list.forEach(option => {
    const name = normalizeCollectionName(option?.name ?? option?.value)
    if (!name || seen.has(name)) return
    seen.add(name)
    result.push({
      name,
      color: option?.color || '',
      description:
        typeof option?.description === 'string' ? option.description.trim() : ''
    })
  })
  return result
}

export function buildCollections({ posts = [], collectionOptions = [] } = {}) {
  const options = normalizeOptions(collectionOptions)
  const optionByName = new Map(options.map(option => [option.name, option]))
  const groups = new Map()

  ;(Array.isArray(posts) ? posts : []).forEach(post => {
    const name = collectionNameOf(post)
    if (!name) return
    if (!groups.has(name)) groups.set(name, [])
    groups.get(name).push(normalizeArticle(post))
  })

  const toCollection = (name, meta) => {
    const articles = (groups.get(name) || []).slice().sort((a, b) => {
      return b.publishDate - a.publishDate
    })
    if (articles.length === 0) return null
    const latestPublishDate = articles.reduce(
      (max, article) => Math.max(max, article.publishDate),
      0
    )
    return {
      name,
      intro: meta?.description || '',
      color: meta?.color || '',
      count: articles.length,
      featured: articles.some(article => article.featured),
      latestPublishDate,
      articles
    }
  }

  const ordered = []
  options.forEach(option => {
    const collection = toCollection(option.name, option)
    if (collection) ordered.push(collection)
  })

  const known = new Set(options.map(option => option.name))
  const extras = [...groups.keys()]
    .filter(name => !known.has(name))
    .map(name => toCollection(name, optionByName.get(name)))
    .filter(Boolean)
    .sort(
      (a, b) =>
        b.latestPublishDate - a.latestPublishDate ||
        a.name.localeCompare(b.name, 'zh-CN')
    )

  return [...ordered, ...extras]
}

export function selectFeaturedCollections(
  collections = [],
  limit = HOME_COLLECTION_LIMIT
) {
  const max = Math.max(1, Number(limit) || HOME_COLLECTION_LIMIT)
  return (Array.isArray(collections) ? collections : [])
    .filter(collection => collection?.featured && collection?.count > 0)
    .slice(0, max)
}

/**
 * 首页书脊展开面板只展示前 N 篇；count 仍保留完整篇数，
 * 于是「进入合集 →」仍然有明确价值。归档合集视图使用未截断的原数据。
 */
export function limitCollectionArticles(
  collections = [],
  limit = HOME_COLLECTION_LIMIT
) {
  const max = Math.max(1, Number(limit) || HOME_COLLECTION_LIMIT)
  return (Array.isArray(collections) ? collections : []).map(collection => ({
    ...collection,
    articles: (collection?.articles || []).slice(0, max)
  }))
}

export function findCollectionIndexByName(collections = [], name = '') {
  const target = normalizeCollectionName(name)
  if (!target) return -1
  const list = Array.isArray(collections) ? collections : []
  return list.findIndex(collection => collection?.name === target)
}

export function archiveCollectionHref(name) {
  const normalized = normalizeCollectionName(name)
  return normalized
    ? `/archive?collection=${encodeURIComponent(normalized)}`
    : '/archive'
}
