const worldTables=['preview_sea','preview_charters','preview_tides']
const accountTables=['account_links','login_requests','sessions']
const metadata=new Set(['d1_migrations','__drizzle_migrations','preview_local_migrations','_cf_metadata'])
const expected=new Set([...worldTables,...accountTables])

// Inspect schema names only. This must run before the shared Google session adapter obtains a DB.
async function schema(db){
  const {results}=await db.prepare("SELECT type,lower(name) AS name FROM sqlite_schema WHERE type IN ('table','view')").all()
  const application=results.filter(({name})=>!name.startsWith('sqlite_')&&!metadata.has(name))
  const names=new Set(application.filter(row=>row.type==='table').map(row=>row.name))
  const tablesOnly=names.size===application.length
  return {names,tablesOnly}
}
export async function requireTableStorage(db){
  const {names,tablesOnly}=await schema(db)
  const tables=['rooms','link_requests',...accountTables]
  if(tablesOnly&&names.size===tables.length&&tables.every(name=>names.has(name)))return
  throw Error('The storage binding is not a Crownreach account and match database.')
}
export async function requireWorldStorage(db,{beforeMigration=false}={}){
  const {names,tablesOnly}=await schema(db)
  const complete=names.size===expected.size&&[...expected].every(name=>names.has(name))
  const legacy=names.size===worldTables.length&&worldTables.every(name=>names.has(name))
  if(tablesOnly&&(complete || (beforeMigration&&(names.size===0||legacy))))return
  throw Error('The storage binding is not a dedicated Shared Soundings world database.')
}
