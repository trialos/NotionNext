import {
  albumHref,
  findAlbumPageBySlug,
  getAlbumSlug,
  withUniqueAlbumSlugs
} from '@/lib/album/paths'

const UUID_A = '3ee96e70-33d3-811f-8f0f-c4627f2edb5b'
const UUID_B = '40796e70-33d3-802f-a8d8-c82ba61ad57d'

const photo = overrides => ({
  id: UUID_A,
  type: 'Photo',
  status: 'Published',
  slug: `article/${UUID_A}`,
  title: '影集',
  ...overrides
})

describe('album paths', () => {
  test('短码优先：取 slug 末段并统一小写', () => {
    const page = photo({ slug: 'article/7F2EDB5B' })
    expect(getAlbumSlug(page)).toBe('7f2edb5b')
    expect(albumHref(page)).toBe('/album/7f2edb5b')
  })

  test('未点按钮时回退 UUID；非短码slug也回退 UUID', () => {
    expect(getAlbumSlug(photo())).toBe(UUID_A)
    expect(getAlbumSlug(photo({ slug: 'article/随便写的' }))).toBe(UUID_A)
    expect(albumHref(photo({ slug: 'article/随便写的' }))).toBe(
      `/album/${UUID_A}`
    )
  })

  test('整段 UUID 形式的 slug 也能作为稳定路径', () => {
    const page = photo({ id: UUID_B, slug: `article/${UUID_B}` })
    expect(getAlbumSlug(page)).toBe(UUID_B)
  })

  test('短码冲突时两边都回退 UUID，不静默串页', () => {
    const pages = withUniqueAlbumSlugs([
      photo({ id: UUID_A, slug: 'article/aaaaaaaa' }),
      photo({ id: UUID_B, slug: 'article/aaaaaaaa' }),
      photo({ id: UUID_B, slug: 'article/bbbbbbbb', title: '独立' })
    ])
    expect(pages[0].albumSlug).toBe(UUID_A)
    expect(pages[1].albumSlug).toBe(UUID_B)
    expect(pages[2].albumSlug).toBe('bbbbbbbb')
  })

  test('按 albumSlug 精确找到对应影集', () => {
    const pages = withUniqueAlbumSlugs([
      photo({ slug: 'article/7f2edb5b', title: '甲' }),
      photo({ id: UUID_B, slug: `article/${UUID_B}`, title: '乙' })
    ])
    expect(findAlbumPageBySlug(pages, '7f2edb5b')?.title).toBe('甲')
    expect(findAlbumPageBySlug(pages, UUID_B)?.title).toBe('乙')
    expect(findAlbumPageBySlug(pages, 'missing')).toBeNull()
  })
})
