import type { PayloadRequest } from 'payload'

export type CoreEvents = {
  'content.published': { collection: string; doc: Record<string, unknown>; req: PayloadRequest }
  'content.unpublished': { collection: string; doc: Record<string, unknown>; req: PayloadRequest }
  'content.deleted': { collection: string; doc: Record<string, unknown>; req: PayloadRequest }
  'user.created': { doc: Record<string, unknown>; req: PayloadRequest }
}

export type EventHandlers = { [K in keyof CoreEvents]?: (payload: CoreEvents[K]) => void | Promise<void> }

type Registered = { module: string; handlers: EventHandlers }
let registered: Registered[] = []

export const registerHandlers = (list: Registered[]) => {
  registered = list
}

/** Runs module handlers. A failing module is logged and never blocks saving content. */
export async function emit<K extends keyof CoreEvents>(name: K, data: CoreEvents[K]) {
  if (!registered.some((r) => r.handlers[name])) return
  const { getModuleState } = await import('./lib/modules')
  const state = await getModuleState(data.req.payload)
  for (const { module, handlers } of registered) {
    const handler = handlers[name]
    if (!handler || !state[module]) continue
    try {
      await handler(data)
    } catch (err) {
      data.req.payload.logger.error({ err, msg: `Module "${module}" failed on ${name}` })
    }
  }
}
