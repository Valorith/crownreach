import * as oidc from 'openid-client'

const callbackPath = '/auth/google/callback'
const loginCookie = '__Host-cr_login'
const sessionCookie = '__Host-cr_session'
const weekSeconds = 7 * 24 * 60 * 60
const cookie = (name, value, seconds) =>
  name + '=' + value + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=' + seconds

function getCookie(req, name) {
  return (req.headers.get('Cookie') || '').split(';').map(s => s.trim())
    .find(s => s.startsWith(name + '='))?.slice(name.length + 1)
}
export async function digest(value) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('')
}
function redirect(location, ...cookies) {
  const headers = new Headers({ Location: location, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' })
  for (const c of cookies) headers.append('Set-Cookie', c)
  return new Response(null, {status:303, headers})
}

export function googleEnabled(env, origin) {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET &&
    env.CROWNREACH_ORIGIN === origin && origin.startsWith('https://'))
}

export function googleConfig(env) {
  return oidc.discovery(new URL('https://accounts.google.com'), env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET, oidc.ClientSecretPost(env.GOOGLE_CLIENT_SECRET),
    { execute: [oidc.enableNonRepudiationChecks] })
}

export async function currentUser(request, db) {
  const token = getCookie(request, sessionCookie)
  if (!token) return null
  // Legacy seats keep their original owner. Only a previously verified Google subject
  // can resolve that alias. New subjects always use the Google account namespace.
  return db.prepare(`SELECT s.name, COALESCE(l.site_user_id, 'google:' || s.subject) AS id
    FROM sessions s LEFT JOIN account_links l ON l.google_subject=s.subject
    WHERE s.digest=? AND s.expires>?`).bind(await digest(token), Date.now()).first()
}

async function revokeSession(request, db) {
  const token = getCookie(request, sessionCookie)
  if (token) await db.prepare('DELETE FROM sessions WHERE digest=?').bind(await digest(token)).run()
}
export async function logout(request, db) {
  await revokeSession(request, db)
  return Response.json({signedOut:true}, {headers:{
    'Set-Cookie':cookie(sessionCookie, '', 0), 'Cache-Control':'no-store',
  }})
}

export async function googleLogin(request, db, config) {
  const url = new URL(request.url)
  try {
    if (url.pathname === '/auth/google') {
      const verifier = oidc.randomPKCECodeVerifier(), state = oidc.randomState(), nonce = oidc.randomNonce()
      const browserKey = oidc.randomState()
      const location = oidc.buildAuthorizationUrl(config, {
        redirect_uri: url.origin + callbackPath, scope: 'openid email profile', response_type: 'code',
        code_challenge: await oidc.calculatePKCECodeChallenge(verifier), code_challenge_method: 'S256', state, nonce,
        prompt: 'select_account',
      })
      const now = Date.now()
      await db.batch([
        db.prepare('DELETE FROM login_requests WHERE digest IN (SELECT digest FROM login_requests WHERE expires<=? LIMIT 32)').bind(now),
        db.prepare('INSERT INTO login_requests(digest,verifier,state,nonce,expires) VALUES (?,?,?,?,?)')
          .bind(await digest(browserKey), verifier, state, nonce, now + 600000),
      ])
      return redirect(location.href, cookie(loginCookie, browserKey, 600))
    }
    const key = getCookie(request, loginCookie)
    if (!key) throw Error()
    const tx = await db.prepare('DELETE FROM login_requests WHERE digest=? RETURNING verifier,state,nonce,expires')
      .bind(await digest(key)).first()
    if (!tx || tx.expires <= Date.now()) throw Error()
    const tokens = await oidc.authorizationCodeGrant(config, url, {
      expectedNonce: tx.nonce, expectedState: tx.state, pkceCodeVerifier: tx.verifier, idTokenExpected: true,
    })
    const claims = tokens.claims()
    // Configuration pins Google's issuer and client; the validated ID token supplies the subject.
    if (!claims?.sub) throw Error()
    const token = oidc.randomState(), now = Date.now()
    await revokeSession(request, db)
    await db.batch([
      db.prepare('DELETE FROM sessions WHERE digest IN (SELECT digest FROM sessions WHERE expires<=? LIMIT 32)').bind(now),
      db.prepare('INSERT INTO sessions(digest,subject,name,expires) VALUES (?,?,?,?)')
        .bind(await digest(token), claims.sub, String(claims.name || 'Captain').slice(0,80), now + weekSeconds * 1000),
    ])
    // Always return to Crownreach. No user-controlled return URL is accepted.
    return redirect('/', cookie(loginCookie, '', 0), cookie(sessionCookie, token, weekSeconds))
  } catch {
    return redirect('/?signin=failed', cookie(loginCookie, '', 0))
  }
}
