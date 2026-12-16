import * as T from 'three'
import {path,view,shot,glide,orbit,turn,stair,daylight,scholar,keeper,roof,on,lerp,sat,PI,cos,sin} from './vuelo'
import {birds} from './aves'
import {cat} from './gato'
import {cast} from './personas'
export function mount(o:any){
 const {scene,cam,box,group,cyl,beam,wood,iron,tower,hut,glow,tar,taper,lime}=o
 const flock=birds(scene),people=cast(scene,cam),pussy=cat(hut)
 const brass='#eb9835',pine='#ab5527',edge='#5b2c1d',rope='#ffda8e'
 // Bastidores separados de la óptica. El peldaño superior comparte posición con las manos.
 const racks=[]
 for(let j=0;j<12;j++){
 let a=.16+j*PI/6,q=group(scene);q.rotation.y=a
 let panel=group(q,0,25.49,2.16)
 for(let s of [-1,1]){
 box(panel,pine,s*.454,-2.36,0,.079,4.99,.105)
 box(panel,edge,s*.454,-2.36,-.046,.096,4.99,.036)
 for(let n of [0,5,10])box(panel,brass,s*.454,-.46*n,0,.105,.123,.127)
 beam(q,rope,[s*.45,25.5,2.18],[s*.34,25.45,1.99],.034)
 }
 for(let n=0;n<11;n++){
 box(panel,'#d48c46',0,-.46*n,0,.91,.082,.109)
 box(panel,'#814319',0,-.46*n-.037,.049,.89,.017,.018)}
 racks.push(q)
 }
 const stairway=group(scene,0,11.035,0)
 for(let n=0;n<=10;n++){
 let y=1.95-.195*n,z=2.84+.298*n
 box(stairway,wood,0,y-.046,z,1.88,.092,.299)
 box(stairway,pine,0,y-.009,z+.145,1.9,.06,.02)
 if(n%2===0)for(let s of [-1,1])box(stairway,wood,.94*s,y/2+.39,z,.077,y+.8,.077)
 }
 for(let s of [-1,1]){
 beam(stairway,edge,[s*.94,2.77,2.84],[s*.94,.82,5.82],.068)
 beam(stairway,wood,[s*.86,1.85,2.84],[s*.86,-.1,5.82],.11)}
 box(stairway,wood,0,1.89,2.5,1.85,.12,.46);box(stairway,tar,0,3.16,2.21,1.48,2.48,.27)
 box(stairway,wood,0,3.1,2.38,1.17,2.17,.075);box(stairway,'!#ffac44',0,3.51,2.43,.68,.8,.02)
 for(let a of [-1,0,1])box(stairway,edge,a*.32,3.51,2.46,.04,.88,.036)
 const letter=group(scene,.38,25.47,2.175)
 box(letter,'#ffe7b7',0,0,0,.75,.522,.022)
 for(let s of [-1,1])beam(letter,edge,[s*.36,.24,.014],[0,-.035,.014],.008)
 cyl(letter,'#b71f16',0,-.035,.035,.078,.038).rotation.x=PI/2
 const porch=group(scene)
 for(let a of [.58,.775,.96]){
 let g=group(porch);g.rotation.y=a;box(g,tar,0,23.07,1.535,.42,.21,.31);box(g,lime,0,23.176,1.55,.419,.045,.27)}
 const sail=group(scene,-24,0,-2)
 for(let j=0;j<3;j++)box(sail,wood,0,.35+j*.41,0,5.7+j*.48,.54,2+j*.23)
 box(sail,edge,0,1.51,0,7,.17,2.62)
 cyl(sail,wood,0,5,0,.096,9.31)
 for(let s of [-1,1]){
 const shape=new T.Shape();shape.moveTo(.18*s,2.29);shape.lineTo(3.1*s,2.31);shape.lineTo(.18*s,s<0?8.91:7.17);shape.closePath()
 const cloth=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:'#ffda91',side:T.DoubleSide}));sail.add(cloth)
 beam(sail,rope,[0,9.28,0],[s*3.38,1.53,0],.038)}
 glow(sail,0,9.41,0,3,'#ffda88',1.17);sail.scale.setScalar(1.35)
 const starlight=new T.BufferGeometry(),stars=[]
 for(let j=0;j<2250;j++){let a=j*2.4,h=.041+.95*((j*.7317)%1);stars.push(350*sin(a)*Math.sqrt(1-h*h),350*h,350*cos(a)*Math.sqrt(1-h*h))}
 starlight.setAttribute('position',new T.Float32BufferAttribute(stars,3))
 const field=new T.Points(starlight,new T.PointsMaterial({color:'#fffde4',size:1.81,transparent:true,depthWrite:false,fog:false,sizeAttenuation:false}))
 scene.add(field)
 const moon=new T.Mesh(new T.SphereGeometry(9,36,18),new T.MeshBasicMaterial({color:'#fff4dd',fog:false}));moon.position.set(-106,72,-245);scene.add(moon)
 const halo=glow(scene,-106,72,-243,72,'#87c5ff',.59);halo.material.fog=false
 const pathLight=new T.PointLight('#ffae57',6,5);scene.add(pathLight)
 const batch=()=>{}
 return function act(f:number,port=-1){
 let {i,k}=shot(f)
 let day=daylight(f)
 const fa=f%127;let blink=on(fa,39,41)-on(fa,41,44)
 people.clear();flock.begin();pussy(f,355,495,453)
 stairway.visible=i===11;letter.visible=i===4&&f<578;letter.rotation.z=.22*sin(f*.071);letter.position.y=25.4+.035*sin(.071*f)-1.5*on(f,552,577)
 porch.visible=true
 field.material.opacity=.79*(1-day);moon.scale.setScalar(1-day+.0001);halo.material.opacity=.77*(1-day)
 sail.position.set(-22+.002*f,.16*sin(f*.081),8.1+1.3*sin(.006*f));sail.rotation.y=1.26;sail.rotation.z=.072*sin(f*.064)
 pathLight.position.set(.2,26.27,3.43);pathLight.intensity=(1-day)*4.7+1.24
 let active=i===0||i>=8
 for(let j=0;j<12;j++){
 let r=racks[j];r.visible=active
 let a=i===0?(j==0?.14+.86*on(f,5,72):0):j===0?.15+.85*on(f,1346,1397):on(f,1379+j*4,1410+j*4)
 if(a<.002)r.visible=false
 r.children[0].scale.y=Math.max(.005,a)
 r.children[0].rotation.x=-.04-.085*sin(f*.14+j)*a*(1-a)
 }
 let phase=f*1.06,flap=sin(phase)
 if(i==0||i==8)people.actor(f,0,scholar,'place',k,day)
 if(i==1)people.actor(f,1,keeper,'mock',k,day)
 if(i==2){
 let [x,y,z]=glide(f)
 let [x1,y1,z1]=glide(f+1)
 flock.main(f,x,y+.056*flap,z,PI/2+.22*sin(k*6),phase*.64,1.17,Math.atan2(y1-y,z-z1)*.54,.28*sin(7*k),0,blink)
 for(let j=0;j<61;j++){
 let dir=j%2?1:-1,l=j%7,h=Math.floor(j/7)
 let xx=x+dir*(1.18+.83*l+h*.32)+.32*sin(tau(j)+k*6)
 let yy=y+.22+.65*h+.68*sin(.043*f+j*.53)
 let zz=z-.41*l-h*1.57+1.84*cos(.027*f+j*3.5)
 if(zz<8&&yy<20){xx+=dir*(8-zz)*.76;yy+=Math.min(4,(8-zz)*.91)}
 flock.small(xx,yy,zz,PI/2+.15*sin(f*.049+j),f*.69+j,1.1-.24*sin(j),.12*sin(j+f*.09))
 }}
 if(i==3){
 const land=on(f,355,387),up=on(f,455,490)
 let p=roof(.04+up*2,4.836+(1-land)*1.35+up*1.75,1.24+.66*(1-land)+up*.78)
 flock.main(f,p[0],p[1],p[2],-.22-.31*land+.67*up,phase,1.04,-.2*land+.76*up,0,on(f,382,391)-on(f,451,458),on(f,391,405)-on(f,439,446))
 for(let j=0;j<5;j++){
 let [x,y,z]=roof(-.81-.36*j,4.78-(.81+.36*j)*.67,.11+.73*(j%3));flock.small(x,y,z,.41*j,j,.86,0,1)}}
 if(i==4||i==5||i==7){
 people.actor(f,0,scholar,i==4?'inspect':i==5?'pass':'clue',k,day)}
 if(i===4){
 for(let j=0;j<19;j++){
 let a=.061*f+j*2.4;flock.small(...turn(a,5+.47*sin(j*4),27.9+.49*cos(j)),a,phase+j,.81,.23)}}
 if(i===5){
 let a=path(f,[[659,-3.61],[706,.085],[772,PI*2+.125],[839,PI*4+.12],[870,PI*6+.12],[899,PI*8+.11],[913,PI*9]])[0]
 let [x,y,z]=turn(a,2.75,25.97+.124*sin(a*1.5)+.033*sin(phase))
 flock.main(f,x,y,z,a,phase*.6,.98+.17*k,0,.21,0,blink)
 }
 if(i===6){
 let [a,y,r]=orbit(f),t=on(f,1084,1136)
 let [x,yy,z]=turn(a,r,y+.035*sin(phase))
 flock.main(f,x,yy,z,a,phase*.61-14*on(f,1084,1144),1.45,-.61*t,.38-.73*t,0,t)
 for(let j=0;j<145;j++){
 let angle=a+.86+(j*.683)%5.09+.125*sin(j+f*.047),d=3.42+(j%5)*.69
 let h=25.26+.49*sin(angle*2+j)+1.85*sin(j*42)
 flock.small(...turn(angle,d,h),angle,phase*.62+j,.7+(j%5)*.051,.42*sin(j+1.9),0)}
 }
 if(i===7){
 let a=.56,r=2.03,h=25.708
 let [x,y,z]=turn(a,r,h)
 flock.main(f,x,y,z,.26,phase,1,.061*sin(f*.11),0,1,blink)
 for(let j=-4;j<=5;j++){if(!j||j==-2)continue;let theta=a+j*.307;flock.small(...turn(theta,2.032,25.66),theta-.8,phase+j,.89,0,1)}
 for(let a of [.58,.78,.98])flock.small(...turn(a,1.651,23.348),a-.59,a,.74,0,1)
 }

 if(i===9||i===10||i===11){
 const a=on(f,1474,1508),flight=on(f,1755,1797)
 const [x,y,z]=turn(.16,2.26,25.49-5*.46+.28)
 flock.main(f,x-(1-a)*.83+flight*5,y+(1-a)*.64+flight*5.45,z+.23*(1-a)+flight*7,.18-.36*flight,phase*.68,1.03,.08+.29*flight,0,on(f,1506,1514)-on(f,1751,1756),blink)
 for(let j=0;j<12;j++)for(let level=0;level<11;level++)for(let slot=0;slot<3;slot++){
 let n=j*33+level*3+slot
 if(j==0&&level==5)continue
 let a=.16+j*PI/6,r=2.21+.46*level*.04,offset=(slot-1)*.269
 const start=1500+(n*73%183),done=start+31+(n*5%14)
 if(start>f)continue
 let e=1-on(f,start,done),q=on(f,1750+n%27,1825+n%38)
 let dist=r+e*(5+(n%7)*.45)+q*(11+n%23)
 let theta=a+e*.38+q*.42
 let x=sin(theta)*dist+cos(theta)*offset,z=cos(theta)*dist-sin(theta)*offset
 let y=25.49-.46*level+.185+e*(n%9-3.75)+q*(5+n%17)
 if(i===11&&q>.82)continue
 if(Math.hypot(cam.position.x-x,cam.position.z-z,cam.position.y-y)<.48)continue
 flock.small(x,y,z,theta+1.57*e-1.57*q+sin(n*7.7)*.27,f*.68+n,.623+.05*cos(n*39),e*.13,on(f,done-4,done+3)-on(f,1745+n%27,1752+n%27),q*.44)
 }
 if(i==10)for(let j=0;j<540;j++){
 let a=j*2.4+f*.014,h=23.15+2.3*sin(5*a+j)+sin(j)*3.7+on(f,1750,1791)*3
 let r=6.5+15*((j*.8731)%1)
 let pos=turn(a,r,h)
 let fade=on(f,1614,1680)*on(Math.hypot(cam.position.x-pos[0],cam.position.z-pos[2]),3.6,6.8)
 if(fade>.001)flock.small(...pos,a,phase*.56+j,.72*fade,.25*sin(j))
 }
 }
 if(i===11){
 let n=stair(f)
 people.actor(f,1,[0,13.026-n*.195,2.84+.298*n],'steps',k,day,n)
 for(let j=0;j<38;j++){
 let a=j*2.4+f*.034
 flock.small(...turn(a,7+j%4,14.54+sin(j)*1.59+3*k),a,phase+j,.79,.12)}
 }
 if(port>=0){
  const right=port===1||port===2||port===4
  flock.main(19,right?.69:-.035,25.425,2.38,right?-2.79:-.19,1.12,port===4?1.47:1.24,.085,.05,.44,0)
 }
 flock.end()
 }
}
function tau(j:number){return j*2.389}






