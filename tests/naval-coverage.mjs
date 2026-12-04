import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {navalFleet} from '../scripts/naval-fleets.mjs'

const assets=['03','04','05','06'].flatMap(edition=>JSON.parse(readFileSync(
  new URL('../art/fieldworks-'+edition+'/manifest.json',import.meta.url))).models)
const totals={},quota={}
for(const asset of assets){
  const {subfleet,fleetCredit}=navalFleet(asset)
  if(!subfleet)continue
  totals[subfleet]=(totals[subfleet]??0)+1
  if(fleetCredit)quota[subfleet]=(quota[subfleet]??0)+1
}
assert.equal(new Set(assets.map(a=>a.id)).size,assets.length)
assert.deepEqual(totals,{combat:11,fishing:11,transport:14,utility:2,harbor:26})
assert.deepEqual(quota,{combat:11,fishing:11,transport:14,utility:2,harbor:12})
assert.equal(Object.values(quota).reduce((sum,n)=>sum+n),50)
console.log('Naval: 64 distinct library pairs; 38 vessels plus 12 credited harbor functions. 46 vessel places remain in the 96-pair target.')
