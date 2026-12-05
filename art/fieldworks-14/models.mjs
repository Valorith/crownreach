import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Bench, exportModel} from '../fieldworks-01/workshop.mjs'
import {uplandRecipes} from './upland.mjs'
import {watersideRecipes} from './waterside.mjs'
import {cooperRecipe} from './cooper.mjs'
import {uplandLaneMarks} from '../../world/upland-lane-marks.js'
import {watersideLaneMarks} from '../../world/waterside-lane-marks.js'

const pieces = [cooperRecipe,...watersideRecipes,...uplandRecipes]
const marks = {...uplandLaneMarks,...watersideLaneMarks}

const root = new URL('./', import.meta.url)
for (const dir of ['icons/', 'models/']) mkdirSync(new URL(dir, root), {recursive:true})
const sha256 = data => createHash('sha256').update(data).digest('hex')
if (pieces.length !== 28 || new Set(pieces.map(row => row[0])).size !== 28 || Object.keys(marks).length !== 28 || pieces.some(([id]) => !marks[id]))
  throw Error('Expected 28 distinct housing models with matching marks')

const models = pieces.map(([id, region, kind, tags, build]) => {
  const {name, group:category, art} = marks[id]
  const bench = new Bench()
  build(bench)
  let ground = Infinity
  for (const part of bench.parts.values())
    for (let j=1; j<part.position.length; j+=3) ground = Math.min(ground, part.position[j]+part.origin[1])
  for (const part of bench.parts.values())
    for (let j=1; j<part.position.length; j+=3) part.position[j] -= ground

  const file = 'models/'+id+'.glb', iconFile = 'icons/'+id+'.svg'
  const stats = exportModel(bench, id, new URL(file, root))
  const bytes = readFileSync(new URL(file, root))
  const title = name.replaceAll('&','&amp;').replaceAll('<','&lt;')
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#453e35" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><title>'+title+'</title>'+art+'</svg>\n'
  writeFileSync(new URL(iconFile, root), svg)
  return {id, name, category, primaryPack:'towns-housing', region, kind, icon:id, file, iconFile,
    version:1, tags:['fieldworks-14', 'courts-and-quarters', ...tags.split(' ')], placement:'Developer land parcel',
    playerUse:id==='cooper-yard-lodging'?'Reedbank cooper yard after the first paid standard salt sale':'Selectable item icon',
    footprint:1, variants:[], ...stats, bytes:bytes.length, sha256:sha256(bytes), iconSha256:sha256(svg)}
})
const manifest = {collection:'fieldworks-14', source:'art/fieldworks-14/models.mjs',
  modelSources:['art/fieldworks-14/upland.mjs','art/fieldworks-14/waterside.mjs','art/fieldworks-14/cooper.mjs'],
  boardSource:'world/cooper-lodging.js',
  iconSources:['world/upland-lane-marks.js','world/waterside-lane-marks.js'],
  provenance:'Original Crownreach geometry and marks. All rights reserved by the project owner.', models}
writeFileSync(new URL('manifest.json',root), JSON.stringify(manifest,null,2)+'\n')
