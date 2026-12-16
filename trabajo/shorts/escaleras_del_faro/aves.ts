import * as T from 'three'
import {on} from './vuelo'
const {sin,cos,PI}=Math
// El eje del vuelo es X. La pluma blanca marca al estornino protagonista.
export function birds(scene:T.Scene){
 const sphere=new T.SphereGeometry(1,16,10),beak=new T.ConeGeometry(1,1,9)
 const part=(g:T.Group,m:string,x:number,y:number,z:number,u:number,v:number,w:number,geo:any=sphere)=>{
 const o=new T.Mesh(geo,new T.MeshStandardMaterial({color:m,roughness:.71}));o.scale.set(u,v,w);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o}
 function joint(p:T.Object3D,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
 const ink='#111426',back='#254366',feather='#426899',gold='#ffae27'
 function create(hero:boolean){
 const g=joint(scene),body=joint(g),head=joint(body,.164,.12),eye=[],flights=[],feet=[]
 part(body,back,0,0,0,.267,.161,.145)
 part(body,'#ffcf83',.044,-.043,0,.215,.13,.139)
 part(head,'#162435',0,0,0,.149,.153,.153)
 let mand=part(head,gold,.188,-.023,0,.057,.158,.059,beak);mand.rotation.z=-PI/2
 for(let i=-2;i<=2;i++){let o=part(body,hero&&i==0?'#fffcf2':ink,-.306-i*.007,.038,i*.037,i==0?.192:.142,.024,.033)
 o.rotation.y=i*.127;o.rotation.z=-.16}
 if(hero){let quill=part(body,'#fffefd',-.344,.085,0,.213,.035,.06);quill.rotation.z=-.29}
 for(let side of [-1,1]){
 let eyeSide=joint(head,.046,.014,.132*side);eye.push(eyeSide)
 part(eyeSide,ink,0,0,0,.084,.092,.028);part(eyeSide,'#fff9e6',.005,.004,.009*side,.076,.082,.024)
 part(eyeSide,ink,.025,.002,.03*side,.039,.052,.015)
 part(eyeSide,'#ffffff',.036,.025,.044*side,.014,.015,.006)
 let leg=joint(body,0,-.108,.063*side);feet.push(leg)
 part(leg,gold,-.015,-.06,0,.011,.066,.011).rotation.z=-.18
 for(let i=-1;i<=1;i++)part(leg,gold,.007,-.117,i*.012,.05,.009,.009).rotation.y=-i*.52
 let arm=joint(body,.012,.039,.093*side),wing=joint(arm,-.048,0,.229*side)
 let fold=part(body,back,-.1,.011,.114*side,.195,.093,.062);fold.rotation.z=-.17
 part(arm,back,-.018,0,.107*side,.132,.044,.182)
 for(let j=0;j<6;j++){
 let p=part(wing,j<2?ink:j%2?back:feather,.044-j*.039,-.008*j,side*(.135-.018*j),.039,.019,.233-.016*j)
 p.rotation.y=-side*(.19+j*.087)}
 flights.push({side,arm,wing,fold})
 }
 return (f:number,x:number,y:number,z:number,yaw:number,flap:number,size:number,pitch:number,bank:number,rest:number,blink:number)=>{
 g.visible=true;g.position.set(x,y,z);g.rotation.y=yaw;g.scale.setScalar(size)
 body.rotation.set(bank,0,pitch+.026*sin(f*.21));head.rotation.z=.06*sin(f*.19)-pitch*.52
 for(let a of eye)a.scale.y=1-.97*blink
 for(let a of feet)a.rotation.z=-1.22*(1-rest)
 for(let {side,arm,wing,fold} of flights){arm.rotation.x=-side*(.21+.87*sin(flap));wing.rotation.x=-side*(.39*sin(flap-.82)-.19)
 arm.scale.setScalar(Math.max(.001,1-rest));fold.scale.set(.195,.093,.062).multiplyScalar(.33+.67*rest)}
 return g
 }}
 const main=create(true)
 // Geometría compartida para que las bandadas sigan partiéndose en profundidad sin cientos de materiales.
 const bodyGeo=new T.IcosahedronGeometry(1,0)
 const wingGeo=new T.BufferGeometry();wingGeo.setAttribute('position',new T.Float32BufferAttribute([-.2,0,0,.13,0,0,-.04,.022,.37, -.2,0,0,-.04,.022,.37,-.23,0,.54, -.04,.022,.37,.13,0,0,.05,.01,.32],3));wingGeo.computeVertexNormals()
 function inst(geo:any,c:string,n:number){
 let m=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}),n)
 m.frustumCulled=false;m.count=0;scene.add(m);m.instanceMatrix.setUsage(T.DynamicDrawUsage);return m}
 const bodies=inst(bodyGeo,'#334d70',1250),wings=inst(wingGeo,'#18273f',2450),heads=inst(bodyGeo,'#171a28',1250),beaks=inst(bodyGeo,'#ffb440',1250),parts=[bodies,wings,heads,beaks]
 const parent=new T.Object3D(),q=new T.Object3D(),matrix=new T.Matrix4()
 function small(x:number,y:number,z:number,yaw:number,flap:number,s:number,roll=0,rest=0,pitch=0){
 parent.position.set(x,y,z);parent.rotation.set(roll,yaw,pitch,'YXZ');parent.scale.setScalar(s);parent.updateMatrix()
 function draw(m:T.InstancedMesh,x:number,y:number,z:number,w:number,h:number,d:number,a=0){
 q.position.set(x,y,z);q.rotation.set(a,0,0);q.scale.set(w,h,d);q.updateMatrix();matrix.multiplyMatrices(parent.matrix,q.matrix);m.setMatrixAt(m.count++,matrix)}
 draw(bodies,-.035,0,0,.278,.145,.14);draw(heads,.135,.09,0,.137,.137,.137);draw(beaks,.274,.085,0,.091,.035,.031)
 if(rest<.98)for(let l of [1,-1])draw(wings,0,.034,l*.067,1,1,l*(1-rest),-l*(.15+.94*sin(flap)))
 }
 const hero=main(0,0,0,0,0,0,1,0,0,0,0)
 return {main,small,begin(){hero.visible=false;for(let p of parts)p.count=0},end(){for(let p of parts){p.visible=p.count>0;p.instanceMatrix.needsUpdate=true}}}
}

