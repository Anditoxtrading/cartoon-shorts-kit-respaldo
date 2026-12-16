import * as T from 'three'
import {group,box,glow,bake,orb,cyl,sin,cos,PI,canvas,mats} from './taller'
import {coin,rim,cog,clock,studio} from './set'
import {buildCharacter,disposeCharacter} from '../../kit/character/build'
import {solvePose} from '../../kit/character/skeleton'
import {person,styles,reach,type Actor} from './reparto'
import {view,shift,N} from './vuelo'
import {lerp,on,path,sat} from './curva'
import {outside,archive} from './lugares'
const gold='#ffcb61',brown='#75361c'
styles[0].mark={t:'mustache'}
styles[0].hair={color:'#54271b',theta:1.07,tufts:5,vol:.12,amp:.097}
styles[2].mark={t:'mustache'}
styles[4].width=1.16
styles[4].clothes=styles[0].clothes!.map((s,i)=>i===0?{t:'plain',color:'#542f87'}:s)
styles[1].hair={color:'#4c2326',theta:1.39,tufts:3,vol:.138,amp:.106}
export async function film(scene:T.Scene,gl:T.WebGLRenderer,cam:T.PerspectiveCamera){
 const S=await studio(scene,gl,cam)
 const plaza=outside(scene),hall=archive(scene)
 const pool=group(scene),props=group(S.root)
 const handClock=group(props),needles:T.Group[]=[]
 const w=clock(handClock,0,0,0,1,1,10,10,needles)
 rim(w,0,1.37,0,.236);cyl(w,gold,0,1.143,0,.28,.19,.28,'metal')
 for(let i=0;i<8;i++)cyl(w,gold,0,1.085+i*.021,0,.3,.01,.3,'metal')
 for(let j of needles){handClock.attach(j);bake(j)}
 bake(w)
 const lid=group(handClock,-1.018,0,.127),shell=group(lid,1.02,0,0)
 coin(shell,0,0,0,1.016,.053,gold);rim(shell,0,0,.045,.93);rim(shell,0,0,.051,.795,brown,true);cog(shell,0,0,.055,.559,16);bake(shell)
 const core=group(handClock);coin(core,0,0,.265,.848,.028,'#136589','lit');rim(core,0,0,.288,.819);bake(core)
 const cogs=[[-.24,.09,.419],[.397,-.25,.294],[.344,.388,.217],[-.08,-.53,.171]].map(([x,y,r],i)=>{let g=cog(handClock,x,y,.32,r,[20,16,12,12][i]);bake(g);return g})
 const sparks=[-1,1].map(i=>glow(handClock,i*.249,.32,.88,.59,'#fff8b6',.95))
 const flare=glow(handClock,0,0,.452,3.6,'#67ebff')
 const coins=Array.from({length:5},(_,j)=>{let g=group(props);coin(g,0,0,0,.079,.016,gold);rim(g,0,0,.009,.068,brown,true);box(g,'#fff6bf',0,0,.013,.052,.052,.012,'metal',PI/4);bake(g);return g})
 const parcel=group(props);for(let i=0;i<3;i++){box(parcel,['#992437','#b24621','#22447b'][i],0,i*.079,0,.32,.075,.168,'leather');box(parcel,'#ffdfa0',0,i*.079,.083,.303,.049,.009)}bake(parcel)
 const pend=group(props);cyl(pend,gold,0,-.39,0,.016,.8,.016,'metal');coin(pend,0,-.79,0,.107,.041,gold);rim(pend,0,-.79,.025,.078,brown,true);bake(pend);pend.position.set(.262,2.079,.139)
 const blind=group(props);for(let i=0;i<31;i++){box(blind,i%2?'#4a291d':'#643628',0,i*.124,0,2.77,.119,.085,'wood')}box(blind,gold,0,-.06,0,2.85,.036,.11,'metal');bake(blind)
 const cross=group(props);box(cross,'#f5ebdc',0,0,0,.49,.49,.11);for(let j=0;j<2;j++)box(cross,'#c6334a',0,0,.067,.11,.385,.032,'lit',j*PI/2);bake(cross);cross.position.set(.826,2.19,-1.891)
 const actors:T.Group[]=[]
 const add=(j:number,x:number,y:number,z:number,d:number,f:number,e:string,t=0,k=0,dir=0)=>{
 let a=person(j,x,y,z,d,f,Math.atan2(cam.position.x-x,cam.position.z-z),0,e,t,k,dir)
 return a}
 const place=(a:Actor,shade=.56)=>{
 const v=cam.position.clone().sub(new T.Vector3(a.x,a.y,a.z)).multiplyScalar(1/a.d)
 let b=buildCharacter(a.pose,styles[a.j],{cam:v.toArray() as any,light:[-.6,.8,.4],shadowStrength:shade,shadowLength:1.22})
 b.position.set(a.x,a.y,a.z);b.scale.setScalar(a.d);pool.add(b);actors.push(b);return b}
 const hand=(a:Actor,s='L')=>{
 const v=cam.position.clone().sub(new T.Vector3(a.x,a.y,a.z)).normalize()
 return solvePose(a.pose,v)[s==='L'?'handL':'handR'].multiplyScalar(a.d).add(new T.Vector3(a.x,a.y,a.z))}
 const fog=scene.fog as T.FogExp2
 gl.shadowMap.autoUpdate=false
 let last=-1
 const base=S.moving.map(x=>x.quaternion.clone())
 const V=new T.Vector3()
 return (frame:number)=>{
 const thumb=frame>=9000,f=shift(frame),[x,y,z,u,v,t,F,roll]=view(frame)
 cam.fov=F;cam.position.set(x,y,z);cam.lookAt(u,v,t);cam.rotateZ(roll*PI/180);cam.updateProjectionMatrix();cam.updateMatrixWorld()
 const ext=(f>=747&&f<1119)||(f>=1190&&f<1298)||(f>=1347&&f<1531)
 const vault=f>=1531&&f<1735
 const room=!ext&&!vault
 for(let a of actors){a.traverse((o:any)=>{if(o.material?.userData.spectral)o.material.dispose()});disposeCharacter(a)}
 actors.length=0;pool.clear()
 S.root.visible=room;plaza.root.visible=ext;hall.root.visible=vault
 const mode=ext?1:vault?2:0
 if(mode!==last){gl.shadowMap.needsUpdate=true;last=mode}
 fog.color.set(vault?'#163556':ext?'#907197':'#a18caa');fog.density=vault?.045:ext?.038:.034
 scene.background=new T.Color(vault?'#0a172e':ext?'#e3a588':'#584778')
 S.key.intensity=ext?1.95:vault?1.21:1.56
 S.key.shadow.camera.left=ext?-10:-5;S.key.shadow.camera.right=ext?10:5;S.key.shadow.camera.updateProjectionMatrix()
 if(ext)plaza.draw(f,add,place,cam)
 else if(vault)hall.draw(f,add,place)
 else {
 const jump=on(f,332,383)
 S.moving.forEach((m,i)=>{m.quaternion.copy(base[i]);m.rotateZ([PI/36,PI/3,2*PI][i]*jump-(i===2?f*.00349:0))})
 S.desk.visible=false;S.p.visible=true
 blind.visible=f>=400&&!thumb;blind.position.set(0,4.92-3.83*on(f,400,456),-2.19)
 cross.visible=f>=137&&f<310
 pend.visible=f>=689&&f<747;pend.rotation.z=.294*sin(.178*(f-682))*(1-on(f,701,724))
 coins.forEach(c=>c.visible=false);parcel.visible=false
 const woman=f>=137&&f<400,merchant=f>=466&&f<529,student=f>=529&&f<571
 const mayor=(f>=571&&f<689)||(f>=1298&&f<1347)||(f>=1735&&f<1811)
 const opening=f<110||thumb,ending=f>=1811&&!thumb,gear=f>=1119&&f<1190
 let a=add(0,-.326,0,-.118,.561,f,thumb?'gasp':ending?(f<1840?'doubt':f<1900?'shock':'fear'):opening?(f<0?'smile':f<36?'doubt':'smile'):f>=689?'gasp':f>=400&&f<466?'doubt':'smile')
 a.pose.head!.tilt=.07*sin(f*.08)+.15*on(f,1832,1873);if(opening&&!thumb)a.pose.face={eyes:'O',mouth:'smile',brows:{ang:.12,height:.025},blink:on(f,58,61)*(1-on(f,61,65))}
 if(f>=110&&f<137){
 for(let i of [-1,1]){let b=add(i===-1?2:3,i*.384,0,-.19,.537,f,'smile')
 b.pose.face={eyes:'arc',mouth:'laugh',mouthOpen:.7+.29*sin(f*.69+i)}
 b.pose.head!.dy=.102*sin(f*.63+i);b.pose.head!.tilt=i*.16
 reach(b,i===-1?'L':'R',[i*.136,1.22+.07*sin(f*.44),.149]);place(b)}
 }else{
 let b=add(woman?1:merchant?2:student?3:4,.384,0,-.16,student?.486:mayor?.581:.54,f,woman?(f<248?'fear':'shock'):merchant?'smile':student?'shock':f<620?'doubt':'smile')
 const right=mayor||woman&&f>=218||student
 let owner=right?b:a
 let py=opening?1.406+.025*sin(f*.082):ending?1.212+.195*on(f,1811,1853):1.381+.012*sin(f*.115)
 let px=opening?.071+.021*sin(f*.086):ending?.061:.022
 let rad=thumb?.219:ending?.177:.158
 const show=opening||ending||gear||mayor||merchant||student||woman
 handClock.visible=show
 if(show){
 let anchor=right?'R':'L' as 'R'|'L'
 reach(owner,anchor as any,[px,py-1.052*rad,.225])
 if(woman){let other=right?a:b;reach(other,right?'L':'R',[px,py-1.052*rad,.225],on(f,194,214)*(1-on(f,220,239)))}
 let pt=hand(owner,anchor)
 handClock.position.copy(pt);handClock.position.y+=rad*1.052;handClock.position.z+=.032
 handClock.scale.setScalar(rad)
 handClock.rotation.set(0,opening?.1*sin(f*.051):.015,opening?.067*sin(f*.068):0)
 let turn=woman?on(f,251,278):mayor?on(f,632,682)+on(f,1314,1341)+on(f,1754,1799):0
 let angle=woman?PI/3*turn:-2*PI*turn
 needles.forEach((n,i)=>{n.rotation.z=-[10/6+10/360,1/3,.88][i]*PI+angle*[1/12,1,3][i]-(i==2?f*PI/900:0)})
 lid.visible=woman;lid.rotation.y=PI*1.48*on(f,226,254)
 sparks.forEach((g,i)=>{g.visible=ending&&f>=1900&&f<1936;g.material.opacity=Math.pow(Math.max(0,cos((f-1906)*PI/6)),5)*.93})
 let dark=gear||ending&&f>=1857
 core.visible=dark
 let shine=gear?on(f,1125,1189):ending?on(f,1841,1857)*(1-on(f,1857,1876))+.6*on(f,1953,1976):.45*on(f,251,273)*(1-on(f,281,300))
 flare.material.opacity=shine;flare.visible=shine>0
 cogs.forEach((o,i)=>{o.visible=gear;o.rotation.z=(f-1119)*[.027,-.034,-.045,-.045][i]})
 if(ending&&dark){
 let rise=on(f,1857,1876),h=.063*rise+.002
 let tiny=add(0,pt.x,py-1.62*h,pt.z+.097,h,f,f>=1952?'shock':'fear')
 for(let i of [-1,1]){let tap=Math.pow(Math.max(0,cos((f-1906)*PI/6)),4)
 reach(tiny,i>0?'L':'R',[pt.x+i*h*.72,py+h*(.464+.323*tap),pt.z+.097+h*(.414+.22*tap)])}
 place(tiny,0)}
 if(mayor||woman&&right){
 const g=woman?on(f,241,256)*(1-on(f,273,287)):f<689?on(f,610,641):on(f,1298,1316)
 reach(b,'L',[px+.036+.027*cos(turn*PI*4),py+.171+.018*sin(turn*PI*4),.277],g)
 b.pose.elbowPoleL=[1,-.9,1.4]}
 if(opening){reach(a,'R',[-.577,1.165+.137*sin(f*.087),.214],.96)}
 }
 if(merchant||woman&&!right){
 let k=on(f,woman?150:468,woman?174:498)
 reach(b,'R',[.367-.192*k,1.254-.105*k,.17])
 let q=hand(b,'R')
 coins.slice(0,merchant?5:1).forEach((c,i)=>{c.visible=true;c.position.copy(q);c.position.z+=.051;c.position.x+=i*.053;c.rotation.x=-k*.44;c.position.y+=.051-i*.005})}
 if(student){reach(b,'L',[.553,1.08,.188]);parcel.visible=true;parcel.position.copy(hand(b));parcel.position.y+=.061}
 if(woman&&f>=218){let k=on(f,218,232);coins[0].visible=true;coins[0].position.set(.181,1.149-.092*k,.221+.143*k);coins[0].rotation.x=-.44-k*1.13}
  if(f>=400&&f<466)reach(a,'R',[-.584,1.54-.482*on(f,405,453),.083])
 if(f>=689&&f<747)reach(a,'R',[-.561,1.402,.087],on(f,699,727))
 if(woman||merchant||student||mayor)place(b)
 place(a)
 }
 if(f>=110&&f<137)handClock.visible=false
 }
 return cam.position.distanceTo(V.set(u,v,t))
 }
}


