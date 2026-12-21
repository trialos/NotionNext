import React from 'react'
import { fireEvent, render, within } from '@testing-library/react'

jest.mock('next/link', () => {
  const ReactModule = require('react')
  return {
    __esModule: true,
    default: ({ href, className, children }) =>
      ReactModule.createElement(
        'a',
        {
          href: typeof href === 'string' ? href : href?.pathname,
          className
        },
        children
      )
  }
})

const mockReplace = jest.fn()
let mockRouter

jest.mock('next/router', () => ({
  useRouter: () => mockRouter
}))

import HomeCollections from '@/themes/circlelife/components/HomeCollections'
import ArchiveCollections from '@/themes/circlelife/components/ArchiveCollections'
import { limitCollectionArticles } from '@/themes/circlelife/components/collectionData'
import { formatAxisDay } from '@/themes/circlelife/components/homeArticleFocus'
import { homeCollectionsStyle } from '@/themes/circlelife/styles/homeCollections'
import { archiveCollectionsStyle } from '@/themes/circlelife/styles/archiveCollections'

const makeArticle = (collection, index) => ({
  id: `${collection}-${index}`,
  title: `${collection} 文章 ${index + 1}`,
  href: `/p/${encodeURIComponent(collection)}-${index}`,
  publishDay: `2026-10-${String(index + 1).padStart(2, '0')}`,
  publishDate: 1760000000000 + index
})

const makeCollection = (name, size = 2) => ({
  name,
  intro: `${name} 序言`,
  count: size,
  featured: true,
  articles: Array.from({ length: size }, (_, index) =>
    makeArticle(name, index)
  )
})

const homeCollections = [
  makeCollection('从记忆中洞察', 5),
  makeCollection('关于成瘾', 2),
  makeCollection('我是谁？', 2)
]

const sixCollections = [
  '合集甲',
  '合集乙',
  '合集丙',
  '合集丁',
  '合集戊',
  '合集己'
].map(name => makeCollection(name, 2))

const collectionHref = name =>
  `/archive?collection=${encodeURIComponent(name)}`

const replaceCall = name => [
  { pathname: '/', query: name ? { collection: name } : {} },
  undefined,
  { shallow: true, scroll: false }
]

