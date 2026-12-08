import {
  albumReaderPath,
  isAlbumPath
} from '@/themes/circlelife/components/albumRoute'

describe('albumRoute', () => {
  it('isAlbumPath 命中主场与独立影集路径', () => {
    expect(isAlbumPath('/album')).toBe(true)
    expect(isAlbumPath('/album/')).toBe(true)
    expect(isAlbumPath('/album/7f2edb5b')).toBe(true)
    expect(isAlbumPath('/zh-CN/album/7f2edb5b')).toBe(true)
    expect(isAlbumPath('/album?foo=bar')).toBe(true)
    expect(isAlbumPath('https://example.com/album/7f2edb5b')).toBe(true)
    expect(isAlbumPath('/about')).toBe(false)
    expect(isAlbumPath('')).toBe(false)
    expect(isAlbumPath(null)).toBe(false)
  })

  it('切辑地址栏按语言前缀生成独立路径', () => {
    expect(albumReaderPath('7f2edb5b', 'zh-CN', 'zh-CN')).toBe(
      '/album/7f2edb5b'
    )
    expect(albumReaderPath('7f2edb5b', 'en-US', 'zh-CN')).toBe(
      '/en-US/album/7f2edb5b'
    )
    expect(albumReaderPath('', 'zh-CN', 'zh-CN')).toBe('/album')
  })
})
