import {sqliteTable,integer,text} from 'drizzle-orm/sqlite-core'

export const sea=sqliteTable('preview_sea',{
  id:integer('id').primaryKey(), revision:integer('revision').notNull(), state:text('state').notNull()
})
export const charters=sqliteTable('preview_charters',{
  digest:text('digest').primaryKey(), owner:text('owner').notNull(), seat:integer('seat').unique(), checkpoint:text('checkpoint')
})
export const tides=sqliteTable('preview_tides',{
  tide:integer('tide').primaryKey(), record:text('record').notNull()
})

// The preview uses the existing OIDC verifier against its own D1 database.
export {sessions,loginRequests,accountLinks} from '../../db/schema.js'
