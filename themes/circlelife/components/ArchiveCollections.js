import SmartLink from '@/components/SmartLink'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { findCollectionIndexByName } from './collectionData'
import { formatArticleNo, formatAxisDay } from './homeArticleFocus'

const PAGE_SIZE = 4

function chunk(list, size) {
  const rows = []
  for (let i = 0; i < list.length; i += size) {
    rows.push(list.slice(i, i + size))
  }
  return rows.length ? rows : [[]]
}

/**
 * 归档「文章合集」：PC 一次一架（4 本），书脊点击原地展开；
 * 手机一次一页（4 本）竖向手风琴，点击展开/收起。
 * 具体选中的合集由 URL ?collection=<名字> 决定，本组件只管架内分页与视觉。
 */
export default function ArchiveCollections({
  collections = [],
  activeName = '',
  onSelect
}) {
  const list = useMemo(
    () => (Array.isArray(collections) ? collections.filter(c => c?.name) : []),
    [collections]
  )
  const listKey = useMemo(() => list.map(c => c.name).join('|'), [list])
  const rows = useMemo(() => chunk(list, PAGE_SIZE), [list, listKey])
  const activeIndex = findCollectionIndexByName(list, activeName)
  const [shelfPage, setShelfPage] = useState(0)
  const [mobilePage, setMobilePage] = useState(0)
  const [mobileCollapsed, setMobileCollapsed] = useState(false)

  useEffect(() => {
    if (activeIndex >= 0) {
      const page = Math.floor(activeIndex / PAGE_SIZE)
      setShelfPage(page)
      setMobilePage(page)
      setMobileCollapsed(false)
    } else {
      setShelfPage(0)
      setMobilePage(0)
      setMobileCollapsed(true)
    }
  }, [activeIndex, listKey])

  const safeShelfPage = Math.min(shelfPage, rows.length - 1)
  const safeMobilePage = Math.min(mobilePage, rows.length - 1)
  const visibleShelf = rows[safeShelfPage] || []
  const visibleMobile = rows[safeMobilePage] || []

  const goToShelfPage = useCallback(
    next => {
      const clamped = Math.min(Math.max(next, 0), rows.length - 1)
      if (clamped === shelfPage) return
      setShelfPage(clamped)
      const first = rows[clamped]?.[0]
      if (first) onSelect?.(first.name, { replace: true })
    },
    [rows, shelfPage, onSelect]
  )

  const goToMobilePage = useCallback(
    next => {
      const clamped = Math.min(Math.max(next, 0), rows.length - 1)
      if (clamped === mobilePage) return
      setMobilePage(clamped)
      setMobileCollapsed(true)
    },
    [rows.length, mobilePage]
  )

  const toggleMobile = useCallback(
    index => {
      const target = list[index]
      if (!target) return
      if (!mobileCollapsed && activeName === target.name) {
        setMobileCollapsed(true)
        return
      }
      setMobileCollapsed(false)
      onSelect?.(target.name)
    },
    [list, mobileCollapsed, activeName, onSelect]
  )

  const articleList = (collection, mobile = false) =>
    collection.articles.map((article, index) => (
      <SmartLink
        key={article.id || article.href || index}
        href={article.href}
        className={
          mobile
            ? 'cl-archive-coll-m-row'
            : 'cl-archive-coll-row'
        }
      >
        <span
          className={
            mobile
              ? 'cl-archive-coll-m-row-no'
              : 'cl-archive-coll-row-no'
          }
        >
          {formatArticleNo(index)}
        </span>
        <span
          className={
            mobile
              ? 'cl-archive-coll-m-row-title'
              : 'cl-archive-coll-row-title'
          }
        >
          {article.title}
        </span>
        <span
          className={
            mobile
              ? 'cl-archive-coll-m-row-date'
              : 'cl-archive-coll-row-date'
          }
        >
          {formatAxisDay(article.publishDay)}
        </span>
      </SmartLink>
    ))

  return (
    <>
      {/* PC：一次一架，点击书脊展开 */}
      <section className='cl-archive-coll-shelf' aria-label='文章合集书架'>
        {visibleShelf.map(collection => {
          const active = collection.name === activeName
          return (
            <article
              key={collection.name}
              className={`cl-archive-coll-book${active ? ' is-active' : ''}`}
            >
              <button
                type='button'
                className='cl-archive-coll-spine'
                aria-expanded={active}
                aria-label={`${collection.name}，${collection.count} 篇`}
                onClick={() => onSelect?.(collection.name)}
              >
                <span className='cl-archive-coll-spine-no'>
                  {formatArticleNo(list.indexOf(collection))}
                </span>
                <span className='cl-archive-coll-spine-title'>
                  {collection.name}
                </span>
                <span className='cl-archive-coll-spine-meta'>
                  {collection.count} 篇
                </span>
              </button>
              <div className='cl-archive-coll-detail'>
                {collection.intro ? (
                  <p className='cl-archive-coll-intro'>{collection.intro}</p>
                ) : null}
                <div className='cl-archive-coll-list'>
                  {articleList(collection)}
                </div>
              </div>
            </article>
          )
        })}
      </section>
      {rows.length > 1 ? (
        <nav className='cl-archive-coll-pager' aria-label='合集书架翻页'>
          <button
            type='button'
            onClick={() => goToShelfPage(safeShelfPage - 1)}
            disabled={safeShelfPage === 0}
            aria-label='上一架'
          >
            ‹
          </button>
          <span aria-live='polite'>
            {formatArticleNo(safeShelfPage)} / {formatArticleNo(rows.length - 1)}
          </span>
          <button
            type='button'
            onClick={() => goToShelfPage(safeShelfPage + 1)}
            disabled={safeShelfPage === rows.length - 1}
            aria-label='下一架'
          >
            ›
          </button>
        </nav>
      ) : null}

      {/* 手机：一页 4 本，竖向手风琴 */}
      <section className='cl-archive-coll-m' aria-label='文章合集'>
        <div className='cl-archive-coll-m-list'>
          {visibleMobile.map(collection => {
            const index = list.indexOf(collection)
            const active = collection.name === activeName && !mobileCollapsed
            return (
              <article
                key={collection.name}
                className={`cl-archive-coll-m-item${active ? ' is-active' : ''}`}
              >
                <button
                  type='button'
                  className='cl-archive-coll-m-tab'
                  aria-expanded={active}
                  aria-label={`${collection.name}，${collection.count} 篇`}
                  onClick={() => toggleMobile(index)}
                >
                  <span className='cl-archive-coll-m-top'>
                    <span className='cl-archive-coll-spine-no'>
                      {formatArticleNo(index)}
                    </span>
                    <span className='cl-archive-coll-m-title'>
                      {collection.name}
                    </span>
                    <span className='cl-archive-coll-m-meta'>
                      {collection.count} 篇
                    </span>
                  </span>
                  {collection.intro ? (
                    <span className='cl-archive-coll-m-intro'>
                      {collection.intro}
                    </span>
                  ) : null}
                </button>
                <div className='cl-archive-coll-m-panel'>
                  {articleList(collection, true)}
                </div>
              </article>
            )
          })}
        </div>
        {rows.length > 1 ? (
          <nav className='cl-archive-coll-m-pager' aria-label='文章合集翻页'>
            <button
              type='button'
              onClick={() => goToMobilePage(safeMobilePage - 1)}
              disabled={safeMobilePage === 0}
              aria-label='上一页'
            >
              ‹
            </button>
            <span aria-live='polite'>
              {formatArticleNo(safeMobilePage)} / {formatArticleNo(rows.length - 1)}
            </span>
            <button
              type='button'
              onClick={() => goToMobilePage(safeMobilePage + 1)}
              disabled={safeMobilePage === rows.length - 1}
              aria-label='下一页'
            >
              ›
            </button>
          </nav>
        ) : null}
      </section>
    </>
  )
}
