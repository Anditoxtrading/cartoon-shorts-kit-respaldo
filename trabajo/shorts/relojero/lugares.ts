import * as T from 'three'
import {clock,rim,coin,cog} from './set'
import {PI,sin,cos,box,group,glow,cyl,orb,cone,obj,bake,rnd,mats,canvas} from './taller'
import {on,sat,path,lerp} from './curva'
import {reach} from './reparto'
const gold='#ffca69',warm='#ffbf58',night='#14354b',ink='#181322',mint='#14c1c9',oak='#7a3a27',cream='#ffe4ae'
function lamp(p:T.Group,x:number,z:number){
 cyl(p,ink,x,1.15,z,.064,2.3)
 for(let y of [.13,.32,2,2.14,2.53])cyl(p,gold,x,y,z,.191,.072,.191,'metal')
 cyl(p,warm,x,2.33,z,.237,.364,.237,'lit');cone(p,ink,x,2.64,z,.49,.266)
 for(let a of [-1,1])for(let b of [-1,1])cyl(p,oak,x+a*.106,2.33,z+b*.068,.022,.41)
}
function palace(p:T.Group){
 let b=group(p,0,0,-8)
 box(b,'#296075',0,4.236,0,4.65,8.47,3.58,'masonry')
 for(let s of [-1,1]){
 for(let j=0;j<3;j++)box(b,j==1?oak:'#cb9359',s*(2.07+j*.11),4.3,1.817,.131,8.6,.214,j===1?'wood':'stone')
 for(let y of [.24,3.42,4.96,8.38,10.013]){
 box(b,'#a45630',0,y,0,5.11,.236,4.06,'stone');box(b,gold,0,y+.111,0,5.18,.066,4.1,'metal')}
 for(let j=0;j<5;j++){box(b,j%2?warm:'#264a5a',-.92+j*.46,4.204,1.818,.246,1,.074,j%2?'lit':'wood')}
 for(let i=0;i<3;i++)cyl(b,oak,s*(i*.89),9.221,1.47,.171,1.56)
 }
 cyl(b,warm,0,9.22,0,2.11,1.78,2.11,'lit')
 for(let i=0;i<3;i++){cone(b,i%2?'#2c7775':night,0,11.73+i,0,6.46-i*1.5,3.42,6.46-i*1.5,'roof');cyl(b,gold,0,10.08+i,0,6.41-1.5*i,.082,6.41-1.5*i,'metal')}
 cyl(b,gold,0,15.4,0,.09,2.02,.09,'metal');orb(b,gold,0,15.67,0,.35,.35,.35,'metal')
 clock(b,0,6.71,1.924,1.469,0,10,0)
 box(b,'#175268',0,1.597,1.843,2.642,3.29,.087,'lit')
 for(let j=0;j<3;j++)for(let i=-1;i<2;i++){clock(b,i*.853,.552+j*.926,1.893,.369,(j+i+3)%3)}
 for(let s of [-1,1]){box(b,'#dd995a',s*1.45,1.61,1.893,.23,3.14,.254,'stone');lamp(b,s*1.786,2.32)}
 box(b,oak,0,3.16,1.949,3.1,.2,.23,'wood')
}
export function outside(scene:T.Scene){
 const root=group(scene),p=group(root)
 box(p,'#ffffff',0,41,-31,142,159,.08,'sky')
 
 for(let i=-2;i<=2;i++)for(let j=-3;j<=3;j++)box(p,'#c1a7aa',i*5,-.09,j*4,5,.18,4,'road')
 palace(p)
 for(let s of [-1,1])for(let j=-4;j<=3;j++){
 const h=4.572+2.2*rnd(),color=['#b87350','#327082','#c1956d','#965753','#336674'][Math.abs(j+s)%5]
 let q=group(p,s*3.41,0,j*3.91-1.72,-s*PI/2)
 box(q,color,0,h/2,-1.43,3.87,h,2.8,'lime')
 for(let k=0;k<2;k++)box(q,night,(k?1:-1)*1.03,h+.62,-1.46,2.61,.123,3.76,'roof',k?-.608:.608)
 for(let x of [-1.82,1.82])box(q,oak,x,h/2,.02,.15,h,.24,'wood')
 for(let y of [.12,2.731,h-.27])box(q,oak,0,y,.101,3.89,.147,.238,'wood')
 for(let y of [1.33,3.64])for(let x of [-1.18,0,1.18]){
 box(q,night,x,y,.064,.93,1.6,.175,'wood')
 for(let l of [-1,1])for(let r of [-1,1])box(q,rnd()>.37?warm:'#654566',x+l*.183,y+r*.338,.161,.318,.617,.036,'lit')
 box(q,'#d6ab7b',x,y-.81,.204,1.055,.121,.351,'stone')
 if(y>2)for(let a of [-1,1])box(q,'#265065',x+a*.497,y,.21,.143,1.44,.084,'wood')
 }
 for(let i=0;i<12;i++){
 let c=i%2?cream:j%2?'#b4373a':'#156560'
 box(q,c,(i-5.5)*.312,2.513,.47,.312,.064,1.116,'linen',0,.344)
 box(q,c,(i-5.5)*.312,2.196,.981,.312,.337,.061,'linen')}
 if(s===-1&&j===0){box(q,oak,0,1.094,.303,1.34,2.2,.25,'wood');box(q,gold,0,1.195,.45,1.171,1.85,.056,'metal');box(q,night,0,1.192,.486,1.126,1.81,.045,'wood');clock(q,0,1.512,.521,.422,1);orb(q,gold,.461,.848,.562,.092)}
 if(j%2){lamp(q,1.633,1.055);glow(root,s*2.27,2.336,j*3.91-1.72+s*1.633,1.5,'#ff922b',.68)}
 }
 for(let j=0;j<10;j++){let q=group(p,(-1)**j*(3+rnd()*13),0,-12-rnd()*8);box(q,'#694d6a',0,2,0,3,4+rnd()*9,3,'lime');cone(q,night,0,6.38,0,4.61,4.8)}
 const coffee=group(root,-.82,0,3.272)
 cyl(coffee,oak,0,.817,0,1.074,.079,1.074,'desk');cyl(coffee,ink,0,.415,0,.115,.83);cyl(coffee,ink,0,.042,0,.694,.084)
 cyl(coffee,cream,0,.867,0,.403,.021);cyl(coffee,'#fff6dc',0,.965,0,.239,.173)
 cyl(coffee,gold,0,1.049,0,.248,.011,.248,'metal');cyl(coffee,'#361618',0,1.056,0,.215,.006)
 rim(coffee,.141,.961,0,.066,cream)
 let spoon=group(coffee,.195,.888,.148,-.43);box(spoon,cream,0,0,0,.021,.011,.26,'metal');orb(spoon,cream,0,0,-.128,.061,.018,.1,'metal')
 bake(coffee);const steam=Array.from({length:13},()=>glow(root,0,0,0,.127,'#ffe9cf',.32))
 const bike=group(root,.206,.126,1.528,-.32);bike.rotation.x=-1.495
 const body=group(bike)
 const wheels=[-.472,.472].map(x=>{
 let g=group(bike,x,0,0)
 obj(g,new T.TorusGeometry(.342,.029,10,64),ink,0,0,0,1,1,1)
 rim(g,0,0,0,.319,cream,true);coin(g,0,0,0,.052,.072,gold)
 for(let i=0;i<12;i++)box(g,'#a4bcc7',0,0,0,.006,.634,.008,'metal',i*PI/12)
 box(g,'#ff6621',0,.255,.008,.046,.085,.015,'lit');bake(g);return g})
 const line=(x:number,y:number,a:number,b:number,c='#df4329')=>box(body,c,(x+a)/2,(y+b)/2,.049,Math.hypot(b-y,a-x),.035,.035,'solid',Math.atan2(b-y,a-x))
 line(-.47,0,-.171,.431);line(-.47,0,-.057,.019);line(-.057,.019,-.206,.55);line(-.171,.431,.261,.431);line(-.057,.019,.277,.391);line(.47,0,.203,.591,cream);line(.203,.591,.358,.616,ink)
 box(body,ink,-.206,.55,.05,.235,.065,.11);box(body,ink,.358,.616,.052,.053,.048,.304)
 rim(body,-.057,.019,.09,.086);bake(body)
 const doors=[-1,1].map(s=>{
 let b=group(root,s*1.256,0,-5.982)
 box(b,oak,-s*.628,1.527,0,1.249,3.054,.155,'desk')
 for(let x of [.092,1.161])box(b,gold,-s*x,1.51,.098,.03,2.86,.029,'metal')
 for(let y of [.12,.917,2.915])box(b,gold,-s*.628,y,.097,1.08,.042,.042,'metal')
 cog(b,-s*.627,1.967,.111,.395,20)
 if(s<0){coin(b,-s*1.146,1.238,.146,.146,.102,gold);coin(b,-s*1.146,1.257,.209,.051,.033,ink,'lit')
 box(b,ink,-s*1.146,1.202,.22,.054,.088,.012,'lit')}bake(b);return b})
 bake(p)
 const trails=Array.from({length:87},(_,i)=>glow(root,0,0,0,.091+i%7*.056,i%2?'#54efff':'#fff181',.89))
 const sky=glow(root,0,9.23,-6,7.6,'#ff9432',.47)
 const cupLight=new T.PointLight('#ffda9c',4.36,5);root.add(cupLight);cupLight.position.set(-.01,2.39,3.973);const light=new T.PointLight('#ffbc6f',6,6);root.add(light);light.position.set(0,3.17,-4.24)
 const crowd=Array.from({length:30},(_,i)=>[i%7+1,(i%5-2)*.93+.16*sin(i*6.64),i>=20?-3.48-Math.floor((i-20)/5)*1.02:-2.37+Math.floor(i/5)*1.21+.108*cos(i),.393+.079*rnd()])
 return {root,draw(f:number,add:any,place:any,cam:T.PerspectiveCamera){
 coffee.visible=f<907;bike.visible=f<907;doors.forEach((o,i)=>o.rotation.y=(i===0?1:-1)*1.493*on(f,1494,1528))
 wheels[1].rotation.z=.256*f-.000126*(f-840)**2;wheels[0].rotation.z=-.057*f
 steam.forEach((o,i)=>{o.visible=f<907;let k=((f+i*3)%39)/39;o.position.set(-.82+.046*sin(k*9+f*.051),1.091+.529*k,3.268+.031*cos(k*7));o.material.opacity=.29*sin(k*PI);o.scale.setScalar(.067+.195*k)})
 if(f>=907&&f<974){
 let k=on(f,920,974),x=-2.275+2.08*k,z=-1.692+2.44*k
 let a=add(0,x,0,z,.512,f,'fear',k*8.336,on(f,917,931),1.188)
 a.pose.turn=.61*on(f,920,932);a.pose.head!.turn=Math.atan2(cam.position.x-x,cam.position.z-z)
 reach(a,'R',[-2.771,1.045,-1.501],1-on(f,920,930));place(a)}
 const spirit=(j:number,x:number,y:number,z:number,d:number)=>{
 let g=place(add(j,x,y,z,d,f,'shock',f*.088,1,.21),0)
 g.traverse((o:any)=>{if(o.isMesh&&o.material){let m=o.material.clone();m.transparent=true;m.opacity=.72;m.depthWrite=true;m.color?.set('#5cffff');o.material=m;m.userData.spectral=true}})}
 if(f>=907&&f<1119||f>=1190&&f<1298||f>=1347&&f<1478){
 for(let [i,[j,x,z,d]] of crowd.entries()){
 if((f>=1190&&f<1298)&&(z>.12||Math.abs(x)<.82))continue
 if(f>=1347&&(Math.abs(x)<.49||i>=20))continue
 if([0,1,5,6,10,11,12,13,15,16,17,18].includes(i))continue
 let a=add(j,x,0,z,d,1000+i,'shock')
 a.pose.head!.tilt=.12*sin(i);a.pose.face.eyesY=.128;a.pose.head!.dy=.042;a.pose.lean=[.034*sin(i),-.138];place(a)
 if(f>=1347&&f<1434&&i%3===1){let u=sat((f-1347-i*.48)/65)
 if(u<.95)spirit(j,x*(1-u),u*1.42+sin(u*PI)*1.55,lerp(z,-5.9,u),d*(1-u))}}
 if(f>=974&&f<1119){let a=add(0,0,0,1.003,.506,f,'gasp');a.pose.face.eyesY=.116*on(f,987,1056);reach(a,'L',[.315,1.503,1.624],on(f,1028,1063));place(a)}
 if(f>=1190&&f<1298){
 let a=add(1,-.484,0,.666,.469,f,'fear');reach(a,'L',[-.024,1.062,1.013],on(f,1212,1256));place(a)
 let k=on(f,1204,1298);if(k>0)spirit(1,-.484+1.49*k,.132+.495*k,.584-.31*k,.461)
 }}
 trails.forEach((s,i)=>{s.visible=f>=1208&&f<1298||f>=1347&&f<1478;if(!s.visible)return
 let k=f>1415?lerp(((1415+11*i)%60)/60,1,on(f,1415,1461+i%14)):((f+11*i)%60)/60,a=i*2.4+k*7,r=(1-k)*1.7
 if(f<1298){r=.54*k;s.position.set(-.49+1.49*on(f,1204,1298)+r*sin(a),.56+1.73*k,.55+r*cos(a))}
 else s.position.set(-.11+r*sin(a),1.256+1.86*sin(PI*k)+r*cos(a),1-6.706*k)
 s.material.opacity=sin(k*PI)*.9})
 if(f>=1478){let k=on(f,1493,1530),a=add(0,-.546-k*.61,0,-5.343,.505,f,'gasp')
 reach(a,'L',[-.142-.68*k,1.268,-5.664],1-on(f,1508,1529));place(a)}
 }}
}
export function archive(scene:T.Scene){
 const root=group(scene),p=group(root)
 box(p,night,0,5.5,-.459,24,20,.37,'wood')
 box(p,'#275173',0,-1.68,3,25,.32,21,'road')
 const empty=[1.68,1.975]
 for(let side of [0,1,-1]){
 let panel=group(p,side*8.65,0,side===0?0:8,-side*PI/2)
 if(side)box(panel,night,0,5.5,-.459,18,20,.37,'wood')
 for(let j=-1;j<=7;j++){
 let y=1.975+j*1.92
 box(panel,oak,0,y-.928,-.102,17.18,.123,.53,'wood')
 box(panel,gold,0,y-.874,.15,17.17,.036,.04,'metal')
 for(let i=-5;i<=5;i++){
 let x=i*1.68
 box(panel,'#a85f2a',x+.837,y,-.13,.104,1.91,.236,'wood')
 box(panel,gold,x+.837,y,-.005,.022,1.86,.034,'metal')
 rim(panel,x,y+.758,-.036,.128)
 if(!side&&j===0&&i===1){coin(panel,x,y,-.117,.682,.162,'#071f34','lit');rim(panel,x,y,-.029,.683,'#65452d')
 for(let t=0;t<12;t++)orb(panel,'#916639',x+.65*sin(t*PI/6),y+.65*cos(t*PI/6),.012,.031);continue}
 if(!side&&j===0&&i===0){
 clock(panel,x,y,-.137,.73,1);coin(panel,x,y,.057,.57,.026,'#114767','lit');rim(panel,x,y,.089,.562,gold,true)
 }else {
 coin(panel,x,y,-.144,.73,.188,oak);coin(panel,x,y,-.028,.659,.065,'#ffffff','dial'+Math.abs(i+j+side)%3);rim(panel,x,y,.009,.708)
 rim(panel,x,y,.014,.643,gold,true)
 for(let h of [0,1]){let a=group(panel,x,y,.017);a.rotation.z=i*.96+j*.715+2.23*h;box(a,ink,0,.148,.012*h,.031,.393+h*.116,.014,'lit')}
 if(Math.abs(i)<=3&&j<4)coin(panel,x,y,.056,.318,.012,'#12435d','lit')
 }
 }
 }}
 for(let x of [-6.55,6.55])for(let z of [1,4.5,8,11.5]){
 cyl(p,oak,x,5,z,.44,16,.44,'wood');for(let i=0;i<8;i++)cyl(p,gold,x,1.07+1.92*i,z,.67,.176,.67,'metal')
 for(let i=0;i<3;i++){let y=1.465+3.84*i;orb(p,warm,x*.94,y,z,.351,.44,.351,'lit');glow(root,x*.94,y,z,2,'#ffb947',.86)}
 }
 for(let i=0;i<75;i++)glow(root,rnd()*12-6,rnd()*8,rnd()*6,.036+rnd()*.133,'#ffcc76',.8)
 bake(p)
 const lamps=[[-2,3,1.8],[2,2.4,1.5],[0,7,3.2]].map(([x,y,z],i)=>{let l=new T.PointLight(i===0?'#46ccff':'#ffaf49',6,9);root.add(l);l.position.set(x,y,z);return l})
 const foot=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:'#142532',transparent:true,opacity:.51}))
 root.add(foot);foot.position.set(0,1.49,.107);foot.scale.set(.238,.023,1)
 const glow1=glow(root,0,1.96,.12,1.57,'#54e8ff',.41)
 return {root,draw(f:number,add:any,place:any){
 for(let j=-1;j<4;j++)for(let i=-3;i<=3;i++){
 if(j===0&&(i===1||i===0)||f>=1602&&(Math.abs(i)>1||Math.abs(j)>1))continue
 const a=add((j+12+i)%7+1,i*1.68+.072*sin(f*.079+i),1.746+1.92*j,.132,.134,f,'fear',f*.082+i+j,1,1.33)
 place(a,0)}
 const a=add(1,.166*sin((f-1580)*.046),1.486,.191,.252,f,'fear',f*.097,1,1.57)
 a.pose.footL.p[0]+=.074;a.pose.footR.p[0]-=.074;a.pose.head!.tilt=.106*sin(f*.094)
 foot.position.x=a.x;place(a,0);glow1.material.opacity=.31+.123*sin(f*.107)
 }}
}


