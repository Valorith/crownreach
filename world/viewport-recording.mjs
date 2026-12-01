import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {once} from 'node:events'

// Record the real composed viewport, including controls and canvas. The encoder is
// an existing Playwright helper or an explicitly supplied FFMPEG_PATH.
export async function recordViewport(context,p,destination,{everyNthFrame=2,frameLimit=250}={}){
  const ffmpeg=process.env.FFMPEG_PATH || [1013,1012,1011].map(v=>path.join(process.env.LOCALAPPDATA??'','ms-playwright','ffmpeg-'+v,'ffmpeg-win64.exe')).find(existsSync)
  if(!ffmpeg)throw Error('Set FFMPEG_PATH to an installed encoder to capture the viewport.')
  const cdp=await context.newCDPSession(p),frames=[]
  cdp.on('Page.screencastFrame',e=>{
    if(frames.length<frameLimit)frames.push({t:e.metadata.timestamp,jpeg:Buffer.from(e.data,'base64')})
    cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{})
  })
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:85,maxWidth:1000,maxHeight:660,everyNthFrame})
  return async()=>{
    await cdp.send('Page.stopScreencast');await cdp.detach()
    assert.ok(frames.length>5)
    const encoder=spawn(ffmpeg,['-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-r','15','-i','pipe:0','-an','-c:v','libvpx','-b:v','2000k',destination],{stdio:['pipe','ignore','inherit'],windowsHide:true})
    const complete=once(encoder,'exit')
    let i=0
    for(let t=frames[0].t;t<=frames.at(-1).t;t+=1/15){
      while(i+1<frames.length&&frames[i+1].t<=t)i++
      if(!encoder.stdin.write(frames[i].jpeg))await once(encoder.stdin,'drain')
    }
    encoder.stdin.end();const [status]=await complete;assert.equal(status,0)
    console.log('Recorded',frames.length,'viewport frames over',(frames.at(-1).t-frames[0].t).toFixed(1),'seconds.')
  }
}
