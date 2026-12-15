/** 首页「文章合集」查询参数纯函数（便于单测） */

export function readCollectionParam(query) {
  const raw = query?.collection
  const value = Array.isArray(raw) ? raw[0] : raw
  return typeof value === 'string' ? value.trim() : ''
}

export function withCollectionQuery(query, name) {
  const next = { ...(query || {}) }
  const normalized = typeof name === 'string' ? name.trim() : ''
  if (normalized) {
    next.collection = normalized
  } else {
    delete next.collection
  }
  return next
}
