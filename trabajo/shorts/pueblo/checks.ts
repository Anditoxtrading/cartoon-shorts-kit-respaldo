import {cast,styles} from './reparto'
import {view,cuts,N,keyAt} from './vuelo'
import {solvePose} from '../../kit/character/skeleton'
import {Vector3} from 'three'
import {readFileSync} from 'fs'
import caps from './audio/captions_es.json'
let last=new Vector3(),speed=0,at=0,near=999,nt=0,fov=0,kerr=0,held=0
const angles:number[]=[],errs:number[]=[]
for(let f=0;f<N;f++){
 let [x,y,z,u,v,w,l]=view(f),q=new Vector3(x,y,z),dir=new Vector3(u-x,v-y,w-z).normalize()
 let rate=cuts.includes(f)?0:dir.angleTo(last)*180/Math.PI
 if(rate>speed){speed=rate;at=f}
 if(rate>2.47)angles.push(f)
 last.copy(dir);fov=Math.max(l,fov)
 let a=cast(f,[x,y,z])
 for(let b of a){
 let gap=Math.hypot(Math.max(0,Math.abs(x-b.x)-.51*b.d),Math.max(0,Math.abs(z-b.z)-.51*b.d),Math.max(0,b.y-y,y-b.y-3.55*b.d))
 if(gap<near){near=gap;nt=f}
 }
 const tip=(j:number,s:'handR'|'handL')=>{
 let b=a[j],p=new Vector3(b.x,b.y,b.z),t=solvePose(b.pose,q.clone().sub(p).normalize())
 return t[s].clone().multiplyScalar(b.d).add(p)}
 if(f>=1007&&f<=1009)kerr=Math.max(kerr,tip(1,'handR').distanceTo(tip(0,'handL')))
 if(f>=1470&&f<=1530)held=Math.max(held,tip(1,'handR').distanceTo(tip(0,'handL')))
}
const check=(ok:boolean,msg:string)=>{console.log(ok?'PASS':'FAIL',msg);if(!ok)process.exitCode=1}
check(speed<=2.47,'giro '+speed.toFixed(3)+' f'+at+' '+angles.slice(0,22))
check(near>=.30,'camara '+near.toFixed(3)+' m f'+nt)
check(fov<=101,'campo '+fov)
check(kerr<=.01,'intercambio '+(kerr*100).toFixed(3)+' cm')
check(held<=.01,'mano '+(held*100).toFixed(3)+' cm')
check(caps.length===237&&caps.every((c,i)=>!c.text.includes(' ')&&c.endExclusive>c.start&&(!i||caps[i-1].endExclusive<=c.start)),'237 palabras')
check(styles.every(s=>s.skin==='#FFF3E3')&&!/faro_prueba|escaleras_del_faro/.test(readFileSync('shorts/pueblo/reparto.ts','utf8')),'reparto del kit')

const note=readFileSync('shorts/pueblo/publicacion.txt','utf8')
check((note.match(/#/g)||[]).length<=5,'hashtags')
check(!/pirata|puerto|gaviota|barco|faro\b/i.test(readFileSync('shorts/pueblo/aldea.ts','utf8')),'mundo nuevo')
