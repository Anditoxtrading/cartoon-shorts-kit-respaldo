import {shot,view,stair,keeper,scholar,cuts,N,on} from './vuelo'
import * as T from 'three'
import words from './audio/captions_es.json'
let minHuman=99,minTower=99,speed=0,deg=0,wf=0,fov=0
const point=new T.Vector3(),unit=new T.Vector3()
for(let f=0;f<N;f++){
 let {i,k}=shot(f)
 let [x,y,z,a,b,c,v,r]=view(f)
 let p=new T.Vector3(x,y,z),dir=new T.Vector3(a-x,b-y,c-z).normalize()
 if(!cuts.includes(f)){
 let d=dir.angleTo(unit)*180/Math.PI
 if(d>deg){deg=d;wf=f}
 speed=Math.max(speed,point.distanceTo(p))}
 fov=Math.max(fov,v)
 point.copy(p);unit.copy(dir)
 let human=i===1?keeper:i===11?[0,13.026-stair(f)*.195,2.84+.298*stair(f)]:[0,4,5,7,8].includes(i)?scholar:null
 if(human){let [u,v,w]=human
 minHuman=Math.min(minHuman,Math.hypot(Math.max(Math.abs(x-u)-.54,0),Math.max(Math.abs(y-v-.97)-1,0),Math.max(Math.abs(z-w)-.34,0)))}
 minTower=Math.min(minTower,Math.hypot(x,z)-(y>24.45?2.09:y>22.8?2.28:2.44))
}
for(let [key,val,ok] of [['campo',fov,fov<=101],['distancia camara a personaje',minHuman,minHuman>.30],['distancia torre',minTower,minTower>.3],['cortes',cuts.length-2,cuts.length-2<=12],['palabras',words.length,words.length===221&&words.every((w,j)=>w.start<w.endExclusive&&(!j||w.start>=words[j-1].endExclusive))],['longitud',N,N>1850&&N<1980]] as const){
console.log(ok?'PASS':'FAIL',key,val);if(!ok)process.exitCode=1}
console.log('Giro maximo grados/f',deg.toFixed(2),'f',wf,'avance maximo',speed.toFixed(2))
