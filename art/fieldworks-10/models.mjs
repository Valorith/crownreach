import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {Bench, exportModel} from '../fieldworks-01/workshop.mjs'
import {pastureRecipes} from './pasture.mjs'
import {croftRecipes} from './croft.mjs'
import {pastureMarks} from '../../world/pasture-marks.js'
import {croftMarks} from '../../world/croft-marks.js'

const pieces = [...pastureRecipes, ...croftRecipes]
const marks = {...pastureMarks, ...croftMarks}

const root = new URL('./', import.meta.url)
for (const dir of ['icons/', 'models/']) mkdirSync(new URL(dir, root), {recursive:true})
const sha256 = data => createHash('sha256').update(data).digest('hex')
if (pieces.length !== 27 || new Set(pieces.map(row => row[0])).size !== 27 || Object.keys(marks).length !== 27)
  throw Error('Expected 27 distinct farm models with matching marks')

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
  return {id, name, category, primaryPack:'farming-husbandry', region, kind, icon:id, file, iconFile,
    version:1, tags:['fieldworks-10', 'husbandry', ...tags.split(' ')], placement:'Developer land parcel',
    playerUse:id==='grist-hopper'?'Public commissioned packet-mill fitting':'Selectable item icon',
    footprint:1, variants:[], ...stats, bytes:bytes.length, sha256:sha256(bytes), iconSha256:sha256(svg)}
})
const manifest = {collection:'fieldworks-10', source:'art/fieldworks-10/models.mjs',
  boardSource:'world/grist-hopper.js',
  iconSources:['world/pasture-marks.js','world/croft-marks.js'],
  provenance:'Original Crownreach geometry and marks. All rights reserved by the project owner.', models}
writeFileSync(new URL('manifest.json',root), JSON.stringify(manifest,null,2)+'\n')
