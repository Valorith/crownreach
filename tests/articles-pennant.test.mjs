import assert from 'node:assert/strict'
import test from 'node:test'
import {publicArticles,drawArticlesPennant} from '../world/articles-pennant.js'

test('only matching ratified public articles raise the document arch',()=>{
  const station={sponsor:3,home:60,port:65,tile:68,open:true}
  const agreement={seat:0,sponsor:3,tile:68,until:11}
  const view={tide:8,diplomacy:{stations:[station],public:[],offer:station,active:{...station,until:11}}}
  assert.equal(publicArticles({tide:8}),null)
  assert.equal(publicArticles({tide:8,diplomacy:{stations:[station]}}),null)
  for(const publicEntries of [[],[{...agreement,tile:62}],[{...agreement,sponsor:4}],[{...agreement,port:61}],[{...agreement,until:8}]]){
    view.diplomacy.public=publicEntries
    assert.equal(publicArticles(view),'unsigned')
  }
  view.diplomacy.public=[agreement]
  assert.equal(publicArticles(view),'open')
  station.open=false;assert.equal(publicArticles(view),'suspended')
  view.tide=11;assert.equal(publicArticles(view),'unsigned')
  const camp={...station,primary:65,port:61,open:true}
  view.tide=8;view.diplomacy.stations=[];view.diplomacy.camps=[camp]
  assert.equal(publicArticles(view),'unsigned')
  view.diplomacy.public=[{...agreement,port:61}]
  assert.equal(publicArticles(view),'open')
})

test('blank desk, bound articles and raised split pennant have distinct silhouettes; all stand at grade',()=>{
  function model(open,suspended){
    const faces=[]
    drawArticlesPennant((a,b,c,ink)=>faces.push({a,b,c,ink}),open,suspended)
    const vertices=faces.flatMap(f=>[f.a,f.b,f.c])
    assert.ok(vertices.every(p=>p.every(Number.isFinite)))
    assert.equal(Math.min(...vertices.map(p=>p[1])),0)
    return {faces,pennant:faces.some(f=>f.ink==='#ffedc9'),range:Math.max(...vertices.map(p=>p[0]))}
  }
  const idle=model(false,false),signed=model(true,false),suspended=model(false,true)
  assert.equal(idle.pennant,false);assert.equal(suspended.pennant,false)
  assert.equal(signed.pennant,true);assert.ok(signed.range>idle.range+.3)
  assert.ok(suspended.faces.length>idle.faces.length)
  const fabric=signed.faces.filter(f=>['#f7e5ba','#ffedc9','#f3dcae','#e8cd95'].includes(f.ink))
  assert.equal(fabric.length,10)
  for(let i=0;i<fabric.length;i+=2){
    const {a,b,c,ink}=fabric[i]
    assert.deepEqual(fabric[i+1],{a:c,b,c:a,ink},'Both backface-culling viewpoints must render the same fabric')
  }
})
