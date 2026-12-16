import {Vector3,Box3} from 'three'
import {inicio,fin,vuelo} from './vuelo'
const obstacles=[
 [-8,-2,-2.55,8,4,2.55], // casco y bordas
 [-8,1,-2.65,8,14.2,2.65], // velas, mástil y obenques
 [7,1.2,-1,12.65,6.5,1], // bauprés
 [7,4,-1,12,9,1], // estay
 [-5.3,-1,-5.25,5.3,2.25,5.25], // ambos cajones
 [11,-1,-7.8,17.4,2.95,-1.25] // muelle
].map(([a,b,c,d,e,f])=>new Box3(new Vector3(a,b,c),new Vector3(d,e,f)))
let gap=Infinity,step=0,turn=0,bank=0
for(let f=inicio;f<=fin;f++){
 const v=vuelo(f),prev=vuelo(f-1)
 for(const b of obstacles) gap=Math.min(gap,b.distanceToPoint(v.pos))
 step=Math.max(step,v.pos.distanceTo(prev.pos))
 turn=Math.max(turn,v.target.clone().sub(v.pos).angleTo(prev.target.clone().sub(prev.pos))*180/Math.PI)
 bank=Math.max(bank,Math.abs(v.roll))
}
const run=(name:string,x:number,ok:boolean)=>{console.log(ok?'PASS':'FAIL',name,x.toFixed(3));if(!ok)process.exitCode=1}
run('Regla 1 | frames continuos',fin-inicio+1,fin-inicio>=240)
run('Descenso m',vuelo(inicio).pos.y-vuelo(489).pos.y,vuelo(inicio).pos.y-vuelo(489).pos.y>15)
run('Distancia mínima a cajas de seguridad en m',gap,gap>.45)
run('Movimiento máximo m/f',step,step<.29)
run('Giro óptico máximo grados/f',turn,turn<2)
run('Inclinación máxima grados',bank,bank<=12)
run('Cámara al llegar a tejados, z',vuelo(520).pos.z,vuelo(520).pos.z < -5.5)
