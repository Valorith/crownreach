import { integer, sqliteTable, text, index } from 'drizzle-orm/sqlite-core'
// A complete room is one compare-and-swap aggregate. Membership, sealed orders and resolution
// must commit together, including when a second Worker is processing a competing request.
export const rooms = sqliteTable(
  'rooms',
  {
    code: text('code').primaryKey(),
    revision: integer('revision').notNull(),
    expires: integer('expires').notNull(),
    snapshot: text('snapshot').notNull(),
  },
  (table) => [index('rooms_expiry').on(table.expires)],
)
// Only a verified OIDC callback can bind a Site account to a Google subject.
export const accountLinks = sqliteTable('account_links', {
  siteUserId: text('site_user_id').primaryKey(),
  googleSubject: text('google_subject').notNull().unique(),
})

// One short-lived challenge per signed-in Site visitor. A second tab supersedes the first.
export const linkRequests = sqliteTable('link_requests', {
  siteUserId: text('site_user_id').primaryKey(),
  browserKey: text('browser_key').notNull(),
  verifier: text('verifier').notNull(),
  state: text('state').notNull(),
  nonce: text('nonce').notNull(),
  expires: integer('expires').notNull(),
})
