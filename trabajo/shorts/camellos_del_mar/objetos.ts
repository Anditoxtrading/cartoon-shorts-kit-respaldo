import * as T from 'three'
import {paintedWood} from '../../kit/painted_wood'
import {makeHat} from '../../kit/character/hats'
import {CAPTAIN} from './cast'
import {deckBarrel} from './props'
const V=T.Vector3, pi=Math.PI
export function grupo(p:T.Object3D,x=0,y=0,z=0){const a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
const mats=new Map<string,T.Material>()
type M=string|T.Material
export function shape(p:T.Object3D,g:T.BufferGeometry,c:M,x:number,y:number,z:number){
 if(typeof c==='string'&&!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.7}))
 const b=new T.Mesh(g,typeof c==='string'?mats.get(c):c);b.castShadow=b.receiveShadow=true;b.position.set(x,y,z);p.add(b);return b}
export const cube=(p:T.Object3D,c:M,x:number,y:number,z:number,w:number,h:number,d:number)=>shape(p,new T.BoxGeometry(w,h,d),c,x,y,z)
export const rod=(p:T.Object3D,c:M,x:number,y:number,z:number,r:number,h:number,b=r)=>shape(p,new T.CylinderGeometry(r,b,h,20),c,x,y,z)
const ballGeo=new T.SphereGeometry(1,14,9)
export function ball(p:T.Object3D,c:M,x:number,y:number,z:number,a:number,b=a,d=a){
 const m=shape(p,ballGeo,c,x,y,z);m.scale.set(a,b,d);return m}
export function link(p:T.Object3D,c:M,r:number){
 const m=rod(p,c,0,0,0,r,1),up=new V(0,1,0)
 return (a:T.Vector3,b:T.Vector3)=>{m.position.lerpVectors(a,b,.5);m.scale.y=a.distanceTo(b);m.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())}}
const brass='#ffa936',blue='#134c63',iron='#2a3142',ivory='#fff0c4',brown='#683220'
export function utiles(deck:T.Group){
 const oak=paintedWood({base:'#a75627',metres:1.2,width:.18,len:0,grain:.78})
 const table=grupo(deck,1.07,0,.59)
 cube(table,oak,0,.82,0,1.53,.13,.66)
 for(const x of [-.61,.61])for(const z of [-.23,.23])rod(table,brown,x,.4,z,.069,.81,.081)
 cube(table,'#c83723',0,.893,0,.64,.011,.67)
 cube(table,'#c83723',0,.71,.34,.64,.38,.025)
 for(const x of [-.248,.248])cube(table,ivory,x,.71,.356,.021,.38,.01)
 rod(table,blue,0,.911,0,.354,.022,.324).scale.z=.79
 rod(table,ivory,0,.925,0,.327,.019,.295).scale.z=.78
 const hat=makeHat(CAPTAIN.style.hat!,[.5,.6,-.7]);hat.scale.setScalar(.53);deck.add(hat)
 const steel=new T.MeshStandardMaterial({color:'#e6faff',metalness:.39,roughness:.27})
 const utensil=(fork:boolean)=>{
 const g=grupo(deck)
 rod(g,brown,0,.01,0,.028,.24);rod(g,brass,0,.12,0,.031,.04)
 if(fork){
 cube(g,steel,0,.194,0,.026,.119,.019)
 cube(g,steel,0,.251,0,.129,.047,.023)
 for(let i=-1.5;i<=1.5;i++)cube(g,steel,i*.037,.326,0,.017,.126,.019)}
 else{cube(g,steel,.029,.262,0,.105,.26,.024);ball(g,steel,.029,.392,0,.052,.044,.012)}
 return g}
 const fork=utensil(true),knife=utensil(false),salt=grupo(deck)
 rod(salt,'#f4fcff',0,-.016,0,.069,.179,.082)
 rod(salt,blue,0,-.012,0,.078,.084)
 ball(salt,brass,0,.091,0,.074,.059,.074)
 rod(salt,brown,0,.149,0,.026,.012)
 const grains=Array.from({length:52},()=>cube(deck,new T.MeshBasicMaterial({color:0xffffff}),0,0,0,.015,.015,.015))
 const load=grupo(deck,1.2,0,.23),bar=deckBarrel(.85,'#cc6f22');load.add(bar)
 for(const x of [-.34,.34])rod(load,'#d79f57',x,1.94,0,.025,3.6)
 const pump=grupo(deck)
 rod(pump,blue,0,.56,0,.16,1.12)
 for(const h of [.12,.82,1.11])rod(pump,brass,0,h,0,.19,.057)
 rod(pump,blue,.21,.81,0,.076,.48).rotation.z=pi/2
 rod(pump,brass,.434,.76,0,.083,.205)
 const piston=rod(pump,iron,0,1.18,0,.053,.6)
 const lever=grupo(pump,0,1.29,0)
 cube(lever,brown,-.17,0,0,.87,.075,.084);ball(lever,brass,0,0,0,.084)
 const stream=Array.from({length:19},()=>ball(pump,'#45c8eb',0,0,0,.028,.07,.03))
 return {table,hat,fork,knife,salt,grains,load,pump,piston,lever,stream}
}
export function abajo(scene:T.Scene){
 const water=grupo(scene)
 const mat=new T.MeshBasicMaterial({color:0x65e6fe,transparent:true,opacity:.095,depthWrite:false,side:T.DoubleSide})
 let seed=47;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 shape(water,new T.SphereGeometry(39,24,16),new T.MeshBasicMaterial({color:0x087e99,side:T.BackSide,fog:false}),0,0,0);const bottom=grupo(water,0,-3.22,0)
 cube(bottom,'#ab865c',0,-.22,0,250,.42,250).receiveShadow=false
 for(let i=0;i<74;i++){
 const x=rand()*30-15,z=rand()*20-10;if(x>3.2&&Math.abs(z)<3.5)continue
 ball(bottom,['#8d8264','#c69d6d','#7b8070'][i%3],x,0,z,.19+.4*rand(),.065+rand()*.18,.32)
 if(i%4===1&&(x<2||Math.abs(z)>3.7))for(let k=-1;k<=1;k++)ball(bottom,'#158d79',x+k*.16,.27,z,.064,rand()*.53+.19,.069).rotation.z=-k*.37}
 for(let i=0;i<25;i++)shape(water,new T.PlaneGeometry(.31+rand()*1.1,15),mat,-11+rand()*22,0,-3-rand()*8).rotation.z=-.37
 const top=shape(water,new T.PlaneGeometry(250,250),new T.MeshBasicMaterial({color:'#5bcad8',side:T.DoubleSide}),0,.08,0);top.rotation.x=Math.PI/2
 const bubbles=Array.from({length:85},()=>{const r=rand()*.046+.01;return ball(water,mat,rand()*12-6,0,rand()*8-4,r)})
 const fish=Array.from({length:6},(_,i)=>{
 const g=grupo(water),col=i%2?'#ff9c22':'#ee5a26'
 ball(g,col,0,0,0,.28,.155,.105);rod(g,col,-.31,0,0,.02,.24,.166).rotation.z=-Math.PI/2
 ball(g,ivory,.145,.038,.081,.058);ball(g,iron,.17,.04,.125,.027)
 for(const x of [-.09,.025])ball(g,ivory,x,0,0,.026,.15,.11)
 return g})
 const ridge=ball(bottom,'#dcad68',0,-.34,0,5.5,1.55,4.9)
 return {water,fish,bubbles,ridge,top}
}

