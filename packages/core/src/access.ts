import type { Access, FieldAccess, PayloadRequest, Where } from 'payload'

export type Role = 'admin' | 'editor' | 'author'
type WithRole = { id: number | string; role?: Role } | null

const roleOf = (req: PayloadRequest): Role | null => (req.user as WithRole)?.role ?? null

export const isAdmin = (req: PayloadRequest) => roleOf(req) === 'admin'
export const isEditor = (req: PayloadRequest) => ['admin', 'editor'].includes(roleOf(req) ?? '')

export const loggedIn: Access = ({ req }) => Boolean(req.user)
export const editors: Access = ({ req }) => isEditor(req)
export const admins: Access = ({ req }) => isAdmin(req)
export const adminField: FieldAccess = ({ req }) => isAdmin(req)
export const editorField: FieldAccess = ({ req }) => isEditor(req)
export const anyone: Access = () => true

/** Visitors read published content only. Anyone signed in also reads drafts. */
export const publishedOrLoggedIn: Access = ({ req }) => (req.user ? true : { _status: { equals: 'published' } })

/** Authors work on their own drafts. Once an editor publishes, only editors change the content. */
export const ownDraftsOrEditor: Access = ({ req }) => {
  if (isEditor(req)) return true
  if (!req.user) return false
  const own: Where = { and: [{ author: { equals: req.user.id } }, { _status: { not_equals: 'published' } }] }
  return own
}
