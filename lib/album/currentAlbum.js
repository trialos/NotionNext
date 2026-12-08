import { useSyncExternalStore } from 'react'

/**
 * 影集阅读器当前辑的轻量外部状态。
 *
 * /album/[slug] 切辑只做 shallow 路由替换，pageProps.album 仍是初始辑；
 * SEO 读这个 store 才能拿到当前辑的标题、描述、封面与 canonical。
 */

let currentAlbum = null
const listeners = new Set()

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return currentAlbum
}

function getServerSnapshot() {
  return null
}

export function setCurrentAlbum(album) {
  currentAlbum = album || null
  listeners.forEach(listener => listener())
}

export function useCurrentAlbum() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}
