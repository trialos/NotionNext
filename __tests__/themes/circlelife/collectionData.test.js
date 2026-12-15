import {
  HOME_COLLECTION_LIMIT,
  archiveCollectionHref,
  buildCollections,
  findCollectionIndexByName,
  limitCollectionArticles,
  normalizeCollectionName,
  selectFeaturedCollections
} from '@/themes/circlelife/components/collectionData'
import {
  readCollectionParam,
  withCollectionQuery
} from '@/themes/circlelife/components/homeCollectionUrl'

const options = [
  {
    name: '从记忆中洞察',
    color: 'yellow',
    description: '序言 A'
  },
  {
    name: '关于成瘾',
    color: 'blue',
    description: '序言 B'
  },
  {
    name: '我是谁？',
    color: 'green',
    description: '序言 C'
  }
]

const post = (title, collection, day, featured = false) => ({
  id: title,
  title,
  href: `/article/${encodeURIComponent(title)}`,
  collection,
  category: '字里行间',
  publishDate: new Date(`${day}T00:00:00Z`).getTime(),
  publishDay: day,
  featured
})

describe('collectionData', () => {
  test('按 Collection 选项顺序排序，没有文章的合集不产出，无 Collection 的文章忽略', () => {
    const collections = buildCollections({
      posts: [
        post('C1', '我是谁？', '2026-10-01'),
        post('A1', '从记忆中洞察', '2026-08-01'),
        post('B1', '关于成瘾', '2026-09-01'),
        post('未归合集', '', '2026-11-01')
      ],
      collectionOptions: [...options, { name: '空合集', description: '不显示' }]
    })
    expect(collections.map(c => c.name)).toEqual([
      '从记忆中洞察',
      '关于成瘾',
      '我是谁？'
    ])
    expect(collections.map(c => c.intro)).toEqual(['序言 A', '序言 B', '序言 C'])
    expect(collections.map(c => c.count)).toEqual([1, 1, 1])
  })

  test('合集内文章按发布日期倒序排列；列表输入不被修改', () => {
    const posts = [
      post('old', '从记忆中洞察', '2026-09-01'),
      post('new', '从记忆中洞察', '2026-11-01'),
      post('mid', '从记忆中洞察', '2026-10-01')
    ]
    const snapshot = posts.map(p => p.id)
    const [collection] = buildCollections({ posts, collectionOptions: options })
    expect(collection.articles.map(a => a.title)).toEqual(['new', 'mid', 'old'])
    expect(posts.map(p => p.id)).toEqual(snapshot)
  })

  test('合集内任意一篇勾选「文章合集精选」即整个合集 featured；最多取 4 个', () => {
    const manyOptions = ['A', 'B', 'C', 'D', 'E'].map(name => ({
      name,
      description: `${name} 序言`
    }))
    const collections = buildCollections({
      posts: [
        post('A1', 'A', '2026-01-01', false),
        post('A2', 'A', '2026-01-02', true),
        post('B1', 'B', '2026-02-01', true),
        post('C1', 'C', '2026-03-01', false),
        post('D1', 'D', '2026-04-01', true),
        post('E1', 'E', '2026-05-01', true),
        post('E2', 'E', '2026-05-02', true)
      ],
      collectionOptions: manyOptions
    })
    expect(collections.find(c => c.name === 'A').featured).toBe(true)
    expect(collections.find(c => c.name === 'C').featured).toBe(false)
    const featured = selectFeaturedCollections(collections)
    expect(featured.map(c => c.name)).toEqual(['A', 'B', 'D', 'E'])
    expect(featured).toHaveLength(HOME_COLLECTION_LIMIT)
    expect(selectFeaturedCollections(collections, 2).map(c => c.name)).toEqual([
      'A',
      'B'
    ])
  })

  test('首页预览只截取前 4 篇，完整篇数仍保留给书脊与进入合集入口', () => {
    const collections = buildCollections({
      posts: [
        post('A1', 'A', '2026-01-01'),
        post('A2', 'A', '2026-01-02'),
        post('A3', 'A', '2026-01-03'),
        post('A4', 'A', '2026-01-04'),
        post('A5', 'A', '2026-01-05'),
        post('A6', 'A', '2026-01-06')
      ],
      collectionOptions: [{ name: 'A', description: 'A 序言' }]
    })
    const [limited] = limitCollectionArticles(collections)
    expect(limited.count).toBe(6)
    expect(limited.articles.map(a => a.title)).toEqual(['A6', 'A5', 'A4', 'A3'])
    expect(collections[0].articles).toHaveLength(6)
  })

  test('不在选项里的 Collection 兜底按最新文章日期排在已知选项之后', () => {
    const collections = buildCollections({
      posts: [
        post('old', '旧合集', '2026-01-01'),
        post('new', '新合集', '2026-12-01'),
        post('a', '从记忆中洞察', '2026-02-01')
      ],
      collectionOptions: options
    })
    expect(collections.map(c => c.name)).toEqual([
      '从记忆中洞察',
      '新合集',
      '旧合集'
    ])
    expect(collections[1].intro).toBe('')
  })

  test('空输入安全', () => {
    expect(buildCollections()).toEqual([])
    expect(buildCollections({ posts: [], collectionOptions: options })).toEqual(
      []
    )
    expect(selectFeaturedCollections()).toEqual([])
    expect(findCollectionIndexByName([], '')).toBe(-1)
  })

  test('合集名归一化、查找与归档链接使用中文并编码', () => {
    expect(normalizeCollectionName('  我是谁？ ')).toBe('我是谁？')
    const collections = buildCollections({
      posts: [post('A1', '从记忆中洞察', '2026-08-01')],
      collectionOptions: options
    })
    expect(findCollectionIndexByName(collections, ' 从记忆中洞察 ')).toBe(0)
    expect(findCollectionIndexByName(collections, '不存在')).toBe(-1)
    expect(archiveCollectionHref('我是谁？')).toBe(
      `/archive?collection=${encodeURIComponent('我是谁？')}`
    )
    expect(archiveCollectionHref('')).toBe('/archive')
  })
})

describe('homeCollectionUrl', () => {
  test('读取与写入 collection 参数，保留其他 query', () => {
    expect(readCollectionParam({ collection: ' 我是谁？ ' })).toBe('我是谁？')
    expect(readCollectionParam({ collection: ['A', 'B'] })).toBe('A')
    expect(readCollectionParam({})).toBe('')
    expect(readCollectionParam(null)).toBe('')

    expect(withCollectionQuery({ theme: 'dark', collection: 'A' }, 'B')).toEqual(
      { theme: 'dark', collection: 'B' }
    )
    expect(withCollectionQuery({ theme: 'dark', collection: 'A' }, '')).toEqual(
      { theme: 'dark' }
    )
  })
})
