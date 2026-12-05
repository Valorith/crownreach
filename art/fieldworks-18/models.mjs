import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Bench, exportModel} from '../fieldworks-01/workshop.mjs'
import {uplandRecipes} from './upland.mjs'
import {watersideRecipes} from './waterside.mjs'
import {finishingRecipes} from './finishing.mjs'
import {finishingGuildMarks} from '../../world/finishing-guild-marks.js'
import {uplandGuildMarks} from '../../world/upland-guild-marks.js'
import {watersideGuildMarks} from '../../world/waterside-guild-marks.js'

const pieces = [...watersideRecipes,...uplandRecipes,...finishingRecipes]
const marks = {...uplandGuildMarks,...watersideGuildMarks,...finishingGuildMarks}

const root = new URL('./', import.meta.url)
for (const dir of ['icons/', 'models/']) mkdirSync(new URL(dir, root), {recursive:true})
const sha256 = data => createHash('sha256').update(data).digest('hex')
if (pieces.length !== 28 || new Set(pieces.map(row => row[0])).size !== 28 || Object.keys(marks).length !== 28 || pieces.some(([id]) => !marks[id]))
  throw Error('Expected 28 distinct workshop models with matching marks')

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
    version:1, tags:['fieldworks-18', 'workshop-yard', ...tags.split(' ')], placement:'Developer land parcel',
    playerUse:'Developer parcel preview and selectable item mark',
    footprint:1, variants:[], ...stats, bytes:bytes.length, sha256:sha256(bytes), iconSha256:sha256(svg)}
})
const manifest = {collection:'fieldworks-18', source:'art/fieldworks-18/models.mjs',
  modelSources:['art/fieldworks-18/upland.mjs','art/fieldworks-18/waterside.mjs','art/fieldworks-18/finishing.mjs'],
  iconSources:['world/upland-guild-marks.js','world/waterside-guild-marks.js','world/finishing-guild-marks.js'],
  provenance:'Original Crownreach geometry and marks. All rights reserved by the project owner.', models}
writeFileSync(new URL('manifest.json',root), JSON.stringify(manifest,null,2)+'\n')
