import React,{useMemo,useState,useEffect} from 'react'
import {ThreeCanvas} from '@remotion/three'
import {useThree} from '@react-three/fiber'
import * as T from 'three'
import {AbsoluteFill,Composition,delayRender,continueRender,cancelRender} from 'remotion'
import {mountWorld} from './world'
import {reflejos} from './reflejos'
import {port} from './port'
function Scene(){
 const {camera,scene,gl,advance}=useThree()
 const cam=camera as T.PerspectiveCamera
 const w=useMemo(()=>{const world=mountWorld(scene,gl);port(world.root);return Object.assign(world,{reflect:reflejos(world.sea,scene,gl)})},[scene,gl])
 const [handle]=useState(()=>delayRender('Puerto',{timeoutInMilliseconds:120000}))
 useEffect(()=>{w.load().then(()=>{
 w.float(0);cam.position.set(19.45,6.6,5.25);cam.lookAt(0,1.84,-.18);cam.updateMatrixWorld()
 w.update(0,cam,{a:'afternoon'});scene.fog=new T.Fog('#d2e2ef',25,94);w.reflect(cam)
 advance(performance.now());requestAnimationFrame(()=>{advance(performance.now());continueRender(handle)})
 }).catch(cancelRender)},[w,handle,cam,advance,scene])
 return null
}
const Vista=()=> <AbsoluteFill style={{background:'#abddef',filter:'saturate(.748) contrast(1.15)'}}><ThreeCanvas width={1080} height={1920} shadows gl={{antialias:true,stencil:false}} camera={{fov:76,near:.05,far:2500}}><Scene/></ThreeCanvas><AbsoluteFill style={{background:'radial-gradient(ellipse at center, transparent 56%,rgba(27,16,39,.22))'}}/></AbsoluteFill>
export const Puerto=()=> <Composition id="Puerto" component={Vista} width={1080} height={1920} fps={30} durationInFrames={1}/>




