import * as T from 'three'
// La distancia de enfoque se mide en metros y el círculo de confusión escala con la resolución.
export function lens(gl:T.WebGLRenderer,scene:T.Scene,cam:T.PerspectiveCamera){
 const v=gl.getSize(new T.Vector2())
 const target=new T.WebGLRenderTarget(v.x,v.y,{samples:2,depthTexture:new T.DepthTexture(v.x,v.y),type:T.HalfFloatType})
 const quad=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={col:{value:target.texture},depth:{value:target.depthTexture},px:{value:v},focus:{value:2.49},near:{value:cam.near},far:{value:cam.far}}
 const mat=new T.ShaderMaterial({uniforms,vertexShader:`
 varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 p;uniform sampler2D col,depth;uniform vec2 px;uniform float near,far,focus;
 void main(){
 float z=near*far/(far-texture2D(depth,p).x*(far-near));
 float r=clamp(abs(1.-focus/z)*.00235,0.,.004);
 vec2 u=vec2(1.,px.x/px.y);vec3 c=texture2D(col,p).rgb;
 vec3 sum=c;float count=1.;
 for(int i=0;i<12;i++){
 float t=float(i)+.5;
 vec2 v=vec2(cos(t*2.4),sin(t*2.4))*sqrt(t/12.)*u;
 vec3 f=texture2D(col,p+v*r).rgb;
 float weight=1.+.44*max(max(f.r,f.g),f.b);
 sum+=f*weight;count+=weight;
 }
 c=mix(c,sum/count,smoothstep(.00008,.0013,r));
 // Compresión suave para conservar el relieve de las zonas próximas a la bombilla.
 vec3 bright=max(c-.68,vec3(0.));
 c=min(c,vec3(.68))+bright/(1.+bright*2.98);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 quad.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 return (focus=2.49)=>{uniforms.focus.value=focus;gl.setRenderTarget(target);gl.render(scene,cam);gl.setRenderTarget(null);gl.render(quad,ortho)}
}

