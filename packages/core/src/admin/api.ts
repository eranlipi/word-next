/** Small wrapper around Payload's REST API that turns failures into readable messages. */
export async function api<T = Record<string, unknown>>(path: string, init: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method: init.method ?? 'GET',
    credentials: 'include',
    ...(init.form ? { body: init.form } : init.body !== undefined ? { body: JSON.stringify(init.body), headers: { 'Content-Type': 'application/json' } } : {}),
  }).catch(() => null)
  if (!res) throw new Error('אין חיבור לשרת. השינויים לא נשמרו.')
  const json = await res.json().catch(() => ({}))
  const problems = (json.errors ?? []) as { message?: string; data?: { errors?: { message?: string; label?: string }[] } }[]
  if (!res.ok || problems.length) {
    const details = problems.flatMap((e) => e.data?.errors?.map((x) => [x.label, x.message].filter(Boolean).join(': ')) ?? [e.message]).filter(Boolean)
    if (res.status === 403 && !details.length) throw new Error('אין לך הרשאה לפעולה הזאת.')
    throw new Error(details.join(', ') || `הפעולה נכשלה (${res.status}).`)
  }
  return json as T
}

export const shortDate = (value: unknown): string =>
  value ? new Intl.DateTimeFormat('he-IL', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jerusalem' }).format(new Date(String(value))) : ''
