import * as oidc from 'openid-client'
import { generateKeyPairSync, createHash, sign } from 'node:crypto'
import assert from 'node:assert/strict'
// In-process provider fixture. Only the authorization page is simulated by the browser driver.
export function issuerFixture(issuer='https://issuer.example.test') {
  const clientId = 'crownreach-test',
    codes = new Map()
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 }),
    jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'local-test', alg: 'RS256', use: 'sig' }
  const config = new oidc.Configuration(
    {
      issuer,
      authorization_endpoint: issuer + '/authorize',
      token_endpoint: issuer + '/token',
      jwks_uri: issuer + '/jwks',
    },
    clientId,
    'dummy',
  )
  const stats = { pkce: 0, jwks: 0 }
  oidc.enableNonRepudiationChecks(config)
  config[oidc.customFetch] = async (url, options) => {
    if (String(url).endsWith('/jwks')) {
      stats.jwks++
      return Response.json({ keys: [jwk] })
    }
    assert.equal(String(url), issuer + '/token')
    const form = new URLSearchParams(options.body),
      record = codes.get(form.get('code'))
    assert(record)
    codes.delete(form.get('code'))
    assert.equal(
      createHash('sha256').update(form.get('code_verifier')).digest('base64url'),
      record.challenge,
    )
    stats.pkce++
    const now = Math.floor(Date.now() / 1000),
      claims = {
        sub: record.sub,
        name: record.name,
        email: 'shared@example.test',
        iss: issuer,
        aud: clientId,
        iat: now,
        exp: now + 300,
        nonce: record.nonce,
      }
    const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url'),
      payload = enc({ alg: 'RS256', kid: 'local-test' }) + '.' + enc(claims),
      jwt = payload + '.' + sign('sha256', Buffer.from(payload), privateKey).toString('base64url')
    return Response.json({
      id_token: jwt,
      access_token: 'ephemeral-test-token',
      token_type: 'Bearer',
      expires_in: 300,
    })
  }
  let sequence = 0
  function issue(params, sub, name, alter = '') {
    assert.equal(params.get('scope'), 'openid email profile')
    assert.equal(params.get('code_challenge_method'), 'S256')
    assert(params.get('nonce'))
    assert(params.get('state'))
    const code = 'test' + sequence++
    codes.set(code, {
      sub,
      name,
      nonce: alter === 'nonce' ? 'incorrect' : params.get('nonce'),
      challenge: params.get('code_challenge'),
    })
    const target = new URL(params.get('redirect_uri'))
    target.searchParams.set('code', code)
    target.searchParams.set('state', alter === 'state' ? 'incorrect' : params.get('state'))
    return target
  }
  async function respond(req){
    const url=new URL(req.url)
    assert.equal(url.origin,issuer)
    if(url.pathname==='/.well-known/openid-configuration')return Response.json(config.serverMetadata())
    assert.ok(['/token','/jwks'].includes(url.pathname))
    return config[oidc.customFetch](req.url,{body:await req.text()})
  }
  return {config,stats,issue,respond}
}
