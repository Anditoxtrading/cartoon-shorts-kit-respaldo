import {camera,N,shots,pulse,shocks} from './tomas'
import * as T from 'three'
import {readFileSync,writeFileSync} from 'node:fs'
let prev:T.Quaternion|undefined,last:number[]=[],max=0,still=0,run=0,longest=0,close=999
let log:number[][]=[]
for(let f=0;f<N;f++){
 let cam=new T.PerspectiveCamera(),v=camera(f)
 let [x,y,z,a,b,c,F]=v
 if(!v.every(Number.isFinite)||F>65)throw Error('invalid frame '+f)
 cam.position.set(x,y,z);cam.lookAt(a,b,c)
 close=Math.min(close,Math.hypot(x-a,y-b,z-c))
 if(prev&&!shots.includes(f)){
 max=Math.max(max,cam.quaternion.angleTo(prev)*180/Math.PI)
 if(v.every((x,i)=>Math.abs(x-last[i])<1e-6)){still++;run++;longest=Math.max(longest,run)}else run=0
 }else run=0
 log.push([f,...v,pulse(f)])
 prev=cam.quaternion.clone();last=v
}
console.log({max,still,longest,N,close,cuts:shots.length-1})
if(close<.3)throw Error('camera limits')
if(!shocks.every(f=>pulse(f)>pulse(f-1)&&pulse(f)>pulse(f+1)))throw Error('vibration')
// Regression specific to this rejected short. Check the model used for the face, not the mechanical props.
const source=(name:string)=>readFileSync('shorts/muneca_edison/'+name+'.ts','utf8')
const toy=source('juguetes').split('export function doll(')[1]?.split('export function mechanism')[0]??''
const volume=/ball\(head,/.test(toy) && /SphereGeometry/.test(source('juguetes'))
if(volume && [source('cine'),source('salas')].some(s=>/\bdoll\(/.test(s))){
 console.error('FAIL: rostro de muneca construido con volumenes 3D. Revisar protagonista y copias de la tienda.')
 process.exitCode=1
}
const fovs=log.map(v=>v[7])
console.log('FOV vertical',Math.min(...fovs),Math.max(...fovs))
if(fovs.every(v=>v<70)){
 console.error('FAIL: todo el montaje usa un campo vertical inferior a 70 grados. Revisar puesta en escena y lentes.')
 process.exitCode=1
}else if(!process.exitCode) console.log('Revisar las siluetas y el montaje con voz.')

writeFileSync('out/muneca_edison/camera.json',JSON.stringify(log))
writeFileSync('out/muneca_edison/shocks.json',JSON.stringify(shocks))
