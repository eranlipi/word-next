import type { Block, Field } from 'payload'
import type { BlockSchema, FieldSchema } from './editor-types'

const text = (label: unknown): string | undefined => (typeof label === 'string' ? label : label && typeof label === 'object' ? ((label as Record<string, string>).he ?? Object.values(label)[0]) : undefined)

/** Reduces Payload fields to the plain data the editor's side panel needs. */
export function toSchema(fields: Field[]): FieldSchema[] {
  return fields.flatMap((field): FieldSchema[] => {
    // Payload's field types are a wide union; only a few plain properties are read here.
    const f = field as Record<string, any>
    if (f.admin?.hidden || f.hidden) return []
    if (f.type === 'row' || f.type === 'collapsible') return toSchema(f.fields)
    if (f.type === 'tabs') return f.tabs.flatMap((t: { fields: Field[] }) => toSchema(t.fields))
    if (!f.name || f.name === 'id' || f.name === 'blockName') return []
    return [{
      type: f.type, name: f.name, label: text(f.label) ?? f.name, description: text(f.admin?.description), required: Boolean(f.required),
      options: f.options?.map((o: string | { label: unknown; value: string }) => (typeof o === 'string' ? { label: o, value: o } : { label: text(o.label) ?? o.value, value: o.value })),
      relationTo: Array.isArray(f.relationTo) ? f.relationTo[0] : f.relationTo,
      hasMany: Boolean(f.hasMany), min: f.min, max: f.max,
      defaultValue: typeof f.defaultValue === 'function' ? undefined : f.defaultValue,
      fields: f.fields ? toSchema(f.fields) : undefined,
    }]
  })
}

export const blockSchemas = (blocks: Block[], modules: Record<string, boolean>): BlockSchema[] =>
  blocks.flatMap((b) => {
    const meta = (b.custom?.wn ?? {}) as { icon?: string; category?: string; module?: string }
    if (meta.module && !modules[meta.module]) return []
    return [{ slug: b.slug, label: text(b.labels?.singular) ?? b.slug, icon: meta.icon ?? '▦', category: meta.category ?? 'כללי', fields: toSchema(b.fields) }]
  })
