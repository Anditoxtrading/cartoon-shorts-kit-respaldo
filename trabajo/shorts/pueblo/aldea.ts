import * as T from 'three'
import {group,box,cyl,cone,orb,obj,PI,sin,cos,rnd,glow,bake,canvas,mats} from './taller'
const beam='#663b30', dark='#382c32',gold='#efa93d',green='#176465', cream='#ffe6ac'
const walls=['#ffdfa1','#84c8bc','#ffb768','#fff2cb','#e28356','#ffdb8a','#98caba']
const tiles=['#c74727','#e96835','#913d36','#307477','#cb4524']
export function lantern(g:T.Group,x:number,y:number,z:number,s=1){
 let p=group(g,x,y,z);p.scale.setScalar(s)
 box(p,dark,0,.48,-.22,.075,.07,.53);box(p,dark,0,.35,0,.045,.26,.045)
 cone(p,'#245052',0,.23,0,.53,.24);cyl(p,'#493536',0,-.22,0,.34,.06)
 cyl(p,'#ffdb78',0,0,0,.3,.4,.3,'lit')
 for(let j of [-1,1])box(p,dark,j*.13,0,.07,.02,.42,.025)
 orb(p,gold,0,-.285,0,.1)
}
function planter(g:T.Group,x:number,y:number,z:number){
 box(g,beam,x,y,z,1.19,.18,.34,'wood')
 box(g,'#ca7143',x,y+.06,z+.01,1.24,.07,.4,'wood')
 for(let j=0;j<11;j++){
 let X=x+(rnd()-.5)*1.08,Y=y+.17+rnd()*.11
 orb(g,j%2?'#498238':'#84ab3c',X,Y,z,.24,.19,.29)
 orb(g,['#ef3434','#ffbc27','#fff0ce'][j%3],X,Y+.035,z+.11,.11)
 }}
function face(g:T.Group,h:number,i:number,door=true){
 let shutter=[green,'#256284','#aa3228','#4b7b67'][i%4]
 for(let j of [-1,1]){
 box(g,beam,2.32*j,h/2,.04,.2,h,.18,'wood')
 box(g,beam,.66*j,h/2,.05,.11,h,.13,'wood')
 box(g,beam,1.53*j,2.78,.04,1.82,.11,.13,'wood',.64*j)
 }
 for(let y of [.23,2.38,h-.1])box(g,beam,0,y,.06,4.86,.18,.19,'wood')
 box(g,'#736059',0,.13,.05,4.92,.26,.2,'rock')
 for(let x of [-1.49,0,1.49])for(let upper of [0,1]){
 let y=upper?h-1.13:1.36
 if(!upper&&!x&&door){
 box(g,dark,0,1.04,.11,1.25,2.1,.12)
 for(let k=-2;k<3;k++)box(g,shutter,k*.202,.966,.18,.193,1.93,.08,'wood')
 box(g,gold,0,1.5,.243,.36,.36,.06,'solid',PI/4)
 box(g,dark,0,1.5,.28,.24,.24,.03,'solid',PI/4)
 for(let k of [.23,1.75])box(g,beam,0,k,.23,1.06,.087,.055)
 orb(g,gold,.35,.92,.28,.12)
 lantern(g,.79,2.01,.49,.78);continue}
 box(g,dark,x,y,.1,.86,1.2,.12)
 box(g,rnd()<.68?'#ffcc63':'#ffebad',x,y,.168,.68,1,.04,'lit')
 for(let j of [-1,1])box(g,shutter,x+j*.508,y,.16,.205,1.12,.09,'wood')
 box(g,beam,x,y,.208,.064,1.1,.055);box(g,beam,x,y+.13,.2,.77,.06,.06)
 box(g,cream,x,y-.61,.22,1.05,.105,.29)
 if((upper&&x&&i%2)||(!upper&&x<0))planter(g,x,y-.69,.31)
 }}
