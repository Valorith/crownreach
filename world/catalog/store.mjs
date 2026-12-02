import {DatabaseSync} from 'node:sqlite'
import {seeds,validate} from './registry.mjs'
export function openCatalog(file){
  const db=new DatabaseSync(file)
  db.exec('PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS catalog_items(id TEXT PRIMARY KEY,rev INTEGER NOT NULL,active TEXT,draft TEXT,retired INTEGER NOT NULL DEFAULT 0); CREATE TABLE IF NOT EXISTS catalog_meta(id INTEGER PRIMARY KEY CHECK(id=1),edition INTEGER NOT NULL);')
  function transaction(fn){
    db.exec('BEGIN IMMEDIATE')
    try{const result=fn();db.exec('COMMIT');return result}catch(e){db.exec('ROLLBACK');throw e}
  }
  transaction(()=>{
    if(db.prepare('SELECT edition FROM catalog_meta').get())return
    for(const item of seeds)db.prepare('INSERT INTO catalog_items(id,rev,active) VALUES(?,1,?)').run(item.id,JSON.stringify(validate(item)))
    db.exec('INSERT INTO catalog_meta VALUES(1,1)')
  })
  const edition=()=>db.prepare('SELECT edition FROM catalog_meta WHERE id=1').get().edition
  function snapshot(){return transaction(()=>({edition:edition(),items:Object.fromEntries(db.prepare('SELECT id,active FROM catalog_items WHERE retired=0 AND active IS NOT NULL ORDER BY id').all().map(r=>[r.id,JSON.parse(r.active)]))}))}
  function list(){return {edition:edition(),items:db.prepare('SELECT * FROM catalog_items ORDER BY id').all().map(r=>({...r,active:JSON.parse(r.active),draft:JSON.parse(r.draft),retired:Boolean(r.retired)}))}}
  function change({action,id,revision,item}){
    return transaction(()=>{
      const old=db.prepare('SELECT * FROM catalog_items WHERE id=?').get(id)
      if(revision!==(old?.rev??0))throw Error('Another edit was saved. Reload the register.')
      if(action==='draft'){
        validate(item)
        if(!old&&db.prepare('SELECT COUNT(*) AS n FROM catalog_items').get().n>=96)throw Error('This local register supports 96 permanent definitions.')
        if(item.id!==id||old&&item.type!==JSON.parse(old.active??old.draft).type)throw Error('ID and type are permanent.')
        if(old?.retired)throw Error('Retired IDs remain reserved.')
        db.prepare('INSERT INTO catalog_items(id,rev,draft) VALUES(?,1,?) ON CONFLICT(id) DO UPDATE SET draft=excluded.draft,rev=rev+1').run(id,JSON.stringify(item))
      }else if(action==='activate'){
        if(!old?.draft||old.retired)throw Error('Save a valid draft first.')
        const next=validate(JSON.parse(old.draft))
        const others=db.prepare('SELECT active FROM catalog_items WHERE retired=0 AND active IS NOT NULL AND id<>?').all(id).map(row=>JSON.parse(row.active))
        if(next.site&&others.some(item=>item.site===next.site))throw Error('Amber Dye Gardens already has an alternate plan. Withdraw that binding before activating another.')
        if(next.trade&&others.some(item=>item.trade))
          throw Error('One pan must keep ordinary salt. Retire the current contract or activate it as reference only first.')
        db.prepare('UPDATE catalog_items SET active=draft,draft=NULL,rev=rev+1 WHERE id=?').run(id)
      }else if(action==='retire'){
        if(!old?.active||old.retired)throw Error('Choose an active definition.')
        if(seeds.some(s=>s.id===id)&&id!=='reedbank-rack')throw Error('This definition is required by a working route or estate.')
        db.prepare('UPDATE catalog_items SET retired=1,draft=NULL,rev=rev+1 WHERE id=?').run(id)
      }else throw Error('Unsupported change. IDs and historical editions are retained.')
      if(action!=='draft')db.exec('UPDATE catalog_meta SET edition=edition+1 WHERE id=1')
      return list()
    })
  }
  return {snapshot,list,change,close:()=>db.close()}
}
