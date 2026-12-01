// Imported by the loopback adapter only after explicit fixture opt-in.
import {issuerFixture} from '../../tests/fixtures/issuer.mjs'
import {fixtureLogin} from '../../tests/fixtures/google-session.mjs'

export function fixtureAccounts(origin,fixtureCookie){
  const issuer=issuerFixture()
  const people=new Map([['cairn','Cairn captain'],['lantern','Lantern captain']])
  return async function accounts(req,res,host,db){
    const headers={'Cache-Control':'no-store','Content-Type':'text/html; charset=utf-8'}
    if(req.method==='GET'){
      res.writeHead(200,headers)
      res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Local test accounts</title><link rel="icon" href="data:,"><link rel="stylesheet" href="/style.css"><main class="signing-desk"><article><h1>Local test accounts</h1><p>Offline signed issuer for the private playtest.</p><form method="post">'+[...people].map(([id,label])=>'<button name="captain" value="'+id+'">'+label+'</button>').join(' ')+'</form></article></main>')
      return
    }
    if(req.method!=='POST'||req.headers.origin!=='http://'+host){res.writeHead(403);res.end();return}
    let form=''
    for await(const chunk of req){form+=chunk;if(form.length>128){res.writeHead(413);res.end();return}}
    const captain=new URLSearchParams(form).get('captain')
    if(!people.has(captain)){res.writeHead(400);res.end();return}
    const session=(req.headers.cookie??'').split(';').map(s=>s.trim()).find(s=>s.startsWith(fixtureCookie+'='))
    const previous=session?.replace(fixtureCookie+'=','__Host-cr_session=')
    const pair=await fixtureLogin(db,issuer,captain,'',origin,previous)
    res.writeHead(303,{Location:'/','Cache-Control':'no-store','Set-Cookie':pair.replace('__Host-cr_session=',fixtureCookie+'=')+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=604800'})
    res.end()
  }
}
