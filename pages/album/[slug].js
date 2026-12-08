import BLOG from '@/blog.config'
import { siteConfig } from '@/lib/config'
import { DynamicLayout } from '@/themes/theme'
import { buildSizedSource } from '@/themes/circlelife/components/imageSrcset'
import { getAlbumPageProps, loadAlbumPages } from '@/lib/album/data'
import { findAlbumPageBySlug, getAlbumSlug } from '@/lib/album/paths'

/**
 * 影集分享入口：/album/<短码或UUID>
 *
 * 有短码走短码（Notion 按钮生成），没有则回退 UUID。
 * 页面仍下发全量 photos，让阅读器保留目录与连续翻阅能力；
 * initialAlbumSlug 只决定首屏落在哪一辑。
 */
const AlbumSlugPage = props => {
  const theme = siteConfig('THEME', BLOG.THEME, props.NOTION_CONFIG)
  return <DynamicLayout theme={theme} layoutName='LayoutAlbum' {...props} />
}

export async function getStaticPaths({ locale }) {
  const loaded = await loadAlbumPages({ from: 'album-slug-paths', locale })
  const paths = (loaded.photoPages || [])
    .map(page => page.albumSlug || getAlbumSlug(page))
    .filter(Boolean)
    .map(slug => ({ params: { slug } }))

  return {
    paths,
    fallback: process.env.EXPORT ? false : 'blocking'
  }
}

export async function getStaticProps({ params, locale }) {
  const { data, revalidate } = await getAlbumPageProps({
    from: 'album-slug',
    locale
  })
  const page = findAlbumPageBySlug(data.photos, params?.slug)
  if (!page) {
    return { notFound: true, revalidate }
  }

  const albumSlug = page.albumSlug || getAlbumSlug(page)
  const cover = (page.images || []).find(image => image?.url)?.url
  const props = {
    ...data,
    initialAlbumSlug: albumSlug,
    album: {
      slug: albumSlug,
      title: page.title || '',
      summary: page.summary || '',
      description: page.description || '',
      image: cover ? buildSizedSource(cover, 1024) : ''
    }
  }

  return { props, revalidate }
}

export default AlbumSlugPage
