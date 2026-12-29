import type { BlockData, FieldSchema } from './editor-types'

/** 24 hex characters, the id format Payload expects for blocks and array rows. */
export const newId = (): string => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('')

export const getPath = (obj: unknown, path: string): unknown => path.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown> | undefined)?.[k], obj)

/** Returns a copy with one value changed. Numeric parts of the path index into arrays. */
export function setPath<T>(obj: T, path: string, value: unknown): T {
  const [head, ...rest] = path.split('.')
  const current = (obj as Record<string, unknown>)?.[head]
  const next = rest.length ? setPath(current ?? (/^\d+$/.test(rest[0]) ? [] : {}), rest.join('.'), value) : value
  if (Array.isArray(obj)) return obj.map((v, i) => (i === Number(head) ? next : v)) as T
  return { ...(obj as object), [head]: next } as T
}

/** New ids for a copied block and all rows inside it. */
export function cloneWithNewIds<T>(value: T, fields: FieldSchema[]): T {
  const walk = (v: Record<string, unknown>, fs: FieldSchema[]): Record<string, unknown> => {
    const out = { ...v }
    for (const f of fs) {
      if (f.type === 'array' && f.name && Array.isArray(out[f.name])) {
        out[f.name] = (out[f.name] as Record<string, unknown>[]).map((row) => ({ ...walk(row, f.fields ?? []), id: newId() }))
      } else if (f.type === 'group' && f.name && out[f.name]) out[f.name] = walk(out[f.name] as Record<string, unknown>, f.fields ?? [])
    }
    return out
  }
  return { ...walk(value as Record<string, unknown>, fields), id: newId() } as T
}

/** While editing, images and relations are held as full documents. Saving sends only their ids. */
export function toSaved(value: Record<string, unknown>, fields: FieldSchema[]): Record<string, unknown> {
  const out = { ...value }
  const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: unknown }).id : v)
  for (const f of fields) {
    if (!f.name || !(f.name in out)) continue
    const v = out[f.name]
    // A field nobody filled in is left out, so the server can apply its own default.
    if (v === undefined) delete out[f.name]
    else if (f.type === 'upload' || f.type === 'relationship') out[f.name] = Array.isArray(v) ? v.map(idOf) : (idOf(v) ?? null)
    else if (f.type === 'array') out[f.name] = (Array.isArray(v) ? v : []).map((row) => toSaved(row as Record<string, unknown>, f.fields ?? []))
    else if (f.type === 'group' && v && typeof v === 'object') out[f.name] = toSaved(v as Record<string, unknown>, f.fields ?? [])
  }
  return out
}

export const defaultsFor = (fields: FieldSchema[]): Record<string, unknown> =>
  Object.fromEntries(
    fields.flatMap((f): [string, unknown][] => {
      if (!f.name) return []
      if (f.type === 'group') return [[f.name, defaultsFor(f.fields ?? [])]]
      if (f.defaultValue === undefined) return []
      return [[f.name, f.type === 'array' && Array.isArray(f.defaultValue) ? f.defaultValue.map((r) => ({ ...r, id: newId() })) : f.defaultValue]]
    }),
  )

export const moveBlock = (list: BlockData[], id: string, to: number): BlockData[] => {
  const from = list.findIndex((b) => b.id === id)
  if (from < 0) return list
  const rest = list.filter((b) => b.id !== id)
  const target = to > from ? to - 1 : to
  return [...rest.slice(0, target), list[from], ...rest.slice(target)]
}