describe('首页文章合集书脊架', () => {
  beforeEach(() => {
    mockReplace.mockReset()
    mockReplace.mockImplementation(next => {
      mockRouter = { ...mockRouter, query: next.query }
    })
    mockRouter = { pathname: '/', query: {}, isReady: true, replace: mockReplace }
    window.history.pushState({}, '', '/')
  })

  test('只展示每本前 4 篇，但保留完整篇数与进入合集链接', () => {
    const { container } = render(
      <HomeCollections collections={limitCollectionArticles(homeCollections)} />
    )
    const desktop = container.querySelector('.cl-home-collections')
    const firstBook = desktop.querySelector('.cl-home-collection')

    expect(firstBook.querySelectorAll('.cl-home-collection-row')).toHaveLength(4)
    expect(within(firstBook).getByText('5 篇')).toBeTruthy()
    expect(within(firstBook).getByText('从记忆中洞察 文章 4')).toBeTruthy()
    expect(
      within(firstBook).getByRole('link', { name: '进入合集 →' })
    ).toHaveAttribute('href', collectionHref('从记忆中洞察'))
    expect(
      within(desktop).getByRole('link', { name: '全部文章合集 →' })
    ).toHaveAttribute('href', collectionHref('从记忆中洞察'))
  })

  test('悬停、聚焦与点击都会把激活合集写进 URL', () => {
    const { container } = render(<HomeCollections collections={homeCollections} />)
    const desktop = container.querySelector('.cl-home-collections')

    fireEvent.mouseEnter(desktop.querySelectorAll('.cl-home-collection')[1])
    expect(mockReplace).toHaveBeenLastCalledWith(
      ...replaceCall('关于成瘾')
    )
    expect(desktop.querySelectorAll('.cl-home-collection')[1]).toHaveClass(
      'is-active'
    )

    fireEvent.focus(desktop.querySelectorAll('.cl-home-collection-tab')[2])
    expect(mockReplace).toHaveBeenLastCalledWith(...replaceCall('我是谁？'))

    fireEvent.click(desktop.querySelectorAll('.cl-home-collection-tab')[0])
    expect(mockReplace).toHaveBeenLastCalledWith(
      ...replaceCall('从记忆中洞察')
    )
  })

  test('手机点击展开，再点同一本收起并清掉 collection 参数', () => {
    const { container } = render(<HomeCollections collections={homeCollections} />)
    const mobile = container.querySelector('.cl-home-collections-m')
    const tab = mobile.querySelector('.cl-home-collection-m-tab')

    expect(tab).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(tab)
    expect(tab).toHaveAttribute('aria-expanded', 'true')
    expect(mockReplace).toHaveBeenLastCalledWith(
      ...replaceCall('从记忆中洞察')
    )

    mockReplace.mockClear()
    fireEvent.click(tab)
    expect(tab).toHaveAttribute('aria-expanded', 'false')
    expect(mockReplace).toHaveBeenLastCalledWith(...replaceCall(''))
  })

  test('URL 里的有效合集在两端同时激活，无效值回退并清理', () => {
    mockRouter.query = { collection: '关于成瘾' }
    const valid = render(<HomeCollections collections={homeCollections} />)
    expect(
      valid.container.querySelectorAll('.cl-home-collection')[1]
    ).toHaveClass('is-active')
    expect(
      valid.container.querySelectorAll('.cl-home-collection-m-tab')[1]
    ).toHaveAttribute('aria-expanded', 'true')
    expect(mockReplace).not.toHaveBeenCalled()

    mockReplace.mockClear()
    mockRouter.query = { collection: '不存在的合集' }
    render(<HomeCollections collections={homeCollections} />)
    expect(mockReplace).toHaveBeenCalledTimes(1)
    expect(mockReplace).toHaveBeenLastCalledWith(...replaceCall(''))
  })

  test('没有合集时不渲染空壳', () => {
    const { container } = render(<HomeCollections collections={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})

describe('归档文章合集书架', () => {
  test('PC 一架上 4 本，翻页选中下一页首本；手机一页 4 本且不改 URL', () => {
    const onSelect = jest.fn()
    const { container } = render(
      <ArchiveCollections
        collections={sixCollections}
        activeName=''
        onSelect={onSelect}
      />
    )

    expect(container.querySelectorAll('.cl-archive-coll-book')).toHaveLength(4)
    expect(container.querySelectorAll('.cl-archive-coll-m-item')).toHaveLength(4)
    expect(
      within(
        container.querySelector('.cl-archive-coll-pager')
      ).getByText('01 / 02')
    ).toBeTruthy()

    fireEvent.click(within(container).getByRole('button', { name: '下一架' }))
    expect(onSelect).toHaveBeenCalledWith('合集戊', { replace: true })
    expect(container.querySelectorAll('.cl-archive-coll-book')).toHaveLength(2)
    expect(
      within(container.querySelector('.cl-archive-coll-shelf')).getByText(
        '合集己'
      )
    ).toBeTruthy()

    onSelect.mockClear()
    fireEvent.click(within(container).getByRole('button', { name: '下一页' }))
    expect(onSelect).not.toHaveBeenCalled()
    expect(container.querySelectorAll('.cl-archive-coll-m-item')).toHaveLength(2)
  })

  test('URL 指定的合集在第二页时自动翻到对应书架', () => {
    const { container } = render(
      <ArchiveCollections collections={sixCollections} activeName='合集戊' />
    )
    const shelf = container.querySelector('.cl-archive-coll-shelf')
    expect(shelf.querySelectorAll('.cl-archive-coll-book')).toHaveLength(2)
    expect(within(shelf).getByText('合集戊')).toBeTruthy()
    expect(
      container.querySelector('.cl-archive-coll-m-item.is-active')
    ).toBeTruthy()
  })

  test('手机再次点击已展开合集只收起，不重复触发选择', () => {
    const onSelect = jest.fn()
    const { container } = render(
      <ArchiveCollections
        collections={sixCollections}
        activeName='合集甲'
        onSelect={onSelect}
      />
    )
    const tab = container.querySelector('.cl-archive-coll-m-tab')

    expect(tab).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(tab)
    expect(tab).toHaveAttribute('aria-expanded', 'false')
    expect(onSelect).not.toHaveBeenCalled()

    fireEvent.click(tab)
    expect(tab).toHaveAttribute('aria-expanded', 'true')
    expect(onSelect).toHaveBeenCalledWith('合集甲')
  })
})

describe('手机合集文章序号层级', () => {
  test('首页与归档的文章行序号相对合集序号缩进', () => {
    const home = homeCollectionsStyle.replace(/\s+/g, ' ')
    const archive = archiveCollectionsStyle.replace(/\s+/g, ' ')

    expect(home).toContain('.cl-home-collection-m-row {')
    expect(home).toContain('padding: 8px 0 8px 22px;')
    expect(archive).toContain('.cl-archive-coll-m-row {')
    expect(archive).toContain('padding: 8px 0 8px 22px;')
  })
})

describe('合集日期年份', () => {
  test('日期带两位年份，月日仍补零', () => {
    expect(formatAxisDay('2025-11-15')).toBe('25·11·15')
    expect(formatAxisDay('2026-1-5')).toBe('26·01·05')
    expect(formatAxisDay('')).toBe('')
    expect(formatAxisDay('invalid')).toBe('')
  })
})
