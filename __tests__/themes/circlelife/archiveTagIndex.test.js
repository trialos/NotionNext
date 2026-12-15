/**
 * 归档「全部文章」筛选区契约：
 * - 桌面：分类 + 标签统一在左栏；分类为一级，标签为二级。
 * - 手机：合并进一个「筛选」入口，默认收起，切换分类/标签不重置展开态。
 * - 父级状态：展开态只由按钮驱动，分类/标签切换不改。
 */
import fs from 'fs'
import path from 'path'
import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'

import ArchiveIndex from '@/themes/circlelife/components/ArchiveIndex'
import {
  ARCHIVE_ALL,
  buildArchiveFacets
} from '@/themes/circlelife/components/archiveFilter'
import { archiveCollectionsStyle } from '@/themes/circlelife/styles/archiveCollections'

const themeDir = path.resolve(process.cwd(), 'themes/circlelife')
const readThemeFile = (...parts) =>
  fs.readFileSync(path.join(themeDir, ...parts), 'utf8')
const flatCss = css => css.replace(/\s+/g, ' ')

const archivePosts = {
  '2026-10': [
    {
      id: 'p1',
      title: '甲',
      category: '随笔',
      publishDate: 1,
      tagItems: [{ name: '思考' }]
    },
    {
      id: 'p2',
      title: '乙',
      category: '人机协作',
      publishDate: 2,
      tagItems: [{ name: '思考' }, { name: '工具' }]
    }
  ]
}
const facets = buildArchiveFacets(archivePosts)

function ArchiveHarness({ onCategoryChange, onTagChange }) {
  const [activeCategoryKey, setActiveCategoryKey] = React.useState(ARCHIVE_ALL)
  const [activeTagKey, setActiveTagKey] = React.useState(ARCHIVE_ALL)
  const [expanded, setExpanded] = React.useState(false)
  const scope =
    facets.scopes.get(activeCategoryKey) || facets.scopes.get(ARCHIVE_ALL)
  const activeTagName =
    activeTagKey === ARCHIVE_ALL
      ? ''
      : scope?.tags.find(tag => tag.key === activeTagKey)?.name || ''

  return (
    <ArchiveIndex
      facets={facets}
      activeCategoryKey={activeCategoryKey}
      activeTagKey={activeTagKey}
      activeCategoryName=""
      activeTagName={activeTagName}
      expanded={expanded}
      onCategoryChange={key => {
        setActiveCategoryKey(key)
        setActiveTagKey(ARCHIVE_ALL)
        onCategoryChange?.(key)
      }}
      onTagChange={key => {
        setActiveTagKey(key)
        onTagChange?.(key)
      }}
      onToggleExpanded={() => setExpanded(value => !value)}>
      <div>stage</div>
    </ArchiveIndex>
  )
}

