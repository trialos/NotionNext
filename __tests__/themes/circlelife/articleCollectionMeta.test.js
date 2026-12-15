import fs from 'fs'
import path from 'path'
import React from 'react'
import { render, screen } from '@testing-library/react'

jest.mock('next/link', () => {
  const ReactModule = require('react')
  return {
    __esModule: true,
    default: ({ href, className, children }) =>
      ReactModule.createElement('a', { href, className }, children)
  }
})

import { PostMeta } from '@/themes/circlelife/components/PostMeta'

const articleStyle = fs.readFileSync(
  path.resolve(process.cwd(), 'themes/circlelife/styles/article.js'),
  'utf8'
)

const basePost = {
  type: 'Post',
  id: 'p1',
  title: '文章标题',
  category: '字里行间',
  publishDay: '2026-12-11',
  publishDate: new Date('2026-12-11T00:00:00Z').getTime()
}

describe('文章页所属合集 chip', () => {
  test('有合集时显示目录同款 chip，链接到中文合集深链', () => {
    render(<PostMeta post={{ ...basePost, collection: '从记忆中洞察' }} />)

    const chip = screen.getByRole('link', { name: '合集 从记忆中洞察' })
    expect(chip).toHaveAttribute(
      'href',
      '/archive?collection=%E4%BB%8E%E8%AE%B0%E5%BF%86%E4%B8%AD%E6%B4%9E%E5%AF%9F'
    )
    expect(chip.className).toContain('cl-archive-collection-chip')
    expect(chip.className).toContain('cl-article-collection')
    expect(
      screen.getByRole('link', { name: '字里行间' })
    ).toHaveAttribute('href', '/archive?category=%E5%AD%97%E9%87%8C%E8%A1%8C%E9%97%B4')
  })

  test('没有合集时不渲染 chip，也不留空行', () => {
    const { container } = render(<PostMeta post={basePost} />)
    expect(screen.queryByText(/^合集 /)).toBeNull()
    expect(container.querySelector('.cl-article-collection')).toBeNull()
  })

  test('桌面贴右、手机整行落到第二行，字号跟分类一样', () => {
    expect(articleStyle).toMatch(
      /\.cl-article-meta \.cl-article-collection \{[^}]*margin-left: auto;[^}]*font-size: var\(--cl-article-micro\)/
    )
    expect(articleStyle).toMatch(
      /@media \(max-width: 767px\)[\s\S]*?\.cl-article-meta \.cl-article-collection \{[^}]*order: 0;[^}]*flex: 0 0 100%;[^}]*margin-left: 0;/
    )
  })
})
