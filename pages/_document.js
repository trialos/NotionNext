// eslint-disable-next-line @next/next/no-document-import-in-page
import BLOG from '@/blog.config'
import { resolvePwaThemeColors } from '@/lib/pwa'
import Document, { Head, Html, Main, NextScript } from 'next/document'

const initialChromeColors = resolvePwaThemeColors({
  themeId: BLOG.THEME,
  notionConfig: BLOG,
  fallbackLight: '#ffffff',
  fallbackDark: BLOG.BACKGROUND_DARK || '#000000'
})

// 预先设置深色模式的脚本内容
const darkModeScript = `
(function() {
  var darkMode = null
  try {
    darkMode = localStorage.getItem('darkMode')
  } catch (e) {}

  var prefersDark =
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches

  var defaultAppearance = '${BLOG.APPEARANCE || 'auto'}'

  var shouldBeDark = darkMode === 'true' || darkMode === 'dark'

  if (darkMode === null) {
    if (defaultAppearance === 'dark') {
      shouldBeDark = true
    } else if (defaultAppearance === 'auto') {
      // 检查是否在深色模式时间范围内
      var date = new Date()
      var hours = date.getHours()
      var darkTimeStart = ${BLOG.APPEARANCE_DARK_TIME ? BLOG.APPEARANCE_DARK_TIME[0] : 18}
      var darkTimeEnd = ${BLOG.APPEARANCE_DARK_TIME ? BLOG.APPEARANCE_DARK_TIME[1] : 6}

      shouldBeDark = prefersDark || (hours >= darkTimeStart || hours < darkTimeEnd)
    }
  }

  var mode = shouldBeDark ? 'dark' : 'light'
  var bgColor = shouldBeDark ? '${initialChromeColors.dark}' : '${initialChromeColors.light}'
  var root = document.documentElement

  // 立即设置 html 元素的类与色板，防止首屏白闪
  root.classList.remove(shouldBeDark ? 'light' : 'dark')
  root.classList.add(mode)
  root.style.colorScheme = mode
  root.style.backgroundColor = bgColor

  var syncHeadMeta = function(name, content) {
    if (!document.head) return
    var meta = document.head.querySelector('meta[name="' + name + '"]')
    if (!meta) {
      meta = document.createElement('meta')
      meta.setAttribute('name', name)
      document.head.appendChild(meta)
    }
    if (meta.hasAttribute('media')) {
      meta.removeAttribute('media')
    }
    meta.setAttribute('content', content)
  }

  syncHeadMeta('theme-color', bgColor)
  syncHeadMeta('color-scheme', mode)
})()
`

class MyDocument extends Document {
  static async getInitialProps(ctx) {
    const initialProps = await Document.getInitialProps(ctx)
    return { ...initialProps }
  }

  render() {
    return (
      <Html lang={BLOG.LANG}>
        <Head>
          {/* 2026-11-24 PageSpeed：删掉未使用的 images.unsplash.com preconnect
              （页面并不请求该源，留着只会多一次握手）。 */}
          {/* Notion 图片统一走 BLOG.NOTION_HOST 反代，预连接省掉握手延迟。
              ⚠️ 不带 crossorigin：<img> 请求是 no-cors，带 anonymous 会让
              preconnect 建的是另一条 CORS 连接、命中不到（PageSpeed 实测
              「未使用的 preconnect」，修掉预计省 350ms）。 */}
          <link rel='preconnect' href={BLOG.NOTION_HOST} />
          <link
            rel='dns-prefetch'
            href={BLOG.NOTION_HOST.replace(/^https?:\/\//, '//')}
          />

          {/* 2026-11-24 PageSpeed：百度统计脚本由 ExternalPlugins 运行时动态
              插入，浏览器解析到那段 JS 前不知道要连 hm.baidu.com → Lighthouse
              uses-rel-preconnect 估省 210ms。用 dns-prefetch（只解析 DNS，成本
              极低），即使站点没启用百度统计也无害；不建完整连接以免浪费握手。 */}
          <link rel='dns-prefetch' href='//hm.baidu.com' />

          {/* FontAwesome 字体不做高优先级 preload：
              2026-11-24 PageSpeed 手机端 LCP 12.7s，早期带宽要全留给首屏 LCP 图。
              两个 woff2 交给下面的 CSS 按需触发，不再抢占首图的下载窗口。
              CSS 本体仍是 preload + rAF 切 stylesheet，noscript 有兜底，功能不变。 */}
          {BLOG.FONT_AWESOME && (
            <>
              <style
                dangerouslySetInnerHTML={{
                  __html:
                    '.fa,.fas,.far,.fab,.fa-solid,.fa-regular,.fa-brands{display:inline-flex;width:1.25em;min-width:1.25em;height:1em;align-items:center;justify-content:center;text-align:center;line-height:1}'
                }}
              />
              <link
                id='font-awesome-css'
                rel='preload'
                as='style'
                href={BLOG.FONT_AWESOME}
              />
              <script
                dangerouslySetInnerHTML={{
                  __html:
                    "requestAnimationFrame(function(){var l=document.getElementById('font-awesome-css');if(l)l.rel='stylesheet'})"
                }}
              />
              <noscript>
                <link rel='stylesheet' href={BLOG.FONT_AWESOME} />
              </noscript>
            </>
          )}

          {/* 预先设置深色模式，避免闪烁 */}
          <script dangerouslySetInnerHTML={{ __html: darkModeScript }} />
        </Head>

        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    )
  }
}

export default MyDocument
