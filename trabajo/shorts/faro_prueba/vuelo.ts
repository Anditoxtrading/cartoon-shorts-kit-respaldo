export const keeper:[number,number,number]=[-.79,11.05,7.47]
export const on=(f:number,a:number,b:number)=>{let k=Math.max(0,Math.min(1,(f-a)/(b-a)));return k*k*(3-2*k)}
// frame, camera, focus, vertical field, bank
const keys=[
[0,-7.8,1.18,49,0,8,0,72,0],
[35,-5.77,1.55,37,-.7,9,1,76,-3],
[69,-2.52,4.36,23,-.43,11.9,4,78,-2],
[98,-.82,10.83,14,-.73,13.11,7.15,78,1],
[125,-.56,12.25,10.34,-.71,12.26,7.47,71,0],
[143,-.46,12.32,9.55,-.9,12.37,7.48,76,0],
[158,-.17,12.63,9.07,-.76,12.94,7.12,77,1],
[174,.38,14.36,8.07,0,19.35,1.24,79,3],
[203,1.76,21.65,6.1,0,24.47,.38,77,4],
[226,3.08,25.56,4.42,0,25.76,0,71,1],
[248,4.66,26.71,3.37,0,25.96,0,71,-2],
[267,7.83,28.37,3.56,0,25.4,0,72,-4],
[305,24.55,29.35,14.53,0,14.25,0,71,-2],
[345,35.35,23.86,33.56,0,12.42,0,63,0],
[359,36.25,23.28,35.25,0,12.27,0,62,0]]
function raw(f:number){
 let i=0;while(i<keys.length-2&&keys[i+1][0]<f)i++
 const a=keys[i],b=keys[i+1],pre=keys[Math.max(0,i-1)],post=keys[Math.min(keys.length-1,i+2)],h=b[0]-a[0],t=(f-a[0])/h
 return a.slice(1).map((_,j)=>{j++;let d=(b[j]-a[j])/h,l=(b[j]-pre[j])/(b[0]-pre[0]),r=(post[j]-a[j])/(post[0]-a[0])
 if((a[j]-pre[j])*d<=0&&i>0)l=0;if((post[j]-b[j])*d<=0&&i<keys.length-2)r=0
 return a[j]+(b[j]-a[j])*t*t*(3-2*t)+h*t*(1-t)*((1-t)*l-t*r)})}
export function view(f:number){
 const data=raw(f)
 let X=0,Y=0,Z=0
 for(let j=-10;j<=10;j++){
 const [x,y,z,a,b,c]=raw(Math.max(0,Math.min(359,f+j)))
 const s=Math.exp(-.5*j*j/25)/Math.hypot(a-x,b-y,c-z)
 X+=s*(a-x);Y+=s*(b-y);Z+=s*(c-z)
 }
 data[3]=data[0]+X;data[4]=data[1]+Y;data[5]=data[2]+Z;return data
}
