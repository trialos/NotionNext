import { useEffect, useRef } from 'react'
import { ARCHIVE_ALL } from './archiveFilter'
import { formatCount } from './formatCount'

const FILTER_PANEL_ID = 'archive-filter-panel'

function CategoryButton({ label, count, selected, onClick }) {
  return (
    <button
      type='button'
      className={`cl-archive-cat${selected ? ' is-active' : ''}`}
      aria-pressed={selected}
      onClick={onClick}
    >
      <span className='cl-archive-cat-label'>{label}</span>
      <span className='cl-archive-cat-count' aria-hidden='true'>
        {formatCount(count)}
      </span>
    </button>
  )
}

function TagButton({ label, count, selected, all = false, onClick }) {
  return (
    <button
      type='button'
      className={`cl-archive-filter-tag${all ? ' is-all' : ''}${selected ? ' is-active' : ''}`}
      aria-pressed={selected}
      aria-label={`${label}，${count} 篇`}
      onClick={onClick}
    >
      <span className='cl-archive-tag-label'>{label}</span>
      <span className='cl-archive-filter-tag-count' aria-hidden='true'>
        {formatCount(count)}
      </span>
    </button>
  )
}

/**
 * 归档「全部文章」筛选区：
 * - 桌面：分类与标签都在左栏；分类一级左缘朱砂线，标签二级仅下划线。
 * - 手机：统一收进「筛选」入口，展开后上方分类、下方紧凑标签；默认收起。
 * 分类注记（select description）放在主栏文章列表上方，仅具体分类显示。
 */
export default function ArchiveIndex({
  facets,
  activeCategoryKey,
  activeTagKey,
  activeCategoryName = '',
  activeCategoryNote = '',
  activeTagName = '',
  expanded = false,
  onCategoryChange,
  onTagChange,
  onToggleExpanded,
  children
}) {
  const isAllCategory = activeCategoryKey === ARCHIVE_ALL
  const scope =
    facets.scopes.get(activeCategoryKey) || facets.scopes.get(ARCHIVE_ALL)
  const tags = scope?.tags || []
  const allRowLabel = isAllCategory
    ? '全部标签'
    : `全部「${activeCategoryName || '未分类'}」文章`
  const barValue = activeTagName
    ? `#${activeTagName}`
    : !isAllCategory
      ? activeCategoryName || '未分类'
      : '未筛选'

  const barRef = useRef(null)
  const panelRef = useRef(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const active = document.activeElement
    const focusInPanel = panelRef.current?.contains(active)
    const focusInBar = barRef.current?.contains(active)
    if (!focusInPanel && !focusInBar) return
    if (!expanded && focusInPanel) {
      barRef.current?.focus({ preventScroll: true })
    } else if (expanded && focusInBar) {
      panelRef.current?.querySelector('button')?.focus({ preventScroll: true })
    }
  }, [expanded])

  const categories = facets.categories.map(category => ({
    key: category.key,
    label: category.key === ARCHIVE_ALL ? '全部' : category.name || '未分类',
    count: category.count
  }))

  const tagRows = [
    <TagButton
      key='all'
      all
      label={allRowLabel}
      count={scope?.postCount || 0}
      selected={activeTagKey === ARCHIVE_ALL}
      onClick={() => onTagChange(ARCHIVE_ALL)}
    />,
    ...tags.map(tag => (
      <TagButton
        key={tag.key}
        label={`#${tag.name}`}
        count={tag.count}
        selected={activeTagKey === tag.key}
        onClick={() => onTagChange(tag.key)}
      />
    ))
  ]

  return (
    <div className='cl-archive-body'>
      <aside className='cl-archive-rail' aria-label='归档筛选'>
        <div className='cl-archive-rail-title'>分类</div>
        <div className='cl-archive-rail-list' role='group' aria-label='按分类筛选'>
          {categories.map(category => (
            <CategoryButton
              key={category.key}
              label={category.label}
              count={category.count}
              selected={category.key === activeCategoryKey}
              onClick={() => onCategoryChange(category.key)}
            />
          ))}
        </div>
        <div className='cl-archive-rail-divider' />
        <div className='cl-archive-rail-title'>标签索引</div>
        <div className='cl-archive-rail-tags' role='group' aria-label='按标签筛选'>
          {tagRows}
          {tags.length === 0 ? (
            <p className='cl-archive-taghint'>该分类下暂无标签</p>
          ) : null}
        </div>
      </aside>

      <div className='cl-archive-m-filter'>
        <button
          ref={barRef}
          type='button'
          className='cl-archive-m-filterbar'
          aria-expanded={expanded}
          aria-controls={FILTER_PANEL_ID}
          onClick={onToggleExpanded}
        >
          <span className='cl-archive-m-filterbar-label'>筛选</span>
          <span className='cl-archive-m-filterbar-value'>{barValue}</span>
          <span className='cl-archive-m-filterbar-action'>
            {expanded ? '收起' : '展开'}
          </span>
        </button>
        <div
          ref={panelRef}
          id={FILTER_PANEL_ID}
          className='cl-archive-m-filterpanel'
          hidden={!expanded}
        >
          <div className='cl-archive-m-filtergroup'>
            <span className='cl-archive-m-filtergroup-title'>分类</span>
            <div className='cl-archive-m-catlist' role='group' aria-label='按分类筛选'>
              {categories.map(category => (
                <CategoryButton
                  key={category.key}
                  label={category.label}
                  count={category.count}
                  selected={category.key === activeCategoryKey}
                  onClick={() => onCategoryChange(category.key)}
                />
              ))}
            </div>
          </div>
          <div className='cl-archive-m-filtergroup'>
            <span className='cl-archive-m-filtergroup-title'>标签</span>
            <div className='cl-archive-m-tagwrap' role='group' aria-label='按标签筛选'>
              {tagRows}
              {tags.length === 0 ? (
                <p className='cl-archive-taghint'>该分类下暂无标签</p>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className='cl-archive-main'>
        {activeCategoryNote ? (
          <p className='cl-archive-note'>{activeCategoryNote}</p>
        ) : null}
        {children}
      </div>
    </div>
  )
}
