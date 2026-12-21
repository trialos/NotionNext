/** 合集文章行的序号与日期格式（首页与归档共用） */

/** 合集日期标签：'2025-11-15' → '25·11·15'，跨年文章也能看出年份 */
export function formatAxisDay(day) {
  const m =
    typeof day === 'string'
      ? day.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
      : null
  if (!m) return ''
  const pad = n => String(n).padStart(2, '0')
  return `${m[1].slice(-2)}·${pad(Number(m[2]))}·${pad(Number(m[3]))}`
}

/** 两位序号：0 → '01' */
export function formatArticleNo(index) {
  const i = Number(index)
  if (!Number.isFinite(i) || i < 0) return '01'
  return String(Math.floor(i) + 1).padStart(2, '0')
}
