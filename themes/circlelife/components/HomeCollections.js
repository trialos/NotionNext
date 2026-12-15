import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  archiveCollectionHref,
  findCollectionIndexByName
} from './collectionData'
import { readCollectionParam, withCollectionQuery } from './homeCollectionUrl'
import { formatArticleNo, formatAxisDay } from './homeArticleFocus'

/**
 * 首页「文章合集」书脊架（桌面 >1023px 悬停/点击展开；手机 ≤1023px 竖向手风琴）
 *
 * 状态与返回：
 * - 首页合集激活态写入 `/?collection=<合集名>`（浅路由 replace，不新增历史）
 * - URL 是初始状态的唯一来源；桌面悬停/聚焦/点击与手机点击都会同步
 * - 手机默认全部收起；只有 URL 带有效合集参数时才展开对应合集
 * - 从文章返回由现有 ListScrollMemory / ArticleBack 记录完整 URL 与滚动位置
 */

function HomeCollectionDesktop({ collections, activeIndex, allHref, onSelect }) {
  return (
    <section className='cl-home-collections' aria-label='文章合集'>
      <div className='cl-home-collections-top'>
        <p className='cl-home-collections-kicker'>文章合集</p>
        <SmartLink href={allHref} className='cl-home-collections-all'>
          全部文章合集 →
        </SmartLink>
      </div>
      <div className='cl-home-collections-shelf'>
        {collections.map((collection, index) => {
          const active = index === activeIndex
          return (
            <article
              key={collection.name}
              className={`cl-home-collection${active ? ' is-active' : ''}`}
              onMouseEnter={() => onSelect(index)}
            >
              <button
                type='button'
                className='cl-home-collection-tab'
                aria-expanded={active}
                aria-label={`${collection.name}，${collection.count} 篇`}
                onFocus={() => onSelect(index)}
                onClick={() => onSelect(index)}
              >
                <span className='cl-home-collection-index'>
                  {formatArticleNo(index)}
                </span>
                <span className='cl-home-collection-title'>
                  {collection.name}
                </span>
                <span className='cl-home-collection-meta'>
                  {collection.count} 篇
                </span>
              </button>
              <div className='cl-home-collection-panel'>
                {collection.intro ? (
                  <p className='cl-home-collection-intro'>{collection.intro}</p>
                ) : null}
                <div className='cl-home-collection-list'>
                  {collection.articles.map((article, articleIndex) => (
                    <SmartLink
                      key={article.id || article.href || articleIndex}
                      href={article.href}
                      className='cl-home-collection-row'
                    >
                      <span className='cl-home-collection-row-no'>
                        {formatArticleNo(articleIndex)}
                      </span>
                      <span className='cl-home-collection-row-title'>
                        {article.title}
                      </span>
                      <span className='cl-home-collection-row-date'>
                        {formatAxisDay(article.publishDay)}
                      </span>
                    </SmartLink>
                  ))}
                </div>
                <SmartLink
                  href={archiveCollectionHref(collection.name)}
                  className='cl-home-collection-cta'
                >
                  进入合集 →
                </SmartLink>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function HomeCollectionMobile({ collections, activeIndex, allHref, onToggle }) {
  return (
    <section className='cl-home-collections-m' aria-label='文章合集'>
      <div className='cl-home-collections-top'>
        <p className='cl-home-collections-kicker'>文章合集</p>
        <SmartLink href={allHref} className='cl-home-collections-all'>
          全部文章合集 →
        </SmartLink>
      </div>
      <div className='cl-home-collections-m-list'>
        {collections.map((collection, index) => {
          const active = index === activeIndex
          return (
            <article
              key={collection.name}
              className={`cl-home-collection-m-item${active ? ' is-active' : ''}`}
            >
              <button
                type='button'
                className='cl-home-collection-m-tab'
                aria-expanded={active}
                aria-label={`${collection.name}，${collection.count} 篇`}
                onClick={() => onToggle(index)}
              >
                <span className='cl-home-collection-m-top'>
                  <span className='cl-home-collection-index'>
                    {formatArticleNo(index)}
                  </span>
                  <span className='cl-home-collection-m-title'>
                    {collection.name}
                  </span>
                  <span className='cl-home-collection-m-meta'>
                    {collection.count} 篇
                  </span>
                </span>
                {collection.intro ? (
                  <span className='cl-home-collection-m-intro'>
                    {collection.intro}
                  </span>
                ) : null}
              </button>
              <div className='cl-home-collection-m-panel'>
                {collection.articles.map((article, articleIndex) => (
                  <SmartLink
                    key={article.id || article.href || articleIndex}
                    href={article.href}
                    className='cl-home-collection-m-row'
                  >
                    <span className='cl-home-collection-m-row-no'>
                      {formatArticleNo(articleIndex)}
                    </span>
                    <span className='cl-home-collection-m-row-title'>
                      {article.title}
                    </span>
                    <span className='cl-home-collection-m-row-date'>
                      {formatAxisDay(article.publishDay)}
                    </span>
                  </SmartLink>
                ))}
                <SmartLink
                  href={archiveCollectionHref(collection.name)}
                  className='cl-home-collection-m-cta'>
                  进入合集 →
                </SmartLink>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default function HomeCollections({ collections = [] }) {
  const list = useMemo(
    () => (Array.isArray(collections) ? collections.filter(c => c?.name) : []),
    [collections]
  )
  const listKey = useMemo(() => list.map(c => c.name).join('|'), [list])
  const router = useRouter()
  const queryName = readCollectionParam(router.query)
  const [desktopActive, setDesktopActive] = useState(0)
  const [mobileActive, setMobileActive] = useState(-1)
  const cleanedRef = useRef('')
  const prevQueryRef = useRef(null)

  const syncUrl = useCallback(
    name => {
      if (typeof window === 'undefined') return
      const current = readCollectionParam(router.query)
      const next = typeof name === 'string' ? name.trim() : ''
      if (current === next) return
      router.replace(
        {
          pathname: router.pathname,
          query: withCollectionQuery(router.query, next)
        },
        undefined,
        { shallow: true, scroll: false }
      )
    },
    [router]
  )

  // URL 是初始与前进/后退状态的唯一来源；SSR 首帧保持默认态，ready 后再套用。
  useEffect(() => {
    if (!router.isReady || !list.length) return
    const prevQuery = prevQueryRef.current
    prevQueryRef.current = queryName
    const index = findCollectionIndexByName(list, queryName)
    if (!queryName) {
      // 首帧或「带参数 → 无参数」才回到默认态；避免 router 对象变化时误重置本地选择
      if (prevQuery === null || prevQuery !== '') {
        setDesktopActive(0)
        setMobileActive(-1)
      }
      cleanedRef.current = ''
      return
    }
    if (index >= 0) {
      setDesktopActive(index)
      setMobileActive(index)
      cleanedRef.current = ''
      return
    }
    // 无效合集参数：回退默认态并清理地址栏（防重复 replace）
    setDesktopActive(0)
    setMobileActive(-1)
    if (cleanedRef.current !== queryName) {
      cleanedRef.current = queryName
      router.replace(
        {
          pathname: router.pathname,
          query: withCollectionQuery(router.query, '')
        },
        undefined,
        { shallow: true, scroll: false }
      )
    }
  }, [router.isReady, queryName, listKey, list, router])

  const selectDesktop = useCallback(
    index => {
      const target = list[index]
      if (!target) return
      setDesktopActive(index)
      setMobileActive(index)
      syncUrl(target.name)
    },
    [list, syncUrl]
  )

  const toggleMobile = useCallback(
    index => {
      const target = list[index]
      if (!target) return
      if (mobileActive === index) {
        setMobileActive(-1)
        setDesktopActive(0)
        syncUrl('')
      } else {
        setMobileActive(index)
        setDesktopActive(index)
        syncUrl(target.name)
      }
    },
    [list, mobileActive, syncUrl]
  )

  if (!list.length) return null

  const safeDesktopIndex =
    desktopActive >= 0 && desktopActive < list.length ? desktopActive : 0
  const safeMobileIndex =
    mobileActive >= 0 && mobileActive < list.length ? mobileActive : -1
  const allHref = archiveCollectionHref(list[0]?.name || '')

  return (
    <>
      <HomeCollectionDesktop
        collections={list}
        activeIndex={safeDesktopIndex}
        allHref={allHref}
        onSelect={selectDesktop}
      />
      <HomeCollectionMobile
        collections={list}
        activeIndex={safeMobileIndex}
        allHref={allHref}
        onToggle={toggleMobile}
      />
    </>
  )
}
