import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createConfig } from '@word-next/core/config'
import site from './cms.config'

export default createConfig(site, path.dirname(fileURLToPath(import.meta.url)), {
  migrations: { sqlite: () => import('./migrations/sqlite'), postgres: () => import('./migrations/postgres') },
})
