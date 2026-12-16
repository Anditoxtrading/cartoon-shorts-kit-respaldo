import * as T from 'three'
import type {Sea} from '../../kit/sea'

// Reflexión plana en el nivel medio del puerto. El oleaje deforma solo la lectura.
export function reflejos(sea:Sea,scene:T.Scene,gl:T.WebGLRenderer){
 gl.debug.checkShaderErrors=true;gl.debug.onShaderError=(ctx,p,v,f)=>{throw new Error("Shader: "+JSON.stringify([ctx.getShaderInfoLog(f),ctx.getShaderInfoLog(v),ctx.getProgramInfoLog(p)]))};const mirror=new T.PerspectiveCamera()
 const map=new T.WebGLRenderTarget(540,960,{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 const vp=new T.Matrix4()
 const mat=sea.mat
 mat.uniforms.uPortMap={value:map.texture}
 mat.uniforms.uPortVP={value:vp}
 mat.fragmentShader='uniform sampler2D uPortMap; uniform mat4 uPortVP;\n'+mat.fragmentShader
 .replace('foam * tex * 1.25','foam * tex * 0.075')
 .replace('c = mix(c, uFoam *',`
 vec4 clipPort=uPortVP*vec4(p.x,0.,p.y,1.);
 vec2 portUV=clipPort.xy/clipPort.w*.5+.5;
 vec2 portQ=vec2(p.x*.96+p.y*.28,p.y*.96-p.x*.28);
 float rip1=ns(portQ*vec2(6.7,1.3)+vec2(uT*.72,0.));
 float rip2=ns(portQ*vec2(18.2,3.1)-vec2(.8,.18)*uT);
 float rip3=ns(portQ*vec2(40.,6.5)+vec2(1.3,-.4)*uT);
 float slope=.96*(rip1-.5)+.62*(rip2-.5)+.32*(rip3-.5);
 vec2 warp=vec2(.009*(rip2-.5)+.018*N.z,.028*slope+.022*N.x);
 vec2 uvR=portUV+warp*mix(1.,.34,smoothstep(21.,48.,vDist));
 vec3 glass=texture2D(uPortMap,uvR).rgb*.52+texture2D(uPortMap,uvR+vec2(.0018,.0018)).rgb*.24+texture2D(uPortMap,uvR-vec2(.0018,.0018)).rgb*.24;
 float glancing=pow(1.-clamp(dot(N,V),0.,1.),2.);
 float edge=smoothstep(0.,.045,min(min(portUV.x,portUV.y),min(1.-portUV.x,1.-portUV.y)));
 float hullD=length(p/vec2(7.48,2.34))-1.;
 vec2 bd=abs(vec2(p.x,abs(p.y)-3.79))-vec2(5.,1.22);
 float distShore=min(hullD*3.,min(length(max(bd,vec2(0.))),p.x+26.45));
 float ao=smoothstep(-.28,1.9,distShore+.3*slope);
 c*=vec3(.51,.71,.81)*(.88+.36*slope)*mix(.38,1.,ao);
 c=mix(c,glass*vec3(.93,.96,1.),edge*(.31+.49*glancing+.12*slope));
 c+=vec3(.42,.59,.6)*smoothstep(.54,.78,slope)*(.48+glancing);
 
 c = mix(c, uFoam *`)
 mat.needsUpdate=true
 const waterPlane=new T.Plane(new T.Vector3(0,1,0),.08)
 return (cam:T.PerspectiveCamera)=>{
   mirror.copy(cam);mirror.zoom=cam.zoom*.86;mirror.updateProjectionMatrix();mirror.position.y=-cam.position.y
   const dir=cam.getWorldDirection(new T.Vector3());dir.y*=-1
   mirror.up.set(0,1,0).applyQuaternion(cam.quaternion);mirror.up.y*=-1
   mirror.lookAt(mirror.position.clone().add(dir));mirror.updateMatrixWorld(true)
   vp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
   const old=gl.getRenderTarget(),planes=gl.clippingPlanes
   try{
    sea.mesh.visible=false;gl.clippingPlanes=[waterPlane];gl.setRenderTarget(map)
    gl.clear();gl.render(scene,mirror)
   }finally{gl.setRenderTarget(old);gl.clippingPlanes=planes;sea.mesh.visible=true}
 }
}





