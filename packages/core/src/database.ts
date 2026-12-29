import fs from 'node:fs'
import path from 'node:path'
import type { Config } from 'payload'

export type DatabaseAdapter = NonNullable<Config['db']>
/** For `defineSite({ database })`: connects a database that is not built in. */
export type DatabaseFactory = (options: { url: string; migrationDir: string }) => DatabaseAdapter | Promise<DatabaseAdapter>

/** The site's migrations by kind of database. Each is loaded only when it is needed. */
export type SiteMigrations = Partial<Record<'sqlite' | 'postgres', () => Promise<{ migrations: unknown[] }>>>

export const DEFAULT_DATABASE_URL = 'file:./data/site.db'

/** Which database an address means. The address is never repeated in the error, because it may hold a password. */
export function databaseKind(url: string): 'sqlite' | 'postgres' {
  if (/^(file|libsql):/i.test(url)) return 'sqlite'
  if (/^postgres(ql)?:/i.test(url)) return 'postgres'
  throw new Error('DATABASE_URL is not a known kind of database. Use file:./data/site.db, libsql://… or postgres://…, or connect another one with "database" in cms.config.ts (see docs/database.md).')
}

/** "file:./data/site.db" as a full address, so it means the same file whoever asks. */
export const fileURL = (url: string, cwd = process.cwd()) => `file:${path.resolve(cwd, url.replace(/^file:(\/\/(?=\/))?/i, ''))}`

/** Picks the database from DATABASE_URL. Only the one in use is loaded. Each kind has its own migrations. */
export async function connectDatabase(root: string, custom?: DatabaseFactory, migrations?: SiteMigrations): Promise<DatabaseAdapter> {
  const url = process.env.DATABASE_URL || DEFAULT_DATABASE_URL
  const dir = (name: string) => path.resolve(root, 'migrations', name)
  if (custom) return custom({ url, migrationDir: dir('custom') })
  const kind = databaseKind(url)
  // A site with a database file updates its own tables when it starts, so it also works on hosts that only run a server.
  // On a database server this waits for "npm run db:migrate", unless MIGRATE_ON_START=true.
  const onStart = process.env.MIGRATE_ON_START ? process.env.MIGRATE_ON_START === 'true' : /^file:/i.test(url)
  const running = process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build'
  const prodMigrations = onStart && running ? ((await migrations?.[kind]?.())?.migrations as never) : undefined
  const shared = {
    prodMigrations,
    migrationDir: dir(kind),
    // Schema changes always go through migration files, in development too.
    push: false,
    // Blocks live in a JSON column, so a new block needs no migration.
    blocksAsJSON: true,
  }
  if (kind === 'postgres') {
    const { postgresAdapter } = await import('@payloadcms/db-postgres')
    return postgresAdapter({ ...shared, pool: { connectionString: url } })
  }
  const { sqliteAdapter } = await import('@payloadcms/db-sqlite')
  const local = /^file:/i.test(url)
  const address = local ? fileURL(url) : url
  // "next build" compiles pages without a database, so it must not create one.
  if (local && process.env.NEXT_PHASE !== 'phase-production-build') fs.mkdirSync(path.dirname(address.slice(5)), { recursive: true })
  return sqliteAdapter({
    ...shared,
    client: { url: address, authToken: process.env.DATABASE_AUTH_TOKEN || undefined },
    // An id is never used twice, so an old link cannot point at new content.
    autoIncrement: true,
    // Visitors keep reading while someone saves, and a second save waits for the first instead of failing.
    ...(local ? { wal: true, busyTimeout: 10_000 } : {}),
  })
}
