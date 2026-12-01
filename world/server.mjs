import http from 'node:http'
import path from 'node:path'
import { readFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { assets } from './assets.mjs'
import { openSea } from './store.mjs'
import {openRegionalRoads,openWinterRoads} from './regional-trade.mjs'
import { createReliefCoast, createCoast, createWorld } from './engine.mjs'

const dir = path.dirname(fileURLToPath(import.meta.url))
const root = path.dirname(dir)
const data = path.join(root,'.crownreach','world-lab')
function worldFile(coast,relief){return relief?'narrows-relief-v1.sqlite':coast?'pearl-narrows-v2.sqlite':'soundings-v1.sqlite'}
export async function serve({ regions = false, relief = regions, coast = relief, port = relief ? 4188 : coast ? 4187 : 4186, file, now } = {}) {
  if (!file) await mkdir(data,{recursive:true})
  const sea = openSea(file ?? path.join(data,worldFile(coast,relief)),now,relief ? createReliefCoast : coast ? createCoast : createWorld,regions==='winter'?openWinterRoads:regions?openRegionalRoads:null)
  const server = http.createServer(async (req,res) => {
    const send = (code,data,type='application/json') => {
      res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
      res.end(type === 'application/json' ? JSON.stringify(data) : data)
    }
    try {
      const origin = 'http://127.0.0.1:' + server.address().port
      if (req.headers.host !== new URL(origin).host) return send(403,{error:'Use the loopback chart.'})
      const cookie = relief ? 'cr_relief_lab' : coast ? 'cr_pearl_lab' : 'cr_world_lab'
      const token = (req.headers.cookie ?? '').split(';').map(part=>part.trim()).find(part=>part.startsWith(cookie+'='))?.slice(cookie.length+1)
      if (req.method === 'GET' && assets.has(req.url)) {
        const [file,type] = assets.get(req.url)
        return send(200,await readFile(path.join(root,file)),type)
      }
      const identityCookie=key=>res.setHeader('Set-Cookie',cookie+'='+key+'; HttpOnly; SameSite=Strict; Path=/; Max-Age=31536000')
      if (req.method === 'GET' && ['/state','/state?visit=1'].includes(req.url)) {
        if (!sea.knownIdentity(token)) identityCookie(sea.issueGuest())
        const view=sea.read(token,req.url.endsWith('?visit=1'))
        return send(view.settling ? 202 : 200,view)
      }
      if (req.method !== 'POST' || !['/found','/orders','/ack','/moor'].includes(req.url)) return send(404,{error:'Unknown chart route.'})
      if (req.headers.origin !== origin || req.headers['content-type'] !== 'application/json')
        return send(403,{error:'Use the local chart to send orders.'})
      let body=''
      for await (const part of req) {
        body+=part
        if (body.length>2048) return send(413,{error:'Order is too large.'})
      }
      const input=JSON.parse(body)
      if (req.url === '/orders') return send(200,sea.order(token,input))
      if (req.url === '/moor') return send(200,sea.shift(token,input.home,input.tide))
      if (req.url === '/ack') return send(200,sea.acknowledge(token,input.tide))
      if (!sea.knownIdentity(token)) return send(409,{error:'Refresh the chart before founding.'})
      const result=sea.found(token,input.name,input.mooring,input.path)
      identityCookie(result.token)
      send(result.created ? 201 : 200,result.chart)
    } catch (error) { send(400,{error:error.message}) }
  })
  await new Promise((resolve,reject) => { server.once('error',reject); server.listen(port,'127.0.0.1',resolve) })
  return {url:'http://127.0.0.1:'+server.address().port, close:async () => {
    await new Promise(resolve=>server.close(resolve)); sea.close()
  }}
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const regions=process.argv.includes('--arctic')?'winter':process.argv.includes('--regions')
  const relief = regions || process.argv.includes('--relief')
  const coast = relief || process.argv.includes('--coast')
  if (process.argv.includes('--tick')) {
    await mkdir(data,{recursive:true})
    const sea=openSea(path.join(data,worldFile(coast,relief)),Date.now,relief ? createReliefCoast : coast ? createCoast : createWorld,regions==='winter'?openWinterRoads:regions?openRegionalRoads:null)
    try {console.log(sea.advance())} finally {sea.close()}
  } else {
    const pilot=await serve({coast,relief,regions})
    console.log('Shared Soundings world pilot: '+pilot.url)
  }
}
