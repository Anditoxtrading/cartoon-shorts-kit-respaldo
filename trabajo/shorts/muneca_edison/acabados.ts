import * as T from 'three'
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js'
import {mats,canvas,group,cyl,box,obj,PI,cos,sin} from './taller'
// Reflejos especulares de la ventana, dos lámparas y las paredes interiores.
function tallerHDR(gl:T.WebGLRenderer){
 const w=512,h=w/2,data=new Float32Array(w*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const a=(x/w-.5)*PI*2,b=(y/h-.5)*PI
 const dx=cos(a)*cos(b),dy=sin(b),dz=sin(a)*cos(b)
 const c=new T.Color(dy<-.26?'#64412b':'#1f2534')
 if(dy>.55)c.set('#755744')
 if(Math.abs(dx)<.58&&dy>-.17&&dy<.78&&dz<0)c.set('#ffdabc').multiplyScalar(2.9)
 if(dz>.05&&dy>-.18&&dy<.7&&Math.abs(dx)>.32&&Math.abs(dx)<.84&&Math.abs(dx+.65)>.018&&Math.abs(dx-.56)>.014&&Math.abs(dy-.3)>.01)c.set('#cae5ff').multiplyScalar(dx<0?2.2:1.25)
 if((dx+.73)**2+(dy-.46)**2<.012&&dz<0)c.set('#ffda87').multiplyScalar(12)
 if(Math.abs(dy+.27)<.034)c.set('#ffc374').multiplyScalar(.81)
 data.set([c.r,c.g,c.b,1],(y*w+x)*4)
 }
 let t=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
 t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.LinearSRGBColorSpace;t.needsUpdate=true
 const generator=new T.PMREMGenerator(gl);let env=generator.fromEquirectangular(t).texture
 generator.dispose();t.dispose();return env
}
export async function superficies(scene:T.Scene,gl:T.WebGLRenderer){
 scene.environment=tallerHDR(gl);scene.environmentIntensity=.51
 const loader=new T.TextureLoader()
 async function photo(k:string,path:string,mean:number,strength:number,n:number,rough:number,m:number,rx=1,ry=1){
 const pair=await Promise.all(['col','nor'].map(mode=>loader.loadAsync(path.replace('@',mode))))
 for(let tex of pair){tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(rx,ry);tex.anisotropy=8}
 // Usar luminancia de la foto para conservar los tintes y pátinas de cada pieza.
 const a=new T.MeshStandardMaterial({map:pair[0],normalMap:pair[1],normalScale:new T.Vector2(n,n),roughness:rough,metalness:m})
 a.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
 vec3 detail=texture2D(map,vMapUv).rgb;
 float intensity=dot(detail,vec3(.299,.587,.114));
 diffuseColor.rgb*=clamp(1.0+(intensity-${mean.toFixed(4)})*${strength.toFixed(3)},.23,1.84);
 `)}
 a.customProgramCacheKey=()=>k
 mats[k]=a
 }
 const A='/torre_de_lluvia/tex/',B='/tirador_sordo/tex/'
 const [sky]=await Promise.all([new RGBELoader().loadAsync('/sky/spruit_sunrise_2k.hdr'),
 photo('wood',A+'wood_@.jpg',.39,3.15,.65,.48,.045,1,.8),
 photo('desk',A+'cherry_@.jpg',.122,9,3.2,.49,.015,1.68,.32),
 photo('linen','/tex/rough_linen_@_1k.jpg',.65,5.85,1.28,.89,0,.94,.58),
 photo('metal',A+'rust_@.jpg',.28,1.95,.16,.27,.81,1.4,1.1),
 photo('roof',B+'slate_@.jpg',.48,2.4,.76,.58,.13,1.2,1),
 photo('lime',B+'plaster_@.jpg',.86,3.1,.66,.85,.01),
 photo('masonry',B+'ashlar_@.jpg',.5,1.52,.68,.74,.04,1,3.5),
 photo('stone',B+'trim_@.jpg',.65,2.35,.43,.75,.07,1,1)])
 const tint=(mats.sky as T.MeshBasicMaterial).map
 sky.wrapS=T.RepeatWrapping;sky.magFilter=T.LinearFilter;sky.minFilter=T.LinearFilter
 mats.sky=new T.ShaderMaterial({uniforms:{sky:{value:sky},tint:{value:tint}},vertexShader:`
 varying vec2 coords;void main(){coords=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D sky;uniform sampler2D tint; varying vec2 coords;
 void main(){vec3 b=texture2D(tint,coords).rgb;
 vec3 h=texture2D(sky,vec2(.38+(coords.x-.5)*.26,.49+(coords.y-.34)*.38)).rgb;
 vec3 natural=h/(h+vec3(.35));vec3 color=mix(b,natural,.29);
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
 }`})
 // Piel repujada con grano fino y poros de tamaños variados.
 let seed=973;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const leather=canvas(512,(c,n)=>{
 c.fillStyle='#d8d8d8';c.fillRect(0,0,n,n)
 for(let i=0;i<33000;i++){let x=rand()*n,y=rand()*n
 c.fillStyle=i%2?'#2e171329':'#ffffff57';c.beginPath();c.ellipse(x,y,rand()*3+.5,rand()+.55,rand()*PI,0,7);c.fill()}
 })
 mats.leather=new T.MeshStandardMaterial({map:leather,bumpMap:leather,bumpScale:.0017,roughness:.54})
 mats.enamel=new T.MeshPhysicalMaterial({roughness:.23,clearcoat:1,clearcoatRoughness:.12,side:T.DoubleSide,metalness:.08,emissive:'#053029'})
 mats.crystal=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`
 varying vec3 pos,n;
 void main(){mat4 mv=modelViewMatrix*instanceMatrix;pos=(mv*vec4(position,1.)).xyz;n=transpose(inverse(mat3(mv)))*normal;gl_Position=projectionMatrix*vec4(pos,1.);}`,
 fragmentShader:`
 varying vec3 pos,n;
 void main(){
 vec3 N=normalize(n),V=normalize(-pos);
 vec3 r=reflect(-V,N);
 float f=pow(1.-max(0.,dot(N,V)),3.);
 vec2 w=vec2(r.x*.93-r.y*.37,r.x*.37+r.y*.93);
 float pane=smoothstep(.08,.1,w.x)*(1.-smoothstep(.32,.35,w.x))*smoothstep(.15,.48,w.y)*(1.-smoothstep(.77,.9,w.y));
 pane*=smoothstep(.004,.024,abs(w.x-.234))*smoothstep(.006,.018,abs(w.y-.54));
 float lamp=pow(max(dot(r,normalize(vec3(-.71,.42,.54))),0.),78.);
 gl_FragColor=vec4(mix(vec3(.65,.86,1.),vec3(1.,.82,.5),lamp),clamp(.012+f*.54+pane*.12+lamp*.41,0.,.66));
 #include <colorspace_fragment>
 }`})
 mats.glass=new T.MeshPhysicalMaterial({roughness:.08,metalness:.13,clearcoat:.85,transparent:true,opacity:.24,depthWrite:false})
 for(let n=0;n<3;n++){
 if(!mats["dial"+n])continue;let map=(mats['dial'+n] as T.MeshBasicMaterial).map
 if(map){map.center.set(.5,.5);map.rotation=PI/2}
 mats['dial'+n]=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:new T.Color('#fff0d9').multiplyScalar(n===1?.19:.56),roughness:.54,metalness:.1})
 }
}
const dome=new T.SphereGeometry(1,64,24,0,PI*2,0,PI/2)
export function crystal(p:T.Group){
 obj(p,dome,'#ffffff',0,0,.137,.904,.158,.904,'crystal',PI/2)
}
export function shade(p:T.Group){
 const geo=new T.LatheGeometry([[.31,.84],[.33,.846],[.326,.858],[.313,.867],[.304,.886],[.298,.92],[.284,.964],[.26,.998],[.222,1.025],[.163,1.044],[.096,1.062],[.074,1.087],[.046,1.102]].map(([x,y])=>new T.Vector2(x,y)),72)
 obj(p,geo,'#077869',0,0,0,1,1,1,'enamel')
 for(const [y,r,a] of [[.844,.331,.009],[.869,.312,.004],[1.046,.156,.005],[1.095,.064,.012],[.117,.105,.007],[.15,.067,.007],[.025,.204,.009],[.075,.163,.005]]){
 obj(p,new T.TorusGeometry(r,a,8,72),'#ffd67e',0,y,0,1,1,1,'metal',PI/2)}
 for(let i=0;i<7;i++)cyl(p,'#be7a42',0,.25+i*.062,0,.053,.007,.053,'metal')
}
export function books(p:T.Group,i:number){
 const tint=['#852d18','#14334c','#872121','#185242'][i]
 box(p,tint,0,.046,.208,.596,.098,.044,'leather')
 for(let x of [-.254,-.233,.233,.254])box(p,'#ebb553',x,.046,.232,.005,.085,.006,'metal')
 for(let y of [.018,.074])box(p,'#c49753',0,y,.232,.36,.0025,.004,'metal')
 for(let x of [-.105,-.055,0,.055,.105])box(p,'#deb56d',x,.046,.232,x===0?.019:.009,x===0?.019:.009,.004,'metal',PI/4)
 for(let j=1;j<10;j++)box(p,'#b39265',-.282,j*.008,0,.004,.001,.38)
}



