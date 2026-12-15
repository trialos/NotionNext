/**
 * 归档筛选区契约测试
 *
 * 旧分类轨道组件与样式已退役；归档筛选样式收敛在 archiveCollections.js，
 * 计数工具独立在 components/formatCount.js。
 */
import fs from 'fs'
import path from 'path'

const themeDir = path.resolve(process.cwd(), 'themes/circlelife')

const { archiveStyle } = require('../../../themes/circlelife/styles/archive')
const { archiveCollectionsStyle } = require('../../../themes/circlelife/styles/archiveCollections')
const { formatCount } = require('../../../themes/circlelife/components/formatCount')

const readThemeFile = (...parts) =>
  fs.readFileSync(path.join(themeDir, ...parts), 'utf8')

describe('circlelife 归档筛选', () => {
  test('筛选样式收敛在 archiveCollections.js', () => {
    expect(typeof archiveCollectionsStyle).toBe('string')
    expect(archiveCollectionsStyle).toContain('.cl-archive-rail-list')
    expect(archiveCollectionsStyle).toContain('.cl-archive-cat')
    expect(archiveCollectionsStyle).toContain('.cl-archive-cat-count')
    expect(archiveCollectionsStyle).toContain('.cl-archive-rail-tags')
    expect(archiveCollectionsStyle).toContain('.cl-archive-filter-tag')
    expect(archiveCollectionsStyle).toContain('.cl-archive-filter-tag-count')
  })

  test('分类左缘朱砂线与标签下划线由 is-active 驱动', () => {
    expect(archiveCollectionsStyle).toContain(
      '#theme-circlelife .cl-archive-cat.is-active'
    )
    expect(archiveCollectionsStyle).toContain('border-left-color: var(--cl-accent)')
    expect(archiveCollectionsStyle).toContain(
      '.cl-archive-filter-tag.is-active .cl-archive-filter-tag-label'
    )
    expect(archiveCollectionsStyle).toContain('border-bottom: 1px solid var(--cl-accent)')
  })

  test('归档筛选复用独立 formatCount，计数补零到两位', () => {
    const archiveIndex = readThemeFile('components', 'ArchiveIndex.js')
    expect(archiveIndex).toContain("import { formatCount } from './formatCount'")
    expect(archiveIndex).toContain('<CategoryButton')
    expect(archiveIndex).not.toContain('<FilterTrack')
    expect(formatCount(0)).toBe('00')
    expect(formatCount(6)).toBe('06')
    expect(formatCount(30)).toBe('30')
    expect(formatCount(null)).toBe('00')
  })

  test('旧分类轨道组件与样式已删除', () => {
    expect(() => readThemeFile('components', 'FilterTrack.js')).toThrow()
    expect(() => readThemeFile('styles', 'filterTrack.js')).toThrow()
    const themeStyle = readThemeFile('style.js')
    expect(themeStyle).not.toContain('filterTrackStyle')
    expect(themeStyle).not.toContain('styles/filterTrack')
  })

  test('archive.js 不再保留旧筛选区结构样式', () => {
    expect(archiveStyle).not.toContain('cl-archive-cats')
    expect(archiveStyle).not.toContain('cl-archive-cat__count')
    expect(archiveStyle).not.toContain('--cl-archive-underline')
    expect(archiveStyle).not.toContain('cl-archive-tagindex')
    expect(archiveStyle).not.toContain('cl-archive-tagcloud')
    expect(archiveStyle).not.toContain('cl-archive-chip')
    expect(archiveStyle).not.toContain('cl-archive-tagbar')
    expect(archiveStyle).not.toContain('is-expanded')
  })
})