export function house(p:T.Group,i:number){
 let h=4.56+(i%4)*.38,c=walls[i%walls.length],roof=tiles[i%5]
 box(p,c,0,h/2,0,4.8,h,4.8,'lime')
 face(group(p,0,0,2.4),h,i)
 for(let s of [-1,1]){
 let g=group(p,0,0,2.4*s,s<0?PI:0)
 for(let j=0;j<14;j++)box(g,c,0,h+.076+j*.15,-.11,4.8*(1-j/14),.16,.27,'lime')
 for(let j of [-1,0,1])box(g,beam,j*.87,h+(j?.57:.98),.07,.12,j?1.25:2.13,.14,'wood')
 cyl(g,beam,0,h+.83,.12,.84,.155,.84,'wood',PI/2);cyl(g,'#ffc247',0,h+.83,.21,.57,.05,.57,'lit',PI/2)
 box(g,beam,0,h+.83,.245,.055,.61,.04)
 let a=-s*.69
 box(p,roof,s*1.36,h+.99,0,3.62,.24,5.65,'roof',a)
 box(p,beam,s*1.36,h+.91,2.85,3.67,.19,.14,'wood',a)
 box(p,beam,s*2.72,h-.13,0,.18,.23,5.79,'wood')
 face(group(p,s*2.4,0,0,s*PI/2),h,i+2,false)
 }
 box(p,roof,0,h+2.14,0,.32,.32,5.82,'wood')
 box(p,'#bd8462',1.36,h+1.42,-.9,.55,2.01,.6,'rock')
 box(p,beam,1.36,h+2.45,-.9,.72,.21,.79)
 box(p,dark,1.36,h+2.56,-.9,.47,.03,.5)
}
export function tower(p:T.Group){
 box(p,'#ffc874',0,4.58,0,4.5,9.16,4.5,'lime')
 for(let y of [.34,5.1,9.05,11.8]){
 box(p,beam,0,y,0,5,.26,5,'wood');box(p,cream,0,y+.18,0,4.8,.16,4.8)}
 for(let s of [-1,1])for(let j of [-1,1]){
 box(p,cream,s*2.09,5.86,j*2.09,.42,11.7,.42,'lime')
 box(p,green,s*2.09,10.6,j*2.09,.33,2.47,.48)
 }
 for(let i=0;i<4;i++){
 let a=group(p,0,7.2,0,i*PI/2)
 for(let [c,d,z] of [[beam,3.54,2.26],[gold,3.3,2.34],['#124454',3.06,2.43],[gold,2.3,2.46],['#183447',2.23,2.49]] as const)cyl(a,c,0,0,z,d,.125,d,'solid',PI/2)
 for(let j=0;j<12;j++){let u=PI*j/6
 box(a,cream,sin(u)*1.31,cos(u)*1.31,2.54,.105,.28,.08,'lit',-u)}
 for(let u of [.8,-1.05])box(a,gold,sin(u)*.46,cos(u)*.46,2.6,.11,1.23,.1,'solid',-u)
 orb(a,'#ffdf73',0,0,2.68,.34)
 for(let j of [-1,1]){box(a,beam,j*.65,-4.68,2.27,1.24,3.73,.25,'wood');box(a,green,j*.65,-4.68,2.42,1.12,3.51,.12,'wood');lantern(a,j*1.65,-3.9,2.75,1.22)}
 }
 for(let i=0;i<4;i++)obj(p,new T.CylinderGeometry(.7-i*.16,1-i*.18,1,4),i%2?'#206872':'#175265',0,12.54+i*.98,0,4.17,1.15,4.17,'solid',0,PI/4)
 cyl(p,gold,0,16.71,0,.13,2.12);orb(p,gold,0,16.35,0,.72)
 box(p,'#d22d1f',.85,17.27,0,1.71,.64,.05)
}
export function bell(p:T.Group){
 let pts=[[.08,-.1],[.42,-.2],[.62,-.46],[.68,-1.13],[.81,-1.47],[1.03,-1.65],[1.04,-1.78],[.92,-1.77],[.61,-1.53],[.48,-.55],[0,-.48]]
 obj(p,new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),48),'#f2a02d',0,0,0,1,1,1)
 for(let [y,d] of [[-.64,1.3],[-1.33,1.54],[-1.39,1.58],[-1.69,2.12]])cyl(p,'#ffe581',0,y,0,d,.058)
 cyl(p,beam,0,-1.36,0,.14,1.43);orb(p,'#74381d',0,-2,0,.38)
 box(p,beam,0,0,0,3.97,.23,.3,'wood')
}
export function pine(p:T.Group,x:number,z:number,h:number,y=0){
 let g=group(p,x,y,z);g.scale.setScalar(h)
 cyl(g,beam,0,.2,0,.048,.4)
 for(let j=0;j<4;j++)cone(g,['#124647','#155646','#247353','#438656'][j],0,.35+j*.15,0,.51-j*.077,.49)
}
export function village(scene:T.Scene){
 const all=group(scene),earth=group(all),road=group(all),rows:T.Group[]=[]
 for(let i=-12;i<=12;i++)for(let j=-3;j<=3;j++)if(i||j)box(road,'#af9e93',j*5,-.16,i*5,5,.32,5,'road')
 for(let j of [-1,1]){
 box(road,'#bfa593',j*2.86,-.06,0,.63,.21,58,'rock')
 for(let i=-49;i<50;i++)box(road,i%3?'#c4ad97':'#9d928b',j*2.49,-.015,i*.63,.17,.095,.618,'rock')}
 bake(road)
 const gate=[-1,1].map(s=>{let a=group(all,s*1.25);box(a,'#af9e93',0,-.16,0,2.5,.32,5,'road');bake(a);return a})
 for(let i=0;i<6;i++)for(let s of [-1,1]){
 let g=group(all,5.63*s,0,(i-2)*5.94,-s*PI/2)
 house(g,2*i+(s==1?1:0));bake(g);rows.push(g)
 glow(g,.62,2.01,3,1.9)
 }
 let clock=group(all,0,0,-17),steeple=group(clock);tower(steeple);bake(steeple)
 let bronze=group(clock,0,11.72,1.49);bell(bronze);bake(bronze)
 let outer=group(all)
 for(let i=0;i<77;i++){
 let x=(i%2?-1:1)*(10.8+(i%6>>1)*6),z=-29+Math.floor(i/6)*6
 let h=3+4*rnd(),g=group(outer,x,0,z)
 box(g,walls[i%7],0,h*.5,0,4.8,h,4.8,'lime')
 cone(g,tiles[i%5],0,h+1,0,7,3.2,7,'roof')
 for(let j=-1;j<=1;j++)box(g,'#ffd787',j*1.36,h-1.3,2.42,.74,1.14,.06,'lit')
 }
 bake(outer)
 box(earth,'#678343',0,-1.59,0,180,2.5,180,'rock')
 for(let i=0;i<420;i++){
 let t=i*.658,r=24+34*rnd();pine(earth,r*cos(t),r*sin(t),3+9*rnd(),-.52)}
 for(let j=0;j<3;j++)for(let i=0;i<46;i++){
 let t=i*.137+j*.04,r=58+j*38,h=15+j*8+26*rnd(),x=cos(t)*r,z=sin(t)*r
 let c=['#387072','#356888','#535f8d'][j]
 let g=group(earth,x,-3,z,rnd()*2)
 cone(g,c,0,h*.42,0,43,h,34,'rock')
 if(h>40)cone(g,'#fce7cc',0,h*.837,0,7.7,h*.18,6.45,'rock')
 }
 bake(earth,false)
 return {all,earth,road,rows,clock,bronze,outer,gate}
}

