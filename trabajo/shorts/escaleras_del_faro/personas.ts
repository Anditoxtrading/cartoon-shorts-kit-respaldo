import * as T from 'three'
import {buildCharacter,disposeCharacter} from '../../kit/character/build'
import {stance} from './acting'
import {blinkAt,talk} from '../../kit/character/motion'
import {CAPTAIN} from './cast'
import {on} from './vuelo'
import captions from './audio/captions_es.json'
const words=captions.map(x=>({f0:x.start,f1:x.endExclusive,t:x.text}))
const {sin,cos,PI}=Math
const watcher:any={...CAPTAIN.style,hat:{t:'straw',color:'#ffbe19',band:'#693f20'},clothes:[{t:'plain',color:'#ffa911'},{t:'band',s0:.85,s1:1.18,color:'#e43113'},{t:'buttons',ang:0,s0:.21,s1:.76,n:3,r:.045,color:'#251a1e'}]}
const scientist:any={...CAPTAIN.style,hat:null,mark:undefined,hair:{color:'#76351d',theta:1.09,spikes:11,amp:.158,tufts:8,vol:.156},clothes:[{t:'plain',color:'#228b6e'},{t:'open',s0:.45,s1:1.29,a0:.06,a1:.39,inner:'#faefc3'},{t:'band',s0:.26,s1:.38,color:'#542c26'},{t:'buttons',ang:.46,s0:.46,s1:1.06,n:4,r:.045,color:'#ffce4b'}]}
export function cast(scene:T.Scene,cam:T.PerspectiveCamera){
 const actors:T.Group[]=[]
 function actor(f:number,id:number,pos:number[],action:string,k:number,day:number,steps=0){
 let g=new T.Group(),s=id?.565:.537;scene.add(g);actors.push(g)
 g.position.set(pos[0],pos[1],pos[2]);g.scale.setScalar(s)
 let turned=Math.atan2(cam.position.x-pos[0],cam.position.z-pos[2])
 const gaze=cam.position.clone().sub(g.position).multiplyScalar(1/s)
 let face:any={eyes:'big',look:[.26*sin(k*5),-.21],mouth:'smile',brows:{ang:.05,height:.015}}
 let handR:any=[.56,.095,.25],handL:any=[-.56,.005,.23],tilt=.042*sin(.063*f),lean=.044*cos(.081*f),dy=.013*sin(.119*f)
 let atR:any,atL:any
 if(action=='place'){
 turned=0;face.eyes='O';face.mouth=k<.19?'teeth':'smile';face.brows.ang=-.18
 tilt+=.17*cos(k*4);lean+=.092;atR=[.46,1.94,.77];atL=[-.46,1.94,.77]}
 if(action=='mock'){
 let laugh=on(k,0,.14)-on(k,.32,.45),p=on(k,.28,.53)-on(k,.91,1)
 let voice=talk(f,words);face={eyes:laugh>.6?'arc':'moon',lid:.41,mouth:laugh>.56?'laugh':voice.talking?'talk':'smirk',mouthOpen:.92,talk:voice.mouth,brows:{ang:-.13,height:.051}}
 handL=[-.64-.62*p,.11+.86*p,.38];handR=[.61,.18-laugh*.26,.48];tilt+=.17*sin(6*k);dy+=.09*laugh*sin(.8*f);lean+=.14*laugh}
 if(action=='arrive'){
 face.mouth=k<.62?'smile':'o';face.look=[.39,-.94*on(k,.51,.77)]
 handR=[.6+.26*sin(5*k),.4+.48*sin(k*3),.37];handL=[-.68,.72,.48];tilt-=.15*on(k,.46,.72)}
 if(action=='inspect'||action=='pass'){
 const wave=action=='inspect'?sin(k*7):Math.tanh(sin(k*PI*6-PI*.98)*2.15)
 tilt+=wave*.145;lean+=wave*.067
 face={eyes:'big',mouth:k>.6?'o':'wavy',mouthOpen:.8,brows:{ang:.195,height:.065},look:[wave*.91,-.25]}
 handR=[.41,.89+.12*cos(k*6),.47];handL=[-.77,.14+.28*k,.44]
 if(action=='inspect'&&f<578){atR=[.65,1.78,.89];atL=[-.57,1.78,.89]};if(action=='pass'){handR=[.62+.38*k,.26+.62*k,.4];handL=[-.65-.36*k,.27+.51*k,.44];dy+=.048*wave}}
 if(action=='clue'){face.look=[.95,.36];face.mouth=k>.37?'smile':'o';tilt+=.21;handR=[1.16,.54,.41];handL=[-.46,.19,.32]}
 if(action=='steps'){
 let q=steps%1;face={eyes:k<.78?'moon':'O',lid:.56,mouth:k<.78?'wavy':'line',brows:{ang:.24,height:.025}}
 handR=[.66,.17+.42*sin(PI*steps),.18+.53*cos(PI*steps)];handL=[-.66,.17-.42*sin(PI*steps),.18-.53*cos(PI*steps)]
 tilt+=.14*sin(PI*steps);dy+=.043*sin(PI*2*q);lean+=.11*sin(PI*steps)}
 face.blink=blinkAt(f%118,[26,103])
 const pose=stance({at:[0,0],turn:turned,weight:1,handR,handL,handRAt:atR,handLAt:atL,lean:[lean,.041],head:{tilt,turn:turned+.076*sin(f*.064),dy},face})
 if(action=='steps'){
 for(let j=0;j<2;j++){
 let foot=j?pose.footR:pose.footL
 let h=Math.floor(steps),a=steps-h,q=(h+j)%2===0?0:1
 let dist=q===0?h:h-1+2*on(a,0,1)
 foot.p=[j?.286:-.286,.038+((steps-dist)*.195+(q?.155*sin(a*PI):0))/s,(dist-steps)*.298/s];foot.toe=0;foot.heading=0}}
 const c=buildCharacter(pose,id?watcher:scientist,{cam:gaze.toArray(),light:[-.82,.47,.31],shadowStrength:action=='steps'?.1:.42,shadowLength:1.22,site:{color:day>.5?'#fff0cf':'#ffd597',ambient:day>.5?'#e3edff':'#c5d6ff'}})
 g.add(c)
 }
 return {actor,clear(){for(const g of actors){scene.remove(g);disposeCharacter(g.children[0])}actors.length=0}}
}

