import { blob, check, integer, sqliteTable, text, index } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'
// A complete room is one compare-and-swap aggregate. Membership, sealed orders and resolution
// must commit together, including when a second Worker is processing a competing request.
export const rooms = sqliteTable(
  'rooms',
  {
    code: text('code').primaryKey(),
    revision: integer('revision').notNull(),
    expires: integer('expires').notNull(),
    snapshot: text('snapshot').notNull(),
    guest: integer('guest').notNull().default(0),
  },
  (table) => [index('rooms_expiry').on(table.expires)],
)
// Historic, verified Google links are read-only aliases for existing seats.
export const accountLinks = sqliteTable('account_links', {
  siteUserId: text('site_user_id').primaryKey(),
  googleSubject: text('google_subject').notNull().unique(),
})

// Legacy transactions cannot complete under the new cookie or session format.
export const linkRequests = sqliteTable('link_requests', {
  siteUserId: text('site_user_id').primaryKey(),
  browserKey: text('browser_key').notNull(),
  verifier: text('verifier').notNull(),
  state: text('state').notNull(),
  nonce: text('nonce').notNull(),
  expires: integer('expires').notNull(),
})

export const loginRequests = sqliteTable('login_requests', {
  digest: text('digest').primaryKey(),
  verifier: text('verifier').notNull(),
  state: text('state').notNull(),
  nonce: text('nonce').notNull(),
  expires: integer('expires').notNull(),
}, table => [index('login_expiry').on(table.expires)])

export const sessions = sqliteTable('sessions', {
  digest: text('digest').primaryKey(),
  subject: text('subject').notNull(),
  name: text('name').notNull(),
  expires: integer('expires').notNull(),
}, table => [index('session_expiry').on(table.expires)])

export const worldLoginRequests = sqliteTable('crw_login_requests', {
  digest: text('digest').primaryKey(),
  verifier: text('verifier').notNull(),
  state: text('state').notNull(),
  nonce: text('nonce').notNull(),
  expires: integer('expires').notNull(),
}, table => [index('crw_login_expiry').on(table.expires)])

export const worldSessions = sqliteTable('crw_sessions', {
  digest: text('digest').primaryKey(),
  subject: text('subject').notNull(),
  name: text('name').notNull(),
  expires: integer('expires').notNull(),
}, table => [index('crw_session_expiry').on(table.expires)])

export const worldCharters = sqliteTable('crw_charters', {
  digest: text('digest').primaryKey(),
  owner: text('owner').notNull(),
  seat: integer('seat').notNull().unique(),
  checkpoint: text('checkpoint').notNull(),
})
export const worldSea = sqliteTable('crw_sea', {
  id: integer('id').primaryKey(),
  revision: integer('revision').notNull(),
  state: text('state').notNull(),
})
export const worldTides = sqliteTable('crw_tides', {
  tide: integer('tide').primaryKey(),
  record: text('record').notNull(),
})

export const harbourRegister = sqliteTable('crownreach_harbour_register', {
  singleton: integer('singleton').primaryKey(),
  revision: integer('revision').notNull(),
  document: text('document').notNull(),
}, table => [
  check('register_singleton', sql`${table.singleton} = 1`),
  check('register_revision', sql`${table.revision} > 0`),
  check('register_document_size', sql`length(${table.document}) <= 360000`),
])

export const harbourMesh = sqliteTable('crownreach_harbour_mesh', {
  digest: text('digest').primaryKey(),
  mesh: blob('mesh').notNull(),
}, table => [
  check('mesh_digest_size', sql`length(${table.digest}) = 64`),
  check('mesh_byte_size', sql`length(${table.mesh}) BETWEEN 32 AND 393216`),
])
