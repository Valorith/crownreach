import { greatSites as tiles,greatGraph as graph } from '/geography.js'
export const coastNames = {0:'HEARTH QUAY',35:'ALDER WEALD',36:'SPICE GARDENS',52:'CAIRN ROADS',58:'PEARL ROADS',59:'OCHRE WEALD',65:'PEARL LIGHT',70:'HEATHER ROADS'}
const short = id => tiles[id].name.split(' · ')[0]
const $ = id => document.getElementById(id)
let close = true
export function switchCoast(){close=!close}
export const crossing = 'M158.5 169 Q97 225 181 286'
export function coastInk(state) {
  const supplied = new Set(state.me?.supplied)
  const working = !state.freshet?.closed && supplied.has(35) && supplied.has(58)
  const markers = []
  if(state.freshet && state.tide<state.freshet.opens){
    const closed=state.freshet.closed
    markers.push('<g class="ferry-gauge" transform="translate(134 222)"><circle r="12"/><path d="M-6 3q3-3 6 0t6 0M-6 7q3-3 6 0t6 0M0 0v-9m0 3h4m-4 3h3"/><title>'+ (closed?'Flooded crossing':'River rising')+'</title></g>')
  }
  for (const c of state.contacts) {
    const [x,y]=tiles[c.tile].xy
    markers.push('<path class="raid-ring" transform="translate('+x+' '+y+')" d="M-19 -12 0 -23 19 -12 19 12 0 23 -19 12Z"/>')
  }
  if (state.me?.policy==='watch' && supplied.has(state.watchPost)) {
    const [x,y]=tiles[state.watchPost].xy
    markers.push('<g class="watch-pin" transform="translate('+(x+9)+' '+(y-10)+')"><path d="M0 1V-15l12 2-4 3 4 3-12-2"/><circle r="2"/></g>')
  }
  const labels=[[0,189,108],[35,104,158],[36,234,173],[52,213,217],[58,166,313],[59,249,277],[65,281,340],[70,389,389]]
  for (const [id,x,y] of labels) markers.push('<text class="coast-label" x="'+x+'" y="'+y+'">'+coastNames[id]+'</text>')
  if(state.me?.mooring!=null)supplied.add(state.me.home)
  const supply=[]
  for(const a of supplied)for(const b of graph[a]){
    if(b<=a||!supplied.has(b))continue
    const [x,y]=tiles[a].xy,[u,z]=tiles[b].xy,len=Math.hypot(u-x,z-y)
    const dx=(u-x)*13/len,dy=(z-y)*13/len
    supply.push('<path class="fed-line" d="M'+(x+dx)+' '+(y+dy)+'L'+(u-dx)+' '+(z-dy)+'"/>')
  }
  return '<g class="coast-ink" aria-hidden="true">'+
    supply.join('')+
    '<path class="ferry-border" d="'+crossing+'"/><path class="ferry-line '+(working?'running':'')+'" d="'+crossing+'"/>'+
    '<text class="ferry-name" x="106" y="238">'+(state.freshet?.closed?'FERRY WASHOUT':state.freshet && state.tide===state.freshet.opens-1?'REOPENS T'+state.freshet.opens:'ALDER FERRY')+'</text>'+markers.join('')+'</g>'
}
export function coastPanel(state) {
  const on=Boolean(state.ferry), me=state.me
  $('coast-report').hidden=!on
  $('scope').hidden=!on
  $('watch-field').hidden=!on || !me
  document.body.classList.toggle('narrows',on)
  if(!on)return
  document.querySelector('h1').textContent=state.coast.name
  const home=me && tiles[me.home]
  const chartHeight=state.coast.chart==='merehaven-v1'?840:640
  const frame=me && (me.mooring!=null || me.home!==0) ? [Math.max(0,Math.min(700,home.xy[0]-150)),Math.max(0,Math.min(chartHeight-220,home.xy[1]-115)),300,230].join(' ') : '82 84 470 355'
  $('map').setAttribute('viewBox',close?frame:'0 0 1000 '+chartHeight)
  $('scope').setAttribute('aria-pressed',String(close))
  $('scope').textContent=close?'Show whole sea':state.coast.chart==='merehaven-v1'?'Focus home waters':'Focus Pearl coast'
  const supplied=new Set(me?.supplied)
  let title='The harbour approaches', detail='Pearl Company approaches the depot from Ochre Weald. Heather League sails from Heather Roads toward Cairn Roads.'
  if(me && me.seat===0){
    if(state.owners[58]===me.seat){
      if(!supplied.has(58)){title='Pearl Roads is cut off';detail='The depot is yours, but its stores cannot reach the capital. Reopen Cairn Roads or take Alder Weald to supply it by ferry.'}
      else if(supplied.has(35)&&!supplied.has(52)){title='Alder Ferry is supplying Pearl Roads';detail='Stores are reaching your capital around the blockade at Cairn Roads.'}
      else{title='Pearl Roads is supplied';detail=supplied.has(35)?'Both the ferry and Cairn Roads link the depot to your capital.':'The depot relies on Cairn Roads. A holding at Alder Weald opens a second supply route.'}
    }else if(state.owners[58]!==null){title='Pearl Roads is occupied';detail='Recover the depot from a linked holding at Cairn Roads or Alder Weald.'}
    if(state.freshet?.closed){
      if(state.owners[58]===me.seat){
        title=supplied.has(58)?'Pearl Roads has overland supply':'Pearl Roads is cut off'
        detail='Alder Ferry is closed. Cairn Roads can keep the depot supplied overland.'
      }else if(state.owners[58]!==null)detail='The washed-out ferry cannot reach the depot. Approach by Cairn Roads or wait for repairs.'
    }
    const pressure=state.contacts.find(c=>c.cut.includes(58))??state.contacts.find(c=>c.tile===58)??state.contacts[0]
    if(pressure){
      const a=pressure.approaches[0]
      detail+=' '+(a.port!=null?'A charter at '+short(a.port):state.kingdoms[a.seat].name)+' can reach '+short(pressure.tile)+' from tide '+a.earliest+'.'
    }
  }
  const recent=state.journal.flatMap(entry=>entry.events.filter(e=>e.kind==='raid' && (e.defender===me?.seat || e.seat===me?.seat)).map(e=>{
    const result=entry.events.find(r=>r.kind==='claim' && r.tile===e.tile)
    return 'T'+entry.tide+' · '+state.kingdoms[e.seat].name+' raided '+short(e.tile)+' · '+(result ? 'taken by '+state.kingdoms[result.seat].name : 'held')
  }))
  $('coast-raid').textContent=recent.at(-1)??'The companies have reached their staging harbours.'
  $('coast-status').textContent=title
  $('coast-detail').textContent=detail
  document.querySelector('.key').textContent='Knotted cord · supplied   /   Parted cord · cut off   /   Shield · protected capital   /   Notched rim · hostile reach   /   Crossed oars · raided last tide'
}
