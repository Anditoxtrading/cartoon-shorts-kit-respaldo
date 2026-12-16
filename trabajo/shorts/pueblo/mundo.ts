import * as T from 'three'
import {group,box,cyl,cone,orb,obj,PI,sin,cos,rnd,glow,bake,canvas,mats} from './taller'
import {lantern} from './aldea'
import {on} from './curva'
const brass='#e58d26',gold='#ffcd50',timber='#603527',steel='#27435c'
const hoop=new T.TorusGeometry(1,.077,10,56)
export function llave(p:T.Scene){
 let g=group(p)
 obj(g,hoop,gold,0,.114,0,.091,.091,.205)
 obj(g,new T.TorusGeometry(.081,.018,10,48),gold,0,.114,0,1,1,1,'lit')
 box(g,brass,0,-.111,0,.048,.247,.045)
 box(g,'#ffeb86',-.011,-.117,.025,.016,.234,.012,'lit')
 for(let y of [-.022,-.055,-.238])box(g,gold,0,y,0,.071,.022,.056,'lit')
 for(let y of [-.21,-.141])box(g,gold,.046,y,0,.102,.043,.05,'lit')
 orb(g,'#40dbd8',0,.114,0,.065,.066,.056,'lit')
 bake(g);glow(g,0,.114,.01,.48,'#ffab14',.32);return g
}
export function engines(p:T.Scene){
 const g=group(p),gears:T.Group[]=[]
 for(let j=0;j<6;j++){
 let z=-10.7+j*2.21,a=group(g,2.956,1.39,z,-PI/2)
 cyl(a,steel,0,0,-.34,1.73,.21,1.73,'solid',PI/2)
 obj(a,hoop,brass,0,0,-.13,.96,.96,1.5)
 for(let i=0;i<18;i++){
 let q=group(a,0,0,0);q.rotation.z=i*PI/9
 box(q,brass,0,1.067,-.13,.165,.206,.2,'wood')
 if(!(i%3)){box(q,brass,0,.55,-.13,.153,.89,.12);orb(q,gold,0,.84,-.044,.113)}
 }
 cyl(a,brass,0,0,-.108,.69,.25,.69,'solid',PI/2);cyl(a,steel,0,0,.078,.391,.195,.391,'solid',PI/2)
 bake(a);gears.push(a)
 }
 let bed=group(g);box(bed,steel,3.44,.51,-5.17,.39,3.97,13.88,'rock')
 for(let j=0;j<5;j++)box(bed,j%2?brass:steel,3.21,.3+j*.58,-5.17,.13,.183,13.82,'wood')
 bake(bed)
 return {g,gears}
}
export function pit(p:T.Scene){
 const g=group(p),a=group(g)
 obj(a,new T.CylinderGeometry(2.5,2.5,44,32,1,true,0,2*PI).scale(-1,1,1),steel,0,0,0,1,1,1,'rock')
 for(let i=-7;i<=7;i++){
 let y=i*2.88
 cyl(a,'#343444',0,y,0,5.8,.18,5.8,'solid').geometry=new T.CylinderGeometry(.5,.5,1,32,1,true).scale(-1,1,1)
 obj(a,hoop,i%3?'#cd873a':'#56aab7',0,y,0,2.32,2.32,.78,'lit',PI/2)
 for(let j=0;j<10;j++)box(a,j%3?timber:brass,2.39*sin(j*.628),y,2.39*cos(j*.628),.22,3,.22)
 }
 bake(a,false);let rim=new T.Mesh(new T.RingGeometry(2.445,4.8,56),new T.MeshBasicMaterial({color:'#252036',side:T.DoubleSide}));rim.rotation.x=-PI/2;rim.position.y=21.72;g.add(rim);return g
}
export function dome(p:T.Scene){
 let g=group(p),a=group(g)
 for(let j=0;j<18;j++){
 let u=j*PI/18
 obj(a,new T.TorusGeometry(54,.14,6,48,PI),'#538bb5',0,0,0,1,1,1,'lit',0,u)
 }
 for(let j=0;j<9;j++){
 let r=54*cos(j*.17)
 obj(a,new T.TorusGeometry(r,.15,6,112),'#4fb3ce',0,54*sin(j*.17),0,1,1,1,'lit',PI/2)}
 for(let i=0;i<950;i++){
 let u=rnd()*2*PI,v=rnd()*1.57,d=51+rnd()*2
 orb(a,i%4?'#fff8ad':'#d4faff',sin(u)*cos(v)*d,d*sin(v),cos(u)*cos(v)*d,.056+.178*rnd(),.1,.118,'lit')}
 for(let j=0;j<44;j++){
 let u=j*PI/22
 for(let k=0;k<3;k++){
 let b=group(a,(32+7*k)*sin(u),k*5,(32+7*k)*cos(u),u+PI)
 let h=10+rnd()*9
 box(b,['#38668d','#315981','#255978'][k],0,0,0,4.92,h*2,5)
 cone(b,'#184567',0,h+2,0,6.2,5.2)
 for(let l=0;l<5;l++)for(let n=-1;n<=1;n++)if(rnd()>.33)box(b,rnd()>.36?'#ffb747':'#88dcff',n*1.28,h-l*2.38-1,2.56,.58,1.02,.08,'lit')
 }}
 bake(a,false)
 let lights=[-1,1].map(s=>{let l=new T.PointLight('#ff9d3b',7,5);l.position.set(s*2.45,1.75,-.41);g.add(l);return l})
 return g
}
export function door(p:T.Scene){
 let g=group(p),a=group(g)
 box(a,'#deb878',0,2.4,-.97,17,5,.35,'lime');box(a,'#b3a293',0,-.19,0,12,.38,8,'road')
 for(let s of [-1,1]){
 for(let j=1;j<6;j++)box(a,timber,j*1.12*s,2,-.8,.19,4.2,.21,'wood')
 lantern(a,1.25*s,1.71,-.22)
 box(a,gold,1.015*s,1.12,-.59,.11,2.33,.19)}
 box(a,timber,0,1.19,-.676,2.1,2.38,.17,'wood')
 for(let j=-5;j<=5;j++)box(a,'#1f797c',j*.17,1.17,-.58,.162,2.27,.093,'wood')
 box(a,timber,0,1.925,-.505,1.48,.436,.104,'wood')
 for(let y of [.26,1.52,2.26])box(a,timber,0,y,-.48,1.93,.091,.09,'wood')
 box(a,gold,-.122,.92,-.498,.356,.356,.113,'solid',PI/4)
 cyl(a,'#b37122',-.12,.92,-.426,.254,.056,.254,'solid',PI/2)
 cyl(a,'#271c2c',-.12,.935,-.394,.082,.01,.082,'solid',PI/2)
 box(a,'#271c2c',-.12,.9,-.39,.05,.092,.01)
 bake(a)
 let sign=new T.Mesh(new T.PlaneGeometry(1.42,.366),new T.MeshBasicMaterial({map:canvas(512,(c,n)=>{
 c.fillStyle='#243449';c.fillRect(0,0,n,n);c.strokeStyle='#fac763';c.lineWidth=12;c.strokeRect(9,16,494,480)
 c.scale(1,3.83);c.font='bold 104px Georgia';c.textAlign='center';c.fillStyle='#ffda82';c.fillText('TOMÁS',256,105)})}))
 sign.position.set(0,1.921,-.443);g.add(sign)
 for(let s of [-1,1])glow(g,s*1.25,1.69,-.16,2)
 return g
}
export function chamber(p:T.Scene){
 let g=group(p),a=group(g)
 box(a,'#7c4430',0,-.098,0,12,.19,8,'wood')
 for(let j=-9;j<=9;j++)if(Math.abs(j)>3)box(a,'#255060',j*.52,2,-1.91,.513,4,.19,'wood')
 for(let y of [.29,3.79])box(a,'#265369',0,y,-1.91,4.1,.74,.22,'wood')
 for(let j of [-1,1]){
 box(a,timber,j*1.77,1.9,-1.73,.155,4,.23,'wood')
 box(a,timber,0,j*1.45+2,-1.78,3.73,.14,.34,'wood')
 for(let k=0;k<6;k++){
 let x=j*(1.53+.143*k)
 box(a,k%2?'#b53726':'#852525',x,2,-1.46+.081*(k%2),.208,3.34,.28,'lime')
 box(a,gold,x,1.62,-1.289,.206,.137,.1)
 }
 }
 for(let x of [-.86,.86])box(a,timber,x,2.01,-1.736,.056,2.89,.067,'wood')
 box(a,timber,0,2.87,-1.734,3.55,.066,.067,'wood')
 let desk=group(a);box(desk,'#945332',0,.786,-.872,3.2,.12,.96,'wood')
 for(let x of [-1.32,1.32])box(desk,timber,x,.392,-.68,.16,.79,.154,'wood')
 for(let j=0;j<4;j++)box(desk,[steel,timber,'#813733','#285545'][j],-.98+.05*j,.91+j*.097,-.73,.63,.091,.393,'wood')
 lantern(desk,1.21,1.12,-.735,1.18)
 let frame=group(desk,.43,1.24,-.58)
 box(frame,'#582e22',0,0,-.04,.986,.795,.09,'wood')
 box(frame,'#ece2c1',0,0,.014,.902,.724,.028,'lit')
 for(let s of [-1,1]){
 box(frame,brass,s*.465,0,.035,.045,.762,.082)
 box(frame,brass,0,s*.374,.034,.97,.048,.08)}
 bake(a)
 let lamp=new T.PointLight('#ffab53',4.4,3.1);lamp.position.set(1.24,1.25,-.42);g.add(lamp)
 glow(g,1.22,1.12,-.62,.93)
 return g
}

