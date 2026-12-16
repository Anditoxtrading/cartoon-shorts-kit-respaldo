import * as T from 'three'
import {group,PI,sin,cos} from './taller'
import {on,lerp} from './curva'
import {buildCharacter,disposeCharacter} from '../../kit/character/build'
import {person,reach,styles,type Actor} from './reparto'
import {camera,location,N,crank} from './tomas'
import {doll,mechanism} from './juguetes'
import {parcel,rooms} from './salas'
styles[0].mark={t:'mustache'}
styles[0].hair={color:'#4c2720',theta:1.08,tufts:3,amp:.045,vol:.09}
styles[4].hair={color:'#e2d0aa',theta:.81,tufts:3,amp:.053,vol:.07}
styles[2].mark={t:'mustache'}
export function cine(s:T.Scene,cam:T.PerspectiveCamera,station:T.Group,vapor:T.Group,sun:T.DirectionalLight){
 const interiors:Record<string,T.Group>={}
 for(let k of ['home','store','lab','car'])interiors[k]=rooms(s,k)
 interiors.inside=group(s)
 const mech=mechanism(interiors.inside)
 const toy=doll(s) as T.Group&{pose:(f:number)=>void,handle:()=>T.Vector3}
 let actors:T.Group[]=[],boxes=Array.from({length:5},(_,i)=>parcel(interiors.store,i))
 const smoke=vapor.children.filter(o=>o instanceof T.Sprite&&o.position.y>=4.2).map(o=>({o,pos:o.position.clone()}))
 const ambient=new T.PointLight('#ffc363',1.3,4);ambient.position.set(-.77,1.96,1.02);s.add(ambient)
 function show(a:Actor){
 let v=cam.position.clone().sub(new T.Vector3(a.x,a.y,a.z)).multiplyScalar(1/a.d)
 let o=buildCharacter(a.pose,styles[a.j],{cam:v.toArray() as any,light:[-.6,.8,.4],shadowStrength:.34,shadowLength:1.15})
 o.scale.setScalar(a.d);o.position.set(a.x,a.y,a.z);actors.push(o);s.add(o)
 }
 return function shoot(id:number){
 const cover=id>=9000,f=cover?62:id
 for(let o of actors){s.remove(o);disposeCharacter(o)}actors=[]
 const [x,y,z,u,v,w,F]=camera(id);cam.position.set(x,y,z);cam.fov=F;cam.lookAt(u,v,w);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 const k=location(f),ext=k==='station',shop=k==='store',lab=k==='lab',car=k==='car',inside=k==='inside'
 for(let j in interiors)interiors[j].visible=j===k
 station.visible=vapor.visible=ext;ambient.visible=!ext
 sun.position.set(ext?-9:3,ext?9:6,ext?2:5);sun.intensity=ext?2.65:2.02
 toy.visible=!inside&&!(f>=888&&f<944)
 if(inside){mech(f);return}
 toy.scale.setScalar(1);toy.rotation.set(0,0,0);toy.pose(f)
 if(ext){
 let t=f>N/2?f-N:f
 smoke.forEach(({o,pos},j)=>{o.position.copy(pos);o.position.x+=.16*sin(t*.036+j*.06);o.position.y+=.1*sin(t*.049+j*.089)})
 let phase=Math.max(0,Math.min(4,(t+62)/10.6)),walk=on(t,-64,-54)*(1-on(t,-29,-18))
 let X=.729+.08*sin(t*.049)*walk,Z=3.53-(4-phase)*.377
 let a=person(0,X,.21,Z,.5,t,.17,.13,cover?'gasp':t>76?'doubt':'smile',phase,walk,0)
 let lift=on(t,8,46),q=cover?1.28:.87
 toy.scale.setScalar(q)
 toy.position.set(cover?1.162:X+.307,(cover?.814:.897+.122*lift)+.009*sin(t*.17)+walk*.022*sin(phase*PI*2),Z+(cover?.334:.278))
 toy.rotation.set(-.055,.2,-.092+.055*sin(t*.074))
 reach(a,'R',toy.localToWorld(new T.Vector3(.122,.228,0)).toArray())
 reach(a,'L',toy.localToWorld(new T.Vector3(-.126,.208,.029)).toArray())
 show(a);return
 }
 let family=f>=944&&f<1124,returning=f>=888&&f<944,end=f>=1616
 const j=lab?4:shop?2:family?1:0
 let X=family?-.402:shop?-.39:car?-.31:-.334,Z=car?-.225:-.205
 let a=person(j,X,0,Z,.501,f,.14,.23,returning?'fear':car?'doubt':end?(f>1664?'gasp':'doubt'):family?(f>1050?'sad':'doubt'):shop?(f>=668&&f<764?'doubt':f>850?'shock':'smile'):lab?(f<389?'doubt':'smile'):f<225?'smile':f<257?'doubt':'gasp')
 let shake=car?.018*sin(f*.55):0,tilt=f>=257&&f<280?.17*Math.exp(-(f-257)/9)*sin((f-257)*1.51):0
 toy.scale.setScalar(.807);toy.position.set(car?.03:shop||family?0:.026,car?.766+shake:.765,car?.082:.093)
 toy.rotation.z=tilt+(car?.044*sin(f*.31):0)
 if(car){
 a.pose.hips[1]+=shake
 reach(a,'L',[-.078,.845,.091])
 }
 if(!returning){
 const r=toy.handle()
 reach(a,'R',r.toArray())
 if(!car)reach(a,'L',[X-.175,.887+.038*sin(f*.139),.072])
 if(lab&&f<438){
 let q=on(f,317,353)*(1-on(f,396,425))
 reach(a,'R',toy.localToWorld(new T.Vector3(-.04,.328,.16+.133*(1-on(f,364,403)))).toArray(),q)
 }
 if(end)reach(a,'R',toy.localToWorld(new T.Vector3(-.066+.12*cos(2.09*on(f,1623,1652)),.325,.114+.12*sin(2.09*on(f,1623,1652)))).toArray(),1-on(f,1655,1674))
 
 if(f>=257&&f<280){a.pose.head!.tilt=-.18*on(f,257,263);a.pose.hips[1]+=.13*sin(PI*on(f,257,273))}
 if(lab&&f<400)a.pose.head!.tilt=.27*(1-on(f,360,400))
 if(family)a.pose.head!.tilt=-.34*on(f,970,1060)
 }else{
 reach(a,'L',[-.718,1.49,-.11],on(f,900,924))
 reach(a,'R',[.05,1.54,-.05],on(f,894,922))
 }
 show(a)
 if(shop||family){
 let laughing=f>=682&&f<707
 let other=person(family?3:5,.392,0,-.206,family?.45:.49,f,-.18,-.21,family?(f>=1069?'fear':'doubt'):returning?'sad':laughing?'pain':f>=708&&f<756?'tell':f<811?'doubt':f>=866?'smile':'shock')
 let m=on(f,677,689)*(1-on(f,739,759))
 other.pose.head!.tilt=laughing?-.2+.1*sin(.58*f):.14*sin(.06*f)
 if(laughing)other.pose.hips[1]+=.054*sin(f*.76)
 reach(other,'R',[.673,1.463+.043*sin(f*.33),.006],m)
 reach(other,'L',[.193,1.18,.052],family?on(f,1027,1073):on(f,704,721)*(1-on(f,744,755)))
 if(f>=866&&f<888){let q=sin(PI*on(f,866,887));other.y=q*.14;reach(other,'R',[.673,1.55,0],q)}
 show(other)
 }
 boxes.forEach((o,i)=>{
 let a=890+i*10,t=on(f,a,a+10)
 o.visible=returning&&f>=a
 o.position.set([-.23,.244,.72,-.706,.247][i],.766+(i===4?.353:0)+1.15*(1-t)+.043*sin(PI*on(f,a+10,a+17)),.391)
 o.rotation.z=(1-t)*(.38-i*.18)
 })
 }
}
