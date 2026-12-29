import type { Block, Field } from 'payload'
import type { BlockSchema, FieldSchema } from './editor-types'
import { say, words } from './words'


/** Reduces Payload fields to the plain data the editor's side panel needs. */
export function toSchema(fields: Field[], lang: string): FieldSchema[] {
  const text = (label: unknown) => say(label, lang) || undefined
  return fields.flatMap((field): FieldSchema[] => {
    // Payload's field types are a wide union; only a few plain properties are read here.
    const f = field as Record<string, any>
    if (f.admin?.hidden || f.hidden) return []
    if (f.type === 'row' || f.type === 'collapsible') return toSchema(f.fields, lang)
    if (f.type === 'tabs') return f.tabs.flatMap((t: { fields: Field[] }) => toSchema(t.fields, lang))
    if (!f.name || f.name === 'id' || f.name === 'blockName') return []
    return [{
      type: f.type, name: f.name, label: text(f.label) ?? f.name, description: text(f.admin?.description), required: Boolean(f.required),
      options: f.options?.map((o: string | { label: unknown; value: string }) => (typeof o === 'string' ? { label: o, value: o } : { label: text(o.label) ?? o.value, value: o.value })),
      relationTo: Array.isArray(f.relationTo) ? f.relationTo[0] : f.relationTo,
      hasMany: Boolean(f.hasMany), withTime: f.admin?.date?.pickerAppearance === 'dayAndTime' || undefined, video: f.custom?.media === 'video' || undefined, min: f.min, max: f.max,
      defaultValue: typeof f.defaultValue === 'function' ? undefined : f.defaultValue,
      fields: f.fields ? toSchema(f.fields, lang) : undefined,
    }]
  })
}

export const blockSchemas = (blocks: Block[], plugins: Record<string, boolean>, lang: string): BlockSchema[] =>
  blocks.flatMap((b) => {
    const meta = (b.custom?.wn ?? {}) as { icon?: string; category?: unknown; plugin?: string }
    if (meta.plugin && !plugins[meta.plugin]) return []
    return [{ slug: b.slug, label: say(b.labels?.singular, lang) || b.slug, icon: meta.icon ?? '▦', category: say(meta.category, lang) || words(lang)('General'), fields: toSchema(b.fields, lang) }]
  })
