import test from 'node:test'
import assert from 'node:assert/strict'
import { sites, connections, chartEdges, isPassage } from '../public/map.js'
import { atlas } from '../public/atlas.js'

test('every edge-sharing hex is a legal on-island step on both charts and legacy saves', () => {
  assert.equal(new Set(sites.map(s=>s.address)).size,24)
  for (const chart of [{chart:'lantern',chartVersion:2},{chart:'straits',chartVersion:2},{chartVersion:1}]) {
    const graph = connections(chart)
    for(const s of sites) {
      for(const t of sites.filter(t=>t.isle===s.isle)) {
        const dq=s.axial[0]-t.axial[0], dr=s.axial[1]-t.axial[1]
        assert.equal(Math.max(Math.abs(dq),Math.abs(dr),Math.abs(dq+dr))===1,graph[s.id].includes(t.id))
      }
      const g = {...chart,cells:sites.map(()=>null),you:0}
      const svg = atlas(g,s.id,null, false,[],g)
      const neighbours = [...svg.matchAll(/class="province[^"]* adjacent[^"]*" data-site="(\d+)"/g)].map(m=>Number(m[1]))
      assert.deepEqual(neighbours.sort((a,b)=>a-b),[...graph[s.id]].sort((a,b)=>a-b))
      assert(!svg.includes('class="company-piece"'))
      assert(!svg.includes('class="force"'))
      assert.equal((svg.match(/data-hex="/g)||[]).length,24)
      assert.equal((svg.match(/class="lane passage /g)||[]).length,chartEdges(chart).filter(([a,b])=>isPassage(a,b)).length)
    }
  }
})
