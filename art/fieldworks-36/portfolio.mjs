// Read-only audit. Run at the repository root against the committed v10 and v25 baselines.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {navalFleet} from '../../scripts/naval-fleets.mjs'
import {markIds} from '../../world/item-marks.js'

const baseline='a2fda09b68581ab39a8cd3b44412cd3bb00abb89', v25='df27f2c9a54f70f235003a82c4deddf903796295'
const git=(...args)=>execFileSync('git',args,{maxBuffer:10_000_000})
const sha=b=>createHash('sha256').update(b).digest('hex')
const historical=(ref,path)=>git('show',ref+':'+path)
const paths=ref=>git('ls-tree','-r','--name-only',ref,'--','art').toString().split(/\r?\n/).filter(p=>/^art\/fieldworks-\d+\/manifest\.json$/.test(p))
const then=ref=>new Map(paths(ref).flatMap(p=>JSON.parse(historical(ref,p)).models.map(m=>[m.id,{m,dir:p.slice(0,p.lastIndexOf('/'))}])))
const old=then(baseline),published=then(v25),ids=new Set(),icons=new Set(),paired=new Set(),categories={},meshDigests=new Set()
const folders=readdirSync('art').filter(n=>/^fieldworks-\d+$/.test(n)).sort()
for(const dir of folders){
  const base='art/'+dir+'/'
  for(const m of JSON.parse(readFileSync(base+'manifest.json')).models){
    assert.ok(!ids.has(m.id),m.id);ids.add(m.id)
    const mesh=sha(readFileSync(base+m.file));meshDigests.add(mesh)
    if(m.icon){assert.ok(markIds.includes(m.icon),m.icon);icons.add(m.icon)}
    if(old.has(m.id))assert.equal(mesh,sha(historical(baseline,old.get(m.id).dir+'/'+old.get(m.id).m.file)),m.id)
    if(!m.primaryPack)continue
    assert.ok(m.iconFile&&!paired.has(m.icon),m.id);paired.add(m.icon)
    assert.equal(mesh,m.sha256);assert.equal(sha(readFileSync(base+m.iconFile)),m.iconSha256)
    const row=categories[m.primaryPack]??={paired:0,credited:0,inV25:0,fieldworks35:0,fieldworks36:0}
    row.paired++
    if(navalFleet(m).fleetCredit!==false)row.credited++
    if(published.has(m.id)){
      const original=published.get(m.id).m
      assert.equal(m.sha256,original.sha256,m.id)
      assert.equal(m.iconSha256,original.iconSha256,m.id)
      row.inV25++
    }
    if(dir==='fieldworks-35')row.fieldworks35++
    if(dir==='fieldworks-36')row.fieldworks36++
  }
}
assert.ok([...old.keys(),...published.keys()].every(id=>ids.has(id)))
// The historical mark module contains only its authored maps and a deferred import helper.
// Evaluate the original registry unmodified with its own local-module imports in data URLs.
const resolveHistoric=path=>{
  const src=historical(baseline,'world/'+path).toString().replace(/from '\.\/([\w.-]+)'/g,(_,file)=>"from '"+resolveHistoric(file)+"'")
  return 'data:text/javascript;base64,'+Buffer.from(src).toString('base64')
}
const oldMarks=(await import(resolveHistoric('item-marks.js'))).markIds
assert.ok(oldMarks.every(id=>markIds.includes(id)))
const credited=Object.values(categories).reduce((v,c)=>v+c.credited,0)
assert.equal(Object.keys(categories).length,15);assert.equal(credited,796)
assert.equal(ids.size,meshDigests.size)
console.log(JSON.stringify({baseline,v25,modelIds:ids.size,uniqueGlbDigests:meshDigests.size,oldModelsVerified:old.size,
  inV25:published.size,primaryPairs:paired.size,credited,modelReferencedIconIds:icons.size,
  registryIconIds:markIds.length,retainedBaselineIconIds:oldMarks.length,
  unassignedLegacyModels:ids.size-paired.size,categories},null,2))
