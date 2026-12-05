import {readFile} from 'node:fs/promises'
import {navalFleet} from './naval-fleets.mjs'
import {gzipSync} from 'node:zlib'
import {assets as world} from '../world/assets.mjs'
export async function registerAssets(at){
  const files=[],desk={}
  async function source(f,encoding){files.push(f);return readFile(at(f),encoding)}
  for(const [url,file,type] of [
    ['/catalog','editor.html','text/html'],['/catalog/editor.css','editor.css','text/css'],
    ['/catalog/editor.js','editor.js','text/javascript'],['/catalog/specimen.js','specimen.js','text/javascript'],
    ['/catalog/art-shelf.js','art-shelf.js','text/javascript'],['/catalog/mesh-print.js','mesh-print.js','text/javascript']]){
    let body=await source('world/catalog/'+file,'utf8')
    if(type==='text/javascript'){
      body=body.replace(/(['"])(\/[\w.-]+)\1/g,(match,q,id)=>world.has(id)?q+'/world-assets'+id+q:match)
      if(file==='specimen.js')body=body.replace("import('/'+file)","import('/world-assets/'+file)")
    }
    desk[url]=[type+'; charset=utf-8',body]
  }
  const collection=[]
  for(const folder of ['fieldworks-01','fieldworks-02','fieldworks-03','fieldworks-04','fieldworks-05','fieldworks-06','fieldworks-07','fieldworks-08','fieldworks-09','fieldworks-10','fieldworks-11','fieldworks-12','fieldworks-13','fieldworks-14','fieldworks-15','fieldworks-16','fieldworks-17','fieldworks-18','fieldworks-19','fieldworks-20','fieldworks-21','fieldworks-22','fieldworks-23','fieldworks-24','fieldworks-25','fieldworks-26','fieldworks-27','fieldworks-28','fieldworks-29','fieldworks-30','fieldworks-31','fieldworks-32','fieldworks-33','fieldworks-34','fieldworks-35','fieldworks-36']){
    const manifest=JSON.parse(await source('art/'+folder+'/manifest.json','utf8'))
    for(const model of manifest.models){
      const thumb='/catalog/miniatures/'+model.id+(model.iconFile?'.svg':'.png')
      desk[thumb]=model.iconFile
        ? ['image/svg+xml',await source('art/'+folder+'/'+model.iconFile,'utf8')]
        : ['image/png',(await source('art/fieldworks-02/previews/'+model.id+'.png')).toString('base64')]
      const original='/catalog/originals/'+model.id+'.glb'
      desk[original]=['model/gltf-binary',gzipSync(await source('art/'+folder+'/'+model.file)).toString('base64'),'gzip']
      collection.push({...model,...navalFleet(model),thumb,original,collection:folder})
    }
  }
  desk['/catalog/miniatures']=['application/json',JSON.stringify(collection)]
  return {desk,files}
}
