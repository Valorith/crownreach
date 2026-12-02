import {marks,markSvg as sign,stageMarks} from '/item-marks.js'
const $=id=>document.getElementById(id)
const form=$('definition'),shelf=$('shelf')
let data,record,mark='stock',intent=null,dirty=false
const state=r=>r.retired?'Retired':r.draft?(r.active?'Active · draft pending':'Draft only'):'Active'
const option=(value,label)=>new Option(label,value)
function notice(text,error=false){$('message').textContent=text;$('message').dataset.error=String(error)}
function resetDecision(){intent=null;$('decision').hidden=true}
function browse(){
  shelf.replaceChildren()
  const query=$('search').value.trim().toLowerCase()
  for(const r of data.items){
    const item=r.draft??r.active
    if(![r.id,item.label,r.active?.label??'',item.type].join(' ').toLowerCase().includes(query))continue
    const b=document.createElement('button'),name=document.createElement('span'),sub=document.createElement('small')
    b.type='button';b.innerHTML=sign(item.icon);name.textContent=item.label;sub.textContent=r.id+' · '+state(r)
    name.append(sub);b.append(name);b.setAttribute('aria-current',String(r.id===record?.id))
    b.onclick=()=>{if(!dirty||window.confirm('Discard unsaved changes?'))select(r)};shelf.append(b)
  }
  if(!shelf.children.length)shelf.textContent='No matching definitions.'
  $('edition').textContent='Edition '+data.edition
}
let previewKey=''
function modelsPreview(ids){
  const key=ids.join('/')
  if(previewKey===key)return
  previewKey=key
  const strip=$('models');strip.replaceChildren()
  for(const id of ids.filter(Boolean)){
    const m=data.models[id],figure=document.createElement('figure'),canvas=document.createElement('canvas'),label=document.createElement('figcaption')
    canvas.width=150;canvas.height=94;canvas.setAttribute('aria-hidden','true')
    label.textContent=m.name
    if(stageMarks[id])label.insertAdjacentHTML('afterbegin',sign(stageMarks[id]))
    figure.append(canvas,label);strip.append(figure)
    import('/catalog/specimen.js').then(module=>module.specimen(canvas,m)).catch(()=>{canvas.hidden=true;label.textContent=m.name+' · preview unavailable'})
  }
}
function display(){
  const goods=$('kind').value==='goods',id=$('key').value
  $('goods').hidden=!goods;$('building').hidden=goods;$('cost-box').hidden=id!=='salt'||!goods
  const bound=['salt','pitch','raincord','granary','reedbank-rack'].includes(id)
  for(const control of ['model','built','upgrade'])$(control).disabled=bound||Boolean(record?.retired)
  $('site-box').hidden=goods||bound
  const placed=!goods&&!bound&&$('site').value==='reedbank-public-rack'
  if(placed){
    $('built').value='sail-rack';$('upgrade').value='sail-hall'
    $('built').disabled=true;$('upgrade').disabled=true
  }
  const tradable=goods&&!bound,commission=tradable&&$('pattern').value==='ochre-cure'
  $('freight').hidden=!tradable;$('contract').hidden=!commission
  $('bid-limit').disabled=!commission||Boolean(record?.retired)
  if(commission){$('model').value='hoisted-salt';$('unit').value='load'}
  $('model').disabled=bound||commission||Boolean(record?.retired)
  $('unit').disabled=commission||Boolean(record?.retired)
  modelsPreview(goods?[$('model').value]:[$('built').value,$('upgrade').value])
  $('stamp').innerHTML=sign(mark);$('title').textContent=$('label').value||'New definition'
  $('state').textContent=record?state(record)+' · revision '+record.rev:'Unpublished'
  const markName=Object.hasOwn(marks,mark)?marks[mark].name:'Unregistered mark'
  $('stamp').setAttribute('aria-label',markName);$('mark-name').textContent=markName
  for(const b of $('icons').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.mark===mark))
  $('save').disabled=Boolean(record?.retired)||!dirty
  $('activate').disabled=!record?.draft||dirty||record.retired
  $('retire').disabled=!record?.active||dirty||record.retired||['salt','pitch','raincord','granary'].includes(id)
  const notes={salt:'Salt pan quote and private cargo label. Loading cost applies at pickup in new fixture worlds.',
    pitch:'White Reach pitch freight. The registered cargo model identifies the loaded sledge.',
    raincord:'Rainward freight. A hawser and a coil of raincord share this goods ID.',
    granary:'One supplied estate tile. New construction costs 5 stores, refit costs 3. A parish near a packet rack can trade crop protection for milling if its edition includes the mill stage.',
    'reedbank-rack':'One inland tile. Each stage costs 1 store and its stage number in credits. Retirement closes new construction in future fixture worlds.'}
  $('binding').textContent=notes[id]??(placed?'One public parcel, tile 48. The first two paid curing loads unlock one stage each. Trestles cost 1 store + 1 credit, the hall 1 store + 2 credits. Each opens one rack for everyone. The first settled plan claims the parcel.':commission?'One pan packs this cure from its usual salt stock. Ridge road or sheltered barge to Galehaven. The buyer pays the arrival bid up to your ceiling and available wallet space.':goods?'Reference only. A curing freight contract can put a new good into circulation.':'A catalog specimen for future worlds. This structure has no construction site.')
}
function select(r){
  record=r;const i=r?.draft??r?.active??{id:'',type:'goods',label:'',icon:'stock',unit:'load',model:null}
  $('key').value=i.id;$('kind').value=i.type;$('label').value=i.label;mark=i.icon;$('unit').value=i.unit??'load'
  $('model').value=i.model??'';$('built').value=i.stages?.[0]??'';$('upgrade').value=i.stages?.[1]??'';$('cost').value=i.loadCost??2
  $('site').value=i.site??''
  $('pattern').value=i.trade?.pattern??'';$('supplier').value=i.trade?.supplier??'';$('outlet').value=i.trade?.outlet??'';$('bid-limit').value=i.trade?.bidLimit??4
  for(const el of form.elements)el.disabled=Boolean(r?.retired)
  $('key').readOnly=Boolean(r);$('kind').disabled=Boolean(r);dirty=!r;resetDecision();notice('');browse();display()
}
function draft(){
  const i={id:$('key').value,type:$('kind').value,label:$('label').value.trim(),icon:mark}
  if(i.type==='structure')return {...i,...(!$('site-box').hidden&&$('site').value?{site:$('site').value}:{}),footprint:1,stages:[$('built').value,...($('upgrade').value?[$('upgrade').value]:[])]}
  const trade=!$('freight').hidden&&$('pattern').value?{pattern:$('pattern').value,supplier:$('supplier').value,outlet:$('outlet').value,bidLimit:$('bid-limit').valueAsNumber}:null
  return {...i,...(trade?{trade}:{}),unit:$('unit').value,model:$('model').value||null,...(i.id==='salt'?{loadCost:$('cost').valueAsNumber}:{})}
}
async function save(action){
  const item=draft()
  try{
    const res=await fetch('/catalog/items',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id:item.id,revision:record?.rev??0,...(action==='draft'?{item}:{})})})
    const result=await res.json();if(!res.ok)throw Error(result.error)
    Object.assign(data,result);select(data.items.find(r=>r.id===item.id))
    notice(action==='draft'?'Draft saved.':action==='activate'?'Activated for newly created fixture worlds.':'Retired from future fixture worlds. ID retained.')
  }catch(e){notice(e.message,true)}
}
function change(){dirty=true;resetDecision();display()}
form.oninput=change;form.onsubmit=e=>{e.preventDefault();void save('draft')}
$('search').oninput=browse;$('create').onclick=()=>{if(!dirty||window.confirm('Discard unsaved changes?')){select(null);$('key').focus()}}
for(const action of ['activate','retire'])$(action).onclick=()=>{
  intent=action;$('decision').hidden=false;$('decision').firstElementChild.textContent='Applies to newly created fixture worlds. Current worlds, placed buildings and filed orders keep their edition.'
  $('confirm').textContent=action==='activate'?'Confirm activation':'Confirm retirement';$('confirm').focus()
}
$('cancel').onclick=()=>{const b=$(intent);resetDecision();b.focus()};$('confirm').onclick=()=>void save(intent)
async function open(){
  const r=await fetch('/catalog/items');if(!r.ok)throw Error('This browser needs owner approval.')
  data=await r.json()
  for(const id of ['model','built','upgrade']){
    $(id).append(option('',id==='model'?'Icon only':id==='built'?'Choose a built model':'Single stage'))
    for(const [key,m] of Object.entries(data.models))if(m.kind===(id==='model'?'goods':'structure'))$(id).append(option(key,m.name))
  }
  for(const unit of ['load','keg','coil','crate'])$('unit').append(option(unit,unit))
  const groups=new Map()
  for(const key of data.icons){
    if(!Object.hasOwn(marks,key))continue
    const {group,name}=marks[key]
    if(!groups.has(group)){
      const section=document.createElement('fieldset'),legend=document.createElement('legend'),buttons=document.createElement('div')
      legend.textContent=group;section.append(legend,buttons);$('icons').append(section);groups.set(group,buttons)
    }
    const b=document.createElement('button');b.type='button';b.dataset.mark=key
    b.setAttribute('aria-label','Use '+name+' mark');b.innerHTML=sign(key)
    const label=document.createElement('span');label.textContent=name;b.append(label)
    b.onclick=()=>{mark=key;change()};groups.get(group).append(b)
  }
  select(data.items.find(r=>r.id==='salt'))
  document.querySelector('.desk').hidden=false;$('loading').hidden=true
}
open().catch(e=>{$('loading').textContent=e.message})
