import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Bench, exportModel} from '../fieldworks-01/workshop.mjs'
import {pieces} from './frontiers.mjs'
import {frontierMarks as marks} from '../../world/frontier-marks.js'

const root = new URL('./', import.meta.url)
for (const dir of ['icons/', 'models/']) mkdirSync(new URL(dir, root), {recursive:true})
const sha256 = data => createHash('sha256').update(data).digest('hex')
if (pieces.length !== 20 || new Set(pieces.map(row => row[0])).size !== 20 || Object.keys(marks).length !== 20 || pieces.some(([id]) => !marks[id]))
  throw Error('Expected 20 distinct frontiers models with matching marks')

const models = pieces.map(([id, region, kind, tags, build]) => {
  const {name, group:category, art} = marks[id]
  const bench = new Bench()
  build(bench)
  let ground = Infinity
  for (const part of bench.parts.values())
    for (let j=1; j<part.position.length; j+=3) ground = Math.min(ground, part.position[j]+part.origin[1])
  for (const part of bench.parts.values())
    for (let j=1; j<part.position.length; j+=3) part.position[j] -= ground

  // Quantize this collection at authoring time, before the original is hashed.
  // One parcel unit has 1,024 steps; this keeps subpixel tool edges and normal detail.
  for(const part of bench.parts.values()){
    for(let j=0;j<part.position.length;j++)part.position[j]=Math.round(part.position[j]*1024)/1024
    for(let j=0;j<part.normal.length;j++)part.normal[j]=Math.round(part.normal[j]*1024)/1024
  }
  const file = 'models/'+id+'.glb', iconFile = 'icons/'+id+'.svg'
  const stats = exportModel(bench, id, new URL(file, root))
  if(stats.draws!==1 || stats.bounds[0][1]!==0 ||
      [0,2].some(axis=>stats.bounds[0][axis]<-.5 || stats.bounds[1][axis]>.5))
    throw Error('Model exceeds its single parcel or lost its ground plane: '+id)
  const bytes = readFileSync(new URL(file, root))
  const title = name.replaceAll('&','&amp;').replaceAll('<','&lt;')
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#453e35" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><title>'+title+'</title>'+art+'</svg>\n'
  writeFileSync(new URL(iconFile, root), svg)
  return {id, name, category, primaryPack:'exploration-diplomacy-frontiers', region, kind, icon:id, file, iconFile,
    version:1, tags:[...new Set(['fieldworks-25','frontiers',...tags.split(' ')])], placement:'Developer land parcel',
    playerUse:id==='harbour-diopter'?'Mooring comparison sight on the ordinary board; open catalogue pose':'Developer parcel preview and selectable item mark',
    footprint:1, variants:[], ...stats, bytes:bytes.length, sha256:sha256(bytes), iconSha256:sha256(svg)}
})
const manifest = {collection:'fieldworks-25', source:'art/fieldworks-25/models.mjs',
  boardSource:'world/mooring-sight.js',
  modelSources:['art/fieldworks-25/frontiers.mjs','art/fieldworks-20/terrain-tools.mjs'],
  iconSources:['world/frontier-marks.js'],
  provenance:'Original Crownreach geometry and marks. All rights reserved by the project owner.', models}
writeFileSync(new URL('manifest.json',root), JSON.stringify(manifest,null,2)+'\n')
