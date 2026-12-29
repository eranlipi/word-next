export type BlockData = Record<string, unknown> & { id: string; blockType: string }

export type FieldSchema = {
  type: string
  name?: string
  label?: string
  description?: string
  required?: boolean
  options?: { label: string; value: string }[]
  relationTo?: string
  hasMany?: boolean
  /** A date field that also asks for the time of day. */
  withTime?: boolean
  /** An upload field that takes a video instead of an image. */
  video?: boolean
  min?: number
  max?: number
  defaultValue?: unknown
  fields?: FieldSchema[]
}

export type BlockSchema = { slug: string; label: string; icon: string; category: string; fields: FieldSchema[] }

/** Messages between the editor and its canvas (an iframe on the same site). */
export type ToCanvas = { type: 'wn:state'; blocks: BlockData[]; selected: string | null; labels: Record<string, string>; lang: string; /** Goes up with every save, so blocks that show saved content load it again. */ saves: number }
export type FromCanvas =
  | { type: 'wn:ready' }
  | { type: 'wn:select'; id: string | null }
  | { type: 'wn:field'; id: string; path: string; value: unknown }
  | { type: 'wn:move'; id: string; to: number }
  | { type: 'wn:insert'; slug: string; at: number }
  | { type: 'wn:action'; id: string; action: 'up' | 'down' | 'duplicate' | 'remove' }
  | { type: 'wn:key'; key: 'save' | 'undo' | 'redo' }
