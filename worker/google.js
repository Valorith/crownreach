import * as oidc from 'openid-client'

const callbackPath = '/auth/google/callback'
const cookieName = '__Host-crownreach-link'
const cookie = (value, lifetime) =>
  cookieName + '=' + value + '; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=' + lifetime
const redirect = (location, browserCookie) => new Response(null, {
  status: 303,
  headers: { Location: location, 'Set-Cookie': browserCookie, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' },
})

export function googleEnabled(env, origin) {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET &&
    env.CROWNREACH_ORIGIN === origin && origin.startsWith('https://'))
}

export function googleConfig(env) {
  return oidc.discovery(new URL('https://accounts.google.com'), env.GOOGLE_CLIENT_ID,
    env.GOOGLE_CLIENT_SECRET, oidc.ClientSecretPost(env.GOOGLE_CLIENT_SECRET),
    { execute: [oidc.enableNonRepudiationChecks] })
}

export async function linkGoogle(request, db, userId, config) {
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
      await db.prepare('INSERT OR REPLACE INTO link_requests(site_user_id,browser_key,verifier,state,nonce,expires) VALUES (?,?,?,?,?,?)')
        .bind(userId, browserKey, verifier, state, nonce, Date.now() + 600000).run()
      return redirect(location.href, cookie(browserKey, 600))
    }
    const key = (request.headers.get('Cookie') || '').split(';').map(s => s.trim())
      .find(s => s.startsWith(cookieName + '='))?.slice(cookieName.length + 1)
    if (!key) throw Error()
    const tx = await db.prepare('DELETE FROM link_requests WHERE site_user_id=? AND browser_key=? RETURNING verifier,state,nonce,expires')
      .bind(userId, key).first()
    if (!tx || tx.expires <= Date.now()) throw Error()
    const tokens = await oidc.authorizationCodeGrant(config, url, {
      expectedNonce: tx.nonce, expectedState: tx.state, pkceCodeVerifier: tx.verifier, idTokenExpected: true,
    })
    const sub = tokens.claims()?.sub
    if (!sub) throw Error()
    // Neither side of an existing link may be reassigned by a second sign-in.
    await db.prepare('INSERT OR IGNORE INTO account_links(site_user_id,google_subject) VALUES (?,?)').bind(userId, sub).run()
    const match = await db.prepare('SELECT 1 AS verified FROM account_links WHERE site_user_id=? AND google_subject=?').bind(userId,sub).first()
    if (!match) throw Error()
    return redirect('/', cookie('', 0))
  } catch {
    return redirect('/?signin=failed', cookie('', 0))
  }
}
