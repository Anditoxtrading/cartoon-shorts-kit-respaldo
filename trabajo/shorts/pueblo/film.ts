import {solvePose} from '../../kit/character/skeleton'
import {view,sink,bellY,thumb} from './vuelo'
import {on,sin} from './curva'
import {dome,engines,pit,llave,door,chamber} from './mundo'
import {crowd,photo,secret} from './secreto'
import {cast,styles} from './reparto'
import * as T from 'three'
import {paint,group,box,glow,canvas,rnd,PI,bake} from './taller'
import {village} from './aldea'
import {buildCharacter,disposeCharacter} from '../../kit/character/build'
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
 const below=dome(scene),wheels=engines(scene),tunnel=pit(scene),key=llave(scene),portal=door(scene),room=chamber(scene),eye=secret(scene)
 photo(room,gl);const extras=crowd(below,gl,ao)
 let actors:T.Group[]=[]
 const pool=group(scene)
 const warm=new T.Color('#ffcd86'),cold=new T.Color('#80c7ff')
 return (f:number)=>{
 const [x,y,z,u,w,t,F,B]=view(f);cam.position.set(x,y,z);cam.fov=F;cam.updateProjectionMatrix();cam.lookAt(u,w,t);cam.rotateZ(B*PI/180);cam.updateMatrixWorld()
 let cover=thumb(f),under=f>=1235&&f<1457,home=f>=1607&&!cover
 let day=cover? .82:f<218?.41-.29*on(f,5,206):1-.81*on(f,369,484)-.19*on(f,720,930)
 v.all.visible=f<1193||under||cover;v.outer.visible=f<1154||under||cover;v.rows.forEach(r=>r.visible=f<1154||under||cover);v.clock.visible=f<1154||under||cover;v.earth.visible=!under&&f<1154||cover;below.visible=under;if(under)extras(f)
 sky.material.uniforms.day.value=day;sky.position.copy(cam.position)
 fog.color.copy(new T.Color(under?'#236594':'#385781')).lerp(new T.Color('#fbc794'),day)
 fog.density=under?.024:home?.006:.019
 sun.color.copy(cold).lerp(warm,day);sun.intensity=home?1.75:2.24+day
 sun.position.set(-13,19,7);fill.intensity=1.55+day*.47;fill.color.set(home?'#ffe4cb':'#daeaff')
 v.rows.forEach((a,j)=>a.position.y=(cover||under)?0:-10.5*sink(f,j))
 v.outer.position.y=under||cover?0:-13.3*on(f,f<218?80:796,f<218?206:902)
 v.clock.position.y=under||cover?0:bellY(f)
 v.bronze.rotation.z=f>=643&&f<791?.763*sin((f-657)*.149)*on(f,643,662)*(1-on(f,700,790)):0
 if(f>=218&&f<481||f>=588&&f<643)v.clock.position.y=0
 v.gate.forEach((a,j)=>a.position.x=(j?1:-1)*(1.25+((f<1193)?2.54*on(f,1154,1177):0)))
 wheels.g.visible=f>=752&&f<913
 wheels.g.position.y=-3.48+3.48*on(f,766,812)-3.48*on(f,857,904)
 wheels.gears.forEach((a,i)=>a.rotation.z=(i%2?-1:1)*(f-750)*.041+(i%2?.175:0))
 tunnel.visible=f>=1154&&f<1235;tunnel.position.y=f<1193?-22:0;tunnel.children[0].scale.y=f<1193?1:1.26;tunnel.scale.x=tunnel.scale.z=f<1193?1:1.74
 portal.visible=f>=1457&&f<1607;room.visible=home;eye.g.visible=home;if(home)eye.draw(f)
 if(f>=1154&&f<1193)fog.color.set('#101e33')
 for(let a of actors)disposeCharacter(a)
 actors=[];pool.clear();ao.visible=false
 let people=cast(f,[x,y,z])
 for(let a of people){
 let {j,x:X,y:Y,z:Z,d,pose}=a
 let facing=cam.position.clone().sub(new T.Vector3(X,Y,Z)).multiplyScalar(1/d)
 if(d<.46&&j>=3&&facing.length()>65)continue
 let o=buildCharacter(pose,styles[j],{cam:facing.toArray() as any,light:[-.6,.8,.4],shadowStrength:f>=1170&&f<1235?0:.68,shadowLength:1.47})
 o.position.set(X,Y,Z);o.scale.setScalar(d);pool.add(o);actors.push(o)
 if(!((f>=1169&&f<1235)||Y<0)){
 let sh=ao.clone();sh.position.set(X,.009,Z);sh.scale.setScalar(d*2);sh.visible=true;pool.add(sh)}
 }
 key.visible=cover||f>=941&&f<1607
 if(key.visible){
 let a=people[f>=941&&f<1008?1:0];let pt=solvePose(a.pose,cam.position.clone().sub(new T.Vector3(a.x,a.y,a.z)).normalize())[f>=941&&f<1008||f>=1457&&f<1535?'handR':'handL'].toArray()
 key.position.set(a.x+pt[0]*a.d,a.y+pt[1]*a.d,a.z+pt[2]*a.d)
 if(f>=1530&&!cover){key.rotation.set(1.57*on(f,1531,1567),-.44*on(f,1531,1567),0,'YXZ');key.rotateY(1.48*on(f,1586,1600))}
 else key.rotation.set(0,0,cover?-.44:.18*sin(f*.17))
 key.scale.setScalar(cover?2.04:1)}
 }
}

