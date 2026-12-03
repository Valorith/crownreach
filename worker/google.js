import {getCookie,digest,googleSessions} from './google-protocol.js'
export {digest,googleConfig,googleEnabled} from './google-protocol.js'
const sessionCookie='__Host-cr_session'
export const {googleLogin,logout}=googleSessions({sessions:'sessions',transactions:'login_requests'},'__Host-cr_login',sessionCookie)

export async function currentUser(request, db) {
  const token = getCookie(request, sessionCookie)
  if (!token) return null
  // Legacy seats keep their original owner. Only a previously verified Google subject
  // can resolve that alias. New subjects always use the Google account namespace.
  return db.prepare(`SELECT s.name, COALESCE(l.site_user_id, 'google:' || s.subject) AS id
    FROM sessions s LEFT JOIN account_links l ON l.google_subject=s.subject
    WHERE s.digest=? AND s.expires>?`).bind(await digest(token), Date.now()).first()
}
