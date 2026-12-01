import {digest} from '../../worker/google.js'

const legacyCookie='__Host-soundings_preview'
export const clearLegacy=legacyCookie+'=; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=0'
export async function legacyKey(request){
  const token=(request.headers.get('cookie')??'').split(';').map(s=>s.trim())
    .find(s=>s.startsWith(legacyCookie+'='))?.slice(legacyCookie.length+1)
  return /^[0-9a-f]{64}$/.test(token??'')?digest(token):null
}
const eligible='c.owner=? AND c.digest=? AND c.seat IS NOT NULL AND NOT EXISTS (SELECT 1 FROM preview_charters a WHERE a.digest=?)'
export async function legacyName(db,owner,old,key){
  if(!old)return null
  const row=await db.prepare("SELECT json_extract(s.state,'$.kingdoms['||c.seat||'].name') AS name FROM preview_charters c, preview_sea s WHERE s.id=1 AND "+eligible).bind(owner,old,key).first()
  return row?.name
}
export async function linkLegacy(db,owner,old,key){
  if(!old)return false
  // Re-key the actual charter in place. The same transaction invalidates any
  // in-flight founding snapshot; a second subject cannot consume the old key.
  const result=await db.batch([
    db.prepare('UPDATE preview_sea SET revision=revision+1 WHERE id=1 AND EXISTS (SELECT 1 FROM preview_charters c WHERE '+eligible+')').bind(owner,old,key),
    db.prepare('UPDATE preview_charters AS c SET digest=? WHERE '+eligible).bind(key,owner,old,key)
  ])
  return result[1].meta.changes===1
}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function registerPage(content){
  return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>Charter register · Crownreach</title><link rel="stylesheet" href="/style.css"><header><b>Crownreach</b><span>Private world playtest</span></header><main class="signing-desk"><article><h1>The charter register</h1>'+content+'</article></main></html>'
}
export function signInPage(available,failed){
  return registerPage('<p>Sign in to found a kingdom or return to your charter.</p>'+(failed?'<p role="alert">Sign-in was unsuccessful. Try again.</p>':'')+(available?'<a href="/auth/google" target="_top">Sign in with Google</a>':'<p>Google sign-in is unavailable on this preview.</p>')+'<!--local-signin-->')
}
export function claimPage(name,account){
  return registerPage('<h2>'+escape(name)+'</h2><p>This browser holds an earlier charter. Link it to '+escape(account)+' to return on another device. Its holdings and filed orders stay with it.</p><form method="post" action="/account/link"><button>Link this charter</button></form><p><a href="/?found=1">Open the founding chart instead</a></p><form method="post" action="/auth/logout"><button>Sign out</button></form>')
}
