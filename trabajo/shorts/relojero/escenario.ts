import {superficies,crystal,shade,books} from './acabados'
import * as T from 'three'
import {paint,group,box,glow,canvas,rnd,PI,bake,mats,obj,cyl,orb,cone,sin,cos} from './taller'
const gold='#ffd177',dark='#301830',wood='#763426',copper='#c36937',brass='#ae5930',blue='#11445a',cream='#ffeab4'
const tube=new T.TorusGeometry(1,.055,10,80),thin=new T.TorusGeometry(1,.016,8,80),disk=new T.CylinderGeometry(.5,.5,1,80)
const rim=(p:T.Object3D,x:number,y:number,z:number,r:number,col=gold,fine=false)=>obj(p,fine?thin:tube,col,x,y,z,r,r,r,'metal')
const coin=(p:T.Object3D,x:number,y:number,z:number,r:number,h:number,col:string,k='metal')=>obj(p,disk,col,x,y,z,2*r,h,2*r,k,PI/2)
function enamel(){
 for(let n=0;n<3;n++)mats['dial'+n]=new T.MeshBasicMaterial({map:canvas(1024,(c,w)=>{
 c.translate(512,512)
 let g=c.createRadialGradient(0,-50,40,0,0,512)
 const night=n===1
 g.addColorStop(0,night?'#247791':'#fff9d3');g.addColorStop(.86,night?'#072538':'#ffdf94');g.addColorStop(1,night?'#391730':'#ce7130')
 c.fillStyle=g;c.fillRect(-512,-512,1024,1024)
 for(let j=0;j<145;j++){c.strokeStyle=j%2?'#facc7414':'#27112b17';c.lineWidth=1.4;c.beginPath();c.arc(0,0,19+j*3.18,0,7);c.stroke()}
 const ink=night?'#ffdd83':'#321d32'
 for(let r of [475,434,429,307,300,164,159,64,41]){
 c.strokeStyle=r<400?(night?'#de9a51':'#b27943'):ink;c.lineWidth=r===434?7:3;c.beginPath();c.arc(0,0,r,0,7);c.stroke()}
 for(let i=0;i<60;i++){
 c.fillStyle=ink;c.fillRect(i%5?-2:-6,-472,i%5?4:12,i%5?20:37)
 if(i%5===0){
 c.font='bold 93px Georgia';c.textBaseline='middle';c.textAlign='center'
 c.fillText(n===2?String(i/5||12):['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5],0,-362)
 c.fillStyle=night?'#fbb248':'#ad652c';c.beginPath();c.moveTo(0,-288);c.lineTo(-18,-175);c.lineTo(0,-81);c.lineTo(18,-175);c.fill()
 }
 c.rotate(PI/30)}
 })})
}
function clock(p:T.Object3D,x:number,y:number,z:number,r:number,n=0,hr=10,min=10){
 let q=group(p,x,y,z);q.scale.setScalar(r)
 coin(q,0,0,-.06,1.07,.2,brass);coin(q,0,0,.04,1,.08,gold);coin(q,0,0,.09,.916,.03,'#ffffff','dial'+n)
 rim(q,0,0,.07,1.036);rim(q,0,0,.11,.943,copper,true);rim(q,0,0,.111,.91,gold,true)
 for(let i=0;i<48;i++){let a=i*PI/24;orb(q,'#ffe5a4',.975*sin(a),.975*cos(a),.098,.031,.031,.025,'metal')}
 for(const [a,l,w,h] of [[hr/6+min/360,.535,.068,.13],[min/30,.649,.044,.16],[.88,.714,.012,.19]]){
 let b=group(q);b.rotation.z=-a*PI;let c=h>.18?'#c92c1e':n===1?cream:'#251627'
 box(b,c,0,l*.34,h,w,l*.88,.022,'lit');box(b,c,0,l*.82,h,w*1.45,w*1.45,.024,'lit',PI/4)
 if(h<.18)orb(b,c,0,-.115,h,w*1.56,w*1.56,.031,'lit')
 }
 coin(q,0,0,.21,.074,.04,brass);coin(q,0,0,.24,.04,.03,cream)
 crystal(q)
 return q
}
function cog(p:T.Object3D,x:number,y:number,z:number,r:number,count=20){
 const q=group(p,x,y,z);q.scale.setScalar(r);rim(q,0,0,0,.9);rim(q,0,0,0,.23)
 for(let i=0;i<count;i++){let u=group(q);u.rotation.z=i*2*PI/count;box(u,gold,0,.97,0,2.4/count,.19,.09,'metal')
 if(i%4===0)box(u,gold,0,.56,0,.105,.63,.07,'metal')}
 return q
}
function fondo(){
 const sky=canvas(1024,(c,w)=>{
 let g=c.createLinearGradient(0,0,0,785);['#11234e','#215693','#9276bb','#f69692','#ffc790','#ffe19d'].forEach((v,i)=>g.addColorStop(i/5,v))
 c.fillStyle=g;c.fillRect(0,0,w,w)
 for(let i=0;i<300;i++){c.fillStyle='#fffce6aa';c.beginPath();c.arc(rnd()*w,rnd()*400,rnd()*1.4,0,7);c.fill()}
 for(let j=0;j<38;j++){let x=rnd()*w,y=240+rnd()*385
 for(let i=0;i<11;i++){c.fillStyle='rgba(255,188,163,.18)';c.beginPath();c.ellipse(x+rnd()*148,y+rnd()*14,rnd()*95,1+rnd()*8,0,0,7);c.fill()}}
 })
 mats.sky=new T.MeshBasicMaterial({map:sky,fog:false})
}
function city(p:T.Group){
 box(p,'#ffffff',0,9,-52,48,44,.1,'sky')
 for(let i=0;i<42;i++){
 let x=(rnd()-.5)*28,z=-10-rnd()*24,ht=rnd()*4
 let q=group(p,x,ht-2,z,rnd()-.5)
 box(q,['#495a87','#644686','#9b6378'][i%3],0,-3,0,2.65,6,2.5,'lime')
 let roof=cone(q,'#293960',0,.77,0,4.1,1.66);roof.rotation.y=PI/8
 box(q,'#333052',.68,.98,0,.31,1.3,.3,'masonry')
 for(let a=-1;a<2;a++)for(let b=0;b<3;b++)box(q,rnd()>.37?'#ffb855':'#242746',a*.72,-.5-b*1.25,1.26,.36,.75,.04,'lit')
 }
 for(let s of [-1,1])for(let j=0;j<5;j++){
 let q=group(p,s*(2.03+j*.54),1.4+.61*sin(4*j+s*1.4),-6-j*3.2,.31*s)
 box(q,['#864060','#455389','#c57159'][j%3],0,-2,0,1.83,4,1.64,'lime')
 for(let k of [-1,1]){box(q,'#24456a',k*.5,.33,0,1.34,.13,1.96,'roof',-k*.61);box(q,cream,k*.93,-.092,0,.055,.16,1.78)
 for(let i=0;i<3;i++){box(q,'#261c3f',k*.45,-.57-i*1.17,.83,.51,.81,.07)
 for(let b of [-1,1])box(q,rnd()<.75?'#ffb65a':'#604e83',k*.45+b*.103,-.58-i*1.17,.872,.156,.63,.02,'lit')}}
 box(q,'#703251',.55,.66,0,.23,.82,.32);box(q,'#352342',.55,1.09,0,.31,.09,.4)
}
let q=group(p,.23,3.48,-11,-.21);q.scale.setScalar(.78)
 box(q,'#226075',0,-4.45,0,2.56,11.95,2.52,'masonry')
 for(let s of [-1,1]){
 box(q,'#cf8053',1.2*s,-4.4,1.24,.16,12,.18,'wood')
 for(let j=0;j<3;j++){box(q,blue,.48*s,-2.55-2.6*j,1.27,.53,1.82,.11)
 for(let i=0;i<2;i++)box(q,'#ffb749',.48*s-.115+i*.23,-2.55-2.6*j,1.34,.125,1.36,.035,'lit')}
 }
 for(let y of [-6,-3.7,-1.35,-1.18,1.16,1.43,2.54]){
 box(q,'#986548',0,y,0,3.03,.195,3.04,'stone');box(q,gold,0,y+.108,0,3.13,.054,3.12,'metal')}
 for(let x of [-1.05,-.89,-.72,-.55,-.38,-.21,0,.21,.38,.55,.72,.89,1.05]){
 cyl(q,gold,x,1.77,1.39,.038,.51,.038,'metal')}
 for(let y of [1.585,2.014])box(q,gold,0,y,1.39,2.56,.045,.06,'metal')
 for(let x of [-1.12,0,1.12]){
 for(let y of [1.6,2.4])cyl(q,brass,x,y,1.14,.293,.13,.293,'metal')
 for(let y of [-1.44,-3.82])box(q,'#b17b50',x,y,1.41,.14,.35,.32,'stone',0,-.35)}
 for(let x of [-1.04,1.04])for(let y of [-.94,.94])box(q,gold,x,y,1.35,.165,.165,.08,'metal',PI/4)
 clock(q,0,0,1.34,1.025,0)
 for(let i=-1;i<=1;i++)for(let z of [-1,1])cyl(q,copper,i*1.12,2,z*1.14,.19,1.1)
 cyl(q,'#ffca64',0,2,0,1.27,1,1.27,'lit')
 for(let i=0;i<3;i++){let r=4.05-i*.95;cone(q,i===1?'#1c606b':'#234365',0,3.5+i*.69,0,r,2.1,r,'roof');obj(q,new T.CylinderGeometry(.484,.508,.095,8),gold,0,2.49+i*.69,0,r,1,r,'metal')}
 cyl(q,gold,0,6,0,.069,1.6,.069,'metal');orb(q,gold,0,5.82,0,.31,.31,.31,'metal')
 box(q,gold,0,6.72,0,.38,.38,.08,'metal',PI/4)
}
function room(p:T.Group){
 // Arco rebajado y dovelas
 box(p,blue,0,.55,-2.54,10,1.1,.36,'wood')
 box(p,blue,0,6.02,-2.54,10,1.94,.36,'wood')
 for(let s of [-1,1]){
 box(p,'#0c4256',s*3.2,3.12,-2.54,3.7,4,.35,'wood')
 for(let i=0;i<5;i++){
 let x=1.31+i*.063
 box(p,[gold,wood,copper,blue,gold][i],s*x,2.4,-2.31,.07,2.7,.16,i%2?'wood':'metal')
 let a=new T.TorusGeometry(x,.05,10,60,PI)
 if(s===1)obj(p,a,[gold,wood,copper,blue,gold][i],0,3.74,-2.31,1,1,1,i%2?'wood':'metal')
 }
 for(let i=0;i<28;i++){
 let a=(i+.5)*PI/56
 let h=5.25-3.74-1.38*cos(a)
 box(p,blue,s*1.38*sin(a),5.25-h/2,-2.48,.115,h,.16)
 }
 for(let x of [.99,1.12])box(p,brass,s*x,2.83,-2.41,.033,3.76,.04,'metal')
 for(let j=0;j<12;j++)box(p,'#1c6570',s*(1.62+j*.18),3.14,-2.325,.033,4.75,.055,'wood')
 for(let y of [1.1,2.98,4.55,5.13]){box(p,wood,s*2.74,y,-2.16,2.37,.13,.57,'wood');box(p,gold,s*2.74,y,-1.87,2.36,.034,.04,'metal')}
 for(let i=0;i<7;i++)for(let j=0;j<4;j++){
 let x=s*(1.26+i*.42),y=.57+j*.237
 box(p,'#321832',x,y,-2,.425,.24,.72,'wood');box(p,i%2?wood:'#98442b',x,y,-1.62,.39,.202,.046,'wood')
 box(p,brass,x,y,-1.59,.18,.09,.03,'metal');orb(p,gold,x,y,-1.545,.075,.067,.073,'metal')}
 for(let j=0;j<2;j++)for(let i=0;i<3;i++){
 let x=s*(1.99+i*.94),y=2.47+j*1.52+(i%2?-.16:0)
 let w=group(p,x,y,-2.13)
 box(w,wood,0,-.36,0,.75,1,.24,'wood');box(w,'#211733',0,-.45,.135,.6,.7,.08)
 for(let k of [-1,1]){cyl(w,brass,k*.325,-.44,.19,.07,.8,.07,'metal');orb(w,gold,k*.32,.34,.08,.074,.12,.074,'metal')}
 box(w,copper,0,-.84,.03,.86,.09,.38,'wood');box(w,gold,0,-.78,.03,.79,.026,.37,'metal')
 box(w,gold,0,-.5,.21,.028,.33,.04,'metal');coin(w,0,-.605,.225,.116,.045,gold)
 clock(w,0,0,.16,.391,(i+j+(s>0?1:0))%3,3+j*5,6+i*14)
 }
 for(let i=0;i<4;i++)cog(p,s*(1.77+i*.34),4.89,-2.08,.22+i%2*.11)
 }
 for(let y of [1.1])box(p,brass,0,y,-2.41,y===4.48?2.22:2.65,.047,.06,'metal')
 for(let i=-9;i<=9;i++){let a=i*.149;box(p,gold,1.252*sin(a),3.74+1.252*cos(a),-2.32,.048,.048,.06,'metal',PI/4-a)}
 for(let s of [-1,1])for(let i=0;i<4;i++)rim(p,s*1.055,3.86+i*.14,-2.34,.062)
 box(p,wood,0,1.075,-2.22,3.44,.155,.75,'wood')
 for(let i=-1;i<=1;i++)box(p,gold,0,1.03+i*.05,-1.83,3.45,.02,.024,'metal')
 for(let s of [-1,1]){
 let q=group(p,s*1.13,1.17,-1.99)
 for(let i=0;i<6;i++){let ht=.31+rnd()*.42,x=(i-2)*.097
 box(q,[wood,'#286d73','#b34639'][i%3],x,ht/2,0,.091,ht,.25,'wood')
 for(let y of [.056,ht-.047,ht*.64])box(q,gold,x,y,.127,.084,.015,.015,'metal')}
 }
}
function table(p:T.Group){
 for(let i=0;i<9;i++)box(p,i%2?'#91472e':'#77341d',0,.947,.286+i*.26,4.2,.198,.259,'desk')
 for(let i=0;i<3;i++)box(p,[dark,gold,'#14605b'][i],0,1.048+i*.004,1.665,1.84-i*.04,.005,1.105-i*.037,i===1?'metal':i===2?'linen':'leather')
 for(let i=0;i<80;i++)for(let s of [-1,1])box(p,'#dfa85a',-.842+i*.0214,1.06,1.665+s*.49,.012,.002,.003)
 let q=group(p,0,1.342,1.65,-.185);q.rotation.x=-.27
 const w=clock(q,0,0,0,.278,1);rim(w,0,1.37,0,.236);cyl(w,gold,0,1.143,0,.28,.19,.28,'metal')
 for(let i=0;i<8;i++)cyl(w,gold,0,1.085+i*.021,0,.3,.01,.3,'metal')
 for(let side of [-1,1]){
 let stand=group(p,side*.112,1.06,1.686)
 cyl(stand,'#6c3e2a',0,.014,0,.087,.028,.094,'desk')
 cyl(stand,gold,0,.026,0,.084,.006,.09,'metal')
 box(stand,brass,0,.045,0,.028,.07,.035,'metal',side*-.25,.24)
 orb(stand,gold,0,.063,.028,.042,.047,.04,'metal')
 }
 for(let i=0;i<4;i++)rim(w,0,0,-.116+i*.028,1.061,i%2?brass:gold,true)
 const path=new T.CatmullRomCurve3([[.005,1.74],[.125,1.909],[.29,2.045],[.48,2.007],[.66,1.815]].map(([x,z])=>new T.Vector3(x,1.078,z)))
 for(let i=0;i<24;i++){
 let t=i/23,at=path.getPointAt(t),v=path.getTangentAt(t)
 let g=group(p,at.x,at.y,at.z,-Math.atan2(v.z,v.x))
 let b=rim(g,0,0,0,.026);b.rotation.x=i%2?PI/2:.29;b.scale.z=.059;b.scale.y=.015
 }
 for(let s of [-1,1]){
 let q=group(p,s*.697,1.06,1.03)
 if(s<0){
 for(let [y,r,h] of [[.03,.205,.06],[.078,.17,.034],[.124,.075,.094],[.52,.025,.84],[.845,.079,.091],[1.102,.051,.14]])
 cyl(q,gold,0,y,0,2*r,h,2*r,'metal')
 orb(q,cream,0,.828,0,.23,.24,.23,'lit')
 shade(q)
 }else{
 for(let i=0;i<4;i++){
 let v=group(q,.035*sin(i),i*.098,0,i*.123)
 box(v,'#efd09a',0,.045,0,.56,.081,.39,'wood')
 for(let y of [.005,.09])box(v,[wood,blue,'#a93f32','#1c4c45'][i],0,y,0,.59,.015,.416,'leather')
 books(v,i)
 }
 clock(q,0,.596,0,.196,2,8,16);rim(q,0,.83,0,.063)
 for(let s of [-1,1])box(q,gold,s*.122,.413,.002,.046,.084,.1,'metal',s*-.4)
 }
 }
 for(let [x,z,r] of [[-.66,1.455,.072],[-.46,1.325,.046],[-.585,1.316,.056],[.341,1.385,.061],[.688,1.577,.046],[-.377,2.017,.049]])cog(p,x,1.076,z,r,16).rotation.x=-PI/2
 for(let i=0;i<3;i++){
 let q=group(p,-.535+i*.052,1.09,1.7,-.54)
 cyl(q,i===2?blue:wood,0,0,.1,.053,.248,.053,'wood',PI/2)
 cyl(q,gold,0,0,-.038,.05,.045,.05,'metal',PI/2);cyl(q,cream,0,0,-.13,.013,.17,.013,'metal',PI/2)
 }
 let lens=group(p,.453,1.09,1.61,-.59);let b=rim(lens,0,0,0,.14);b.rotation.x=PI/2
 obj(lens,new T.SphereGeometry(.5,56,18),cream,0,0,0,.277,.044,.277,'glass');cyl(lens,wood,0,0,-.28,.072,.26,.072,'wood',PI/2)
 for(let z of [-.159,-.392])cyl(lens,gold,0,0,z,.082,.033,.082,'metal',PI/2)
}
export async function film(scene:T.Scene,gl:T.WebGLRenderer,cam:T.PerspectiveCamera){
 paint();enamel();fondo();await superficies(scene,gl)
 gl.shadowMap.type=T.PCFShadowMap
 scene.background=new T.Color('#584778');scene.fog=new T.FogExp2('#a18caa',.034)
 const p=group(scene);city(p);room(p);table(p);bake(p)
 scene.add(new T.HemisphereLight('#bedfff','#c893ab',.91))
 const key=new T.DirectionalLight('#ffddb4',1.56);key.position.set(-5,5,3.5);key.castShadow=true
 key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.5,far:26});key.shadow.radius=3.0;key.shadow.normalBias=.003;key.shadow.bias=-.00019;scene.add(key)
 const shadeMap=canvas(128,c=>{const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#170e1c');g.addColorStop(.46,'#180e1cad');g.addColorStop(1,'#11091900');c.fillStyle=g;c.fillRect(0,0,128,128)})
 for(let [x,z,w,h] of [[0,1.68,.64,.36],[-.688,1.05,.79,.71],[.69,1.09,.89,.68],[.45,1.597,.34,.32],[-.515,1.76,.49,.4]]){
 const shade=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:shadeMap,transparent:true,depthWrite:false,opacity:.82}));shade.rotation.x=-PI/2;shade.position.set(x,1.061,z);scene.add(shade)}
 const light=(x:number,y:number,z:number,c:string,s:number,r:number)=>{let l=new T.PointLight(c,s,r);l.position.set(x,y,z);scene.add(l)}
 light(-.66,1.815,1.18,'#ffb658',1.48,2.8);glow(scene,-.69,1.857,1.3,1.36,'#ffab45',.46)
 const fill=new T.SpotLight('#ffdb90',3.25,3.9,1.02,.82,2);fill.position.set(-.631,1.838,1.128);fill.target.position.set(-.17,1.052,1.61);fill.castShadow=true;fill.shadow.mapSize.set(1024,1024);fill.shadow.camera.near=.062;fill.shadow.normalBias=.0015;fill.shadow.bias=-.00032;fill.shadow.radius=2.1;scene.add(fill,fill.target)
 light(.18,5.04,-9.67,'#ffad47',2.3,3.9)
 glow(scene,.19,5.04,-9.5,3.05,'#ffac35',.39)
 glow(scene,-1.85,2.6,-6.34,6.7,'#ffad4e',.24)
 light(0,3.2,-1.58,'#5bdaff',5,4.8);light(.71,1.98,2,'#fcd9ab',.59,1.5)
 glow(scene,.05,3.97,-9.1,5.7,'#ffb844',.26)
 for(let i=0;i<180;i++)glow(scene,rnd()*4-2,1.2+rnd()*3,rnd()*3-2,.011+rnd()*.036,'#ffda79',.9)
 cam.fov=61;cam.updateProjectionMatrix();cam.position.set(0,2.15,4);cam.lookAt(0,1.93,0)
 return (_f:number)=>{}
}

