import {lens} from './lente'
import * as T from 'three'
import {film} from './film'
const cfg=(window as any).cfg
const send=(key:string|number,v:any)=>fetch('/'+cfg.token+'/'+key,{method:'POST',body:v})
async function start(){
 const W=cfg.width,H=W*16/9
 const gl=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true})
 const ctx=gl.getContext(),ext=ctx.getExtension('WEBGL_debug_renderer_info')
 await send('info',ext?ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL):'gpu')
 gl.setSize(W,H);gl.shadowMap.enabled=true
 const c=document.createElement('canvas');c.width=W;c.height=H
 const d=c.getContext('2d',{alpha:false})!
 const vign=d.createRadialGradient(W*.5,H*.48,W*.48,W*.5,H*.48,H*.66)
 vign.addColorStop(0,'rgba(27,16,39,0)');vign.addColorStop(1,'rgba(27,16,39,.23)')
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(76,9/16,.035,2500)
 const draw=await film(scene,gl,cam)
 const renderLens=lens(gl,scene,cam)
 const loop=document.createElement('canvas');loop.width=W;loop.height=H
 let pending:Promise<any>|undefined
 for(const f of cfg.frames){
  renderLens(draw(f))
  if(ctx.isContextLost())throw Error('Context lost at '+f)
  d.filter='saturate(106%) contrast(103%)';d.drawImage(gl.domElement,0,0);d.filter='none';d.fillStyle=vign;d.fillRect(0,0,W,H)
  if(f===0)loop.getContext('2d')!.drawImage(c,0,0)
  if(f>=1961&&f<1986||f>=1530&&f<1543){
    let t=f<1961?(f-1531)/12:(f-1976)/10
    d.globalAlpha=(f<1961?.58:.88)*Math.max(0,1-Math.abs(t));d.fillStyle=f<1961?'#ffd28b':'#b6f6ff';d.fillRect(0,0,W,H);d.globalAlpha=1}
  const blob=await new Promise<Blob>(resolve=>c.toBlob(resolve,'image/jpeg',.965))
  await pending;pending=send(f,blob)
 }
 await pending;await send('end','ok')
}
start().catch(e=>send('error',String(e)+' '+e.stack))




