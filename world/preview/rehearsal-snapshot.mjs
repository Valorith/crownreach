import {canCallForTow} from '../regional-catalog.js'
import {requireWorldStorage} from './storage-boundary.mjs'
// Offline fixture operator only. This module is absent from the Site bundle.
import {createHash} from 'node:crypto'
import {greatSites} from '../../public/great-chart.js'

const checksum=text=>createHash('sha256').update(text).digest('hex')
const tables={
  preview_sea:['id','revision','state'],
  preview_tides:['tide','record'],
  preview_charters:['digest','owner','seat','checkpoint'],
  account_links:['site_user_id','google_subject']
}
function requireValid(condition,reason){if(!condition)throw Error('Invalid world snapshot: '+reason)}
function verify(data,scope){
  requireValid(data?.format==='shared-soundings-rehearsal/1'&&data.owner===scope.owner&&data.origin===scope.origin,'scope or format')
  const rows=data.tables
  for(const [name,columns] of Object.entries(tables)){
    requireValid(Array.isArray(rows?.[name])&&rows[name].every(r=>r&&Object.keys(r).length===columns.length&&columns.every(c=>Object.hasOwn(r,c))),name)
  }
  requireValid(Object.keys(rows).length===Object.keys(tables).length,'unexpected tables')
  const [row]=rows.preview_sea
  requireValid(rows.preview_sea.length===1&&row.id===1&&Number.isSafeInteger(row.revision)&&row.revision>=0,'revision')
  const w=JSON.parse(row.state),a=w.interregions,f=a?.fishery
  requireValid(w.version===1&&w.coast?.revision===6&&[2,3,4].includes(f?.version)&&a.jungle&&a.winter,'unsupported coast')
  const yard=a.markets?.ochre
  requireValid(yard&&(!Object.hasOwn(yard,'riverLots')||[0,1,2].includes(yard.riverLots)),'river works')
  requireValid(!Object.hasOwn(yard,'uplandRack')||([1,2].includes(yard.uplandRack)&&yard.uplandRack<=yard.riverLots),'upland rack')
  if(Object.hasOwn(yard,'towpath')){
    const p=yard.towpath
    if(p&&Object.hasOwn(p,'towSignal')){
      const waiting=Object.values(a.traders??{}).some(trader=>canCallForTow(p,trader,w.tide))
      requireValid(p.towSignal===true&&waiting,'tow signal without a held barge')
    }
    requireValid(p&&yard.riverLots>=1&&Number.isSafeInteger(p.crest)&&p.crest>=21&&(p.crest-21)%36===0&&
      w.tide>=p.crest-4&&w.tide<=p.crest+5,'towpath forecast')
    if(p.used==='brace'){
      requireValid(yard.highWalk===true&&w.tide>=p.crest-3&&p.opens===p.crest,'braced towpath')
    }else{
      requireValid([null,'sale','repair'].includes(p.used)&&(!p.used||w.tide>p.crest)&&
        (p.used==='repair'?p.opens>p.crest&&p.opens<p.crest+5&&p.opens<=w.tide:p.opens===p.crest+5),'towpath')
    }
  }
  requireValid(Number.isSafeInteger(yard.stock)&&yard.stock>=0&&yard.stock<=(yard.riverLots===2?5:4)+(yard.uplandRack??0),'salt racks')
  requireValid(Number.isSafeInteger(w.due)&&w.due>0&&Number.isSafeInteger(w.tide)&&w.tide>=4,'deadline')
  requireValid(w.tideLength===undefined||(Number.isSafeInteger(w.tideLength)&&w.tideLength>=5000&&w.tideLength<=86400000),'tide length')
  requireValid(Array.isArray(w.kingdoms)&&w.owners?.length===greatSites.length&&w.respite?.length===w.owners.length,'geography')
  const stair=a.jungle.shellStair
  requireValid(!Object.hasOwn(a.jungle,'shellStair')||stair===true,'Shell Stair edition')
  if(!stair){
    const isStairHaul=load=>load?.source==='plait'&&load.course==='carry'
    const needsStair=w.kingdoms.some(k=>{
      if(!k)return false
      const trader=a.traders?.[k.seat]
      return isStairHaul(trader?.cargo)||isStairHaul(trader?.reedReceipt)||
        (k.order?.type==='braid-ship'&&k.order.course==='carry'&&trader?.braid?.site==='plait')
    })
    requireValid(!needsStair,'Shell Stair shipment without its terrain edition')
  }
  const known=seat=>Number.isInteger(seat)&&Boolean(w.kingdoms[seat])&&w.kingdoms[seat].seat===seat
  requireValid(w.owners.every(seat=>seat===null||known(seat)),'ownership')
  for(const [kind,count] of [['salt',a.markets.ochre.stock],['pitch',a.winter.pitch],['nets',a.winter.nets]]){
    requireValid(Array.isArray(f[kind])&&f[kind].length===count&&f[kind].every(s=>s===null||known(s)),'production ledger')
  }
  const log=rows.preview_tides.map(r=>JSON.parse(r.record))
  requireValid(log.length===w.tide&&log.every((e,i)=>e.tide===i+1&&rows.preview_tides[i].tide===e.tide&&Array.isArray(e.events)),'missing or inconsistent tide')
  requireValid(JSON.stringify(log.slice(-4))===JSON.stringify(w.journal),'journal does not match world')
  const seats=new Set()
  for(const c of rows.preview_charters){
    requireValid(c.owner===scope.owner&&/^(?:account:)?[0-9a-f]{64}$/.test(c.digest)&&known(c.seat)&&!w.kingdoms[c.seat].npc&&!seats.has(c.seat),'charter binding')
    const mark=JSON.parse(c.checkpoint)
    requireValid(Number.isInteger(mark?.tide)&&mark.tide<=w.tide&&mark.tide>=0&&Array.isArray(mark.holdings)&&Array.isArray(mark.linked),'return checkpoint')
    seats.add(c.seat)
  }
  requireValid(w.kingdoms.every(k=>!k||k.npc||seats.has(k.seat)),'unbound captain')
  const links=data.tables.account_links
  requireValid(links.every(link=>typeof link.site_user_id==='string'&&link.site_user_id.length>0&&typeof link.google_subject==='string'&&link.google_subject.length>0),'subject binding')
  requireValid(new Set(links.map(l=>l.google_subject)).size===links.length&&new Set(links.map(l=>l.site_user_id)).size===links.length,'duplicate subject binding')
  return w
}

