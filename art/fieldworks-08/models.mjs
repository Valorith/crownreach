import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Bench, exportModel} from '../fieldworks-01/workshop.mjs'
import {fleet} from './fleet.mjs'
import {workboats} from './workboats.mjs'
import {soundingsMarks as marks} from '../../world/soundings-marks.js'

const root = new URL('./', import.meta.url)
for (const dir of ['icons/', 'models/']) mkdirSync(new URL(dir, root), {recursive:true})
const sha256 = data => createHash('sha256').update(data).digest('hex')
const pieces = [...fleet, ...workboats]
if (pieces.length !== 26 || new Set(pieces.map(row => row[0])).size !== 26 || Object.keys(marks).length !== 26)
  throw Error('Expected 26 distinct ships with matching marks')

const models = pieces.map(([id, region, tags, build, subfleet]) => {
  const {name, group:category, art} = marks[id]
  const bench = new Bench()
  build(bench)
  let keel = Infinity
  for (const part of bench.parts.values())
    for (let j=1; j<part.position.length; j+=3) keel = Math.min(keel, part.position[j]+part.origin[1])
  for (const part of bench.parts.values())
    for (let j=1; j<part.position.length; j+=3) part.position[j] -= keel

  const file = 'models/'+id+'.glb', iconFile = 'icons/'+id+'.svg'
  const stats = exportModel(bench, id, new URL(file, root))
  const bytes = readFileSync(new URL(file, root))
  const title = name.replaceAll('&','&amp;').replaceAll('<','&lt;')
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#453e35" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><title>'+title+'</title>'+art+'</svg>\n'
  writeFileSync(new URL(iconFile, root), svg)
  return {id, name, category, primaryPack:'naval-harbors', subfleet, region, kind:'vehicle', icon:id, file, iconFile,
    version:1, tags:['soundings', subfleet, ...tags.split(' ')], placement:'Developer water berth',
    playerUse:id==='cord-cradle-canoe'?'Captain-owned Rainward hawser voyage':'Selectable item icon',
    footprint:1, variants:[], ...stats, bytes:bytes.length, sha256:sha256(bytes), iconSha256:sha256(svg)}
})
const manifest = {collection:'fieldworks-08', source:'art/fieldworks-08/models.mjs',
  boardSource:'world/cord-cradle.js',
  iconSources:['world/soundings-marks.js'],
  provenance:'Original Crownreach geometry and marks. All rights reserved by the project owner.', models}
writeFileSync(new URL('manifest.json',root), JSON.stringify(manifest,null,2)+'\n')
