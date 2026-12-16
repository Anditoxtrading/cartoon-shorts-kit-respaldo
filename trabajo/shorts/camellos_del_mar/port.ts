import * as T from 'three'
import {paintedWood} from '../../kit/painted_wood'
import {Ropes,ropeMat} from '../../kit/rope'
import {deckBarrel,lantern} from './props'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
type Mat=string|T.Material
export function port(root:T.Group){
 const mats=new Map<string,T.Material>()
 function put(g:T.Object3D,m:T.Object3D,x:number,y:number,z:number){g.add(m);m.position.set(x,y,z);return m}
 function group(g:T.Object3D,x:number,y:number,z:number){const a=new T.Group();put(g,a,x,y,z);return a}
 function mesh(g:T.Object3D,geo:T.BufferGeometry,c:Mat,x:number,y:number,z:number){
 if(typeof c==='string'&&!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.81}))
 const a=new T.Mesh(geo,typeof c==='string'?mats.get(c)!:c);a.castShadow=a.receiveShadow=true;put(g,a,x,y,z);return a}
 const box=(g:T.Object3D,c:Mat,x:number,y:number,z:number,w:number,h:number,d:number)=>mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z)
 const pole=(g:T.Object3D,c:Mat,x:number,y:number,z:number,r:number,h:number,b=r)=>mesh(g,new T.CylinderGeometry(r,b,h,14),c,x,y,z)
 function batch(g:T.Group){
 const parts=new Map<T.Material,T.BufferGeometry[]>()
 g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert()
 g.traverse(o=>{if(o instanceof T.Mesh){
 const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
 if(!parts.has(o.material))parts.set(o.material,[])
 parts.get(o.material)!.push(geo)}})
 g.clear();parts.forEach((geos,m)=>mesh(g,mergeGeometries(geos),m,0,0,0))}
 const cream='#ffe0a4',iron='#263444',red='#d34022',oak='#74401e',gold='#f6ac39',blue='#115668'
 const wood=(base:string,width=.24)=>paintedWood({base,width,metres:2,grain:.9,len:0})
 const honey=wood('#c57430'),dark=wood('#68321b'),trim=wood('#ffbb55'),plank=wood('#995531')
 // Textura de ladrillo con juntas, variaci?n de cocci?n y oscurecimiento en la base.
 function brick(color:string,height:number){
 const c=document.createElement('canvas');c.width=512;c.height=1024
 const ctx=c.getContext('2d')!
 ctx.fillStyle='#99735f';ctx.fillRect(0,0,512,1024)
 const rows=Math.round(height*6),dy=1024/rows
 for(let j=0;j<rows;j++)for(let i=-1;i<12;i++){
 const n=Math.sin(i*13.7+j*43.2)*.5+.5
 ctx.fillStyle=new T.Color(color).multiplyScalar(.68+.59*n).getStyle()
 ctx.fillRect((i+(j%2)*.5)*43,j*dy,41.6,dy-1.45)}
 const shade=ctx.createLinearGradient(0,0,0,1024)
 shade.addColorStop(0,'#22111833');shade.addColorStop(.56,'#22111800');shade.addColorStop(1,'#180c1b99')
 ctx.fillStyle=shade;ctx.fillRect(0,0,512,1024)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.91})}
 const barges=[]
 for(const side of [-1,1]){
 const g=group(root,0,0,side*3.79);barges.push(g)
 box(g,honey,0,-.29,0,10,2.58,2.44)
 for(const k of [-1,1]){
 box(g,blue,0,.23,k*1.23,10,.31,.06)
 box(g,trim,0,1,k*1.22,10.24,.15,.2)
 for(let i=-5;i<=5;i++){
 box(g,dark,i,.39,k*1.28,.155,1.34,.14)
 for(const y of [.29,.87])pole(g,gold,i,y,k*1.365,.045,.04).rotation.x=1.57}
 box(g,trim,k*5,1,0,.19,.15,2.53)
 for(const z of [-1,1])box(g,iron,k*5.02,.45,z,.09,1.2,.2)
 }
 for(let i=-4;i<=4;i+=2){
 box(g,dark,i,1.05,0,.2,.18,2.64)
 for(const k of [-1,1])pole(g,iron,i,1.21,k*.95,.115,.34)}
 for(const z of [-.7,.7]){
 box(g,iron,5.06,.43,z,.14,.83,.53)
 for(let i=0;i<4;i++)box(g,'#090f23',5.14,.17+i*.16,z,.035,.079,.42)}
 for(const z of [-1,1]){
 for(let j=0;j<5;j++)box(g,oak,5.022,.04+j*.193,z*.105,.048,.022,.57)
 for(const y of [.23,.78])pole(g,'#ae824c',5.09,y,z,.044,.065).rotation.z=1.571
 box(g,dark,5.02,-.01,z*.56,.075,.17,1.1)
 }
 box(g,blue,4.5,1.43,0,.59,.98,.54)
 const wheel=group(g,4.84,1.77,side*.19);wheel.name='wheel'
 mesh(wheel,new T.TorusGeometry(.44,.061,8,32),red,0,0,0).rotation.y=Math.PI/2
 for(let i=0;i<3;i++)box(wheel,red,0,0,0,.076,.89,.058).rotation.x=i*Math.PI/3
 pole(wheel,gold,.04,0,0,.105,.23).rotation.z=1.57
 const ropes=new Ropes()
 for(const x of [-3,3]){ropes.line([1.6,1.35,1.2,-1.2,-1.39].map((z,i)=>new T.Vector3(x,[-.6,1.1,1.15,1.15,-.6][i],side*z)),.072)}
 ropes.coil([1,1.01,0],.51,6,.031);g.add(ropes.mesh(ropeMat('#f1c174')))
 }
 const city=group(root,-29,0,-6);city.rotation.y=Math.PI/2
 box(city,'#564842',0,.2,0,98,2.8,5)
 for(let i=-24;i<=24;i++){
 box(city,'#897970',i*2,1.3,2.53,1.97,.29,.14)
 box(city,'#615649',i*2,.08,2.53,1.98,.36,.18)
 pole(city,iron,i*2,1.34,2.7,.274,.27)
 if(i%4===0){
 for(let j=0;j<3;j++){
 const x=i*2+j*.71
 box(city,plank,x,2.02,1.68,.69,.73,.72)
 box(city,dark,x,2.02,2.06,.09,.92,.04).rotation.z=.76}
 pole(city,dark,i*2+1,3.3,1.6,.085,3.4)
 box(city,iron,i*2+1,4.98,1.6,.54,.15,.49)
 box(city,'#ffb541',i*2+1,4.68,1.6,.36,.5,.38)
 }}
 for(const i of [-14,-8,1,7,14]){
 const tree=group(city,i*2.15,1.64,1.12)
 pole(tree,oak,0,1.4,0,.11,2.8,.22)
 for(let j=0;j<14;j++)mesh(tree,new T.DodecahedronGeometry(.73+.22*Math.sin(j*11),0),['#4d7136','#829542','#9da94a','#365b3a'][j%4],Math.sin(j*2.4)*.94,3.08+Math.cos(j*3.1+i)*.63+.045*j,Math.cos(j*2.4)*.78)
 }
 box(city,cream,0,1.56,0,98,.25,5.2)
 for(let i=-22;i<=22;i++)pole(city,dark,i*2,.63,2.7,.25,3.1)
 for(let i=-8;i<=8;i++){
 if(i===-3||i===-2)continue
 const b=group(city,i*5.05,1.64,-.4-Math.sin(i)*.6)
 const h=7+((i+8)*7%5),c=['#ae4833','#904739','#226372','#cb743d','#59353a'][i+8-5*Math.floor((i+8)/5)]
 box(b,brick(c,h),0,h/2,-3,4.95,h,6)
 for(const side of [-1,1]){
 box(b,'#543129',side*2.39,h*.5,0,.115,h,.21)
 box(b,i%2===0?'#773825':'#3e4452',side*1.28,h+1.51,-3.03,.22,4.12,5.86).rotation.z=side*.72
 }
 for(let k=0;k<5;k++)box(b,oak,-2+k,h-.12,.19,.103,.22,.42)
 box(b,iron,0,h+2.1,.56,.16,.18,1.43)
 box(b,oak,0,h+1.8,1.14,.052,.62,.052)
 box(b,oak,0,1.42,.22,4.83,.22,.45)
 box(b,i%2===0?blue:'#803729',0,2.27,.54,4.42,.16,1.29).rotation.x=.28
 for(let j=-2;j<=2;j++)box(b,'#d8c5a6',j*.89,2.36,.54,.26,.04,1.28).rotation.x=.28
 for(let j=0;j<5;j++){
 const w=5-.93*j
 box(b,c,0,h+j*.64+.33,-3,w,.67,6)
 box(b,cream,0,h+j*.64+.66,0,w+.18,.16,.37)}
 box(b,oak,1.38,h+1,-3,.69,3,.71)
 for(let j=0;j<h-1;j+=2.32)for(let k=-1;k<=1;k++){
 const y=j+1.25,x=k*1.48
 box(b,cream,x,y,.05,1.03,1.69,.15)
 box(b,Math.cos(i*32+k*5+j)>.74?'#edab59':'#203346',x,y,.14,.82,1.46,.07)
 box(b,'#567583',x,y+.47,.189,.81,.41,.017)
 if(j>0&&i%2===0)for(const q of [-1,1])box(b,blue,x+.598*q,y,.25,.24,1.63,.12).rotation.y=-q*.36
 box(b,'#392226',x,y+.906,.09,1.21,.094,.34)
 box(b,cream,x,y,.2,.064,1.55,.08);box(b,cream,x,y+.16,.2,.9,.09,.08)
 box(b,cream,x,y-.83,.19,1.18,.12,.32)}
 box(b,iron,0,h+1.35,.12,.8,1,.35)}
 const mill=group(city,-12.65,1.6,-1)
 pole(mill,'#d7b688',0,5,0,1.63,10,3.55)
 pole(mill,blue,0,11,0,.36,2.38,2.21)
 for(const y of [1,4,7,9.7])pole(mill,oak,0,y,0,3.82-y*.19,.26)
 for(let i=0;i<14;i++)pole(mill,oak,3.25*Math.cos(i*.45),4.57,3.25*Math.sin(i*.45),.083,1.2)
 pole(mill,oak,0,5.1,0,3.4,.14)
 const sails=group(mill,0,9.3,2.65);sails.rotation.z=.68
 for(let i=0;i<4;i++){
 const arm=group(sails,0,0,0);arm.rotation.z=i*Math.PI/2
 box(arm,oak,0,4,0,.25,8,.22);box(arm,cream,.76,5,0,1.33,6,.1)
 for(let j=0;j<11;j++)box(arm,oak,.75,2+.59*j,.08,1.44,.065,.08)}
 pole(sails,red,0,0,.2,.59,.65).rotation.x=1.57
 batch(city)
 const pier=group(root,14.2,0,-4.45);pier.rotation.y=-.32
 for(let i=0;i<16;i++)box(pier,plank,0,.84,i*.31-2.32,4.6,.24,.3)
 for(const z of [-2,2]){
 pole(pier,dark,-2,.47,z,.224,2.95)
 pole(pier,trim,-2,1.97,z,.23,.07)
 for(let i=0;i<5;i++)pole(pier,i===4?iron:cream,-2,1.4+i*.083,z,.258,.081)}
 const coil=new Ropes();coil.coil([-1.1,.977,1.17],.53,7,.031);pier.add(coil.mesh(ropeMat('#ecb56d')))
 put(pier,deckBarrel(1.34),-1,.96,-.5);put(pier,deckBarrel(.91),-.36,.96,.51)
 const lamp=lantern();lamp.scale.setScalar(1.45);put(pier,lamp,-2,2.01,2);lamp.light(.42)
 for(let i=0;i<7;i++){
 const bird=group(root,-14+i*1.78,9.4+Math.sin(i*3.5)*1.4,-14+i*3.3)
 for(const k of [-1,1]){
 const a=mesh(bird,new T.SphereGeometry(1,10,6),'#fff5e2',k*.28,.12,0);a.scale.set(.345,.043,.13);a.rotation.z=k*.47
 const wing=mesh(bird,new T.SphereGeometry(1,9,5),iron,k*.67,.22,0);wing.scale.set(.19,.032,.084);wing.rotation.z=-k*.24}
 const body=mesh(bird,new T.SphereGeometry(1,10,6),'#fff5e2',0,0,0);body.scale.set(.086,.09,.25)
 bird.scale.setScalar(.66)
 bird.rotation.y=1.1+i*.17}
 return {city,barges,pier}
}



