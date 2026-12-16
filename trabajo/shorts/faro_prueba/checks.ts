import {view,keeper} from './vuelo'
import * as T from 'three'
let margin=100,speed=0,maxF=0,hero=100,minlens=100,cliff=100,maxAim=0
const v=new T.Vector3(),p=new T.Vector3(),prev=new T.Vector3()
for(let f=0;f<360;f++){
 const [x,y,z,u,h,w,F,r]=view(f)
 v.set(x,y,z);maxF=Math.max(maxF,F)
 const away=(a:number,b:number,c:number,dx:number,dy:number,dz:number)=>Math.hypot(Math.max(0,Math.abs(x-a)-dx),Math.max(0,Math.abs(y-b)-dy),Math.max(0,Math.abs(z-c)-dz))
 hero=Math.min(hero,away(keeper[0],12,keeper[2],.69,1.1,.38))
 minlens=Math.min(minlens,Math.hypot(x,z)-2.48)
 if (z>8)cliff=Math.min(cliff,Math.hypot(Math.max(z-10.4,0),Math.max(0,y-11.1)))
 p.set(u-x,h-y,w-z).normalize()
 if(f){speed=Math.max(speed,v.distanceTo(prev));let q=view(f-1);maxAim=Math.max(maxAim,180/Math.PI*p.angleTo(new T.Vector3(q[3]-q[0],q[4]-q[1],q[5]-q[2])))}
 prev.copy(v)
}
for(let [name,v,test] of [['distancia al farero m',hero,hero>.3],['distancia a torre m',minlens,minlens>.3],['distancia al borde central m',cliff,cliff>.25],['campo vertical',maxF,maxF<101],['velocidad m/f',speed,speed<1.1],['giro grados/f',maxAim,maxAim<5]] as const){
 console.log(test?'PASS':'FAIL',name,v.toFixed(3));if(!test)process.exitCode=1
}
