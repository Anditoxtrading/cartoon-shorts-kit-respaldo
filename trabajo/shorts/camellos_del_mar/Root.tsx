import React,{useEffect,useState} from 'react'
import {AbsoluteFill,Audio,Composition,staticFile,delayRender,cancelRender,continueRender,useCurrentFrame} from 'remotion'
import {ThreeCanvas} from '@remotion/three'
import {useThree} from '@react-three/fiber'
import * as T from 'three'
import {film} from './film'
import {Puerto} from './Puerto'
import words from './audio/captions_es.json'
function Secuencia(){
 const f=useCurrentFrame(),{scene,gl,camera,advance}=useThree()
 const [ready]=useState(()=>delayRender('Puerto y reparto',{timeoutInMilliseconds:150000}))
 const [draw,setDraw]=useState<{render:(n:number)=>void}>()
 useEffect(()=>{
  film(scene,gl,camera as T.PerspectiveCamera).then(render=>setDraw({render})).catch(cancelRender)
 },[scene,gl,camera])
 useEffect(()=>{
  if(!draw)return
  const current=delayRender('Fotograma '+f)
  try{draw.render(f);advance(performance.now())
   requestAnimationFrame(()=>{advance(performance.now());continueRender(current);continueRender(ready)})}
  catch(e){cancelRender(e as Error)}
 },[draw,f,ready,advance])
 return null
}
function Corto({titulos=true,sonido=true}:{titulos?:boolean;sonido?:boolean}){
 const f=useCurrentFrame(),w=words.find(x=>f>=x.start&&f<x.endExclusive)
 return <AbsoluteFill>
 <AbsoluteFill style={{filter:'saturate(.748) contrast(1.15)'}}><ThreeCanvas width={1080} height={1920} shadows gl={{antialias:true,powerPreference:'high-performance'}} camera={{fov:76,near:.035,far:2500}}><Secuencia/></ThreeCanvas></AbsoluteFill>
 <AbsoluteFill style={{background:'radial-gradient(ellipse at center,transparent 55%,rgba(27,16,39,.22))'}}/>
 {titulos&&w&&<div style={{position:'absolute',width:1080,textAlign:'center',top:1284,fontSize:Math.min(95,1090/w.text.length),fontFamily:'Arial Black',color:'#ffdc39',WebkitTextStroke:'15px #161328',paintOrder:'stroke fill',fontWeight:900}}>{w.text.toUpperCase().replace(/[.,«»]/g,'')}</div>}
 {sonido&&<Audio src={staticFile('camellos_del_mar/final.wav')}/>}
 </AbsoluteFill>
}
export function Root(){return <><Puerto/><Composition component={Corto} id="Camellos" durationInFrames={1850} width={1080} height={1920} fps={30} defaultProps={{titulos:true,sonido:true}}/></>}
