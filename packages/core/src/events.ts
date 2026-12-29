import type { PayloadRequest } from 'payload'

export type CoreEvents = {
  'content.published': { collection: string; doc: Record<string, unknown>; req: PayloadRequest }
  'content.unpublished': { collection: string; doc: Record<string, unknown>; req: PayloadRequest }
  'content.deleted': { collection: string; doc: Record<string, unknown>; req: PayloadRequest }
  /** A visitor sent a message through any form that saves to the messages screen. */
  'form.submitted': { doc: Record<string, unknown>; req: PayloadRequest }
  'user.created': { doc: Record<string, unknown>; req: PayloadRequest }
}

export type EventHandlers = { [K in keyof CoreEvents]?: (payload: CoreEvents[K]) => void | Promise<void> }

type Registered = { plugin: string; handlers: EventHandlers }
let registered: Registered[] = []

export const registerHandlers = (list: Registered[]) => {
  registered = list
}

/** Runs plugin handlers. A failing plugin is logged and never blocks saving content. */
export async function emit<K extends keyof CoreEvents>(name: K, data: CoreEvents[K]) {
  if (!registered.some((r) => r.handlers[name])) return
  const { getPluginState } = await import('./lib/plugins')
  const state = await getPluginState(data.req.payload)
  for (const { plugin, handlers } of registered) {
    const handler = handlers[name]
    if (!handler || !state[plugin]) continue
    try {
      await handler(data)
    } catch (err) {
      data.req.payload.logger.error({ err, msg: `Plugin "${plugin}" failed on ${name}` })
    }
  }
}
