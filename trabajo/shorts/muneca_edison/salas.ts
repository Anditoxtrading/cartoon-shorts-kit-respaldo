import * as T from 'three'
import {group,box as b,cyl as c,orb,obj,canvas,mats,bake,PI,cos,sin,glow,rnd} from './taller'
import {ball,doll,gold,black,red,blue,cream,brass,oak,M,A} from './juguetes'
export function rooms(s:T.Scene,kind:string){
 let root=group(s),p=group(root),home=kind==='home',shop=kind==='store',car=kind==='car',wall=home?'#377377':shop?'#1c677c':car?'#873124':'#32587d'
 b(p,wall,0,1.9,-1.88,11,5.8,.14,car?'wood':'lime')
 b(p,oak,0,-.081,0,14,.14,10,'wood')
 for(let j=-13;j<=13;j++){
 let x=j*.29
 b(p,oak,x,.48,-1.74,.28,.96,.13,'desk')
 b(p,brass,x,.48,-1.659,.028,.8,.03,'wood')
 if(home||shop)b(p,'#34767a',x,2.13,-1.795,.033,2.33,.03,'linen')
 }
 for(let y of [.11,.94,1,2.85,3.04])b(p,y==1?gold:oak,0,y,-1.65,11,.07,.18,y==1?M:'desk')
 function window(x:number){
 let w=group(p,x,1.85,-1.58)
 b(w,oak,0,0,0,1.56,1.86,.21,'desk')
 for(let i of [-1,1])for(let j of [-1,1]){
 b(w,car?'#96cbee':j>0?'#78b6e5':'#f9bf7f',i*.344,j*.403,.11,.649,.77,.036,'lit')
 for(let h=0;h<3;h++)b(w,j>0?'#87c5ee':'#cf8360',i*.344+h*.17-.17,j*.403-.3,.134,.158,.21+.085*sin(h+i),.008,'lit')
 }
 for(let i of [-1,1])for(let j=0;j<4;j++){
 let xx=i*(.76-.067*j)
 c(w,car?red:'#aa2b37',xx,0,.21,.096,1.94,.144,'linen')
 b(w,gold,xx,-.21,.29,.08,.045,.012,M)
 }
 b(w,brass,0,-.92,.15,1.8,.097,.33,'desk')
 }
 if(!shop)window(car?0:-.83)
 if(car){
 for(let i of [-1,1]){window(i*1.79);b(p,red,i*.9,.52,-.82,1.77,.84,.29,'leather')}
 b(p,red,0,.23,-.98,3.55,.17,.32,'leather')
 }else{
 b(p,oak,0,.69,.28,4.2,.13,.84,'desk')
 b(p,brass,0,.58,.66,4.15,.18,.08,'wood')
 b(p,gold,0,.641,.715,4.18,.024,.022,M)
 b(p,wall,0,.24,.57,4,.55,.15,'wood')
 for(let i=-4;i<=4;i++)b(p,oak,i*.47,.32,.67,.06,.54,.048,'wood')
 b(p,shop?'#105068':'#8d2636',0,.758,.262,1.48,.008,.77,'linen')
 for(let i of [-1,1])b(p,gold,i*.699,.764,.26,.016,.005,.75,'solid')
 }
 function shelves(x:number){
 let h=group(p,x,0,-1.32)
 b(h,'#3f2231',0,1.45,-.2,1.68,2.88,.12,'wood')
 for(let i of [-.84,.84])b(h,oak,i,1.45,0,.102,2.91,.51,'desk')
 for(let j=0;j<4;j++){
 let y=.6+j*.713
 b(h,oak,0,y,0,1.73,.083,.51,'desk');b(h,gold,0,y,.265,1.72,.025,.022,M)
 if(j===3)continue
 for(let i=0;i<4;i++){
 let xx=i*.4-.6
 if(shop&&((j+i)%3!==1)){
 let d=doll(h,i+j,true);d.position.set(xx,y+.048,.046);d.scale.setScalar(.752)
 }else if(shop){
 b(h,i%2?red:blue,xx,y+.241,0,.35,.395,.33,'linen');b(h,cream,xx,y+.246,.17,.049,.39,.019)
 b(h,gold,xx,y+.45,0,.375,.043,.35,M)
 }else{
 for(let u=-1;u<=1;u++){
 let height=.26+rnd()*.268,q=xx+u*.125
 b(h,[blue,red,oak,'#134233','#522941'][Math.floor(rnd()*5)],q,y+.04+height/2,.053,.114,height,.272,'leather')
 for(let a of [.099,height-.013])b(h,gold,q,y+a,.191,.114,.018,.007,M)
 }}
 }}
 }
 if(!car){shelves(.974);if(shop)shelves(-.874)}
 if(!shop&&!car)for(let i of [-1,1]){
 let x=i*.815
 c(p,brass,x,.8,.09,.275,.071,.275,M);c(p,gold,x,1.04,.09,.054,.47,.054,M)
 ball(p,'#ffdc7c',x,1.299,.09,.216,.245,.216,'lit')
 c(p,'#ffc874',x,1.38,.09,.34,.04,.34,M)
 glow(root,x,1.3,.22,.78,'#ff9137',.48)
 for(let j=0;j<3;j++){
 b(p,[blue,red,oak][j],i*1.22,.818+.118*j,.32,.514,.114,.34,'leather')
 b(p,cream,i*1.22,.818+.118*j,.5,.479,.083,.031,'linen')
 }}
 for(let x of [-.83,.83]){
 c(p,black,x,2.56,-.68,.023,1.54,.023,M)
 c(p,brass,x,2.12,-.68,.34,.073,.34,M)
 ball(p,'#ffe399',x,2.022,-.68,.21,.243,.21,'lit')
 glow(root,x,2.016,-.5,.95,'#ff9f28',.54)
 }
 bake(p)
 return root
}
export function parcel(s:T.Group,i:number){
 let p=group(s)
 b(p,[red,blue,'#de8834'][i%3],0,.16,0,.437,.32,.366,'linen')
 b(p,gold,0,.327,0,.46,.045,.39,'solid')
 b(p,cream,0,.181,0,.061,.364,.394,'linen')
 for(let x of [-1,1])ball(p,red,x*.064,.38,0,.148,.063,.087).rotation.z=x*.42
 bake(p);return p
}
