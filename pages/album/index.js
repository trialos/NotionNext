import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { DynamicLayout } from '@/themes/theme'
import { getAlbumPageProps } from '@/lib/album/data'

/**
 * 影集阅读器主场：/album
 *
 * 分享入口为 /album/<slug>（见 pages/album/[slug].js），进入后由阅读器接管；
 * 主场保留全量 photos，用于目录、上一辑/下一辑与连续阅读。
 *
 * 缓存：ISR 使用站级 NEXT_REVALIDATE_SECOND。
 * Notion 更新后请对 /album 与 /album/* 调用 POST /api/revalidate
 *   Body: { "path": "/album" } 或 paths 含对应影集路径
 *   Header: Authorization: Bearer <REVALIDATION_TOKEN>
 */
const AlbumIndex = props => {
  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  return <DynamicLayout theme={theme} layoutName='LayoutAlbum' {...props} />
}

export async function getStaticProps({ locale }) {
  const { data, revalidate } = await getAlbumPageProps({
    from: 'album-index',
    locale
  })
  return { props: data, revalidate }
}

export default AlbumIndex
