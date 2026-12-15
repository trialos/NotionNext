import SmartLink from '@/components/SmartLink'
import { formatDateFmt } from '@/lib/utils/formatDate'
import AuthorBadge from './AuthorBadge'
import { resolveAuthor } from './authors'
import { archiveCollectionHref, collectionNameOf } from './collectionData'

/**
 * 作者（头像）· 日期 · 分类 chip
 */
export const PostMeta = props => {
  const { post } = props
  if (!post || post.type === 'Page') return null

  const author = resolveAuthor(post)
  const collection = collectionNameOf(post)
  const parts = []

  if (author?.name) {
    parts.push(
      <AuthorBadge key='author' author={author} size={22} className='cl-meta-author' />
    )
  }

  if (post.publishDay) {
    parts.push(
      <SmartLink
        key='date'
        href={`/archive#archive-${formatDateFmt(post.publishDate, 'yyyy-MM')}`}
        className='cl-meta-date'>
        {post.publishDay}
      </SmartLink>
    )
  }

  if (post.readTime) {
    parts.push(
      <span key='read' className='cl-meta-read'>
        约 {post.readTime} 分钟
      </span>
    )
  }

  if (post.category) {
    parts.push(
      <SmartLink
        key='cat'
        href={`/archive?category=${encodeURIComponent(post.category)}`}
        className='cl-chip cl-chip--soft cl-meta-category'>
        {post.category}
      </SmartLink>
    )
  }

  if (!parts.length) return null

  return (
    <div className='cl-meta cl-article-meta'>
      {parts.map((node, i) => (
        <span
          key={node.key || i}
          className='cl-meta-item inline-flex items-center gap-2'>
          {i > 0 ? (
            <span className='cl-dot' aria-hidden='true'>
              ·
            </span>
          ) : null}
          {node}
        </span>
      ))}
      {collection ? (
        <SmartLink
          href={archiveCollectionHref(collection)}
          className='cl-archive-collection-chip cl-article-collection'>
          合集 {collection}
        </SmartLink>
      ) : null}
    </div>
  )
}