describe('circlelife 归档筛选区：分类与标签都进左栏 / 手机筛选入口', () => {
  describe('CSS 契约', () => {
    const flat = flatCss(archiveCollectionsStyle)

    test('桌面左栏里分类与标签都在，且分类用左缘线、标签用下划线', () => {
      expect(flat).toContain('.cl-archive-rail-list')
      expect(flat).toContain('.cl-archive-rail-tags')
      expect(flat).toContain('.cl-archive-cat.is-active { border-left-color: var(--cl-accent)')
      expect(flat).toContain('.cl-archive-filter-tag.is-active .cl-archive-filter-tag-label')
    })

    test('手机端筛选入口默认收起，桌面左栏在 ≤1023px 隐藏', () => {
      expect(flat).toContain('#theme-circlelife .cl-archive-m-filter, #theme-circlelife .cl-archive-coll-m { display: none; }')
      const mobileStart = flat.indexOf('@media (max-width: 1023px)')
      expect(mobileStart).toBeGreaterThan(-1)
      const mobile = flat.slice(mobileStart)
      expect(mobile).toContain('.cl-archive-rail,')
      expect(mobile).toContain('display: none;')
      expect(mobile).toContain('.cl-archive-m-filter,')
    })

    test('手机文章行两行排：日期+标题，分类+标签/合集同一行', () => {
      expect(flat).toContain(
        '.cl-archive-entry { grid-template-columns: 76px 92px minmax(0, 1fr) auto;'
      )
      expect(flat).toContain('.cl-archive-entry-sub { display: contents; }')
      const rowMobile = flat.slice(flat.indexOf('@media (max-width: 767px)'))
      expect(rowMobile).toContain('grid-template-columns: 48px minmax(0, 1fr)')
      expect(rowMobile).toContain(
        '.cl-archive-title-wrap { grid-column: 2 / -1; grid-row: 1; }'
      )
      expect(rowMobile).toContain(
        '.cl-archive-entry-sub { display: flex; flex-wrap: wrap;'
      )
      expect(rowMobile).toContain('grid-column: 2 / -1; grid-row: 2;')
      expect(rowMobile).toContain('gap: 4px 4px;')
      expect(rowMobile).toContain('gap: 3px 4px;')
      expect(rowMobile).toContain('.cl-archive-tag { font-size: 9.5px; }')
      expect(rowMobile).toContain(
        '.cl-archive-collection-chip { order: -1; padding-left: 6px; font-size: 11px; }'
      )
    })

    test('旧 CategoryTrack / 标签窄条类名不再作为结构类使用', () => {
      const source = readThemeFile('components/ArchiveIndex.js')
      expect(source).not.toContain('CategoryTrack')
      expect(source).not.toContain('cl-archive-tagindex')
      expect(source).not.toContain('cl-archive-tagbar')
    })
  })

  describe('父级状态契约', () => {
    const source = readThemeFile('index.js')

    test('展开态初值 false，且只由按钮驱动', () => {
      expect(source).toContain(
        'const [tagIndexExpanded, setTagIndexExpanded] = useState(false)'
      )
      const occurrences = source.split('setTagIndexExpanded').length - 1
      expect(occurrences).toBe(2)
      expect(source).not.toContain('setTagIndexExpanded(true)')
      expect(source).not.toContain('setTagIndexExpanded(key')
    })

    test('筛选区继续收到 expanded / onToggleExpanded', () => {
      expect(source).toContain('expanded={tagIndexExpanded}')
      expect(source).toContain('onToggleExpanded={() => setTagIndexExpanded(')
    })
  })

  describe('组件渲染', () => {
    test('默认收起；点筛选栏才展开，切分类/标签不重置', () => {
      const onCategoryChange = jest.fn()
      const onTagChange = jest.fn()
      render(
        <ArchiveHarness
          onCategoryChange={onCategoryChange}
          onTagChange={onTagChange}
        />
      )
      const filterBar = screen.getByRole('button', { name: /筛选/ })
      expect(filterBar).toHaveAttribute('aria-expanded', 'false')
      fireEvent.click(filterBar)
      expect(filterBar).toHaveAttribute('aria-expanded', 'true')
      fireEvent.click(screen.getAllByRole('button', { name: /随笔/ })[0])
      expect(onCategoryChange).toHaveBeenCalled()
      expect(filterBar).toHaveAttribute('aria-expanded', 'true')
      fireEvent.click(screen.getAllByRole('button', { name: /#思考/ })[0])
      expect(onTagChange).toHaveBeenCalled()
      expect(filterBar).toHaveAttribute('aria-expanded', 'true')
    })

    test('桌面与手机都渲染同一组分类/标签，且全部项置顶', () => {
      const { container } = render(<ArchiveHarness />)
      expect(container.querySelectorAll('.cl-archive-rail .cl-archive-cat').length).toBe(3)
      expect(container.querySelectorAll('.cl-archive-m-filterpanel .cl-archive-cat').length).toBe(3)
      const allTag = container.querySelector('.cl-archive-rail-tags .cl-archive-filter-tag.is-all')
      expect(allTag).not.toBeNull()
      expect(allTag.textContent).toContain('全部标签')
      const tag = screen.getAllByRole('button', { name: /#思考/ })[0]
      expect(tag.querySelector('.cl-archive-filter-tag-count')).not.toBeNull()
    })

    test('菜单打开时焦点从筛选栏移到面板第一个按钮；收起时回到筛选栏', () => {
      render(<ArchiveHarness />)
      const bar = screen.getByRole('button', { name: /筛选/ })
      bar.focus()
      fireEvent.click(bar)
      const panelButton = document.querySelector('.cl-archive-m-filterpanel button')
      expect(document.activeElement).toBe(panelButton)
      panelButton.focus()
      fireEvent.click(bar)
      expect(document.activeElement).toBe(bar)
    })

    test('载入时不抢焦点', () => {
      render(<ArchiveHarness />)
      expect(document.activeElement).toBe(document.body)
    })
  })
})
