import { words } from '../lib/words'

/** Small wrapper around Payload's REST API that turns failures into readable messages. */
export async function api<T = Record<string, unknown>>(path: string, init: { method?: string; body?: unknown; form?: FormData } = {}): Promise<T> {
  // Payload writes the admin's language on the page itself.
  const _ = words(document.documentElement.lang)
  const res = await fetch(`/api${path}`, {
    method: init.method ?? 'GET',
    credentials: 'include',
    ...(init.form ? { body: init.form } : init.body !== undefined ? { body: JSON.stringify(init.body), headers: { 'Content-Type': 'application/json' } } : {}),
  }).catch(() => null)
  if (!res) throw new Error(_('No connection to the server. Your changes were not saved.'))
  const json = await res.json().catch(() => ({}))
  const problems = (json.errors ?? []) as { message?: string; data?: { errors?: { message?: string; label?: string }[] } }[]
  if (!res.ok || problems.length) {
    const details = problems.flatMap((e) => e.data?.errors?.map((x) => [x.label, x.message].filter(Boolean).join(': ')) ?? [e.message]).filter(Boolean)
    if (res.status === 403 && !details.length) throw new Error(_('You do not have permission to do this.'))
    throw new Error(details.join(', ') || _('That did not work ({status}).', { status: res.status }))
  }
  return json as T
}
