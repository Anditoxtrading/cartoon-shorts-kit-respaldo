import * as T from 'three'
import {on} from './vuelo'
export function cat(hut:T.Group){
 const g=new T.Group();hut.add(g)
 const aub='#d66119',milk='#fff1c4',brown='#582518',ink='#211629',eye='#b9e53d'
 const sphere=new T.SphereGeometry(1,16,10),cone=new T.ConeGeometry(1,1,12)
 function group(p:T.Object3D,x:number,y:number,z:number){let o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
 function ball(p:T.Group,c:string,x:number,y:number,z:number,a:number,b:number,d:number,geom:any=sphere){
 let m=new T.Mesh(geom,new T.MeshStandardMaterial({color:c,roughness:.86}));m.scale.set(a,b,d);m.position.set(x,y,z);p.add(m);m.castShadow=true;return m}
 const face=group(g,0,.52,.32),paws=[]
 ball(g,aub,0,.255,-.14,.252,.25,.48)
 ball(g,milk,0,.25,.18,.206,.23,.181)
 ball(face,aub,0,0,0,.313,.279,.263)
 const pupils=[]
 for(let i of [-1,1]){
 ball(face,aub,i*.207,.213,0,.121,.24,.115,cone).rotation.z=-i*.23
 ball(face,'#ec9077',i*.213,.225,.046,.072,.162,.092,cone).rotation.z=-i*.23
 ball(face,milk,i*.073,-.089,.223,.113,.086,.069)
 let e=group(face,i*.122,.049,.218);pupils.push(e)
 ball(e,ink,0,0,0,.104,.111,.053);ball(e,eye,0,0,.01,.092,.098,.049)
 ball(e,ink,0,-.014,.052,.038,.074,.022);ball(e,'#fffefa',.016,.026,.067,.013,.016,.012)
 for(let j=0;j<3;j++)ball(face,brown,i*.193,-.085+j*.027,.26,.202,.005,.005).rotation.z=i*(j-1)*.15
 let paw=group(g,i*.173,.124,.157);paws.push(paw);ball(paw,aub,0,0,0,.074,.105,.165);ball(paw,milk,0,-.044,.124,.078,.07,.103)
 }
 ball(face,'#4b201b',0,-.046,.293,.048,.033,.024)
 for(let j=-1;j<=1;j++)ball(face,brown,j*.057,.185,.175,.018,.075,.027).rotation.x=-.61
 let tail=Array.from({length:17},(_,i)=>ball(g,i%5<2?brown:aub,0,0,0,.06,.064,.06))
 return (f:number,a:number,b:number,c:number)=>{
 g.visible=f>=a&&f<b;if(!g.visible)return
 let k=on(f,a+11,c),l=on(f,c,c+17),p=f*.16
 g.position.set(0,4.614,-1.07+1.22*k-.15*l)
 face.position.y=.46-.095*k+.19*l+.02*Math.sin(p)
 face.rotation.x=.26-.67*l;face.rotation.z=.14*Math.sin(f*.09)
 for(let j=0;j<2;j++){paws[j].position.z=.19+.065*Math.sin(p*1.64+j*3.14)+.21*l;pupils[j].scale.y=1-.62*k+.72*l}
 tail.forEach((m,i)=>m.position.set(.32*Math.sin(i*.16+p*.44)*i/16,.28+i*.043,-.51-.026*i-.115*Math.sin(i*.26)))
 }
}
