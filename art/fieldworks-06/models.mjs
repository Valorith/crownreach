import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Bench, exportModel} from '../fieldworks-01/workshop.mjs'
import {combatPieces} from './combat.mjs'
import {fishPieces} from './fisheries.mjs'
import {transportPieces} from './transport.mjs'
import {combatMarks} from '../../world/openwater-combat-marks.js'
import {fishMarks} from '../../world/openwater-fish-marks.js'
import {transportMarks} from '../../world/openwater-transport-marks.js'

const root = new URL('./', import.meta.url)
for (const dir of ['icons/', 'models/']) mkdirSync(new URL(dir, root), {recursive:true})
const marks = {...combatMarks, ...fishMarks, ...transportMarks}
const sha256 = data => createHash('sha256').update(data).digest('hex')
const pieces = [...combatPieces, ...fishPieces, ...transportPieces]
if (pieces.length !== 24 || new Set(pieces.map(row => row[0])).size !== 24 || Object.keys(marks).length !== 24)
  throw Error('Expected 24 distinct ships with matching marks')

const models = pieces.map(([id, region, kind, tags, build, subfleet]) => {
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
  return {id, name, category, primaryPack:'naval-harbors', subfleet, region, kind, icon:id, file, iconFile,
    version:1, tags:['openwater', subfleet, ...tags.split(' ')], placement:'Developer water berth',
    playerUse:id==='salt-sling-lighter'?'Rose Steps salt barge on its existing voyage':'Selectable item icon',
    footprint:1, variants:[], ...stats, bytes:bytes.length, sha256:sha256(bytes), iconSha256:sha256(svg)}
})
const manifest = {collection:'fieldworks-06', source:'art/fieldworks-06/models.mjs',
  boardSource:'world/openwater-freight.js',
  iconSources:['world/openwater-combat-marks.js','world/openwater-fish-marks.js','world/openwater-transport-marks.js'],
  provenance:'Original Crownreach geometry and marks. All rights reserved by the project owner.', models}
writeFileSync(new URL('manifest.json',root), JSON.stringify(manifest,null,2)+'\n')
