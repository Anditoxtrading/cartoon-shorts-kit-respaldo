export const {sin,cos,PI}=Math

export const sat=(v:number)=>Math.max(0,Math.min(1,v))
export const on=(f:number,a:number,b:number)=>{let k=sat((f-a)/(b-a));return k*k*(3-2*k)}
export const lerp=(a:number,b:number,k:number)=>a+(b-a)*k
export function path(f:number,keys:number[][]){
 let i=0;while(i<keys.length-2&&keys[i+1][0]<f)i++
 let b=keys[i],c=keys[i+1],a=keys[Math.max(i-1,0)],d=keys[Math.min(i+2,keys.length-1)]
 let w=c[0]-b[0],t=sat((f-b[0])/w)
 return b.slice(1).map((u,j)=>{
 j++;let l=(c[j]-a[j])/(c[0]-a[0]),r=(d[j]-b[j])/(d[0]-b[0])
 if((b[j]-a[j])*(c[j]-b[j])<=0&&i)l=0
 if((c[j]-b[j])*(d[j]-c[j])<=0&&i+2<keys.length)r=0
 return lerp(u,c[j],t*t*(3-2*t))+w*t*(1-t)*((1-t)*l-t*r)})
}
