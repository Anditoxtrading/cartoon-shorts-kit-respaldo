import * as T from 'three'
import {group,box,cyl,orb,cone,glow,PI,cos,sin,bake,rnd,mats,canvas} from './taller'
const iron='#195052',brass='#e2a342',deep='#183445',red='#b9293c',cream='#ffeac1'
export function palace(scene:T.Scene){
 const hall=group(scene), panes=group(scene)
 const tile=canvas(512,(c,n)=>{
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
 let x=i*64,y=j*64;c.fillStyle='#696c6f';c.fillRect(x,y,64,64)
 c.fillStyle=(i+j)%2?'#d8c5a4':'#ede0c6';c.fillRect(x+1,y+1,63,63)
 c.fillStyle='#4c8484';c.beginPath();c.moveTo(x,y+8);c.lineTo(x+8,y);c.lineTo(x,y-8);c.lineTo(x-8,y);c.fill()
 }
 });tile.repeat.set(6,9);mats.tile=new T.MeshLambertMaterial({map:tile})
 box(hall,'#ffffff',0,-.1,0,26,.2,38,'tile')
 for(let x of [-6,0,6]){
 box(hall,red,x,.009,0,2.85,.015,37,'lime')
 for(let s of [-1,1])for(let k of [1.25,1.34])box(hall,brass,x+k*s,.02,0,.032,.008,37)
 }
 function lamp(x:number,y:number,z:number){
 cyl(hall,iron,x,y+.85,z,.035,1.5)
 orb(hall,'#fff2ac',x,y,z,.36,.52,.36,'lit')
 cone(hall,brass,x,y+.25,z,.48,.22)
 orb(hall,brass,x,y-.29,z,.13);glow(scene,x,y,z,1.9,'#ffb02b',.5)
 }
 for(let i=-4;i<=4;i++){
 let z=i*4
 for(let s of [-1,1]){
 let x=7*s
 cyl(hall,iron,x,5,z,.38,10)
 for(let [y,w,h] of [[.45,.75,.9],[1,.6,.18],[3.95,.56,.24],[4.25,.85,.29],[9.5,.59,.2],[9.84,.77,.28]])cyl(hall,brass,x,y,z,w,h)
 if(i<4){
 box(hall,iron,9*s,4.1,z+2,4.5,.36,4)
 for(let h of [4.43,5.32])box(hall,brass,6.87*s,h,z+2,.11,.09,4)
 for(let j=0;j<16;j++)cyl(hall,deep,6.87*s,4.87,z+j*.25,.045,.88)
 for(let j=0;j<24;j++){
 let v=(j+.5)/24,x1=6.79*s,y=4.22-.69*sin(v*PI)
 box(hall,red,x1,(4.27+y)/2,z+v*4,.11,4.3-y,.171)
 box(hall,brass,x1,y,z+v*4,.12,.07,.171)
 }
 lamp(s*5.8,8.65,z)
 }
 }
 for(let j=0;j<32;j++){
 let a=(j+.5)*PI/32
 for(let r of [6.54,7])box(hall,iron,r*cos(a),10+r*sin(a),z,.11,r*.1,.18,'solid',a)
 box(hall,brass,6.77*cos(a),10+6.77*sin(a),z,.53,.055,.07,'solid',a)
 }
 }
 for(let j=0;j<=32;j++){
 let a=j*PI/32
 box(hall,iron,7*cos(a),10+7*sin(a),0,.075,.07,36,'solid',a)
 }
 for(let side of [-1,1])for(let end of [true,false]){
 const wall=group(hall,end?0:11*side,0,end?18*side:0,end?side<0?0:PI:side*PI/-2)
 const light=group(panes,wall.position.x,0,wall.position.z,wall.rotation.y)
 let n=end?5:9
 box(wall,'#976743',0,1,-.22,4*n+2,2,.4,'wood')
 for(let j=-n;j<=n;j++){
 let x=j*2
 box(wall,iron,x,8,0,.13,15,.17)
 for(let k=1;k<8;k++){
 box(wall,iron,x,k*2,0,2,.09,.15)
 box(light,k<3?'#99baca':k<5?'#abd6e8':'#cceefa',x+1,k*2+1,-.15,2,2,.02,'lit')
 }
 }
 if(end){
 box(wall,deep,0,4.15,.1,22,.5,.55)
 for(let x of [-8,-4,0,4,8]){
 box(wall,iron,x,7,.3,.46,14,.4)
 for(let h of [1,4.4,10])box(wall,brass,x,h,.31,.62,.25,.5)
 }
 for(let j=-4;j<=4;j++){
 const x=j*2.3
 box(wall,'#74382a',x,1.44,.44,2,2.88,.22,'wood')
 box(wall,cream,x,2.73,.62,2.16,.28,.27)
 box(wall,iron,x,1.56,.6,1.62,1.75,.13)
 }
 }
 }
 for(let z of [-12,-7,7,12]){
 for(let j=0;j<48;j++){
 let x=-7+(j+.5)*14/48,y=9.9-2.3*cos(x*PI/14)
 box(hall,deep,x,y,z,.33,.028,.03,'solid',.5*sin(x*PI/14))
 if(j%2===0)cone(hall,[red,brass,'#22769d',cream][(j/2)%4],x,y-.35,z,.46,.7,.04).rotation.z=PI
 }
 }
 for(let x of [-4.4,4.4])for(let z of [-12,-8,-4,4,8,12]){
 cyl(hall,'#a5512d',x,.42,z,.8,.84)
 cyl(hall,brass,x,.78,z,.88,.09)
 for(let j=0;j<18;j++)orb(hall,['#367550','#246452','#689947'][j%3],x+.35*cos(j),1.4+.42*rnd(),z+.35*sin(j),.26,1+rnd(),.2).rotation.z=cos(j)*.85
 }
 bake(hall);bake(panes,false)
}
