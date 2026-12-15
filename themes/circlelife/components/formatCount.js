/** 列表计数统一补零到两位：0 → 00，6 → 06，30 → 30 */
export function formatCount(count) {
  return String(count || 0).padStart(2, '0')
}
