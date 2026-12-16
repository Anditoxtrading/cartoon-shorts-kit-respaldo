import {CAPTAIN,DECKHAND} from './cast'
import type {Style3} from '../../kit/character/build'
import {local,type Face,type V3,type Pose3} from '../../kit/character/skeleton'
import {stepWalk,talk,blinkAt,mix3} from '../../kit/character/motion'
import {path,on,sin,cos,PI,sat} from './curva'
import {tz,zRun,walkZ,kidX,keyAt,doorKey,thumb,drop} from './vuelo'
import caps from './audio/captions_es.json'
const words=caps.map(c=>({t:c.text,f0:c.start,f1:c.endExclusive}))
const colors=['#16738a','#ef9724','#793270','#22805a','#b53d33','#284f93','#cf692d','#35877d']
const hair=['#512b21','#311e26','#d9d8c8','#c45727','#42232a','#533020','#362134','#efaa46']
export const styles:Style3[]=colors.map((color,j)=>({...DECKHAND.style,hat:null,
 hair:{color:hair[j],theta:j===2?1.03:.94,tufts:[7,4,0,5,0,2,3,5][j],vol:j===1?.14:.12,amp:j===2?.05:.13},
 width:j===0?1.14:1,
 clothes:j===0?CAPTAIN.style.clothes!.map((q,i)=>i===0?{t:'plain',color}:q):[
 {t:'plain',color},{t:'band',s0:.79,s1:1.1,color:j===1?'#df3927':'#f8e2b2'},
 {t:'band',s0:.16,s1:.24,color:j===1?'#46283b':'#fcb63f'},{t:'buttons',ang:0,s0:.39,s1:.68,n:2,r:.044,color:'#f3bf56'}]}))
export type Actor={j:number,x:number,y:number,z:number,d:number,pose:Pose3}
export function person(j:number,x:number,y:number,z:number,d:number,f:number,az:number,turn:number,emotion:string,phase=0,walk=0,dir=0):Actor{
 let b=Math.sin(f*.097+2*j)
 let face:Face={eyes:'O',mouth:'smile',brows:{ang:.08,height:.005},eyesY:.015}
 if(emotion==='shock')face={eyes:'O',mouth:'o',mouthOpen:.48+.12*b,brows:{ang:.14,height:.08}}
 if(emotion==='doubt')face={eyes:'moon',lid:.36,mouth:'smirk',mouthTilt:.19,brows:{ang:-.2,height:0}}
 if(emotion==='fear')face={eyes:'O',mouth:'wavy',mouthOpen:.46,brows:{ang:.26,height:.048}}
 if(emotion==='sad')face={eyes:'moon',lid:.47,mouth:'line',mouthTilt:-.1,brows:{ang:.29,height:.035}}
 if(emotion==='gasp')face={eyes:'O',mouth:'o',mouthOpen:.96,brows:{ang:.26,height:.087}}
 if(emotion==='pain')face={eyes:'chevron',mouth:'teeth',mouthOpen:.7,brows:{ang:-.05,height:0}}
 if(emotion==='tell'||emotion==='sad'){
 let w=talk(f,words);if(w.talking)face={...face,mouth:'talk',talk:w.mouth}
 }
 face.blink=blinkAt(f,[265,397,518,608,947,1100,1287,1520,1773,1900,1961].map(n=>n+j*9))
 phase+=80;phase=phase%2;const speed=phase*PI
 let w=stepWalk({origin:[0,0],heading:dir,L:.754,steps:80,width:.187,f0:0,height:1.2,drop:.067},(phase+12)*10.6)
 const feet=[w.footR,w.footL].map((ft,i)=>{
 let p:V3=[ft.p[0]-w.hips[0],ft.p[1],ft.p[2]-w.hips[2]]
 return {p:mix3(local([0,.034,0],turn,i?-.285:.285,0,i?.052:-.08),p,walk),heading:turn+(i?.46:-.46)*(1-walk)}})
 let hips:V3=[.035*b,1.21+.02*b+(w.hips[1]-1.2)*walk,0]
 let sw=walk*cos(speed)
 let pose:Pose3={hips,turn,lean:[.02*b+sin(dir)*.14*walk,cos(dir)*.14*walk],face,
 head:{turn:az+sin(.079*f+j)*.1,tilt:.04*b,dy:.013*b},
 footR:feet[0],footL:feet[1],
 handR:local(hips,turn,.51,.013+.13*walk,.09-.54*sw),
 handL:local(hips,turn,-.51,.024+.13*walk,.14+.54*sw)}
 return {j,x,y,z,d,pose}
}
export const reach=(a:Actor,side:'R'|'L',to:number[],q=1)=>{
 let t:V3=[(to[0]-a.x)/a.d,(to[1]-a.y)/a.d,(to[2]-a.z)/a.d]
 if(side==='L')a.pose.handL=mix3(a.pose.handL,t,q);else a.pose.handR=mix3(a.pose.handR,t,q)}
