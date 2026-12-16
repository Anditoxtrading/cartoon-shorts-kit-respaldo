import * as T from 'three'
export const {PI,sin,cos}=Math
let seed=751
export const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
export function canvas(n:number,fn:(c:CanvasRenderingContext2D,w:number)=>void){
 const a=document.createElement('canvas');a.width=a.height=n;fn(a.getContext('2d')!,n)
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
export const group=(p:T.Object3D,x=0,y=0,z=0,ry=0)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);g.rotation.y=ry;return g}
const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,48),peak=new T.ConeGeometry(.5,1,8),ball=new T.IcosahedronGeometry(.5,1)
export const mats:Record<string,T.Material>={}
export function paint(){
 mats.solid=new T.MeshLambertMaterial()
 mats.lit=new T.MeshBasicMaterial()
 for(let k of ['roof','road','wood','lime','rock']){
 let map=canvas(512,(c,n)=>{
 c.fillStyle=k=='road'?'#656565':'#ededed';c.fillRect(0,0,n,n)
 const row=k=='roof'?16:32, h=n/row, w=k=='roof'?32:32
 if(['roof','road'].includes(k)){
 for(let j=-1;j<=row;j++)for(let i=-1;i<17;i++){
 let x=i*w+j%2*w/2,y=j*h,v=168+Math.floor(78*rnd()),r=k=='roof'?9:4
 c.beginPath();c.roundRect(x,y,w-1,h+(k=='roof'?6:-1),r)
 let g=c.createLinearGradient(x,y,x+(k=='roof'?w:0),y+(k=='roof'?2:h))
 for(let [a,b] of [[0,.57],[.14,1.06],[.55,1],[.92,.8],[1,.5]]){let q=Math.floor(v*b);g.addColorStop(a,'rgb('+q+','+q+','+q+')')}
 c.fillStyle=g;c.fill();c.lineWidth=1;c.strokeStyle='rgba(40,40,40,.34)';c.stroke()
 }}
 for(let i=0;i<12000;i++){
 let x=rnd()*n,y=rnd()*n
 c.fillStyle=rnd()>.35?'rgba(32,32,32,.06)':'rgba(255,255,255,.21)'
 c.fillRect(x,y,k=='wood'?rnd()*90:rnd()*5,k=='rock'?7*rnd():2*rnd())}
 for(let i=0;i<300;i++){c.fillStyle='rgba(50,50,50,.03)';c.beginPath();c.ellipse(rnd()*512,rnd()*512,6+28*rnd(),k=='wood'?2:15*rnd(),0,0,7);c.fill()}
 })
 if(k=='road')map.repeat.set(1,1)
 mats[k]=new T.MeshLambertMaterial({map})
 }}
export function obj(p:T.Object3D,geo:T.BufferGeometry,c:string,x:number,y:number,z:number,w:number,h:number,d:number,k='solid',a=0,b=0,r=0){
 let o=new T.Mesh(geo,mats[k]);o.userData.tint=c;o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(a,b,r,'YXZ');p.add(o);return o}
export const box=(p:T.Object3D,c:string,x:number,y:number,z:number,w:number,h:number,d:number,k='solid',r=0,a=0)=>obj(p,cube,c,x,y,z,w,h,d,k,a,0,r)
export const cyl=(p:T.Object3D,c:string,x:number,y:number,z:number,w:number,h:number,d=w,k='solid',a=0)=>obj(p,round,c,x,y,z,w,h,d,k,a)
export const orb=(p:T.Object3D,c:string,x:number,y:number,z:number,w:number,h=w,d=w,k='solid')=>obj(p,ball,c,x,y,z,w,h,d,k)
export const cone=(p:T.Object3D,c:string,x:number,y:number,z:number,w:number,h:number,d=w,k='solid')=>obj(p,peak,c,x,y,z,w,h,d,k)
export function bake(p:T.Group,shadows=true){
 p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert()
 const batch=new Map<string,T.Mesh[]>()
 p.traverse(o=>{if(o instanceof T.Mesh && o.userData.tint){
 let k=o.geometry.uuid+o.material.uuid;if(!batch.has(k))batch.set(k,[]);batch.get(k)!.push(o)}})
 p.clear()
 for(let items of batch.values()){
 const {geometry,material}=items[0],m=new T.InstancedMesh(geometry,material,items.length)
 items.forEach((a,i)=>{m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,a.matrixWorld));m.setColorAt(i,new T.Color(a.userData.tint))})
 m.receiveShadow=shadows;m.castShadow=shadows&&material!==mats.lit&&!(material as T.Material).transparent&&material!==mats.sky;p.add(m)}
}
export function glow(p:T.Object3D,x:number,y:number,z:number,size:number,color='#ff8c25',alpha=.55){
 if(!mats.halo)mats.halo=new T.SpriteMaterial({map:canvas(128,(c,n)=>{let g=c.createRadialGradient(64,64,0,64,64,64)
 ;[1,.55,.22,.08,.03,0].forEach((v,i)=>g.addColorStop(i/5,'rgba(255,255,255,'+v+')'));c.fillStyle=g;c.fillRect(0,0,n,n)}),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 let m=mats.halo.clone() as T.SpriteMaterial;m.color.set(color);m.opacity=alpha
 let o=new T.Sprite(m);p.add(o);o.position.set(x,y,z);o.scale.setScalar(size);return o
}


