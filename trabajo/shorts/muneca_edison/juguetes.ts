import * as T from 'three'
import {group,box as b,cyl as c,orb,obj,canvas,mats,bake,PI,cos,sin,glow} from './taller'
import {on} from './curva'
import {crank,pulse} from './tomas'
export const gold='#ffbd48',black='#251c30',red='#bd1234',blue='#144b64',cream='#fff3cf',brass='#af5621',oak='#713425',M='metal',A=PI/2
const sphere=new T.SphereGeometry(.5,36,24),rim=new T.TorusGeometry(1,.05,8,48),skirt=new T.CylinderGeometry(.074,.166,.189,40)
export function ball(p:T.Group,col:string,x:number,y:number,z:number,w:number,h=w,d=w,k='solid'){return obj(p,sphere,col,x,y,z,w,h,d,k)}
function ring(p:T.Group,x:number,y:number,z:number,r:number,col=gold){return obj(p,rim,col,x,y,z,r,r,r,M)}
export function doll(p:T.Group,id=0,mini=false){
 const root=group(p),a=group(root),hair='#592728',silk=[red,blue,'#8b427c','#18806d'][id%4]
 for(let x of [-.054,.054]){
  c(a,cream,x,.087,0,.066,.136);ball(a,black,x,.03,.02,.099,.06,.135)
  c(a,silk,x,.09,0,.07,.014)
 }
 obj(a,skirt,silk,0,.213,0,1,1,1,'linen')
 for(let i=0;i<20;i++){
 let u=i*PI/10;ball(a,cream,.153*sin(u),.121,.153*cos(u),.052,.035,.052)
 }
 c(a,cream,0,.152,0,.312,.017,.312,'linen')
 ball(a,silk,0,.315,0,.221,.225,.163,'linen')
 for(let x of [-1,1]){
  ball(a,cream,x*.127,.302,0,.054,.19,.061).rotation.z=x*.27
  ball(a,silk,x*.105,.365,0,.094,.097,.108,'linen')
  ball(a,'#ffc99a',x*.151,.221,0,.055,.069,.061)
  ball(a,cream,x*.047,.391,.056,.089,.052,.039)
 }
 c(a,gold,0,.27,0,.2,.019,.168,M)
 const head=group(a,0,.541,.004)
 ball(head,hair,0,0,-.036,.363,.358,.318)
 ball(head,'#ffebc6',0,0,.022,.317,.31,.289)
 for(let x of [-1,1]){
  for(let j=0;j<3;j++)ball(head,hair,x*(.155-.009*j),.04-.072*j,-.008,.082,.107,.14)
  ball(head,black,x*.061,.003,.154,.054,.063,.024)
  ball(head,'#2b8eb8',x*.061,.002,.165,.038,.05,.011)
  ball(head,black,x*.061,.006,.169,.029,.04,.011)
  ball(head,'white',x*.061-.007,.017,.176,.012,.014,.009,'lit')
  ball(head,'#ef927c',x*.091,-.037,.133,.044,.023,.013).rotation.y=x*.54
  ball(head,hair,x*.063,.052,.148,.048,.009,.009).rotation.z=-x*.14
  ball(head,silk,x*.064,.18,0,.16,.104,.081,'linen').rotation.z=x*.34
 }
 for(let j=-3;j<=3;j++)ball(head,hair,j*.038,.13-.0037*j*j,.081,.076,.079,.086)
 ball(head,gold,0,.177,.039,.062,.062,.052,M)
 ball(head,'#ac2441',0,-.055,.158,.042,.018,.01)
 c(a,black,0,.325,.084,.122,.03,.122,M,A);ring(a,0,.325,.104,.064)
 for(let j=-2;j<=2;j++)b(a,gold,j*.018,.325,.103,.006,.082-.009*j*j,.01,M)
 if(mini)return root
 bake(a)
 let shaft=group(root);b(shaft,gold,-.113,.325,0,.106,.025,.025,M);bake(shaft)
 let lever=group(root,-.16,.325,-.009)
 c(lever,gold,0,0,0,.038,.199,.038,M,A)
 b(lever,gold,-.042,0,.102,.112,.015,.02,M)
 c(lever,oak,-.092,0,.138,.033,.092,.033,'desk',A)
 bake(lever);const lid=group(root,-.066,.325,.114)
 c(lid,brass,.066,0,0,.135,.009,.135,M,A)
 for(let j=-3;j<=3;j++)b(lid,black,.066+j*.015,0,.008,.008,.094-.006*j*j,.004)
 bake(lid)
 let base=group(root,0,.325,.131)
 c(base,'#ffaf49',0,0,0,.068,.093,.068,'solid').rotation.z=A
 for(let j=-4;j<=4;j++)c(base,j===2?'#412024':brass,j*.01,0,0,.07,j===2?.009:.002,.07,M).rotation.z=A
 bake(base)
 const wave=group(root)
 for(let i=0;i<3;i++)obj(wave,new T.TorusGeometry(.055+i*.037,.006,8,24,1.54),'#ffed87',.151,.476,.116,1,1,1,'lit',0,0,-.54)
 return Object.assign(root,{pose(f:number){
 lever.rotation.z=-crank(f)
 let open=f>=1170&&f<1200?on(f,1170,1193):f>=1616&&f<1741?on(f,1623,1652):f>=280&&f<440?1-on(f,401,431):0
 lid.rotation.y=-open*2.09;base.visible=open>.28
 if(f>=280&&f<440)base.position.z=.131+.133*(1-on(f,364,403))
 wave.visible=(f>=499&&f<566||f>=811&&f<858||f>=976&&f<1084)
 let u=f>=944?1-on(f,994,1084):1
 wave.scale.setScalar(u*(.91+.09*sin(f*.41)))
 },handle(){return lever.localToWorld(new T.Vector3(-.092,0,.165))}})
}
export function mechanism(p:T.Group){
 let frame=group(p),wheel=group(p),arm=group(p),wax='#df9346'
 b(frame,blue,0,0,-.68,5,5,.24,'boiler')
 for(let x of [-.9,.9]){
 b(frame,brass,x,0,-.26,.13,1.42,.48,M)
 for(let y of [-.61,.61])c(frame,gold,x,y,.04,.126,.16,.126,M,A)
 }
 b(frame,black,0,-.49,-.1,2.4,.114,.76,M)
 for(let y of [-.43,.77])c(frame,gold,0,y,0,.067,2.4,.067,M).rotation.z=A
 c(wheel,black,0,0,0,.16,2.2,.16,M).rotation.z=A
 c(wheel,wax,0,0,0,.626,1.24,.626,'solid').rotation.z=A
 for(let i=-30;i<31;i++)c(wheel,'#994e20',i*.02,0,0,.629,.006,.629,'solid').rotation.z=A
 for(let x of [-.66,.66]){
 for(let [dx,r,col] of [[0,.77,brass],[.043,.74,gold],[.093,.59,black]] as const)c(wheel,col,x+Math.sign(x)*dx,0,0,r,.06,r,M).rotation.z=A
 for(let j=0;j<24;j++){let a=j*PI/12;b(wheel,gold,x,.407*cos(a),.407*sin(a),.08,.08,.055,M,0,a)}
 }
 for(let i=0;i<12;i++)ball(wheel,'#f7b55d',-.26+i*.038,.23,.211,.022,.017,.018)
 const tip=new T.CylinderGeometry(.036,.002,.289,32)
 obj(arm,tip,'#d4e4ed',0,.419,.23,1,1,1,M,.33)
 b(arm,black,0,.65,.28,.141,.218,.16,M)
 c(arm,brass,0,.752,.173,.257,.44,.257,M,A);c(arm,gold,0,.752,.412,.219,.063,.219,M,A)
 b(arm,blue,0,.86,0,.34,.21,.21,'boiler')
 for(let a of [frame,wheel,arm])bake(a)
 let scar=group(p,.08,0,0)
 c(scar,'#6e301d',0,0,0,.636,.084,.636,'solid').rotation.z=A
 for(let i=0;i<12;i++)ball(scar,'#ffce71',sin(i*32)*.054,.219+sin(i)*.024,.235+cos(i)*.018,.026,.018,.021)
 bake(scar)
 const flecks=Array.from({length:16},(_,i)=>{
 let g=group(p);ball(g,i%2?'#ffeba0':'#ffc562',0,0,0,.016,.03,.009);bake(g);return g
 })
 const glint=glow(p,0,.294,.217,.28,'#ffde8c',.22)
 return (f:number)=>{
 const force=pulse(f)
 glint.position.x=f<1438?-.48+.81*on(f,1200,1309):.08+.042*force
 glint.material.opacity=f<1438?.21+.073*sin(f*.1):.13+.41*force
 flecks.forEach((g,i)=>{
 const t=(f-1449-i*9.5)%38/38
 g.visible=t>=0&&t<.87
 g.position.set(.08+sin(i*19)*t*.38,.239+.36*t-1.16*t*t,.225+t*.39)
 g.rotation.set(3*t,i*t,6*t);g.scale.setScalar(1.35-1.5*t)
 })
 wheel.rotation.x=crank(f)*.59+.18*on(f,1200,1309)+.049*force
 arm.position.set(f<1438?-.18+.26*on(f,1306,1422):.08+.042*force,-.016*force+.018*(1-on(f,1200,1235)),0)
 scar.visible=f>=1446;scar.scale.x=.01+.99*on(f,1446,1582)
 p.rotation.z=.018*force;p.position.y=.027*force
 }
}
