import assert from 'node:assert/strict'
import test from 'node:test'
import {drawFlakingHorse,publicRackLoads} from '../world/alder-flaking-horse.js'

test('public receiving bench reads settled rack stock only, including a safe old-world fallback',()=>{
  for(const missing of [null,undefined,'1',NaN,-1,3,.5])assert.equal(publicRackLoads(missing),null)
  const views=[0,1,2].map(n=>{
    assert.equal(publicRackLoads(n),n)
    const triangles=[]
    drawFlakingHorse((a,b,c,ink)=>triangles.push([a,b,c,ink]),n)
    const coords=triangles.flatMap(f=>f.slice(0,3))
    assert.ok(coords.every(p=>p.every(Number.isFinite)))
    assert.ok(Math.abs(Math.min(...coords.map(p=>p[1])))<.04)
    return triangles
  })
  assert.deepEqual(views[1].slice(0,views[0].length),views[0])
  assert.deepEqual(views[2].slice(0,views[1].length),views[1])
  const lot=views[1].length-views[0].length
  assert.ok(lot>0&&views[2].length-views[1].length===lot&&views[2].length<1100)
  console.log('Flaking horse triangle budgets:',views.map(c=>c.length))
})
