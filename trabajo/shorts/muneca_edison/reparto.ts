import {CAPTAIN,DECKHAND} from './cast'
import type {Style3} from '../../kit/character/build'
import {local,type Face,type V3,type Pose3} from '../../kit/character/skeleton'
import {stepWalk,talk,blinkAt,mix3} from '../../kit/character/motion'
import {path,on,sin,cos,PI,sat} from './curva'

import caps from './audio/captions_es.json'
const words=caps.map(c=>({t:c.text,f0:c.start,f1:c.endExclusive}))
const colors=['#096574','#b02f62','#71354f','#ee9224','#34338a','#284f93','#cf692d','#35877d']
const hair=['#74371c','#392031','#bd7726','#432422','#d9d7ca','#533020','#362134','#efaa46']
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

