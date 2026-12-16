import * as T from 'three'
import {group,box,orb,cyl,PI,bake,sin,cos} from './taller'
export const deck=4.8
const dark='#292b37',oak='#a85323',gold='#e69b38',iron='#405468'
export function lift(scene:T.Scene){
 let frame=group(scene),car=group(scene,0,deck,0)
 for(let s of [-1,1]){
 let x=s*1.32
 box(frame,oak,x,5.45,0,10.9,.24,.32,'wood',PI/2)
 box(frame,iron,x-s*.142,5.43,0,.06,10.8,.19)
 for(let i=0;i<69;i++)box(frame,'#84909a',x-s*.19,.27+i*.15,0,.078,.093,.14,'solid',s*.2)
 for(let y of [.3,2.1,4,5.9,7.8,9.7,10.7]){
 box(frame,dark,x,y,0,.294,.18,.37)
 for(let a of [-1,1])orb(frame,gold,x+.084*a,y,.19,.05)
 }
 box(frame,iron,x,.17,0,.65,.34,2.7)
 for(let a of [-1,1])box(frame,oak,x,1.04,a*.64,.19,1.97,.17,'wood',0,-a*.56)
 box(car,oak,s*1.01,1.15,0,2.38,.14,.17,'wood',PI/2)
 for(let y of [.13,2.18]){
 box(car,dark,s*1.01,y,0,.2,.26,.22)
 for(let h of [-.072,.072])orb(car,gold,s*1.01,y+h,.12,.048)
 }
 box(car,oak,s*.82,2.045,0,.53,.116,.15,'wood',s*PI/4)
 for(let z of [-.87,.87]){
 box(car,dark,s*.94,-.122,z,.15,.26,.12)
 orb(car,gold,s*.94,-.13,z*1.075,.067)
 }
 }
 for(let j=0;j<9;j++)box(car,['#d68134','#bd6225','#e19245'][j%3],0,-.055,(j-4)*.2,2.22,.11,.196,'wood')
 for(let z of [-.83,.83]){
 box(car,'#8b3c1d',0,-.186,z,2.23,.155,.14,'wood')
 box(car,gold,0,-.103,z*1.09,2.22,.025,.02)
 }
 box(car,oak,0,2.26,0,2.18,.16,.18,'wood')
 box(car,iron,0,2.36,0,.42,.27,.25)
 for(let j=0;j<19;j++){
 let x=(j-9)*.109
 box(car,dark,x,2.44-.13*x*x,0,.117,.057,.14,'solid',-.26*x)
 }
 for(let s of [-1,1]){
 box(car,iron,s*.98,2.31,0,.29,.077,.124,'solid',s*.14)
 orb(car,gold,s*.97,2.31,.093,.075)
 }
 box(frame,oak,0,10.78,0,3.1,.32,.41,'wood')
 cyl(frame,dark,0,10.47,0,.73,.2,.73,'solid',PI/2)
 cyl(frame,gold,0,10.47,.11,.54,.05,.54,'solid',PI/2)
 cyl(frame,iron,0,10.47,.15,.17,.07,.17,'solid',PI/2)
 const ring=new T.Mesh(new T.TorusGeometry(.123,.033,12,40),new T.MeshStandardMaterial({color:gold}))
 ring.position.y=2.57;ring.castShadow=true
 bake(car);car.add(ring)
 for(let j=0;j<3;j++){
 let pts=[];for(let i=0;i<=360;i++){
 let a=i*.58+j*2*PI/3;pts.push(new T.Vector3(.022*cos(a),deck+2.68+i*(10.47-deck-2.68)/360,.022*sin(a)))
 }
 let line=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),360,.025,7,false),new T.MeshLambertMaterial({color:['#cf914a','#a9642e','#f3b967'][j]}))
 scene.add(line);line.castShadow=true
 }
 bake(frame);return car
}
