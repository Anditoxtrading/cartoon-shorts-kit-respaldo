import {CatmullRomCurve3,Vector3} from 'three'
export const inicio=299,fin=552
const path=(a:number[][])=>new CatmullRomCurve3(a.map(([x,y,z])=>new Vector3(x,y,z)),false,'centripetal')
const pos=path([[-3,20,6],[1.2,15,6.6],[6.8,10.3,6.4],[12,6.8,5],[14.4,4.8,2.2],[14.25,4.28,-.58],[11,4.02,-3.6],[6.5,3.45,-6.3],[2.5,4.1,-7.4]])
const look=path([[0,5,0],[1,5.7,0],[1.5,4.8,0],[2.7,3,0],[4,2,0],[3,1.8,-1],[1,2,-4],[-6,4.5,-8],[-15,6.5,-11]])
export function vuelo(f:number){
 const t=Math.max(0,Math.min(1,(f-inicio)/(fin-inicio)))
 const roll=-8*Math.sin(Math.PI*t*2)*Math.sin(Math.PI*t)
 return {pos:pos.getPoint(t),target:look.getPoint(t),roll,fov:87.7}
}

