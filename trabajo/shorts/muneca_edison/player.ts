import {cine} from './cine'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import {superficies} from './acabados'
import {box as b,cyl as c,group,paint,canvas,mats,bake,glow,orb,obj,PI,sin,cos,rnd} from './taller'
const cfg=(window as any).cfg
const send=(k:any,v:any)=>fetch('/'+cfg.token+'/'+k,{method:'POST',body:v})
async function main(){
let gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),s=new T.Scene(),cam=new T.PerspectiveCamera(56,9/16,.05,140)
gl.setSize(cfg.width,cfg.width*16/9);gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
paint();mats.sky=new T.MeshBasicMaterial({map:canvas(1024,(q,w)=>{let g=q.createLinearGradient(0,0,0,w);['#134573','#398ac4','#ffdc9d','#ff965f','#ffcc90'].forEach((v,i)=>g.addColorStop(i/4,v));q.fillStyle=g;q.fillRect(0,0,w,w)})})
await superficies(s,gl)
let p=group(s),l=group(s),gold='#ffbd52',iron='#192133',red='#b82c18',green='#09615e',oak='#944827',lit='#fff3af',M='metal',A=PI/2
b(p,'white',0,12,-46,140,94,.1,'sky')
s.fog=new T.Fog('#f0b992',9,47)
s.add(new T.HemisphereLight('#bceaff','#c5bded',1.42))
let sun=new T.DirectionalLight('#ffdc9c',2.65);sun.position.set(-9,9,2);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13});sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.012;s.add(sun)
for(let i=0;i<28;i++){
 let x=i*1.9-27,h=3+rnd()*7,z=-26-rnd()*9
 b(p,i%3?'#535379':'#435076',x,h/2,z,2,h,4,'masonry');b(p,iron,x,h,z,2.2,.33,4.4)
 if(i%3==0)c(p,'#7c4944',x,h+1,z,.53,4,.53,'masonry')
 for(let j=0;j<4;j++)for(let k of [-.45,.45])b(p,rnd()<.4?lit:iron,x+k,h-.8-j*1.42,z+2,.44,.84,.11,'lit')
}
b(p,'#43354c',0,-.68,0,48,.4,64,'road')
for(let j=0;j<1100;j++){
 let x=-rnd()*3.6,z=rnd()*9-2
 orb(p,['#484452','#635961','#454354','#72656b'][j%4],x,-.48,z,.08+rnd()*.19,.05+rnd()*.11,.17,'rock')
}
for(let j=-29;j<14;j++){
 for(let x of [-2.53,-.79]){
 b(p,'#474357',x,-.37,j,.39,.045,.2,M)
 for(let a of [-.129,.129])c(p,'#776064',x+a,-.326,j,.067,.071,.067,M)
}
b(p,oak,-1.66,-.44,j,3,.16,.27,'wood')
 for(let i=0;i<5;i++)b(p,i?'#777b98':'#dcc7ac',.33+i*1.2,.0,j, i?1.19:.65,.42,.99,'stone')
}
for(let x of [-2.53,-.79])b(p,'#959091',x,-.27,0,.14,.23,62,M)
mats.boiler=new T.MeshStandardMaterial({metalness:.23,roughness:.41})
let t=group(p,-1.66,0,0)
function disk(z:number,y:number,w:number,d:number,col:string,k=M){c(t,col,0,y,z,w,d,w,k,A)}
disk(-3,2,1.94,5.7,'#007478','boiler')
for(let j=0;j<6;j++)disk(-j-.22,2,1.985,.092,gold)
b(t,iron,0,.62,-2.1,2.09,.46,4.9,'boiler')
for(let x of [-1,1]){
 b(t,green,x*1.21,1.15,-2.6,.36,.13,5.9,'boiler')
 b(t,gold,x*1.4,1.16,-2.6,.048,.043,5.92,M)
 for(let j=0;j<22;j++)orb(t,gold,x*1.39,.87,.42-j*.26,.06,.06,.06,M)
 for(let z of [-.35,-1.56,-2.85,-3.91])c(t,gold,x*1.033,1.68,z,.045,.46,.045,M)
 for(let z of [-.54,-2,-3.46,-4.92]){
 let a=group(t,x*1.41,.35,z,A)
 c(a,iron,0,0,0,.23,.11,.23,M,A);c(a,gold,0,0,x*.073,.14,.066,.14,M,A)
 }
 for(let y of [1.64,2.32])b(t,'#555668',x*.57,y,.385,.27,.095,.12,M)
 for(let y of [1.57,2.4])orb(t,gold,x*.56,y,.4,.09,.09,.09,M)
}
disk(-.03,2,2,.4,iron);disk(.17,2,1.81,.08,gold);disk(.24,2,1.71,.09,iron);disk(.3,2,1.37,.12,'#243b4a')
for(let j=0;j<30;j++)orb(t,gold,.78*cos(j*.21),2+.78*sin(j*.21),.31,.064,.064,.064,M)
disk(.375,2,1.13,.045,'#906342');disk(.394,2,1.09,.045,iron)
for(let j=0;j<10;j++)b(t,'#625442',0,2,.43,.043,1.02,.06,M,j*.314)
disk(.4,2,.63,.13,gold);disk(.5,2,.51,.12,red,'enamel')
mats.number=new T.MeshBasicMaterial({map:canvas(256,(q,w)=>{q.fillStyle='#971e0c';q.fillRect(0,0,w,w);q.fillStyle='#ffdb71';q.textAlign='center';q.font='bold 136px Georgia';q.fillText('17',128,176)})})
obj(t,new T.CircleGeometry(.222,64),'white',0,2,.58,1,1,1,'number')
b(t,iron,0,3.06,0,.77,.73,.66,M);disk(.35,3.1,.63,.2,gold);disk(.47,3.1,.5,.08,lit,'lit');glow(l,-1.66,3.1,.6,2.5)
for(let [y,w,h] of [[3.38,.45,1.1],[3.86,.72,.35],[4.08,.86,.15],[4.18,.82,.07]])c(t,y==4.08?gold:iron,0,y,-1.08,w,h,w,M)
for(let z of [-2.6,-4]){c(t,gold,0,3,z,.64,.75,.64,M);orb(t,gold,0,3.38,z,.64,.42,.64,M)}
b(t,'#b22211',0,.88,-2.6,2.77,.28,6.35,'boiler')
for(let x of [-1,1]){
 for(let z of [-.54,-2,-3.46,-4.92]){
 let a=group(t,x*1.07,.46,z,A)
 for(let [w,d,col] of [[1.37,0,iron],[1.27,x*.1,gold],[1.19,x*.14,red],[1,x*.17,iron],[.33,x*.22,gold]] as const)c(a,col,0,0,d,w,.09,w,M,A)
 for(let j=0;j<8;j++)b(a,red,0,0,x*.23,1.12,.062,.05,M,j*.393)
 }
 b(t,'#c6b099',x*1.34,.35,-2.7,.09,.13,4.8,M)
 c(t,gold,x*1.03,1.92,-2.7,.069,5.5,.069,M,A)
 c(t,iron,x*.91,.91,.62,.39,.35,.39,M,A)
}
for(let i=-8;i<=8;i++)b(t,red,i*.15,.37,.83-Math.abs(i)*.051,.09,1.03,.12,M,0,-.63)
for(let j=0;j<4;j++){
 let z=-6.3-j*5.4
 b(t,j?'#85351e':green,0,1.8,z,2.73,2.66,5,'wood');b(t,iron,0,3.26,z,3.05,.25,5.3,'roof')
 for(let i=-2;i<=2;i++){b(t,gold,1.38,2.39,z+i*.92,.07,1.2,.78,M);b(t,['#844831','#fca95e','#ffe0a5','#cd7e40','#ffda8e'][2+i],1.42,2.39,z+i*.92,.05,1.04,.65,'lit')
 b(t,green,1.46,2.59,z+i*.92,.055,.067,.67,'boiler');b(t,iron,1.46,2.39,z+i*.92,.055,1.04,.043,M)
 b(t,gold,1.39,1.46,z+i*.92,.049,.031,.9,M)
 b(t,green,1.386,1.14,z+i*.92,.049,.5,.73,'boiler')}
}

