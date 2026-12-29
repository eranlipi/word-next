/** Lets through site paths, anchors and safe protocols only, so an editor cannot save a javascript: link. */
export const safeHref = (href: unknown): string => {
  const value = typeof href === 'string' ? href.trim() : ''
  if (!value) return '#'
  if (/^(\/(?!\/)|#|\?)/.test(value)) return value
  if (/^(https?:|mailto:|tel:)/i.test(value)) return value
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith('//')) return '#'
  return /^[\w-]+(\.[\w-]+)+/.test(value) ? `https://${value}` : `/${value}`
}
