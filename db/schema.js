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
// Reserved for a future platform-approved identity linkage. The Worker has no enrollment route.
export const accountLinks = sqliteTable('account_links', {
  siteUserId: text('site_user_id').primaryKey(),
  googleSubject: text('google_subject').notNull().unique(),
})
