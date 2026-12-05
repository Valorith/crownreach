// Original relief profiles. Keep the light cuts large enough to read at 24 px.
const rows=[
 ['gannet-spire','Gannet spire','m1 21 2-5 4-1 3-5 4-9 2 2-1 7 2 7 5 3-9 2z','m9 15 5-11-1 8z'],
 ['twins-tombolo','Twins tombolo','m1 12 4-7 4 1 2 6 5 2 3-5 3 1 1 7-5 2-7-4-5 3z','m3 12 3-5 2 1-3 6zm7 1 7 2 1 2z'],
 ['bellmouth-blowhole','Bellmouth blowhole','M1 20l5-5 2-9q4-4 9-1l1 9 5 5-10 3z','M8 7q5-5 9-1l-1 3-5 1zm2 0 3 1 2-2-3 0z'],
 ['tilted-slate-pages','Tilted slate pages','m1 17 4-9 2 2 3-6 2 4 4-6 1 5 4-4 1 5-8 13-9 1z','m4 18 5-8-3 9zm5 1 7-11-4 11z'],
 ['rounded-tafoni','Rounded tafoni','M1 15q1-9 8-11 9-3 13 7l1 6-7 4-10-1z','M4 12l3-3 3 1-1 4-4 1zm8-5 3-1 3 3-2 2-4-1zm0 8 3-2 4 1-1 3-4 1z'],
 ['gloaming-grotto','Gloaming grotto','m1 20 2-11 7-6 9 1 4 7-1 8-6 2 1-8-5-3-4 4 1 6z','m4 10 7-6 6 1 3 3-8-1z'],
 ['raised-strandlines','Raised strandlines','m1 17 7-5 14-2-4 4-11 3zm2 4 7-5 13-2-5 5-10 2zm-2-8 6-6 14-3-5 5-9 1z','m5 10 4-3 7-1-5 2zm2 8 4-2 7-1-6 2z'],
 ['rotated-slump','Rotated slump','m2 8 8-5 4 2-1 9 3-2 3 1-1 4 4-1 1 3-11 3-5-4-6-2z','m3 8 7-4 2 1-7 5zm9 7 5-2-2 3z'],
 ['ochre-debris-fan','Ochre debris fan','m1 18 7-9 3-7 4 2 1 6 7 7-8 5-8-1z','m4 18 7-9-4 10zm6 2 3-10 1 10zm7-2-2-7 5 6z'],
 ['wind-keels','Wind keels','m1 20 4-13 4-2-1 6-5 9zm6 1 6-17 4-2-2 9-6 10zm9 0 3-12 4-4-1 9z','m9 18 6-13-3 10z'],
 ['breached-cinder-cone','Breached cinder cone','m1 20 5-8 3-8 6-1 2 2-2 5 4-2 4 12-10 2z','m8 7 3-3 4 1-3 3zm6 5 4-3-3 8-4 3z'],
 ['rope-lava-toe','Rope lava toe','M1 13q5-9 13-10l8 5 1 9-5 4-11 1-5-4z','M3 14q7-9 17-6-9 0-15 8zm2 4q7-8 16-6-9 1-14 8zm6 2 9-5-4 4z'],
 ['star-dune','Star dune','m1 17 6-6 3-9 3 5 9-3-6 8 6 8-11-4-5 6 1-7z','m8 13 3-8 1 6 7-5-5 7 5 5-8-4z'],
 ['hanging-pouroff','Hanging pouroff','m1 12 2-6 15-3 4 4-2 9-4-1V9l-6 1 1 5-4 3-5-2zm8 8 5-4 6 1 2 3-8 2z','m3 8 14-4 3 2-16 4zm10 11 5-1-2 2z'],
 ['onionstone-dome','Onionstone dome','M1 17q1-12 12-14 8 0 10 12l-5 4-12 2z','M5 15Q7 6 16 5q-6 2-9 10zm-1 3 6 1 9-4-7 5-7 0z'],
 ['playa-shards','Playa shards','m1 9 6-5 3 4-2 5-6 1zm10-3 6-4 5 4-3 5-7-1zm-2 9 3-3 7 1 2 5-6 4-6-2zm-7 1 5-2 1 6-4 2z','m3 10 4-3-1 3zm10-4 4-2 3 2-4 1z'],
 ['travertine-ladder','Travertine ladder','m1 12 2-5 8-4 9 1 1 5-3 2 4 2-1 5-8 4-7-2-1-4z','m4 9 7-4 7 1-6 4zm2 4 8-3 4 1-7 4zm4 5 7-4 3 1-6 4z'],
 ['treefall-pit','Treefall pit','M1 18q4-6 10-5L9 7l3-5 4 3 2 4 4-2-3 5 4 1-5 3 2 4-5-1-5 3z','m3 18 4-3 5 1-4 3zm9-12 1-3 3 8-1 4z'],
 ['grike-pavement','Grike pavement','m1 10 5-4 3 2-3 4zm8-3 5-4 4 2-5 4zm6 3 5-4 3 3-5 4zm-13 4 5-1 3 3-5 3zm7-2 4-2 3 4-4 2zm5 6 5-4 3 3-6 4zm-8 3 5-3 2 3-5 2z','m2 10 4-3 1 1-2 2zm13 0 5-3-2 3z'],
 ['rivers-meet','Where rivers meet','m1 3 6 3 4 6 1 8-4-8-6-4zm10 0 4 1-3 7-3-5zm5 7 5-7 2 3-5 6-3 9-1-8z','m2 5 6 4-3-1zm15 6 4-5-2 5z'],
 ['forest-doline','Forest doline','m1 11 4-6 7-2 7 2 4 5-1 7-7 4-9-2-4-3z','m4 11 5-5 7-1 5 5-4 6-6 1-5-3zm4 0 5 3 4-4-5-2z'],
 ['bridal-veil-ledge','Bridal veil ledge','m1 11 4-7 14-1 4 4-4 3-1 10-8 2-8-3z','m6 9 3-2-1 11-2 1zm4-2 4-1-1 12-3 2zm6-1 3-1-2 12-2 1z'],
 ['scree-choke','Scree choke','m1 16 3-10 4-1 3 7 4-2 2-5 4 2 2 10-6 4-5-4-7 4z','m3 15 2-7 2 0 1 4zm4-5 11 4-1 2-12-4zm6 7 3-1 1 3-4 1z'],
 ['dark-nunatak','Dark nunatak','m1 18 6-4 5-12 4 5 2 6 5 4-2 3-12 2z','m2 18 6-3 4 2 4-4 6 4-9 3zm9-9 2-5 1 4-2 3z'],
 ['tundra-polygons','Tundra polygons','m1 9 4-4 5 1 1 4-4 4-5-1zm11-4 5-3 5 4-2 5-6-1zm-3 10 4-4 6 2 2 5-5 4-6-2zm-8 2 5-3 3 4-3 3z','m3 9 3-2 3 1-2 3zm11-3 3-2 3 2-2 2zm-2 10 3-2 3 2-2 3z'],
 ['hanging-icefall','Hanging icefall','m1 11 1-6 5-2 4 3 2-4 7 1 1 6-2 3 4 2-1 4-8 4-7-1-3-4-3-1z','m4 8 4-2-2 9zm6-3 4-1-2 12-2-4zm6-1 4-1-2 9-3 3z'],
 ['drumlin-flight','Drumlin flight','M1 18Q2 8 7 6q4 2 1 7zm6 3Q7 8 14 2q5 0 3 7zm9 0q1-9 5-12 4 2 1 6z','m3 15 4-7-1 4zm7 1 5-11-1 6z'],
 ['kettle-tarn','Kettle tarn','M1 15l2-6 6-5 10 1 4 6-2 5-8 5-8-1z','m5 13 5-5 8 0 2 3-5 5-7 1zm-2-2 2-5 4-1 0 3-3 3z'],
 ['ice-floe-lead','Ice floe lead','m1 9 5-5 7-1-4 7-5 3zm0 7 6-3 3 5-4 4-5-2zm12-5 4-8 5 1 1 5-6 5zm-1 5 6-2 4 2-2 4-7 2z','m2 9 5-4 4-1-4 5zm13 2 3-6 3-1-2 6z'],
 ['avalanche-runout','Avalanche runout','m1 20 4-5 4-12 3-1-4 14 4-3 3-10 2 2-1 10 5 1 2 3-6 3-6-2-7 2z','m4 19 3-3 2 1-1 3zm7-3 3-2 2 3-3 1zm5 3 3-2 2 2-3 2z']
]
const paints=[['#869185','#ebdfbe'],['#bc8966','#f1cc98'],['#798a6d','#c9d0a6'],['#8ba5af','#ebf1e9']]
export const reliefMarks=Object.fromEntries(rows.map(([id,name,body,inset],i)=>{
  const [base,cut]=paints[i<8?0:i<16?1:i<23?2:3]
  return [id,{name,group:'Terrain and landmarks',art:`<path fill="${base}" d="${body}"/><path fill="${cut}" fill-rule="evenodd" stroke-width=".8" d="${inset}"/>`}]
}))
