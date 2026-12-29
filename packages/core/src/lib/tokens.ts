export type SharedValues = Record<string, string>

/** Replaces {{key}} with the shared value from Settings. Unknown keys are left as they are. */
export const applyTokens = (text: string, values: SharedValues): string =>
  text.replace(/\{\{\s*([^{}]+?)\s*\}\}/g, (all, key: string) => (Object.hasOwn(values, key) ? values[key] : all))

/** Applies tokens to every string inside a value. */
export function deepTokens<T>(value: T, values: SharedValues): T {
  if (typeof value === 'string') return applyTokens(value, values) as T
  if (Array.isArray(value)) return value.map((v) => deepTokens(v, values)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, deepTokens(v, values)])) as T
  }
  return value
}

export const toSharedValues = (rows: unknown): SharedValues =>
  Object.fromEntries(
    (Array.isArray(rows) ? rows : []).filter((r) => r?.key).map((r) => [String(r.key).trim(), String(r.value ?? '')]),
  )
