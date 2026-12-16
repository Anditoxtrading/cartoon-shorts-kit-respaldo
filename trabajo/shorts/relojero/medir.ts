import {N,cuts,view} from './vuelo'
import * as T from 'three'
import {person,reach} from './reparto'
import {solvePose} from '../../kit/character/skeleton'
import {shift} from './vuelo'
import {on} from './curva'
import captions from './audio/captions_es.json'
let last=new T.Vector3(),max=0,at=0,F=0,gap=9,fg=0,contact=0,count=0
let handGap=0, transferSamples=0, minSize=10, lowest=0, rightEdge=0, maxGap=0
let peaks:number[][]=[]
for(let frame=0;frame<N;frame++){
 const f=shift(frame),[x,y,z,u,v,w,l,r]=view(frame)
 const direction=new T.Vector3(u-x,v-y,w-z).normalize()
 let angle=direction.angleTo(last)*180/Math.PI
 if(frame&&!cuts.includes(frame)){
 if(angle>max){max=angle;at=frame}
 if(angle>2.24)peaks.push([frame,+angle.toFixed(2)])}
 if(!Number.isFinite(l+x+y+z+u+v+w+r))throw Error('camera '+f)
 F=Math.max(l,F);last=direction
 const woman=f>=137&&f<304,ending=f>=1811,mayor=(f>=571&&f<689)||(f>=1298&&f<1347)||(f>=1735&&f<1811),student=f>=529&&f<571
 if(f<110||woman||ending||mayor||student||f>=466&&f<529||f>=1119&&f<1190){
 const right=mayor||woman&&f>=218||student
 const a=person(right?woman?1:student?3:4:0,right?.384:-.326,0,right?-.16:-.118,right?student?.486:mayor?.581:.54:.561,f,0,0,'smile')
 const radius=ending?.177:.158,px=f<110?.071+.021*Math.sin(f*.086):ending?.061:.022,py=f<110?1.406+.025*Math.sin(f*.082):ending?1.212+.195*on(f,1811,1853):1.381+.012*Math.sin(f*.115)
 reach(a,right?'R':'L',[px,py-1.052*radius,.225])
 const off=new T.Vector3(a.x,a.y,a.z),joint=solvePose(a.pose,new T.Vector3(x,y,z).sub(off).normalize())
 const palm=(right?joint.handR:joint.handL).multiplyScalar(a.d).add(off)
 const center=palm.clone().add(new T.Vector3(0,radius*1.052,.032))
 if(f>=214&&f<=220){
 const b=person(right?0:1,right?-.326:.384,0,right?-.118:-.16,right?.561:.54,f,0,0,'smile')
 reach(b,right?'L':'R',[px,py-1.052*radius,.225])
 const origin=new T.Vector3(b.x,b.y,b.z)
 const joints=solvePose(b.pose,new T.Vector3(x,y,z).sub(origin).normalize())
 const other=(right?joints.handL:joints.handR).multiplyScalar(b.d).add(origin)
 handGap=Math.max(handGap,other.distanceTo(palm));transferSamples++
 }
 maxGap=Math.max(maxGap,palm.distanceTo(new T.Vector3(px,py-1.052*radius,.225)))
 if(f<110){
 const c=new T.PerspectiveCamera(l,9/16,.035,2500)
 c.position.set(x,y,z);c.lookAt(u,v,w);c.rotateZ(r*Math.PI/180);c.updateMatrixWorld()
 const mid=center.clone().project(c)
 const edge=center.clone().add(new T.Vector3(radius*1.07,0,0)).project(c)
 const foot=center.clone().add(new T.Vector3(0,-radius*1.07,0)).project(c)
 minSize=Math.min(minSize,edge.x-mid.x);lowest=Math.max(lowest,(1-foot.y)*.5);rightEdge=Math.max(rightEdge,(1+edge.x)*.5)
 }
 const face=joint.head.multiplyScalar(a.d).add(off)
 const g=center.distanceTo(face)-radius*1.07-.5*a.d
 if(g<gap){gap=g;fg=frame}
 contact=Math.max(contact,Math.abs(center.y-palm.y-1.052*radius));count++
 }}
console.log('ángulo',max,at,'fov',F,'separación 3D esfera cabeza',gap,fg,'agarre vertical',contact,'frames',count)
console.log('picos',peaks.length,JSON.stringify(peaks.filter((p,i)=>i===0||peaks[i-1][0]!==p[0]-1)))
console.log({handGap,transferSamples,minSize,lowest,rightEdge,maxGap})
if(max>=2.24||gap<.03||handGap>.01||lowest>.67||minSize<.08)throw Error('Checking camera and handoff')
if(captions.length!==209||captions.some((w,i)=>w.start>=w.endExclusive||i&&captions[i-1].endExclusive!==w.start||w.text.includes(' '))||F>101||contact>.003)throw Error('control')
console.log('PASS subtítulos unitarios continuos, FOV y posición vertical de agarre')

