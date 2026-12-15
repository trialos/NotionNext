/* eslint-disable react/no-unknown-property */
import CONFIG from './config'
import { themeConsoleStyle } from '@/lib/themeConsoleStyle'

import { aboutStyle } from './styles/about'
import { albumReaderStyle } from './styles/albumReader'
import { archiveStyle } from './styles/archive'
import { archiveCollectionsStyle } from './styles/archiveCollections'
import { articleStyle } from './styles/article'
import { commonStyle } from './styles/common'
import { headerStyle } from './styles/header'
import { homeStyle } from './styles/home'
import { homeAlbumMobileStyle } from './styles/homeAlbumMobile'
import { homeCollectionsStyle } from './styles/homeCollections'
import { mastStyle } from './styles/mast'
import { musicStyle } from './styles/music'
import { tokenStyle } from './styles/tokens'

/**
 * Circle of Life — 疏朗顶栏 + 全站回顶 + 抽屉 portal
 * 样式拆在 styles/（tokens/header/common/mast/home/homeAlbumMobile/homeCollections/archive/archiveCollections/article/albumReader/music/about），此处按序拼接注入
 */
const Style = () => {
  return (
    <style jsx global>{`
${tokenStyle}
${headerStyle}
${commonStyle}
${mastStyle}
${homeStyle}
${homeAlbumMobileStyle}
${homeCollectionsStyle}
${archiveStyle}
${archiveCollectionsStyle}
${articleStyle}
${albumReaderStyle}
${musicStyle}
${aboutStyle}
      ${themeConsoleStyle('circlelife', CONFIG)}
    `}</style>
  )
}

export { Style }