for(let j=0;j<9;j++){
 let z=2-j*4
 for(let i=0;i<10;i++)b(p,green,.19+i*.49,5.22,z,.077,.1,4.05,'boiler')
 b(p,green,2.8,5.19,z+(2),5.81,.31,.18,'boiler')
 for(let y of [5.09,5.31])b(p,gold,2.8,y,z+2.1,5.81,.035,.025,M)
 for(let x of [.1,.46,.82,1.18,1.54,1.9,2.26,2.62])orb(p,gold,x,5.19,z+2.1,.055,.055,.055,M)
 for(let y of [3.93,4.23])c(p,iron,1.24,y,z,.397,.025,.397,M)
 c(p,green,1.24,4.416,z,.31,.11,.31,'boiler')
 orb(p,gold,1.24,3.74,z,.104,.19,.104,M)
 c(p,green,3,2.67,z,.21,5.2,.21,M)
 for(let y of [.35,.53,1,4.18,4.92,5.1])c(p,gold,3,y,z,.35,.09,.35,M)
 b(p,green,1.91,5.19,z,4,.18,.22,M)
 b(p,green,2.08,4.52,z,2.26,.12,.14,M,-.64)
 b(p,'#603328',2.8,5.37,z,5.8,.16,4,'desk')
 for(let i=0;i<8;i++)b(p,oak,2.8,5.51,z+i*.5-2,5.94,.15,.43,'wood')
 c(p,iron,1.24,4.76,z,.055,.92)
 for(let y of [3.83,4.33])c(p,gold,1.24,y,z,.49,.09,.49,M)
 c(p,lit,1.24,4.08,z,.35,.45,.35,'lit')
 for(let x of [-.16,.16])b(p,iron,1.24+x,4.08,z+.1,.03,.53,.04,M)
 glow(l,1.24,4.08,z+.25,1.9,'#ff9226',.77)
}
b(p,green,-.09,5.33,-13,.16,.39,34,M)
const roundCase=new RoundedBoxGeometry(1.42,.515,.79,3,.061)
for(let i=0;i<2;i++){
 let a=group(p,1.73,.435+i*.455,1.66,-.28+i*.28); a.scale.set(.82-i*.12,.84,.84)
 obj(a,roundCase,[oak,'#154b55'][i],0,0,0,1,1,1,'leather')
 for(let x of [-.635,.635])for(let y of [-.19,.19]){b(a,gold,x,y,.395,.103,.09,.013,M);orb(a,iron,x,y,.409,.027)}
 for(let x of [-.47,.47]){
 b(a,'#341a21',x,0,0,.111,.54,.81,'leather');b(a,gold,x,.03,.412,.13,.12,.04,M)}
 b(a,gold,0,.09,.405,1.42,.015,.016,M);b(a,iron,0,0,.455,.36,.07,.093)
}
for(let x of [-2.53,-.79]){
 b(p,'#393040',x,-.366,0,.24,.044,62,M)
 b(p,'#ccd2dd',x,-.146,0,.17,.04,62,M)
}
bake(p)
const contact=canvas(256,(q,n)=>{let g=q.createRadialGradient(128,128,0,128,128,128)
g.addColorStop(0,'rgba(22,14,33,.90)');g.addColorStop(.57,'rgba(34,21,39,.61)');g.addColorStop(1,'rgba(52,23,51,0)');q.fillStyle=g;q.fillRect(0,0,n,n)})
function shade(x:number,y:number,z:number,w:number,d:number,r:number){
 let o=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:contact}));o.position.set(x,y,z);o.rotation.set(-A,r,0,'YXZ');l.add(o)
}
shade(1.75,.215,1.63,1.93,1.24,-.28);shade(1.86,.216,1.57,2.04,.95,-.28)
shade(-1.66,-.369,-2,4.1,8,0)
for(let j=0;j<7;j++)shade(3,.214,2-j*4,.88,.82,0)
for(let j=0;j<3;j++){
 const a=group(l,-9.75+j*.72,8.37+[.18,-.18,.46][j],-12)
 for(let k of [-1,1]){
 let bird=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:'#404366'}))
 bird.position.x=k*.123;bird.scale.set(.14,.017,.033);bird.rotation.z=k*.33;a.add(bird)}
}
for(let j=0;j<115;j++){
 let u=j/115
 let o=glow(l,-1.66-u*1.6+(rnd()-.5)*u*3,4.22+u*4.8,-1-u*4+rnd(),.48+u*2.9,j%3?'#f2d5b5':'#fffdea',.33)
 ;(o.material as T.SpriteMaterial).blending=T.NormalBlending
}
for(let j=0;j<28;j++){let o=glow(l,-rnd()*.44,.46+rnd()*.55,-.81-rnd()*5,.53+rnd()*1.5,'#d6edff',.26);o.material.blending=T.NormalBlending}
cam.position.set(3.18,1.84,9.5);cam.lookAt(-.39,2.44,0)
const shoot=cine(s,cam,p,l,sun)
let pending=Promise.resolve()
let last=''
for(let f of cfg.frames){
 shoot(f)
 let now=f>=9000||f<128||f>=1741?'station':String([280,581,944,1124,1200,1616,1741].find(v=>f<v))
 gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=now!==last;last=now
 gl.render(s,cam)
const frame=document.createElement('canvas'),W=frame.width=gl.domElement.width,H=frame.height=gl.domElement.height
const ctx=frame.getContext('2d')!
ctx.filter='saturate(121%) contrast(106%)';ctx.drawImage(gl.domElement,0,0);ctx.filter='none'
let edge=ctx.createRadialGradient(W*.43,H*.46,W*.33,W*.43,H*.46,W*1.12)
edge.addColorStop(0,'#100c2f00');edge.addColorStop(.72,'#16113b10');edge.addColorStop(1,'#120e3837');ctx.fillStyle=edge;ctx.fillRect(0,0,W,H)
const blob=await new Promise<Blob>(ok=>frame.toBlob(ok,'image/jpeg',.961))
await pending;pending=send(f,blob).then(()=>{})}
await pending;await send('end','ok')}
main().catch(e=>send('error',String(e)+e.stack))
