import {checkRecipe,miniature,stampArt} from '/asset-recipe.js'
import {readMiniature} from '/fieldworks-glb.js'
import {drawPrint,loadPrint} from '/catalog/mesh-print.js'
const $=id=>document.getElementById(id)
const examples={
  icon:{kind:'icon',name:'Parcel tally',layers:[{ink:3,points:[[3,9],[13,3],[21,7],[19,18],[10,22],[3,17]]},{ink:2,points:[[6,11],[16,7],[16,9],[6,14]]}]},
  model:{kind:'model',name:'Survey peg',vertices:[[-5,0,-5],[5,0,-5],[5,0,5],[-5,0,5],[0,22,0]],faces:[[3,0,1,4],[4,1,2,4],[3,2,3,4],[2,3,0,4],[7,0,2,1],[7,0,3,2]]}
}
function preview(recipe,onVisible){
  if(recipe.kind==='model'){
    const c=document.createElement('canvas');c.width=280;c.height=160
    if(recipe.parsed)drawPrint(c,recipe.parsed)
    else if(recipe.mesh)onVisible(c,()=>loadPrint(c,recipe.mesh).catch(()=>{c.replaceWith(document.createTextNode('Model unavailable.'))}))
    else miniature(c,recipe)
    c.setAttribute('aria-label',recipe.name);return c
  }
  const p=document.createElement('span')
  p.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" stroke="#403c32" stroke-width="1.4" stroke-linejoin="round">'+stampArt(recipe)+'</svg>'
  return p
}
export async function cabinet(data,dirty){
  const r=await fetch('/catalog/miniatures');if(!r.ok)throw Error('Cannot load workshop miniatures.')
  const stock=await r.json()
  const pageSize=24,more=document.createElement('button')
  let limit=pageSize
  more.type='button';$('asset-grid').after(more)
  more.onclick=()=>{limit+=pageSize;draw(true)}
  const pending=new WeakMap()
  const visibility=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)if(isIntersecting&&target.isConnected){
      visibility.unobserve(target);pending.get(target)?.();pending.delete(target)
    }
  })
  function onVisible(element,load){pending.set(element,load);visibility.observe(element)}
  let file=null,generation=0
  function status(s){$('asset-status').textContent=s}
  function record(){return data.assets.find(a=>a.id===$('asset-key').value)}
  function ready(){
    const a=record(),valid=/^[a-z][a-z0-9-]{0,30}$/.test($('asset-key').value)
    $('asset-import').disabled=!file||!valid||Boolean(a&&(a.kind!==file.kind||a.retired))
    $('asset-import').textContent=a?'Save version '+(a.versions.length+1):'Import first version'
    $('asset-retire').disabled=!a||a.retired
  }
  function draw(append=false){
    const q=$('asset-search').value.toLowerCase().trim(),kind=$('asset-filter').value,grid=$('asset-grid')
    if(!append){visibility.disconnect();grid.replaceChildren()}
    const rows=[...data.assets.map(a=>({...a,name:a.versions.at(-1).name})),...stock]
    const fleet=kind.startsWith('fleet-')?kind.slice(6):null
    const pack=kind.startsWith('pack-')?kind.slice(5):null
    const matches=rows.filter(a=>(fleet?a.subfleet===fleet:pack?a.primaryPack===pack:!kind||a.kind===kind)&&
      [a.name,a.id,a.region,a.category,a.kind,a.subfleet,a.fleetLabel,...(a.tags??[])].join(' ').toLowerCase().includes(q))
    for(const a of matches.slice(append?grid.children.length:0,limit)){
      const fig=document.createElement('figure'),caption=document.createElement('figcaption'),detail=document.createElement('small')
      if(a.thumb){
        const img=new Image();img.alt='';fig.append(img);onVisible(img,()=>{img.src=a.thumb});detail.textContent=a.region+' · '+a.kind
        const link=document.createElement('a');link.href=a.original;link.download=a.id+'.glb';link.textContent='Original GLB';link.setAttribute('aria-label','Download '+a.name+' GLB');detail.append(' · ',link)
        const board=document.createElement('a');board.href='/?original='+encodeURIComponent(a.id);board.textContent='View on board';board.setAttribute('aria-label','Preview '+a.name+' on board');detail.append(' · ',board)
      }
      else{
        const sample=document.createElement('div');fig.append(sample)
        function inspect(i){
          const v=a.versions[i];for(const canvas of sample.querySelectorAll('canvas'))visibility.unobserve(canvas)
          sample.replaceChildren(preview(v,onVisible))
          if(v.mesh){const link=document.createElement('a');link.href='/?specimen='+v.mesh;link.textContent='Preview on board';sample.append(link)}
        }
        inspect(a.versions.length-1);detail.textContent=a.retired?'Retired':'Version '+a.versions.length
        if(a.versions.length>1){
          const versions=document.createElement('select');versions.setAttribute('aria-label','Inspect version of '+a.name)
          for(const [i,v] of a.versions.entries())versions.append(new Option('v'+(i+1)+' · '+v.name,String(i)))
          versions.value=String(a.versions.length-1);versions.onchange=()=>inspect(Number(versions.value));fig.append(versions)
        }
        const b=document.createElement('button');b.type='button';b.textContent='Manage '+a.name
        b.onclick=()=>{$('import-tools').open=true;$('asset-key').value=a.id;ready();$('asset-key').focus()};fig.append(b)
      }
      caption.textContent=a.name;caption.append(detail);fig.append(caption);grid.append(fig)
    }
    if(!grid.childNodes.length)grid.textContent='No matching assets.'
    more.hidden=matches.length<=limit
    more.textContent='Show '+Math.min(pageSize,Math.max(0,matches.length-limit))+' more assets'
  }
  for(const [kind,recipe] of Object.entries(examples))$('sample-'+kind).href='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(recipe,null,2))
  $('asset-search').oninput=$('asset-filter').onchange=()=>{limit=pageSize;draw()};$('asset-key').oninput=ready
  $('asset-file').onchange=async()=>{
    const token=++generation;file=null;ready();$('asset-proof').replaceChildren()
    try{
      const candidate=$('asset-file').files[0];if(!candidate)return
      let parsed
      if(candidate.name.toLowerCase().endsWith('.glb')){
        if(candidate.size>393216)throw Error('GLB exceeds 384 KiB.')
        parsed={kind:'model',name:candidate.name.slice(0,-4).replace(/[-_]/g,' ').slice(0,42),parsed:readMiniature(new Uint8Array(await candidate.arrayBuffer())),binary:candidate}
      }else{
        if(candidate.size>16384||!candidate.name.toLowerCase().endsWith('.json'))throw Error('Choose a workshop JSON or painted GLB file.')
        parsed=checkRecipe(JSON.parse(await candidate.text()))
      }
      if(token!==generation)return
      file=parsed;$('asset-proof').append(preview(file));status(file.name+' · validated '+file.kind);ready()
    }catch(e){if(token===generation)status(e.message)}
  }
  async function change(action){
    const id=$('asset-key').value,a=record()
    if(dirty()){status('Save or discard the item draft before changing the asset cabinet.');return}
    if(!confirm(action==='retire-asset'?'Retire '+id+' from new selections? Earlier references are retained.':'Save a permanent version of '+id+'?'))return
    try{
      const revision=a?.versions.length??0,binary=action==='import'&&file?.binary
      const r=binary?await fetch('/catalog/mesh?'+new URLSearchParams({id,revision,name:file.name}),{method:'POST',headers:{'Content-Type':'model/gltf-binary'},body:binary}):
        await fetch('/catalog/items',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,action,revision,...(action==='import'?{recipe:file}:{})})})
      const result=await r.json();if(!r.ok)throw Error(result.error);location.reload()
    }catch(e){status(e.message)}
  }
  $('asset-import').onclick=()=>change('import');$('asset-retire').onclick=()=>change('retire-asset')
  draw();ready();$('art-cabinet').hidden=false
}
