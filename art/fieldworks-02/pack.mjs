import assert from 'node:assert/strict'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {chromium} from 'playwright-core'
import {marks,markSvg,stageMarks} from '../../world/item-marks.js'
import {models as placements,seeds} from '../../world/catalog/registry.mjs'
import {readMiniature} from '../../world/fieldworks-glb.js'
const root=fileURLToPath(new URL('../../',import.meta.url)),dest=path.join(root,'outputs','crownreach-art-02')
const files=new Map(),hash=b=>createHash('sha256').update(b).digest('hex'),get=f=>readFile(path.join(root,f))
await mkdir(dest,{recursive:true})
const put=(f,b)=>files.set(f,Buffer.isBuffer(b)?b:Buffer.from(b))
async function copy(f,to=f){put(to,await get(f))}
const solids=[],icons=[],legacyLinks=['anchor','linen','basket','sluice','resin','kiln','oar','coil']
for(const edition of [1,2]){
  const folder='art/fieldworks-0'+edition,manifest=JSON.parse(await get(folder+'/manifest.json'))
  for(const name of ['models.mjs','manifest.json','proof.mjs','fieldworks-0'+edition+'.png'])await copy(folder+'/'+name)
  for(const [i,m] of manifest.models.entries()){
    const f=folder+'/'+m.file,preview='art/fieldworks-02/previews/'+m.id+'.png'
    await copy(f);await copy(preview);const mesh=readMiniature(files.get(f))
    assert.equal(mesh.triangles,m.triangles);assert.equal(mesh.parts.length,m.draws)
    solids.push({...m,id:'fieldworks/'+m.id,version:1,icon:m.icon??legacyLinks[i],source:folder+'/models.mjs',file:f,preview,sha256:hash(files.get(f))})
  }
}
await copy('art/fieldworks-01/workshop.mjs');await copy('art/fieldworks-01/README.md')
for(const key of ['linen','salt','resin','coil'])await copy('art/fieldworks-01/icons/'+key+'.svg')
for(const f of ['variant-marks.mjs','pack.mjs','README.md'])await copy('art/fieldworks-02/'+f)
const sources=['world/item-marks.js','world/fieldworks-marks.js','world/workshop-marks.js','world/asset-recipe.js','world/fieldworks-glb.js','world/catalog/registry.mjs','world/coast-mesh.js','world/winter-mesh.js','world/jungle-mesh.js','world/coastal-art.js','world/coast-camera.js','world/regional-catalog.js','world/winter-catalog.js','world/jungle-catalog.js','world/regional-instrument.js','world/winter-instrument.js','world/jungle-instrument.js','world/strategic-atlas.js','public/great-chart.js','public/merehaven-chart.js','public/atlas.js','public/soundings-atlas.js','public/map.js','public/miniatures.js','public/icons.js','public/mark.svg']
for(const f of sources)await copy(f)
// Preserve the editable inline drawing strings in mixed UI files without archiving game pages or application bundles.
const embedded=[]
for(const source of ['public/app.js','public/exchange.js','world/bearings.js','world/chart.html','world/coast-view.js','world/deck.js','world/foothold.js','world/house-view.js','world/packet-instrument.js','world/packet-view.js','world/paper-chart.js','world/pilot.js','world/roadstead-view.js']){
  const body=await get(source),lines=body.toString('utf8').split(/\r?\n/)
  const drawing=lines.flatMap((line,i)=>/<(?:svg|path|circle|rect|ellipse|polygon|polyline|line|g)\b/.test(line)?[(i+1)+'  '+line.trim()]:[])
  const file='embedded-geometry/'+source+'.txt'
  if(drawing.length){put(file,drawing.join('\n')+'\n');embedded.push({source,sourceSha256:hash(body),file,lines:drawing.length})}
}
const groupings=new Map()
for(const [id,m] of Object.entries(marks)){
  const filename='icons/'+id+'.svg',svg=markSvg(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace('aria-hidden="true"','role="img"').replace('stroke="currentColor"','stroke="#443e36"').replace('>'+m.art,'><title>'+m.name+'</title>'+m.art)
  put(filename,svg)
  icons.push({id,name:m.name,category:m.group,biome:'shared',version:1,file:filename,sha256:hash(svg),source:id.startsWith('fieldworks-')?'art/fieldworks-01/icons/'+id.slice('fieldworks-'.length)+'.svg':['Freight','Materials & stores','Buildings & stages'].includes(m.group)?'world/item-marks.js':'world/workshop-marks.js'})
  if(!groupings.has(m.group))groupings.set(m.group,[])
  groupings.get(m.group).push('<figure>'+svg+'<figcaption>'+m.name+'</figcaption></figure>')
}
assert.equal(new Set(Object.values(marks).map(m=>m.art)).size,icons.length)
for(const a of [...solids,...icons])assert.ok(files.has(a.source),a.source)
const sheet='<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownreach · Maker’s marks</title><style>*{box-sizing:border-box}body{margin:0;padding:24px 32px 30px;background:#eee9dc;color:#25483e;font:15px Georgia,serif}header{border-bottom:2px solid #687969;display:flex;align-items:baseline;justify-content:space-between}h1{font-size:38px;font-weight:normal;margin:0 0 8px}header span,h2{font:600 12px system-ui;letter-spacing:.10em;text-transform:uppercase}h2{color:#51624f;margin:16px 0 5px}.rack{display:grid;grid-template-columns:repeat(auto-fill,minmax(91px,1fr));gap:3px}figure{margin:0;padding:5px 2px 8px;border-bottom:1px solid #cbc6b1;text-align:center}svg{width:32px;height:32px;display:block;margin:0 auto 4px}figcaption{font-size:13px}@media(max-width:600px){body{padding:14px}.rack{grid-template-columns:repeat(3,1fr)}h1{font-size:26px}header{display:block}}</style><header><h1>The maker’s marks</h1><span>Crownreach · '+icons.length+' engraved dies</span></header>'+Array.from(groupings,([g,figs])=>'<section><h2>'+g.replaceAll('&','&amp;')+'</h2><div class="rack">'+figs.join('')+'</div></section>').join('')
put('icon-sheet.html',sheet)
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH??'C:/Program Files/Google/Chrome/Application/chrome.exe'})
try{
  const page=await browser.newPage({viewport:{width:1240,height:900},deviceScaleFactor:1.25})
  await page.setContent(sheet);assert.equal(await page.locator('figure svg').count(),icons.length)
  const bounds=await page.locator('figure svg').evaluateAll(nodes=>nodes.map(n=>{const b=n.getBBox();return b.width*b.height}))
  assert.ok(bounds.every(n=>n>50))
  put('icon-sheet.png',await page.screenshot({fullPage:true}))
}finally{await browser.close()}
const manifest={collection:'Crownreach Fieldworks',edition:2,provenance:'Original Crownreach procedural geometry and hand-drawn vector art. No external meshes, textures or reference media included.',dependencies:{three:'0.180.0 (MIT), including RoundedBoxGeometry and GLTFLoader',preview:'Playwright Core with local Chromium'},coordinateSystem:'Right handed, Y up. Board hex radius 2. GLB units equal board units.',models:solids,icons,gameBindings:{items:seeds,stages:stageMarks,proceduralModels:placements},sourceInventory:sources,embeddedGeometry:embedded}
put('manifest.json',JSON.stringify(manifest,null,2)+'\n')
put('index.html','<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Crownreach Fieldworks</title><style>body{max-width:1040px;margin:auto;padding:24px;background:#eee9dc;color:#25483e;font:18px Georgia}a{color:#255f53}img{width:100%;height:auto}h1,h2{font-weight:normal}nav{display:flex;gap:20px;flex-wrap:wrap}</style><h1>Crownreach Fieldworks</h1><nav><a href="icon-sheet.html">Browse 76 maker’s marks</a><a href="manifest.json">Asset index</a><a href="SHA256SUMS.txt">Checksums</a></nav><h2>Quay &amp; hinterland</h2><img alt="Six new original models" src="art/fieldworks-02/fieldworks-02.png"><h2>The four regions</h2><img alt="Eight regional miniatures" src="art/fieldworks-01/fieldworks-01.png">')
put('SHA256SUMS.txt',[...files].sort(([a],[b])=>a.localeCompare(b,'en')).map(([f,b])=>hash(b)+'  '+f).join('\n')+'\n')
for(const name of ['manifest.json','icon-sheet.png','SHA256SUMS.txt'])await writeFile(path.join(dest,name),files.get(name))
// An allowlist feeds the ZIP directly. No checkout, output or user-data directory is archived.
const target=path.join(dest,'Crownreach-Fieldworks-02.zip')
const script='import sys,json,base64,zipfile,hashlib\npayload=json.load(sys.stdin)\nwith zipfile.ZipFile(sys.argv[1],"w") as z:\n for name,data in sorted(payload.items()):\n  e=zipfile.ZipInfo(name,(2026,1,1,0,0,0)); e.compress_type=zipfile.ZIP_DEFLATED; z.writestr(e,base64.b64decode(data))\nwith zipfile.ZipFile(sys.argv[1]) as z:\n assert z.testzip() is None\n for line in z.read("SHA256SUMS.txt").decode().splitlines():\n  digest,name=line.split("  ",1); assert hashlib.sha256(z.read(name)).hexdigest()==digest'
const zipped=spawnSync('python',['-c',script,target],{input:JSON.stringify(Object.fromEntries([...files].map(([n,b])=>[n,b.toString('base64')]))),encoding:'utf8',windowsHide:true})
if(zipped.status!==0)throw Error(zipped.stderr||String(zipped.error))
const zip=await readFile(target);await writeFile(target+'.sha256',hash(zip)+'  '+path.basename(target)+'\n')
console.log(JSON.stringify({files:files.size,models:solids.length,icons:icons.length,bytes:zip.length,sha256:hash(zip),target},null,2))
