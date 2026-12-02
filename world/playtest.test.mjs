import test from 'node:test'
import assert from 'node:assert/strict'
import {serve} from './server.mjs'
import {openPlaytest,trialTide} from './playtest.mjs'

async function visit(host,cookie=''){
  const res=await fetch(host.url+'/state',{headers:{cookie}})
  assert.equal(res.status,200)
  const header=res.headers.get('set-cookie')
  return {view:await res.json(),cookie:header?.split(';')[0],header}
}
async function register(host,cookie,name){
  const res=await fetch(host.url+'/found',{method:'POST',headers:{cookie,origin:host.url,'content-type':'application/json'},body:JSON.stringify({name,path:'merchant'})})
  assert.equal(res.status,201)
  return res.headers.get('set-cookie').split(';')[0]
}
test('two disposable tables and the ordinary local world retain distinct charters on the same loopback cookie host',async t=>{
  const normal=await serve({regions:'play',file:':memory:',port:0})
  t.after(()=>normal.close())
  const guest=await visit(normal),regular=await register(normal,guest.cookie,'Regular charter')
  assert.equal(regular.split('=')[0],'cr_relief_lab')
  const first=await openPlaytest();t.after(()=>first.close())
  const second=await openPlaytest();t.after(()=>second.close())
  const a=await visit(first,regular),b=await visit(second,regular)
  for(const [host,guest] of [[first,a],[second,b]]){
    assert.equal(new URL(host.url).hostname,'127.0.0.1')
    assert.match(guest.header,/Max-Age=86400$/)
    assert.equal(guest.view.tide,7);assert.equal(guest.view.me,null)
    assert.ok(guest.view.due>Date.now()&&guest.view.due<=Date.now()+trialTide)
    assert.deepEqual([guest.view.interregions.jungle.rack,guest.view.interregions.jungle.delivered,guest.view.interregions.jungle.used],[1,1,0])
  }
  const firstKey=await register(first,a.cookie,'Trial charter')
  const secondKey=await register(second,b.cookie,'Parallel charter')
  const jar=[regular,firstKey,secondKey].join('; ')
  assert.equal(new Set(jar.split('; ').map(pair=>pair.split('=')[0])).size,3)
  for(const [host,name] of [[normal,'Regular charter'],[first,'Trial charter'],[second,'Parallel charter']]){
    const {view,cookie}=await visit(host,jar)
    assert.equal(view.me.name,name);assert.equal(cookie,undefined)
  }
})