export function cast(f:number,cam:number[]){
 let out:Actor[]=[]
 const add=(j:number,x:number,z:number,act:string,t=0,m=0,dir=0,y=0,turn=0,d=[.5,.349,.431][j]||.455)=>{
 let a=person(j,x,y,z,d,f,Math.atan2(cam[0]-x,cam[2]-z),turn,act,t,m,dir)
 out.push(a);return a}
 if(thumb(f)){
 let a=add(0,-.32,0,'gasp');reach(a,'L',[.136,1.23,.27]);reach(a,'R',[-.649,1.24,.08]);return out}
 if(f>=218&&f<481){
 const q=on(f,399,429)
 let a=add(0,0,tz(f),f<368?'happy':'shock',(f-218)/10.6,1-q,0)
 a.pose.head!.turn!+=.24*sin((f-265)*.05);a.pose.head!.tilt!+=.13*q
 for(let j=0;j<10;j++){
 let s=j%2?-1:1,i=Math.floor(j/2),z=(i-2)*3.05
 let start=422+j%4*3,b=on(f,start,start+37)
 let x=s*(1.54+.21*sin(j)+b*2.12)
 let zz=z+(1-b)*((f-380)*.018*(i%2?1:-1)+.31*sin(j))
 if(zz>cam[2]-.1||Math.abs(x)>3.32)continue
 add(3+j%5,x,zz,f<407?'happy':'fear',(f-218+j*4)/10.6+2*b,1,s*PI*b/2,0,s*b*1.2)
 }}
 if(f>=481&&f<588){
 let g=add(2,2.56,0,'tell',0,0,0,0,-1.51)
 let s=on(f,482,501)*(1-on(f,564,588));g.pose.lean=[-.11*s,.03]
 g.pose.head!.tilt!+=.14*sin(f*.16)
 g.pose.handR=local(g.pose.hips,-1.51,.72,.19+.39*s,.39)
 g.pose.handL=local(g.pose.hips,-1.51,-.58-.24*s,.16+s*(1.34+.22*sin(f*.29)),.22)
 }
 if(f>=588&&f<643){let a=add(0,0,0,f<633?'doubt':'shock')
 a.pose.head!.tilt!+=.19*sin((f-588)*.15);a.pose.handL=local(a.pose.hips,0,-.59,.05+on(f,590,613)*1.28,.33)}
 if(f>=913&&f<1235){
 let tunnel=f>=1193,z=tunnel?0:zRun(f),x=tunnel?-.14:-.409,fall=on(f,1163,1186),y=tunnel?-drop(f):drop(f)
 let a=add(0,x,z,f<991?'fear':f<1115?'shock':'gasp',(f-913)/6.3,1-on(f,949,966),0,y)
 a.pose.head!.tilt!+=.14*sin(f*.12)
 if(f>=995)reach(a,'L',keyAt(f),on(f,995,1006))
 if(fall){
 a.pose.handR=mix3(a.pose.handR,[-.95,2.51+.42*sin(f*.52),.28],fall)
 a.pose.footR.p[1]+=fall*(.39+.25*sin(f*.43));a.pose.footL.p[1]+=fall*(.38-.24*sin(f*.43))
 a.pose.lean=[.17*sin(f*.21)*fall,.09*fall]}
 if(f>=941&&!tunnel){
 let b=add(1,kidX(f)+2.36*on(f,1138,1170),0,f>=1040&&f<1101?'tell':'happy',(f-948)/8,(1-on(f,967,982))+on(f,1138,1151),f<1100?-1.57:1.57)
 reach(b,'R',keyAt(f),on(f,974,992)*(1-on(f,1011,1023)))
 b.pose.handL=local(b.pose.hips,0,-.59,.04+.6*on(f,1040,1052)*(1-on(f,1052,1066)),.19)
 b.pose.head!.tilt!-=.16*on(f,1040,1059)*(1-on(f,1062,1080))
 }}
 if(f>=1235&&f<1457){
 let a=add(0,0,0,f<1244?'pain':'shock')
 let q=1-on(f,1236,1252);a.pose.hips[1]-=.69*q;a.pose.lean=[-.13*q,.42*q]
 a.pose.handL=[-.57,1.58-.97*q,.31];a.pose.handR=[.71,1.25-.76*q,.26]
 a.pose.head!.tilt!+=.13*sin(.08*f)
 for(let j=0;j<12;j++){let z=-(j>>1)*2.61+((f-1250)*.027)*(j%2?1:-1)
 if(z<cam[2]-.29)add(3+j%5,(j%2?1:-1)*(1.41+.22*cos(j*2)),z,'happy',(f-1235)/10.6+j,1,0)}
 }
 if(f>=1457&&f<1607){
 let x=walkZ(f),m=on(f,1470,1479)*(1-on(f,1524,1534)),phase=(f-1476)/9
 let a=add(0,x-.568,0,'shock',phase,m,PI/2)
 let b=add(1,x+ .221+.79*on(f,1530,1555),0,'happy',phase*1.3,m,PI/2)
 let k=on(f,1457,1470)*(1-on(f,1530,1535)),hold=[x-.135,.77+.025*sin(phase*PI),.18]
 reach(a,'L',hold,k);reach(b,'R',hold,k);reach(a,'R',[x-.72+.37*on(f,1516,1535),.77,.18],1-on(f,1535,1551))
 if(f>1530)reach(a,'L',doorKey(f),on(f,1530,1535))
 }
 if(f>=1607&&f<1998){
 let a=add(0,-.51-.53*on(f,1945,1975),.51,f<1744?'shock':f<1773?'tell':f<1935?'fear':'gasp')
 a.pose.head!.tilt!+=.15*sin(f*.049)
 a.pose.handL=local(a.pose.hips,0,-.52,.32+.4*on(f,1734,1757),.42)
 let b=add(1,1.18-.683*on(f,1710,1759)+.67*on(f,1945,1975),.538,f<1782?'fear':'sad')
 if(f>1928)b.pose.face.blink=0;let q=on(f,1782,1802)*(1-on(f,1827,1852));b.pose.head!.dy!-=.148*q;b.pose.lean=[-.04,.24*q];b.pose.head!.tilt!+=.22*q
 b.pose.handR=local(b.pose.hips,0,.62,.05+.66*on(f,1815,1831)*(1-on(f,1850,1865)),.26)
 }
 return out
}
