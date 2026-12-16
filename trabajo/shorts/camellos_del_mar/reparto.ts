import * as T from 'three'
import {buildCharacter,disposeCharacter,type Style3} from '../../kit/character/build'
import {solvePose,type Face,type V3} from '../../kit/character/skeleton'
import {blinkAt,talk} from '../../kit/character/motion'
import {stance} from './acting'
import {CAPTAIN,DECKHAND} from './cast'
import {grupo} from './objetos'
import times from './audio/captions_es.json'
export const words=times.map(x=>({t:x.text,f0:x.start,f1:x.endExclusive}))
export const clamp=(t:number)=>Math.min(1,Math.max(0,t))
export const r=(x:number,a:number,b:number)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)}
export const lerp=(a:number,b:number,k:number)=>a+(b-a)*k
export const mix=(a:V3,b:V3,k:number):V3=>a.map((x,i)=>lerp(x,b[i],k)) as V3
const maker:Style3={...DECKHAND.style,hat:null,hair:{color:'#ad4021',theta:1.02,vol:.13,spikes:9,amp:.18},clothes:[{t:'plain',color:'#008678'},{t:'open',s0:.42,s1:1.26,a0:.17,a1:.36,inner:'#fff1c2'},{t:'band',s0:.27,s1:.45,color:'#8d321b'},{t:'buttons',ang:-.47,s0:.59,s1:1,n:3,r:.046,color:'#ffcc35'}]}
const wharf:Style3={...DECKHAND.style,stripeA:'#c52f26',hat:{t:'straw',color:'#e9a841',band:'#a93620'}}
const styles=[CAPTAIN.style,maker,DECKHAND.style,wharf]
const faces:Record<string,Face>={
 smile:{eyes:'O',mouth:'smile',brows:{ang:0,height:.035}},
 smirk:{eyes:'moon',lid:.43,mouth:'smirk',brows:{ang:-.18,height:0}},
 worry:{eyes:'O',mouth:'wavy',brows:{ang:.29,height:.015}},
 laugh:{eyes:'arc',mouth:'laugh',mouthOpen:.94,brows:{ang:.12,height:.053}},
 big:{eyes:'ring',mouth:'o',mouthOpen:.92,brows:{ang:.17,height:.08}},
 grit:{eyes:'chevron',mouth:'teeth',brows:{ang:-.26,height:-.02}},
 mad:{eyes:'moon',lid:.42,mouth:'line',brows:{ang:-.28,height:0}}}
export function company(cam:T.PerspectiveCamera){
 const prior:T.Group[]=[]
 const clear=()=>{for(const p of prior){p.removeFromParent();disposeCharacter(p.children[0])}prior.length=0}
 function actor(id:number,f:number,parent:T.Group,x:number,y:number,z:number,turn:number,exp:string,hr:V3=[.52,-.06,.21],hl:V3=[-.52,-.06,.21],tilt=0,s=.54,voice=false,hat=true,bob=0){
 const g=grupo(parent,x,y,z);g.scale.setScalar(s);g.updateWorldMatrix(true,false);prior.push(g)
 const eye=cam.getWorldPosition(new T.Vector3());g.worldToLocal(eye)
 const light=new T.Vector3(.68,.71,.48).normalize().toArray() as V3
 const mouth=talk(f,words)
 const face:Face={...faces[exp],blink:blinkAt((f+id*21)%121,[22,101]),...(voice&&mouth.talking?{mouth:'talk' as const,talk:mouth.mouth}:{})}
 const pose=stance({at:[0,0],turn,weight:1,handR:hr,handL:hl,lean:[.036*Math.sin(.07*f+id),.035],head:{tilt:tilt+.031*Math.sin(.09*f+id),turn:turn+.16*Math.sin(.051*f),dy:.016*Math.sin(f*.107)+bob},face})
 const env={cam:eye.toArray() as V3,light,shadow:'#281132',shadowStrength:.38,shadowLength:1.2}
 const style=hat?styles[id]:{...styles[id],hat:null}
 const obj=buildCharacter(pose,style,env);g.add(obj)
 const j=solvePose(pose,eye.clone().normalize())
 return {g,head:j.head.clone().multiplyScalar(s).add(g.position),R:j.handR.clone().multiplyScalar(s).add(g.position),L:j.handL.clone().multiplyScalar(s).add(g.position)}
 }
 return {actor,clear}
}

