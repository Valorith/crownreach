export const target = Object.freeze({
  project: 'appgprj_6b0ed47bcd8c8191993ac08da2e25c04',
  binding: 'DB',
  origin: 'https://crownreach.rgagnier06.chatgpt.site',
})

// Include implicit indexes, foreign triggers and case variants in the namespace check.
export const schemaQuery = `SELECT type,name,tbl_name,sql FROM sqlite_schema
  WHERE lower(substr(name,1,4))='crw_' OR lower(substr(tbl_name,1,4))='crw_'
  ORDER BY type,name`
export function signature(rows) {
  return JSON.stringify(rows.map(row => [row.type,row.name,row.tbl_name,
    row.sql?.replace(/\r\n/g,'\n') ?? null]))
}
