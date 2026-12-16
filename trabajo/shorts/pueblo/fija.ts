import * as T from 'three'
import {paint,group,box,glow,canvas,rnd,PI,bake} from './taller'
import {village} from './aldea'
import {buildCharacter,disposeCharacter} from '../../kit/character/build'
import {DECKHAND,CAPTAIN} from './cast'
import {stance} from './acting'
export async function film(scene:T.Scene,gl:T.WebGLRenderer,cam:T.PerspectiveCamera){
 paint()
 gl.shadowMap.type=T.PCFShadowMap
 const sky=new T.Mesh(new T.SphereGeometry(350,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{day:{value:1}},vertexShader:`
 varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 varying vec3 dir;uniform float day;
 float hash(vec2 p){return fract(sin(dot(p,vec2(13.431,76.33)))*12441.1);}
 float noise(vec2 v){vec2 p=floor(v),f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
 void main(){vec3 d=normalize(dir); float h=max(0.,d.y);
 float a=distance(d,normalize(vec3(-.114,.584,-1.)));
 vec3 c=mix(vec3(1.,.4,.13),vec3(1.,.78,.4),smoothstep(.15,.47,h));
 c=mix(c,vec3(.075,.34,.69),smoothstep(.38,.87,h));
 vec2 q=d.xz/(h+.1)*vec2(4.,12.);
 float b=noise(q)*.6+noise(q*2.7)*.26+noise(q*5.)*.14;
 c=mix(c,vec3(1.,.81,.62),smoothstep(.56,.72,b)*smoothstep(.23,.6,h)*.8);
 c+=vec3(1.,.46,.11)*exp(-a*5.)+vec3(1.,.9,.43)*(1.-smoothstep(.06,.062,a));
 c=mix(vec3(.015,.044,.15)+vec3(.08,.18,.33)*(1.-h),c,day);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}))
 scene.add(sky);sky.renderOrder=-3
 const fog=new T.FogExp2('#fbc794',.019);scene.fog=fog
 const sun=new T.DirectionalLight('#ffcd86',3.24),fill=new T.HemisphereLight('#daeaff','#bb8182',2.02)
 sun.position.set(-13,19,7);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{near:.1,far:85,left:-22,right:22,top:24,bottom:-24})
 sun.shadow.normalBias=.028;sun.shadow.bias=-.00032;sun.shadow.camera.updateProjectionMatrix()
 scene.add(sun,sun.target,fill)
 const v=village(scene)
  const ao=new T.Mesh(new T.PlaneGeometry(1.22,.65),new T.MeshBasicMaterial({map:canvas(128,(c,n)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(27,17,32,.68)');g.addColorStop(1,'rgba(20,12,35,0)');c.fillStyle=g;c.fillRect(0,0,n,n)}),transparent:true,depthWrite:false}));ao.rotation.x=-PI/2;ao.position.y=.009;scene.add(ao)
 const pose=stance({at:[0,0],turn:.12,lean:[-.07,0],handR:[.56,.05,.15],handL:[-.55,.22,.47],face:{eyes:'O',mouth:'o',mouthOpen:.48,brows:{ang:.14,height:.08}}})
 const tom={...CAPTAIN.style,mark:undefined,hat:null,hair:{color:'#512b21',theta:.94,tufts:7,vol:.12,amp:.13},clothes:CAPTAIN.style.clothes!.map((q,i)=>i==0?{...q,color:'#16738a'}:q)}
 return (f:number)=>{
 cam.position.set(-.85,1.22,3.17);cam.fov=77;cam.updateProjectionMatrix();cam.lookAt(0,1.67,0);cam.updateMatrixWorld()
 const hero=buildCharacter(pose,tom,{cam:cam.position.toArray().map(a=>a*2) as any,light:[-.6,.8,.4],shadowStrength:.72,shadowLength:1.45})
 hero.scale.setScalar(.5);scene.add(hero)
 }
}


