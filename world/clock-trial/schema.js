import {sqliteTable,integer,text} from 'drizzle-orm/sqlite-core'
export const experiment=sqliteTable('fixture_clock',{id:integer('id').primaryKey(),revision:integer('revision').notNull(),deadline:integer('deadline').notNull(),document:text('document').notNull()})
export const permits=sqliteTable('fixture_clock_permits',{action:text('action').primaryKey(),permit:text('permit').notNull()})
