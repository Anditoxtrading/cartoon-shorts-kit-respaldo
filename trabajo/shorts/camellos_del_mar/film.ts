import * as T from 'three'
import {mountWorld} from './world'
import {port} from './port'
import {reflejos} from './reflejos'
import {vuelo} from './vuelo'
import {utiles,abajo,grupo,ball,link,cube,rod} from './objetos'
import {company,r,mix,lerp} from './reparto'
import type {V3} from '../../kit/character/skeleton'
const pi=Math.PI,V=T.Vector3,sin=Math.sin
export const cuts=[0,114,299,553,652,844,1098,1238,1382,1473,1663,1753,1845]
export async function film(scene:T.Scene,gl:T.WebGLRenderer,cam:T.PerspectiveCamera){
 const w=mountWorld(scene,gl),h=port(w.root),reflect=reflejos(w.sea,scene,gl)
 w.L.light.sun.shadow.mapSize.set(1536,1536)
 const deck=w.ship.deck,o=utiles(deck),under=abajo(scene),{actor,clear}=company(cam)
 const parts=[o.table,o.hat,o.fork,o.knife,o.salt,o.load,o.pump,...o.grains]
 const light=new T.PointLight('#ffb349',3,5);deck.add(light);light.position.set(.14,2.35,.8)
 const lines=grupo(w.root)
 const cords=['#ffb329','#ffe36f'].map(color=>new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.55,roughness:.64}));const links=[-2.9,0,2.9].map(x=>Array.from({length:20},(_,k)=>link(lines,cords[k%2],.155)))
 const flow=grupo(w.root),spray=Array.from({length:92},(_,i)=>ball(flow,i%4===1?'#ecfbff':'#48d5f8',0,0,0,.05))
 const cabin=grupo(deck)
 for(let i=0;i<15;i++)cube(cabin,i%2?'#ab5929':'#8f4629',1,.135+.282*i,-.99,6,.27,.17)
 for(const x of [-.18,1.06,2.48]){cube(cabin,'#653129',x,1.83,-.83,.17,3.66,.21)
 for(let j=0;j<7;j++)ball(cabin,'#d59448',x,.24+j*.48,-.704,.035)}
 for(const x of [.4,1.78]){
 const disk=rod(cabin,'#cf8d3c',x,1.71,-.825,.49,.24);disk.rotation.x=pi/2
 const pane=rod(cabin,new T.MeshBasicMaterial({color:'#a7e5ed'}),x,1.71,-.69,.39,.05);pane.rotation.x=pi/2
 for(let i=0;i<8;i++)ball(cabin,'#67311b',x+.438*sin(i*pi/4),1.71+.438*Math.cos(i*pi/4),-.685,.022)
 }
 const cabinLamp=new T.PointLight('#ffbd71',5,4.5);cabin.add(cabinLamp);cabinLamp.position.set(1.62,2.45,.17)
 const little=grupo(deck,1.62,1.99,.28)
 ball(little,'#753420',0,0,0,.27,.105,.085)
 rod(little,'#61301c',0,.184,0,.012,.47)
 cube(little,'#fff1cb',.084,.235,0,.145,.241,.014)
 const bubbles=[0,1,2].map(i=>ball(deck,new T.MeshBasicMaterial({color:0xffffff}),0,0,0,.02))
 const tow=link(w.root,'#e7b677',.044)
 await w.load()
 return (F:number)=>{
 clear();const thumb=F>=9000,f=thumb?1705:F>=1845?F-1850:F
 const t=f/30,fly=f>=299&&f<553,skipper=f>=114&&f<299,load=f>=652&&f<844,hook=f<114,both=f>=844&&f<1098
 const dinner=f>=1098&&f<1238,fin=f>=1753,pump=f>=1382&&f<1473
 const deep=(f>=553&&f<652)||(f>=1238&&f<1382)||(f>=1473&&f<1663)
 const rise=r(f,1494,1660),settle=r(f,962,1084),drop=.88*settle
 const lift=1.5*rise
 const by=-drop+1.91*r(f,1474,1660)
 const offset=both?2.6*(1-r(f,844,922)):0
 w.float(f);w.ship.g.position.y+=lift;w.ship.g.rotation.x*=.42;w.ship.g.rotation.z*=.42
 const hullY=w.ship.g.position.y
 cabin.visible=pump;w.sea.mesh.visible=!deep;under.water.visible=deep;h.city.visible=!deep;h.pier.visible=!deep&&!fly
 h.city.position.z=-6+(f>=1663?Math.min(7,(f-1663)*.039):0)
 w.barrel.visible=!load
 h.barges.forEach((g,i)=>{
 const k=i*2-1
 g.visible=!(f>=114&&f<844)
 g.position.set(0,by+.038*sin(t*2.3+i*2),k*(3.79+offset))
 g.rotation.x=.011*sin(t*1.63+i)
 const wheel=g.getObjectByName('wheel')!
 wheel.rotation.x=k*(.94-.81*(hook?r(f,-7,43):r(f,922,963)))
 })
 lines.visible=f>=1238;flow.visible=hook||both&&f>935||f>=1663&&f<1753
 if(lines.visible){
 for(let j=0;j<3;j++){
 const pts=Array.from({length:21},(_,k)=>{
 const a=(k-10)/10,z=3.81*a
 const tight=r(f,1475,1560)
 const y=lerp(hullY-1.72-(1-tight)*.76,h.barges[a<0?0:1].position.y-.57,Math.pow(Math.abs(a),3.45))
 return new V((j-1)*2.85,y,z)})
 links[j].forEach((fn,k)=>fn(pts[k],pts[k+1]))}}
 if(flow.visible)spray.forEach((b,i)=>{
 const sign=i%2?1:-1,p=(i*.621+t*(1.05+(i%5)*.08))%1
 const a=p<0?p+1:p,k=hook?1:f<1098?r(f,936,965)*(1-r(f,1030,1078)):1-r(f,1680,1749)
 const y=by+.23+4*a*(1-a)*(.19+.075*(i%6))-.43*a
 b.position.set(5.15+a*(.45+i%7*.116),y,sign*(3.79+offset+(i%4<2?-.65:.65)+a*sin(i)*.35))
 b.scale.set(.139,.052,.062).multiplyScalar(k*(1-a*.57));b.rotation.z=(.5-a)*2.5
 })
 under.bubbles.forEach((b,i)=>b.position.y=-3.35+((i*.431+t*.56)%3.4))
 under.fish.forEach((g,i)=>{const a=(f-553)/30;g.position.set(-2.7+i*.65+a*.47+3.4*r(f,607,655),-1.72-.21*(i%3)+.12*sin(t*5+i),1.48+.34*(i%2));g.rotation.y=.32*sin(8*t+i);g.rotation.z=.18*sin(5*t+i)})
 under.top.position.y=f>=1473?2.75:0;under.ridge.visible=f<652;under.ridge.position.x=f<652?5.1-3.05*r(f,555,648):7.4-4*r(f,1550,1663)
 light.visible=pump||dinner||fin
 parts.forEach(p=>p.visible=false);little.visible=false;bubbles.forEach(p=>p.visible=false)
 lines.updateMatrixWorld(true);w.root.updateMatrixWorld(true)
 const camera=(a:V3,b:V3,fov=83,roll=0,local=false)=>{
 const v=new V(...a),target=new V(...b)
 if(local){deck.localToWorld(v);deck.localToWorld(target)}
 cam.position.copy(v);cam.fov=fov;cam.lookAt(target);cam.rotateZ(roll*pi/180);cam.updateProjectionMatrix();cam.updateMatrixWorld(true)}
 const deckCam=(a:V3,b:V3,k=79,roll=0)=>camera(a,b,k,roll,true)
 if(thumb){
 const i=F-9000
 camera([[9.3,3.2,5.1],[10,3.3,3.4],[10.5,3.6,6],[9.5,2.6,4.1],[11,3.2,4.4]][i] as V3,[4.42,3.68,3.34],82)
 }else if(hook){
 const s=r(f,14,109)
 camera(mix([6.63+.002*f,1.62+.004*f,4.22],[17.05,4.15,3.21],s),mix([4.58,1.82,4.17],[1.63,1.64,0],s),84,-4*(1-s))
 }else if(skipper){
 const k=r(f,117,182),a=r(f,201,249)
 deckCam([1.1-.18*k+.04*a,1.46+.19*k,1.86+.12*a],[.97-.071*k+.17*a,1.32+.036*sin(.041*f)+a*.07,.02],76,-3+4*k)
 }else if(fly){
 const v=vuelo(f);camera(v.pos.toArray() as V3,v.target.toArray() as V3,v.fov,v.roll)
 }else if(f<652){const k=r(f,553,652);camera([1.35+2*k,-1.83,5.42-1.72*k],[1+k*1.38,-1.65,0],78,4-7*k)}
 else if(load){const a=r(f,724,807);deckCam([1.15+.34*a,1.54+.21*sin(t*1.4),2.69-.26*a],[1.26+.03*a,1.10+.14*a,.12],87,-3+5*a)}
 else if(both){
 const a=r(f,845,934),b=r(f,957,1085)
 camera([21.55-5.5*a-2.04*b,6.6-3.44*a-2.52*b,1.32-1.7*a+.6*b],[1.66+a*2.16,1.64-.46*a-.79*b,0],86,-2.5+3*a)}
 else if(dinner||fin){
 const k=fin?r(f,1753,1844):r(f,1100,1217)
 deckCam(fin?[1.12-.17*k,1.86-.32*k,1.83-.22*k]:[.93+.31*k,1.44+.34*k,2.01-.18*k],[1.066,fin?1.24-.29*k:1.28,.22],77,fin?3-4*k:-3+5*k)}
 else if(f<1382){
 const a=r(f,1238,1381);camera([5.9+6.26*a,-2.69-.21*sin(a*pi),1.43-2.12*a],[2.8,-1.95,.09],89,6-8*a)}
 else if(pump){const a=r(f,1382,1472);deckCam([.94+.37*a,1.23+.61*a,2.31-.17*a],[1.2,1.06+.17*a,.22],78,4-6*a)}
 else if(f<1663){
 const a=r(f,1473,1663);camera([11.9-.83*a,-2.77+1.64*a,-1.65+3.45*a],[2.88,-1.76+lift*.89,0],90,-3+4*a)}
 else {const a=r(f,1663,1753);camera([16.22-1.44*a,1.38+1.26*a,4.06-3*a],[.72,2.1+.76*a,0],84,4-5*a)}
 const e=w.update(f,cam,{a:'afternoon'})
 scene.fog=deep?new T.FogExp2('#087e99',.106):new T.Fog('#d2e2ef',25,94)
 if(deep){w.L.light.sun.color.set('#78edff');w.L.halo.visible=false}
 const tau=sin(f*.115)
 if(hook||both||thumb||f>=1663&&f<1753){
 const a=hook?r(f,0,47):r(f,912,976)
 for(const i of [0,1]){
 const g=h.barges[i],k=i*2-1
 const scale=thumb&&i===1?.95:.55
 const angle=g.getObjectByName('wheel')!.rotation.x
 const arm:V3=[k*(.19+.44*Math.cos(angle)-.89)/scale-.1,(1.77+.44*Math.abs(sin(angle))-1.09)/scale-1.21,.45/scale]
 const other:V3=[.74*k,.87+.43*sin(.11*f),.25]
 const who=i===1?1:2
 actor(who,f,g,4.39,1.09,k*.89,pi/2,thumb?'big':hook&&f<17?'smirk':a>.8?'smile':'grit',k>0?other:arm,k>0?arm:other,.08*tau,scale,false,true,.031*tau)
 }
 }
 if(!deep&&!pump&&!load&&!dinner&&!fin&&!skipper){
 actor(0,f,deck,1.07,0,.04,1.23,f>=1663?'big':'smirk',[.64,.58+.3*tau,.1],[-.58,.12,.18],-.083,.59,false,f<114)
 actor(3,f,deck,-2.2,0,.69,.84,'worry',[.53,.85,.46],[-.67,.32,.29],.2*tau)
 }
 if(skipper||fin||dinner){
 const laugh=skipper?r(f,153,170)*(1-r(f,195,207)):dinner?1-r(f,1160,1198):0
 const pct=r(f,132,167),lifting=r(f,116,135),grab=r(f,1101,1157)
 const shake=fin?sin((f-1794)*.64)*r(f,1781,1811):0
 const hr:V3=skipper?mix(mix([.6,.11,.32],[.74,1.81,.26],lifting),[1.04,.86+.1*tau,.35],pct):fin?[.55,.84+.28*r(f,1753,1802)+.101*shake,.79]:[.84,.19+1.05*grab,.49]
 const hl:V3=skipper?[-.7,.59+.67*r(f,208,239),.41]:[-.77,.37+.69*(fin?1:grab)+.12*tau,.51]
 const cap=actor(0,f,deck,1.07,0,0,0,fin?'worry':laugh>.24?'laugh':dinner?'big':'smirk',hr,hl,fin?.16-.1*tau:sin(t*6)*.09-.16*laugh,.56,skipper&&f>=212&&f<285,false,laugh*sin(f*.55)*.074)
 o.hat.visible=true
 o.hat.position.copy(cap.head).add(new V(0,.156,0)).lerp(cap.R.clone().add(new V(.23,.012,.03)),pct)
 o.hat.position.y+=.134*sin(pct*pi);o.hat.rotation.set(.08+pct*.16,.13,-.18*pct)
 if(skipper&&f>=237){
 const a=r(f,236,252)*(1-r(f,279,297))
 little.visible=true;little.scale.setScalar(.04+a*.79);little.position.set(1.52,1.82+.37*r(f,238,283),.01);little.rotation.z=.3*sin(f*.13)
 bubbles.forEach((b,i)=>{b.visible=true;b.position.set(1.34+.056*i,1.75+.066*i,.14);b.scale.setScalar((i+1)*.019*a)})}
 if(dinner||fin){
 o.table.visible=true;o.hat.position.set(1.07,.972,.58);o.hat.rotation.set(.014,-.1,.01);o.hat.scale.setScalar(.46)
 o.fork.visible=true;o.fork.position.copy(cap.L);o.fork.rotation.z=-.23-.13*tau
 if(dinner){o.knife.visible=true;o.knife.position.copy(cap.R);o.knife.rotation.z=.21+.1*tau}
 if(fin){
 o.salt.visible=true;o.salt.position.copy(cap.R);o.salt.rotation.z=-2.35+shake*.23
 o.grains.forEach((m,i)=>{const start=1790+i*.77,k=(f-start)/10
 m.visible=k>=0
 if(m.visible){
 const s=Math.min(1,k)
 m.position.set(lerp(.922,1.08+.17*sin(14*i),s),lerp(1.189+.081*sin(i*.5),1.084-.056*Math.abs(sin(i)),s*s),.511+.065*sin(i*6.7))
 m.rotation.set(i,k,i*.1)
 }})}}
 else o.hat.scale.setScalar(.56)
 }
 if(load){
 const a=r(f,660,724)*(1-r(f,814,843))
 o.load.visible=true;o.load.position.set(.94+.05*tau,1.01-.98*a,.33)
 const up=.44+.68*(1-a)
 actor(2,f,deck,.39,0,.06,.31,'grit',[.67,.29,.33],[-.43,up,.52],-.18*a)
 actor(3,f,deck,1.44,0,-.014,-.36,'worry',[.44,up,.51],[-.57,.23,.19],.21*a)
 actor(1,f,deck,2.08,0,.47,-.41,f>814?'mad':'smile',[.84,.52+.89*r(f,753,798),.18],[-.51,.31,.49],-.14,.55,f>=815)
 }
 if(pump){
 const a=sin((f-1385)*.255)
 o.pump.visible=true;o.pump.position.set(1.31,0,.48)
 o.lever.rotation.z=.32*a;o.piston.position.y=1.02-.08*a
 const contact=new V(-.54,0,0).applyQuaternion(o.lever.quaternion).add(o.lever.position).add(o.pump.position)
 const x=.76,s=.54
 const lh:V3=[-(contact.x-x)/s+.1,contact.y/s-1.21,contact.z/s]
 actor(2,f,deck,x,0,0,0,'grit',[.55,.63-.25*a,.48],lh,-.14*a,s,false,true,-a*.06)
 o.stream.forEach((m,i)=>{const u=(i/19+f*.078)%1;m.position.set(.437+.13*u,-.013+.66*(1-u*u),.018*sin(i));m.scale.x=.05-.025*u+.012*a})
 }
 if(f>=1663)tow(new V(7.3,hullY+1.75,0),new V(23,1.08,-8))
 else tow(new V(0,-22,0),new V(1,-22,0))
 w.siteLight(deck,e);w.siteLight(h.barges[0],e);w.siteLight(h.barges[1],e)
 if(!deep&&!pump&&!load&&!fin&&!dinner&&!skipper)reflect(cam)
 }
}
