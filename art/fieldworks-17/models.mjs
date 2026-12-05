import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Bench, exportModel} from '../fieldworks-01/workshop.mjs'
import {uplandRecipes} from './upland.mjs'
import {watersideRecipes} from './waterside.mjs'
import {finishingRecipes} from './finishing.mjs'
import {finishingWorkshopMarks} from '../../world/finishing-workshop-marks.js'
import {workpieceRecipe} from './workpiece.mjs'
import {uplandWorkshopMarks} from '../../world/upland-workshop-marks.js'
import {watersideWorkshopMarks} from '../../world/waterside-workshop-marks.js'

const pieces = [workpieceRecipe,...watersideRecipes,...uplandRecipes,...finishingRecipes]
const marks = {...uplandWorkshopMarks,...watersideWorkshopMarks,...finishingWorkshopMarks}

const root = new URL('./', import.meta.url)
for (const dir of ['icons/', 'models/']) mkdirSync(new URL(dir, root), {recursive:true})
const sha256 = data => createHash('sha256').update(data).digest('hex')
if (pieces.length !== 22 || new Set(pieces.map(row => row[0])).size !== 22 || Object.keys(marks).length !== 22 || pieces.some(([id]) => !marks[id]))
  throw Error('Expected 22 distinct workshop models with matching marks')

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
  return {id, name, category, primaryPack:'crafting-industry', region, kind, icon:id, file, iconFile,
    version:1, tags:['fieldworks-17', 'workshop-yard', ...tags.split(' ')], placement:'Developer land parcel',
    playerUse:id==='alder-flaking-horse'?'Alder Rope Stage flaking horse carrying settled public repair coils':'Selectable item icon',
    footprint:1, variants:[], ...stats, bytes:bytes.length, sha256:sha256(bytes), iconSha256:sha256(svg)}
})
const manifest = {collection:'fieldworks-17', source:'art/fieldworks-17/models.mjs',
  modelSources:['art/fieldworks-17/upland.mjs','art/fieldworks-17/waterside.mjs','art/fieldworks-17/workpiece.mjs','art/fieldworks-17/finishing.mjs'],
  boardSource:'world/alder-flaking-horse.js',
  iconSources:['world/upland-workshop-marks.js','world/waterside-workshop-marks.js','world/finishing-workshop-marks.js'],
  provenance:'Original Crownreach geometry and marks. All rights reserved by the project owner.', models}
writeFileSync(new URL('manifest.json',root), JSON.stringify(manifest,null,2)+'\n')
