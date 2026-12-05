import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Bench, exportModel} from '../fieldworks-01/workshop.mjs'
import {uplandRecipes} from './upland.mjs'
import {watersideRecipes} from './waterside.mjs'
import {serviceRecipes} from './service.mjs'
import {serviceAssemblyMarks} from '../../world/service-assembly-marks.js'
import {pennantRecipe} from './pennant.mjs'
import {uplandAssemblyMarks} from '../../world/upland-assembly-marks.js'
import {watersideAssemblyMarks} from '../../world/waterside-assembly-marks.js'

const pieces = [pennantRecipe,...watersideRecipes,...uplandRecipes,...serviceRecipes]
const marks = {...uplandAssemblyMarks,...watersideAssemblyMarks,...serviceAssemblyMarks}

const root = new URL('./', import.meta.url)
for (const dir of ['icons/', 'models/']) mkdirSync(new URL(dir, root), {recursive:true})
const sha256 = data => createHash('sha256').update(data).digest('hex')
if (pieces.length !== 30 || new Set(pieces.map(row => row[0])).size !== 30 || Object.keys(marks).length !== 30 || pieces.some(([id]) => !marks[id]))
  throw Error('Expected 30 distinct civic models with matching marks')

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
  return {id, name, category, primaryPack:'civic-services-governance', region, kind, icon:id, file, iconFile,
    version:1, tags:['fieldworks-16', 'public-assembly', ...tags.split(' ')], placement:'Developer land parcel',
    playerUse:id==='articles-pennant'?'Roadstead signal for an open station with ratified passage':'Selectable item icon',
    footprint:1, variants:[], ...stats, bytes:bytes.length, sha256:sha256(bytes), iconSha256:sha256(svg)}
})
const manifest = {collection:'fieldworks-16', source:'art/fieldworks-16/models.mjs',
  modelSources:['art/fieldworks-16/upland.mjs','art/fieldworks-16/waterside.mjs','art/fieldworks-16/pennant.mjs','art/fieldworks-16/service.mjs'],
  boardSource:'world/articles-pennant.js',
  iconSources:['world/upland-assembly-marks.js','world/waterside-assembly-marks.js','world/service-assembly-marks.js'],
  provenance:'Original Crownreach geometry and marks. All rights reserved by the project owner.', models}
writeFileSync(new URL('manifest.json',root), JSON.stringify(manifest,null,2)+'\n')
