import fs from 'fs'
import path from 'path'
import { ARCHIVE_ALL, filterArchivePostsByCollection } from '@/themes/circlelife/components/archiveFilter'
import {
  buildArchiveQuery,
  readArchiveQuery,
  resolveArchiveSelection
} from '@/themes/circlelife/components/archiveDeepLink'
import {
  readArchiveMemory,
  readArchivePage,
  writeArchiveMemory,
  writeArchivePage
} from '@/themes/circlelife/components/archiveMemory'
import { buildArchiveFacets } from '@/themes/circlelife/components/archiveFilter'

const themeSource = fs.readFileSync(
  path.resolve(process.cwd(), 'themes/circlelife/index.js'),
  'utf8'
)

const archivePosts = {
  '2026-12': [
    { id: 'a', title: 'A', category: '字里行间', collection: '从记忆中洞察', tagItems: [{ name: '思考' }] },
    { id: 'b', title: 'B', category: '字里行间', tagItems: [{ name: '思考' }] }
  ],
  '2026-11': [
    { id: 'c', title: 'C', category: '人机协作', collection: '从记忆中洞察', tagItems: [{ name: '工具' }] }
  ]
}

const collections = [{ name: '从记忆中洞察', count: 2 }]

function createStorage(initial = {}) {
  const data = new Map(Object.entries(initial))
  return {
    getItem: key => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key)
  }
}

describe('归档文章合集：深链、过滤与返回状态', () => {
  test('按合集过滤时保留月份结构，忽略未归属文章', () => {
    const filtered = filterArchivePostsByCollection(archivePosts, '从记忆中洞察')
    expect(Object.keys(filtered)).toEqual(['2026-12', '2026-11'])
    expect(filtered['2026-12'].map(p => p.id)).toEqual(['a'])
    expect(filtered['2026-11'].map(p => p.id)).toEqual(['c'])
    expect(filterArchivePostsByCollection(archivePosts, '')).toBe(archivePosts)
  })

  test('collection 参数读写：中文名自动编码，显式链接可直达', () => {
    expect(readArchiveQuery({ collection: '从记忆中洞察' })).toEqual({
      categoryName: '',
      tagName: '',
      collectionName: '从记忆中洞察'
    })
    expect(buildArchiveQuery(null, ARCHIVE_ALL, ARCHIVE_ALL, '从记忆中洞察')).toEqual({
      collection: '从记忆中洞察'
    })
    expect(themeSource).toContain('collection: normalized')
  })

  test('有效合集覆盖分类/标签；无效合集回退并清理', () => {
    const facets = buildArchiveFacets(archivePosts)
    const valid = resolveArchiveSelection(
      facets,
      { category: '字里行间', tag: '思考', collection: '从记忆中洞察' },
      collections
    )
    expect(valid.collectionName).toBe('从记忆中洞察')
    expect(valid.categoryKey).toBe(ARCHIVE_ALL)
    expect(valid.tagKey).toBe(ARCHIVE_ALL)
    expect(valid.cleaned).toEqual({ collection: '从记忆中洞察' })
    expect(valid.needsCleanup).toBe(true)

    const invalid = resolveArchiveSelection(
      facets,
      { collection: '不存在的合集' },
      collections
    )
    expect(invalid.collectionName).toBeUndefined()
    expect(invalid.cleaned).toEqual({})
    expect(invalid.needsCleanup).toBe(true)
  })

  test('筛选与页码记忆保存合集签名', () => {
    const storage = createStorage()
    writeArchiveMemory(storage, { collection: '从记忆中洞察' })
    expect(readArchiveMemory(storage)).toEqual({
      category: '',
      tag: '',
      collection: '从记忆中洞察'
    })
    writeArchivePage(storage, 2, { collection: '从记忆中洞察' })
    expect(readArchivePage(storage)).toEqual({
      page: 2,
      category: '',
      tag: '',
      collection: '从记忆中洞察'
    })
  })

  test('视图切换由点击确认，URL 参数进入 state', () => {
    expect(themeSource).toContain('const [activeCollectionName, setActiveCollectionName]')
    expect(themeSource).toContain('cl-archive-mode-switch')
    expect(themeSource).toContain('onClick={handleModeToggle}')
    expect(themeSource).toContain('onSelect={syncCollectionQuery}')
    expect(themeSource).not.toContain('onMouseEnter={')
    expect(themeSource).toContain('filterArchivePostsByCollection')
  })
})
