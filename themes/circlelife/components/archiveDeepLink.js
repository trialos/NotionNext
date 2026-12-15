import { ARCHIVE_ALL } from './archiveFilter'

/**
 * 归档深链：/archive?category=<名字>&tag=<名字> 或 /archive?collection=<合集名>
 * 只做「名字 ↔ facets key / query」的纯映射，筛选事实仍由 LayoutArchive 的 state 承担。
 * collection 是可选的视图参数；存在且能匹配归档合集时，分类 / 标签会让位。
 */

function readName(value) {
  return typeof value === 'string' ? value.trim() : ''
}

export function readArchiveQuery(query) {
  const collectionName = readName(query?.collection)
  return {
    categoryName: readName(query?.category),
    tagName: readName(query?.tag),
    ...(collectionName ? { collectionName } : {})
  }
}

export function resolveArchiveKeys(facets, { categoryName, tagName } = {}) {
  const categoryKey = categoryName
    ? facets?.categories?.find(item => item.name === categoryName)?.key ||
      ARCHIVE_ALL
    : ARCHIVE_ALL
  const tagKey = tagName
    ? facets?.scopes
        ?.get(categoryKey)
        ?.tags?.find(item => item.name === tagName)?.key || ARCHIVE_ALL
    : ARCHIVE_ALL
  return { categoryKey, tagKey }
}

export function buildArchiveQuery(facets, categoryKey, tagKey, collectionName = '') {
  const categoryName =
    categoryKey === ARCHIVE_ALL
      ? ''
      : facets?.categories?.find(item => item.key === categoryKey)?.name || ''
  const tagName =
    tagKey === ARCHIVE_ALL
      ? ''
      : facets?.scopes
          ?.get(categoryKey)
          ?.tags?.find(item => item.key === tagKey)?.name || ''
  const query = {}
  const collection = readName(collectionName)
  if (collection) {
    query.collection = collection
    return query
  }
  if (categoryName) query.category = categoryName
  if (tagName) query.tag = tagName
  return query
}

/**
 * 一次解析 URL：得到筛选 key，并把无法识别的参数标出来（交给调用方静默清理）。
 * 无效分类/标签会回落 ARCHIVE_ALL，避免地址、筛选与状态条三者不一致。
 */
export function resolveArchiveSelection(facets, query, collections = []) {
  const { categoryName, tagName, collectionName = '' } = readArchiveQuery(query)
  const matchedCollection = collectionName
    ? (Array.isArray(collections) ? collections : []).find(
        item => item?.name === collectionName
      )?.name || ''
    : ''
  const keys = matchedCollection
    ? { categoryKey: ARCHIVE_ALL, tagKey: ARCHIVE_ALL }
    : resolveArchiveKeys(facets, { categoryName, tagName })
  const { categoryKey, tagKey } = keys
  const cleaned = buildArchiveQuery(facets, categoryKey, tagKey, matchedCollection)
  const needsCleanup =
    (categoryName !== '' && cleaned.category !== categoryName) ||
    (tagName !== '' && cleaned.tag !== tagName) ||
    (collectionName !== '' && matchedCollection === '')
  return {
    categoryKey,
    tagKey,
    ...(matchedCollection ? { collectionName: matchedCollection } : {}),
    cleaned,
    needsCleanup
  }
}
