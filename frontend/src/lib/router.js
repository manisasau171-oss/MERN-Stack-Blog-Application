import { useSyncExternalStore } from 'react'

// Tiny hash router (#/, #/write, #/post/<id>). It needs no extra dependency and, because the part after
// "#" never reaches the server, it works with the existing nginx config without any change.
const subscribe = (callback) => {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}
const getSnapshot = () => window.location.hash
const getServerSnapshot = () => ''

export function parseHash(hash) {
  const path = hash.replace(/^#/, '') || '/'
  const postMatch = path.match(/^\/post\/([^/?#]+)\/?$/)
  if (postMatch) return { name: 'post', id: decodeURIComponent(postMatch[1]), key: hash }
  if (path === '/write') return { name: 'write', key: hash }
  if (path === '/') return { name: 'home', key: hash }
  return { name: 'notfound', key: hash }
}

export function useRoute() {
  const hash = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return parseHash(hash)
}

export const hrefs = {
  home: '#/',
  write: '#/write',
  post: (id) => `#/post/${encodeURIComponent(id)}`,
}

export function navigate(href) {
  window.location.hash = href
}
