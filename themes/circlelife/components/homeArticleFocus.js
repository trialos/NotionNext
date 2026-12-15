/** 合集文章行的序号与日期格式（首页与归档共用） */

/** 轴上的日期标签：'2026-10-9' → '10·09' */
export function formatAxisDay(day) {
  const m =
    typeof day === 'string'
      ? day.trim().match(/^\d{4}-(\d{1,2})-(\d{1,2})$/)
      : null
  if (!m) return ''
  const pad = n => String(n).padStart(2, '0')
  return `${pad(Number(m[1]))}·${pad(Number(m[2]))}`
}

/** 两位序号：0 → '01' */
export function formatArticleNo(index) {
  const i = Number(index)
  if (!Number.isFinite(i) || i < 0) return '01'
  return String(Math.floor(i) + 1).padStart(2, '0')
}
