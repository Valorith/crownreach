export function observeRelay(){
  window.__THREE_DEVTOOLS__=new EventTarget()
  window.__THREE_DEVTOOLS__.addEventListener('observe',({detail:r})=>{
    if(!r.isWebGLRenderer)return
    const draw=r.render
    r.render=function(scene,camera){
      const result=draw.call(this,scene,camera)
      if(!camera.isOrthographicCamera)return result
      window.drawSpan=camera.top-camera.bottom
      window.inspectBoat=()=>{
        const boat=scene.children.find(o=>o.userData.paddle&&o.userData.regionNode&&!o.scale.equals(o.scale.clone().setScalar(1.13)))
        if(!boat)return null
        const v=boat.position.clone().set(0,.17,0).applyMatrix4(boat.matrixWorld).project(camera),rect=r.domElement.getBoundingClientRect()
        return {point:boat.position.toArray(),yaw:boat.rotation.y,x:rect.left+(v.x+1)*rect.width/2,y:rect.top+(1-v.y)*rect.height/2,node:boat.userData.regionNode}
      }
      if(window.collect){
        const sample=window.inspectBoat()
        if(sample){
          window.track.push(sample)
          if(!window.departureImage&&sample.node===(window.receivingSite??'loft')&&window.track.length>1&&sample.point[2]<window.dockedZ-.25)
            window.departureImage=r.domElement.toDataURL()
        }
      }
      window.inspectBank=(samples,site='bend')=>{
        if(!window.shoreCells){
          const rainward=scene.children.find(o=>o.userData.tiles?.includes('bend')&&o.userData.tiles.includes('loom'))
          if(!rainward)throw Error('Rainward mesh missing')
          const cells=new Map(),bend=[Infinity,-Infinity,Infinity,-Infinity]
          const coast=scene.children.find(o=>o.isGroup&&o.children.some(c=>c.userData.tiles?.includes(58)))
          if(!coast)throw Error('Coastal terrain chunks missing')
          for(const mesh of [rainward,...coast.children]){
            const pos=mesh.geometry.getAttribute('position')
            for(let i=0;i<pos.count;i+=3){
              const id=mesh.userData.tiles[i/3]
              const ax=pos.getX(i),az=pos.getZ(i),ay=pos.getY(i)
              const bx=pos.getX(i+1),bz=pos.getZ(i+1),by=pos.getY(i+1)
              const cx=pos.getX(i+2),cz=pos.getZ(i+2),cy=pos.getY(i+2)
              const ux=bx-ax,uz=bz-az,vx=cx-ax,vz=cz-az,det=ux*vz-vx*uz
              if(Math.abs(det)<1e-9||Math.max(ay,by,cy)<=.006)continue
              const x0=Math.min(ax,bx,cx),x1=Math.max(ax,bx,cx),z0=Math.min(az,bz,cz),z1=Math.max(az,bz,cz)
              if(id==='bend'){bend[0]=Math.min(bend[0],x0);bend[1]=Math.max(bend[1],x1);bend[2]=Math.min(bend[2],z0);bend[3]=Math.max(bend[3],z1)}
              const tri={id,ax,az,ay,ux,uz,vx,vz,det,dy:by-ay,ey:cy-ay}
              for(let x=Math.floor(x0);x<=x1;x++)for(let z=Math.floor(z0);z<=z1;z++){
                const key=x+','+z
                if(!cells.has(key))cells.set(key,[])
                cells.get(key).push(tri)
              }
            }
          }
          window.shoreCells=cells;window.bendCenter=[(bend[0]+bend[1])/2,(bend[2]+bend[3])/2]
        }
        window.bankContacts=[];let hits=0
        for(const s of samples)for(const x of [-.52,0,.52])for(const z of [-.095,.095]){
          const cos=Math.cos(s.yaw),sin=Math.sin(s.yaw)
          const px=s.point[0]+x*cos+z*sin,pz=s.point[2]-x*sin+z*cos
          for(const t of window.shoreCells.get(Math.floor(px)+','+Math.floor(pz))??[]){
            if(site&&site!==t.id)continue
            const u=((px-t.ax)*t.vz-(pz-t.az)*t.vx)/t.det,v=(t.ux*(pz-t.az)-t.uz*(px-t.ax))/t.det
            if(u<0||v<0||u+v>1||t.ay+u*t.dy+v*t.ey<=.006)continue
            hits++;window.bankContacts.push([t.id,px,pz,...s.point,s.yaw]);break
          }
        }
        return hits
      }
      return result
    }
  })
}