export async function snapshot(db,scope){
  await requireWorldStorage(db)
  const names=Object.keys(tables)
  const reads=names.map(n=>db.prepare('SELECT '+tables[n].join(',')+' FROM '+n+' ORDER BY '+tables[n][0]))
  const result=await db.batch(reads)
  const data={format:'shared-soundings-rehearsal/1',owner:scope.owner,origin:scope.origin,
    tables:Object.fromEntries(names.map((name,i)=>[name,result[i].results]))}
  verify(data,scope)
  const document=JSON.stringify(data)
  return {document,sha256:checksum(document)}
}

export async function restore(db,archive,scope){
  await requireWorldStorage(db)
  requireValid(typeof archive?.document==='string'&&checksum(archive.document)===archive.sha256,'checksum')
  const data=JSON.parse(archive.document),world=verify(data,scope)
  // This first insert and every restored row share one D1 transaction. A racing
  // initializer or any occupied destination fails the NOT NULL/primary-key guard.
  const occupied=[...Object.keys(tables),'sessions','login_requests'].map(n=>'EXISTS(SELECT 1 FROM '+n+')').join(' OR ')
  const [sea]=data.tables.preview_sea
  const writes=[db.prepare('INSERT INTO preview_sea(id,revision,state) VALUES(1,?,CASE WHEN '+occupied+' THEN NULL ELSE ? END)').bind(sea.revision,sea.state)]
  for(const [name,columns] of Object.entries(tables)){
    if(name==='preview_sea')continue
    const insert=db.prepare('INSERT INTO '+name+'('+columns.join(',')+') VALUES('+columns.map(()=>'?').join(',')+')')
    for(const row of data.tables[name])writes.push(insert.bind(...columns.map(c=>row[c])))
  }
  await db.batch(writes)
  return {tide:world.tide,due:world.due,revision:sea.revision}
}
