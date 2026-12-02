// Optional local chart. Existing coast indices and authored sea links keep their identities.
import * as original from './great-chart.js'
export * from './great-chart.js'
export const chartId='merehaven-v1'
export const greatSites=[...original.greatSites], greatEdges=[...original.greatEdges]
export const greatGraph=original.greatGraph.map(neighbors=>[...neighbors])
export const ports=[...original.ports,'Merehaven'], portTiles=[...original.portTiles]
// Columns start at E. A dot is water, P a public port, ^ a crag, r a low road,
// h open ground, f/w woodland, and e/m an estate. Only dry cells receive IDs.
const banks=[
  '...hwh..', // row 13
  '.fwrh...', '.whhPf^.', 'fwhhe.^.', 'hhhr.h^.', '.ffhmh..', '..wew...',
]
const landmarks={
  '8,15':['Merehaven','quay'], '8,16':['Hook Weir','river',1], '7,17':['Willow Causeway','river',2],
  '9,15':['High Coppice','ridge',1], '10,16':['Tor Gate','ridge',2], '9,17':['Bracken Stair','ridge',3],
  '9,18':['Dry Sledway','ridge',4], '8,18':['Rillwater Mill','mill',5],
}
const kinds={P:0,'^':1,r:3,h:4,f:5,w:5,e:6,m:6}
for(const [index,bank] of banks.entries())for(const [offset,mark] of [...bank].entries()){
  if(!Object.hasOwn(kinds,mark))continue
  const row=13+index,col=4+offset,q=col-Math.floor(row/2),id=greatSites.length
  const address=String.fromCharCode(65+col)+(row+1)
  const [name,landmark,step]=landmarks[col+','+row]??[]
  const kind=kinds[mark],port=mark==='P'?ports.length-1:-1
  const tile={id,row,col,q,r:row,axial:[q,row],xy:[46+(col+row%2/2)*45,52+row*39],address,mark,port,
    kind,isle:4,estate:kind===6,name:name??'Rillwater '+({1:'Crag',3:'Road',4:'Bank',5:'Wood',6:'Gardens'}[kind])+' · '+address,landmark,step}
  if(greatSites.some(s=>s.q===q&&s.r===row))throw Error('Overlapping frontier at '+address)
  greatGraph.push([])
  for(const s of greatSites){
    const dq=s.q-q,dr=s.r-row
    if(Math.max(Math.abs(dq),Math.abs(dr),Math.abs(dq+dr))!==1)continue
    greatGraph[id].push(s.id);greatGraph[s.id].push(id);greatEdges.push([s.id,id])
  }
  greatSites.push(tile)
  if(port>=0)portTiles.push(id)
}
export const merehaven=portTiles.at(-1)
export const rillwaterMill=greatSites.find(s=>s.landmark==='mill').id
export const millpoolBanks=['Willow Causeway','Bracken Stair'].map(name=>greatSites.find(s=>s.name===name).id)
export const isFrontier=w=>w?.coast?.chart===chartId
