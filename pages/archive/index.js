import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { fetchGlobalAllData } from '@/lib/db/SiteDataApi'
import { isBrowser } from '@/lib/utils'
import { formatDateFmt } from '@/lib/utils/formatDate'
import { DynamicLayout } from '@/themes/theme'
import { buildCollections } from '@/themes/circlelife/components/collectionData'
import { useEffect } from 'react'

const CIRCLELIFE_ARCHIVE_POST_FIELDS = [
  'id',
  'title',
  'href',
  'category',
  'collection',
  'publishDate',
  'publishDay',
  'tagItems'
]

/**
 * 归档首页
 * @param {*} props
 * @returns
 */
const ArchiveIndex = props => {
  useEffect(() => {
    if (isBrowser) {
      const anchor = window.location.hash
      if (anchor) {
        setTimeout(() => {
          const anchorElement = document.getElementById(anchor.substring(1))
          if (anchorElement) {
            anchorElement.scrollIntoView({ block: 'start', behavior: 'smooth' })
          }
        }, 300)
      }
    }
  }, [])

  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  return <DynamicLayout theme={theme} layoutName='LayoutArchive' {...props} />
}

export async function getStaticProps({ locale }) {
  const props = await fetchGlobalAllData({ from: 'archive-index', locale })
  const posts = (props.allPages || []).filter(
    page => page.type === 'Post' && page.status === 'Published'
  )
  delete props.allPages

  const postsSortByDate = [...posts].sort((a, b) => {
    return b?.publishDate - a?.publishDate
  })

  const archivePosts = {}

  postsSortByDate.forEach(post => {
    const date = formatDateFmt(post.publishDate, 'yyyy-MM')
    if (archivePosts[date]) {
      archivePosts[date].push(post)
    } else {
      archivePosts[date] = [post]
    }
  })

  props.posts = posts

  // 分类注记：select 选项自带的 description（不是库里的 description 文本列）。
  // 归档页只需要「分类名 → 注释」的轻量映射，不保留完整选项对象。
  const categoryNotes = {}
  ;(props.categoryOptions || []).forEach(category => {
    const name = String(category?.name || '').trim()
    const note = String(category?.description || '').trim()
    if (name && note) categoryNotes[name] = note
  })
  props.categoryNotes = categoryNotes

  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  if (theme === 'circlelife') {
    // circlelife 的 LayoutArchive/BlogListArchive 只消费这些字段；
    // 归档 UI 新增字段时必须同步更新，否则应保留完整 post 对象。
    Object.keys(archivePosts).forEach(month => {
      archivePosts[month] = archivePosts[month].map(post => {
        const slim = {}
        CIRCLELIFE_ARCHIVE_POST_FIELDS.forEach(field => {
          if (post?.[field] !== undefined) slim[field] = post[field]
        })
        return slim
      })
    })
    delete props.posts
    delete props.latestPosts
    delete props.tagOptions
    delete props.categoryOptions
  }

  props.archivePosts = archivePosts

  // 归档「文章合集」：保留全量文章（首页只截取前 4 篇），序言来自 Collection 选项 description。
  props.archiveCollections = buildCollections({
    posts: Object.values(archivePosts).flat(),
    collectionOptions: props.collectionOptions
  })

  return {
    props,
    revalidate: process.env.EXPORT
      ? undefined
      : siteConfig(
          'NEXT_REVALIDATE_SECOND',
          BLOG.NEXT_REVALIDATE_SECOND,
          props.NOTION_CONFIG
        )
  }
}

export default ArchiveIndex
