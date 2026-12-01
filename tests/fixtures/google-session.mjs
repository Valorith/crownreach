import assert from 'node:assert/strict'
import { googleLogin } from '../../worker/google.js'

// Only the issuer is a fixture. The callback, signature checks, cookies and D1 writes are real.
export async function fixtureLogin(db, issuer, subject, alteration = '', origin = 'https://crownreach.test', previousSession = '') {
  const start = await googleLogin(new Request(origin + '/auth/google?return_to=https://outside.invalid'), db, issuer.config)
  const params = new URL(start.headers.get('location')).searchParams
  assert.equal(params.get('redirect_uri'), origin + '/auth/google/callback')
  const cookie = start.headers.get('set-cookie')
  assert.match(cookie, /Secure; HttpOnly; SameSite=Lax/)
  const callback = issuer.issue(params, subject, 'Captain ' + subject, alteration)
  const req = new Request(callback, {headers:{Cookie:[cookie.split(';')[0],previousSession].filter(Boolean).join('; ')}})
  const response = await googleLogin(req, db, issuer.config)
  assert.equal((await googleLogin(req, db, issuer.config)).headers.get('location'),'/?signin=failed')
  if (alteration) {
    assert.equal(response.headers.get('location'),'/?signin=failed')
    return null
  }
  assert.equal(response.headers.get('location'), '/')
  const session = response.headers.getSetCookie().find(c => c.startsWith('__Host-cr_session='))
  assert.match(session, /Secure; HttpOnly; SameSite=Lax/)
  return session.split(';')[0]
}
