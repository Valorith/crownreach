// Local harness only. No fixture route or identity switch is compiled into the game.
import {readdir,readFile} from 'node:fs/promises'
import path from 'node:path'
import {Miniflare} from 'miniflare'
import {issuerFixture} from './issuer.mjs'

export const playOrigin='https://playtest.crownreach.test'
export const candidate=path.resolve('.crownreach/unified-release')

async function migrateEmpty(db,folder){
  for(const file of (await readdir(folder)).filter(file=>file.endsWith('.sql')).sort()){
    const sql=await readFile(path.join(folder,file),'utf8')
    await db.batch(sql.split('--> statement-breakpoint').map(statement=>db.prepare(statement.trim())))
  }
}

export async function openPackagedGame({release=candidate,storage=false,first=true}={}){
  const issuer=issuerFixture('https://accounts.google.com')
  const worker=new Miniflare({host:'127.0.0.1',port:0,cf:false,modules:true,compatibilityDate:'2026-06-01',
    scriptPath:path.join(release,'dist/server/index.js'),d1Databases:{DB:'playtest-accounts',WORLD_DB:'playtest-coast'},
    d1Persist:storage,bindings:{CROWNREACH_ORIGIN:playOrigin,GOOGLE_CLIENT_ID:'crownreach-test',GOOGLE_CLIENT_SECRET:'dummy'},
    outboundService:request=>issuer.respond(request)})
  try{
    const accounts=await worker.getD1Database('DB'),coast=await worker.getD1Database('WORLD_DB')
    if(first){
      await migrateEmpty(accounts,path.join(release,'dist/.openai/drizzle'))
      await migrateEmpty(coast,path.join(release,'world-migrations'))
    }
    const dispatch=(route,options={})=>worker.dispatchFetch(playOrigin+route,{...options,redirect:'manual'})
    async function captain(subject){
      const start=await dispatch('/auth/google')
      const callback=issuer.issue(new URL(start.headers.get('location')).searchParams,subject,'Captain '+subject)
      const end=await dispatch(callback.pathname+callback.search,{headers:{cookie:start.headers.get('set-cookie').split(';')[0]}})
      const session=end.headers.getSetCookie().find(header=>header.startsWith('__Host-cr_session='))
      if(!session||end.status!==303)throw Error('The playtest captain could not sign in.')
      return session.split(';')[0]
    }
    return {dispatch,captain,coast,close:()=>worker.dispose()}
  }catch(error){await worker.dispose();throw error}
}
