import * as oidc from 'openid-client'
import { createHash, randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs'
import path from 'node:path'
const week = 7 * 86400000,
  nonce = () => randomBytes(32).toString('base64url')
const digest = (s) => createHash('sha256').update(s).digest('hex')
export function settings(env = process.env) {
  const prod = env.NODE_ENV === 'production',
    mode = env.CROWNREACH_MODE || (prod ? 'google' : 'playtest')
  if (!['google', 'playtest'].includes(mode) || (prod && mode !== 'google'))
    throw Error('Production requires CROWNREACH_MODE=google.')
  if (mode === 'playtest') {
    if (!['127.0.0.1', 'localhost', '::1'].includes(env.HOST || '127.0.0.1'))
      throw Error('Local playtest must bind to loopback. Choose Google mode for a shared host.')
    return { mode }
  }
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET || !env.CROWNREACH_ORIGIN)
    throw Error('Set Crownreach origin and dedicated Google client credentials.')
  const origin = new URL(env.CROWNREACH_ORIGIN)
  if (
    origin.href !== origin.origin + '/' ||
    (origin.protocol !== 'https:' &&
      (prod ||
        origin.protocol !== 'http:' ||
        !['localhost', '127.0.0.1'].includes(origin.hostname)))
  )
    throw Error('Use an HTTPS origin, or an HTTP loopback origin during development.')
  let discovery
  return {
    mode,
    origin: origin.origin,
    config: () =>
      (discovery ??= oidc
        .discovery(
          new URL('https://accounts.google.com'),
          env.GOOGLE_CLIENT_ID,
          env.GOOGLE_CLIENT_SECRET,
          oidc.ClientSecretPost(env.GOOGLE_CLIENT_SECRET),
          { execute: [oidc.enableNonRepudiationChecks] },
        )
        .catch((e) => {
          discovery = null
          throw e
        })),
  }
}
export function accounts(options, dir) {
  const { mode, origin } = options,
    secure = origin?.startsWith('https:')
  const sidName = secure ? '__Host-cr_sid' : 'cr_sid',
    txName = secure ? '__Host-cr_login' : 'cr_login'
  const transactions = new Map(),
    file = path.join(dir, 'accounts.json')
  const sessions = new Map(existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : [])
  const cookie = (req, k) =>
    String(req.headers.cookie || '')
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith(k + '='))
      ?.slice(k.length + 1) || ''
  const set = (k, v, seconds) =>
    k +
    '=' +
    v +
    '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' +
    seconds +
    (secure ? '; Secure' : '')
  function save() {
    for (const [k, v] of sessions) if (v.until <= Date.now()) sessions.delete(k)
    writeFileSync(file + '.tmp', JSON.stringify([...sessions]), { mode: 0o600 })
    renameSync(file + '.tmp', file)
  }
  function identity(req) {
    const s = sessions.get(digest(cookie(req, sidName)))
    return s?.until > Date.now() ? s : null
  }
  function redirect(res, to, cookies) {
    res.writeHead(303, {
      Location: to,
      'Set-Cookie': cookies,
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
    })
    res.end()
  }
  async function route(req, res, url, reply) {
    const ep = url.pathname
    if (ep === '/auth/me' && req.method === 'GET') {
      const s = identity(req)
      reply(res, 200, { mode, name: s?.name || null })
      return
    }
    if (mode !== 'google') {
      reply(res, 404, { error: 'Google login is disabled in local playtest.' })
      return
    }
    if (ep === '/auth/logout' && req.method === 'POST') {
      sessions.delete(digest(cookie(req, sidName)))
      save()
      res.setHeader('Set-Cookie', set(sidName, '', 0))
      reply(res, 200, { signedOut: true })
      return
    }
    if (req.method !== 'GET' || !['/auth/google', '/auth/google/callback'].includes(ep)) {
      reply(res, 404, { error: 'Unknown account route.' })
      return
    }
    try {
      const config = await options.config()
      if (ep === '/auth/google') {
        for (const [k, v] of transactions) if (v.until < Date.now()) transactions.delete(k)
        if (transactions.size >= 512) throw Error()
        const id = nonce(),
          verifier = oidc.randomPKCECodeVerifier(),
          state = oidc.randomState(),
          expectedNonce = oidc.randomNonce()
        transactions.set(digest(id), { verifier, state, expectedNonce, until: Date.now() + 600000 })
        const location = oidc.buildAuthorizationUrl(config, {
          redirect_uri: origin + '/auth/google/callback',
          scope: 'openid email profile',
          response_type: 'code',
          code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
          code_challenge_method: 'S256',
          state,
          nonce: expectedNonce,
        })
        redirect(res, location.href, [set(txName, id, 600)])
        return
      }
      const key = digest(cookie(req, txName)),
        tx = transactions.get(key)
      transactions.delete(key)
      if (!tx || tx.until < Date.now()) throw Error()
      const tokens = await oidc.authorizationCodeGrant(
        config,
        new URL(url.pathname + url.search, origin),
        {
          pkceCodeVerifier: tx.verifier,
          expectedState: tx.state,
          expectedNonce: tx.expectedNonce,
          idTokenExpected: true,
        },
      )
      const claims = tokens.claims()
      if (!claims?.sub) throw Error()
      const id = nonce()
      sessions.delete(digest(cookie(req, sidName)))
      sessions.set(digest(id), {
        account: 'google:' + claims.sub,
        name: String(claims.name || 'Captain').slice(0, 80),
        until: Date.now() + week,
      })
      save()
      redirect(res, '/', [set(txName, '', 0), set(sidName, id, week / 1000)])
    } catch {
      redirect(res, '/?signin=failed', [set(txName, '', 0)])
    }
  }
  return { identity, route }
}
