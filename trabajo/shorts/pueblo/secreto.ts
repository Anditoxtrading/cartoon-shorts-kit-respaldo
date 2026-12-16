import * as T from 'three'
import {group,box,orb,cone,PI,sin,cos,rnd,bake,canvas,glow} from './taller'
import {on} from './curva'
import {person,styles} from './reparto'
import {buildCharacter,disposeCharacter} from '../../kit/character/build'
export function photo(room:T.Group,gl:T.WebGLRenderer){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-.91,.91,.73,-.73,.1,10)
 cam.position.set(0,.82,3);cam.lookAt(0,.82,0)
 scene.background=new T.Color('#93c3c9');scene.add(new T.HemisphereLight('#fff7cb','#efa365',2.52))
 const s=group(scene)
 for(let i=0;i<16;i++){let x=-1.5+i*.2
 cone(s,'#34786c',x,rnd()*.56,-1,.48,1.47)}
 orb(s,'#ffedaf',.54,1.25,-1.3,.42,.42,.42,'lit');box(s,'#814a33',0,.49,0,2,.18,.45,'wood')
 box(s,'#bd8957',0,.789,-.23,2,.18,.08,'wood')
 bake(s)
 for(let j of [0,3]){
 let d=j?.334:.234,a=person(j,j?.234:-.26,0,0,d,5,0,0,'happy')
 a.pose.hips[1]=.8;a.pose.handL=[-.52,.21,.4];a.pose.handR=[.52,.18,.41];a.pose.head!.tilt=j?.14:-.08
 a.pose.footL.p=[.28,-.16,.61];a.pose.footR.p=[-.28,-.16,.61]
 let o=buildCharacter(a.pose,j?{...styles[2],hair:{color:'#532416',theta:1,amp:.125,vol:.13,tufts:5,fall:{phi:1,width:.4,length:.47}}}:styles[0],{cam:[0,2,9],light:[-.5,.8,.7]})
 o.position.set(a.x,.58-.7*d,.2);o.scale.setScalar(d);scene.add(o)}
 const t=new T.WebGLRenderTarget(1024,820,{samples:4});gl.setRenderTarget(t);gl.render(scene,cam);gl.setRenderTarget(null)
 let pic=new T.Mesh(new T.PlaneGeometry(.809,.644),new T.MeshBasicMaterial({map:t.texture}));pic.position.set(.43,1.24,-.545);room.add(pic)
}
export function secret(p:T.Scene){
 let g=group(p,0,3.4,-8)
 let eye=group(g)
 let tex=canvas(1024,(c,n)=>{
 const grad=c.createRadialGradient(512,512,0,512,512,512)
 ;['#000410','#030919','#ffb82d','#e87716','#4e1d14','#130f1d'].forEach((a,j)=>grad.addColorStop([0,.34,.39,.67,.93,1][j],a))
 c.fillStyle=grad;c.fillRect(0,0,n,n);c.translate(512,512)
 for(let i=0;i<3400;i++){
 c.rotate(2*PI/3400);c.beginPath();c.moveTo(183+55*rnd(),0);c.lineTo(315+rnd()*115,10*rnd());c.lineTo(424+89*rnd(),0)
 c.lineWidth=.5+2*rnd();c.strokeStyle=i%2?'rgba(255,237,114,.26)':'rgba(40,5,8,.34)';c.stroke()}})
 let iris=new T.Mesh(new T.CircleGeometry(1.08,96),new T.MeshBasicMaterial({map:tex}));eye.add(iris)
 const pupil=new T.Mesh(new T.CircleGeometry(.39,80),new T.MeshBasicMaterial({color:'#030511'}));eye.add(pupil);pupil.position.z=.016
 let whites=group(eye);orb(whites,'#fffcef',-.36,.34,.073,.22,.24,.067,'lit');orb(whites,'#fffedb',-.189,.47,.072,.079,.083,.058,'lit');bake(whites,false)
 let base=group(g);orb(base,'#f1d799',0,0,-.92,5.58,3.1,1.74,'lit')
 box(base,'#140d19',0,0,-1.933,32,32,.15,'lit');bake(base,false)
 let edge:number[][]=[[-10,0],[-2.8,.03],[-1.83,.25],[-1.24,-.05],[-.95,-.19],[-.72,.11],[-.41,.03],[-.23,-.22],[.12,.03],[.42,-.09],[.82,.225],[1.28,-.106],[1.93,.049],[2.5,-.136],[10,.08]]
 let parts=[-1,1].map(s=>{
 let b=group(g,0,0,.15)
 let map=canvas(1024,(c,n)=>{
 let grad=c.createLinearGradient(0,0,0,n);grad.addColorStop(0,'#0c173d');grad.addColorStop(.5,'#1d4b7c');grad.addColorStop(1,'#42b6bf');c.fillStyle=grad;c.fillRect(0,0,n,n)
 for(let i=0;i<870;i++){c.fillStyle=rnd()<.9?'#b5f8ff':'#fef0af';c.beginPath();c.arc(1024*rnd(),1024*rnd(),.3+rnd()*1.8,0,7);c.fill()}
 c.lineWidth=3;c.strokeStyle='#5b94a8';for(let j=0;j<8;j++){c.beginPath();c.arc(512,1640,757+132*j,0,7);c.stroke()}
 for(let j=0;j<8;j++){c.beginPath();c.moveTo(512,1640);c.lineTo(110+j*128,0);c.stroke()}
 })
 const geo=new T.BufferGeometry(),pts:number[]=[],uv:number[]=[]
 for(let j=0;j<edge.length-1;j++){
 let [x,y]=edge[j],[X,Y]=edge[j+1]
 for(let [u,v] of [[x,y],[X,Y],[x,s*16],[X,Y],[X,s*16],[x,s*16]]){pts.push(u,v,0);uv.push(.5+u/13,.5+v/13)}}
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 b.add(new T.Mesh(geo,new T.MeshBasicMaterial({map,side:T.DoubleSide})))
 let line=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(edge.map(([x,y])=>new T.Vector3(x,y,.02)),false,'catmullrom',.02),170,.019,6,false),new T.MeshBasicMaterial({color:'#99faff'}));b.add(line)
 return {b,line,s}
 })
 let cracks=group(g,0,0,.238)
 for(let j=0;j<7;j++){
 let x=(rnd()-.5)*2.36,y=.04,pts=[new T.Vector3(x,y,0)]
 for(let i=0;i<6;i++){x+=(rnd()-.5)*.52;y+=(j%2?1:-1)*(.09+.25*rnd());pts.push(new T.Vector3(x,y,0))}
 let m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,false,'catmullrom',.02),42,.009,4),new T.MeshBasicMaterial({color:'#a6f5ff'}));cracks.add(m)}
 return {g,draw:(f:number)=>{
 let q=on(f,2024,2047)*.038+on(f,2065,2115)*.85+.064*on(f,2130,2158)
 for(let {b,line,s} of parts){b.position.y=s*q;line.visible=f>=2025}
 cracks.scale.setScalar(.001+on(f,2012,2047));cracks.children.forEach((m,i)=>m.position.y=i%2?q:-q)
 eye.position.x=-.63+.84*on(f,2081,2117)-.21*on(f,2128,2148);pupil.scale.setScalar(1+.27*on(f,2112,2141)+.49*on(f,2156,2188))
 }}
}
export function crowd(p:T.Group,gl:T.WebGLRenderer,shade:T.Mesh){
 const c=new T.OrthographicCamera(-1.36,1.36,3.74,-.26,.1,20)
 c.position.set(0,1.29,8);c.lookAt(0,1.29,0)
 const old=gl.getClearAlpha();gl.setClearAlpha(0)
 let frames:T.SpriteMaterial[][]=[]
 for(let i=3;i<8;i++){
 let poses:T.SpriteMaterial[]=[]
 for(let k=0;k<8;k++){
 let s=new T.Scene(),a=person(i,0,0,0,.46,7,0,0,'happy',k/4,1,0)
 let o=buildCharacter(a.pose,styles[i],{cam:[0,2,8],light:[-.5,.7,.61],shadowStrength:0})
 s.add(o);let t=new T.WebGLRenderTarget(136,200,{samples:2})
 c.position.y=0;c.lookAt(0,0,0)
 gl.setRenderTarget(t);gl.render(s,c);gl.setRenderTarget(null);disposeCharacter(o)
 poses.push(new T.SpriteMaterial({map:t.texture,transparent:true,alphaTest:.19,depthWrite:false}))}
 frames.push(poses)}
 gl.setClearAlpha(old)
 const extras=Array.from({length:48},(_,i)=>{
 let o=new T.Sprite(frames[i%5][0]);p.add(o);o.scale.set(1.17,1.72,1)
 const ao=shade.clone();ao.scale.setScalar(.73);p.add(ao);return {o,ao}})
 return (f:number)=>extras.forEach(({o,ao},i)=>{
 let col=i%4,z=-15+(i>>2)*2.15+.37*cos(i)+(f-1310)*.016*(col%2?1:-1)
 let x=[-1.87,-.59,.62,1.91][col]+.17*sin(i*1.3)
 o.visible=ao.visible=(f>=1235&&Math.abs(-15+(i>>2)*2.15)>2&&z<13&&z>-15&&!(Math.abs(x)>1.2&&(-15+(i>>2)*2.15)<3))
 if(!o.visible)return
 o.material=frames[i%5][Math.floor(f*.37+i)%8];o.position.set(x,.753,z);ao.position.set(x,.011,z)
 })
}
