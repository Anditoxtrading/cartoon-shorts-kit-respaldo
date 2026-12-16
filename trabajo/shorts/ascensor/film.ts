import * as T from 'three'
import {paint,canvas,PI} from './taller'
import {palace} from './pabellon'
import {lift,deck} from './elevador'
import {buildCharacter} from '../../kit/character/build'
import {stance} from './acting'
import {CAPTAIN} from './cast'
export async function film(scene:T.Scene,gl:T.WebGLRenderer,cam:T.PerspectiveCamera){
 paint();gl.shadowMap.type=T.PCFShadowMap
 scene.background=new T.Color('#80c9eb')
 scene.fog=new T.FogExp2('#abd1df',.043)
 const sun=new T.DirectionalLight('#ffdda0',2.65)
 sun.position.set(-7,16,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{near:.1,far:60,left:-12,right:12,top:13,bottom:-13})
 sun.shadow.normalBias=.016;sun.shadow.bias=-.0002;sun.shadow.camera.updateProjectionMatrix()
 scene.add(sun,sun.target,new T.HemisphereLight('#e5f7ff','#e8c2bc',2.05))
 palace(scene);lift(scene)
 const ao=new T.MeshBasicMaterial({map:canvas(128,(c,n)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(37,14,30,.8)');g.addColorStop(1,'rgba(20,12,35,0)');c.fillStyle=g;c.fillRect(0,0,n,n)}),transparent:true,depthWrite:false})
 function actor(x:number,y:number,z:number,id:number){
 const hero=id===0,turn=hero?.22:Math.atan2(-x,-z)
 const pose=stance({at:[0,0],turn,lean:hero?[-.056,.02]:[.02,-.08],handR:hero?[.76,1.34,.31]:[.48,-.13,.23],handL:hero?[-.48,.36,.4]:[-.48,id%3?.2:1,.4],face:hero?{eyes:'O',mouth:'smile',brows:{ang:-.12,height:.04}}:{eyes:'O',mouth:id%2?'o':'smile',mouthOpen:.43,brows:{ang:.16,height:.05}}})
 const style={...CAPTAIN.style,hat:null,mark:id%4?undefined:CAPTAIN.style.mark,hair:{color:['#432419','#b66627','#322329','#685142','#ac9582'][id%5],theta:1.06,tufts:7+id%4,vol:.12,amp:.12},clothes:CAPTAIN.style.clothes!.map((v,i)=>i==0?{...v,color:['#234aab','#b13834','#077d76','#65418d','#c07325','#174878'][id%6]}:i===4?{...v,color:hero?'#dc3423':'#332539'}:v)}
 const scale=hero?.52:.46+id%3*.019
 const o=buildCharacter(pose,style,{cam:cam.position.clone().sub(new T.Vector3(x,y,z)).multiplyScalar(1/scale).toArray() as any,light:[-.45,.85,.3],shadowStrength:.68,shadowLength:1.12})
 o.scale.setScalar(scale);o.position.set(x,y,z);scene.add(o)
 const shade=new T.Mesh(new T.PlaneGeometry(1.05,.6),ao);shade.rotation.x=-PI/2;shade.position.set(x,y+(hero?.008:.034),z);scene.add(shade)
 }
 return (f:number)=>{
 cam.position.set(1.68,7.14,3.76);cam.fov=77;cam.updateProjectionMatrix();cam.lookAt(0,5.22,0);cam.updateMatrixWorld()
 actor(0,deck,.22,0)
 let n=0
 for(let r=0;r<3;r++)for(let j=-5;j<=5;j++){
 let a=(j+.42*(r%2))*.24,rad=3.38+r*1.14
 actor(rad*Math.sin(a),0,-rad*Math.cos(a),++n)
 }
 }
}
