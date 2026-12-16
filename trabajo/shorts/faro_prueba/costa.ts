import * as T from 'three'
export function roca(random:()=>number){
 const N=6+Math.floor(random()*3),g=new T.BufferGeometry(),pts:number[]=[],cols:number[]=[],uv:number[]=[],idx:number[]=[]
 let tx=random()*.34-.17,tz=random()*.41-.205
 const ring=Array.from({length:N},(_,i)=>{let a=6.28318*(i+random()*.33)/N;return [Math.sin(a)*(.8+.43*random()),Math.cos(a)*(.82+.4*random()),random()*.17]})
 const layers=[[-1,.96,.55],[-.54,1.08,.68],[-.09,1.01,.75],[.06,1,.92],[.36,.94,.91],[.39,.92,.71],[.46,1.04,.9],[.69,.98,.97],[.745,.935,.78],[.76,.96,1],[.9,.87,1.12],[.94,.72,1.18]]
 for(let j=0;j<layers.length;j++){
 let [y,s,m]=layers[j]
 for(let i=0;i<=N;i++){
 let [x,z,k]=ring[i%N],d=s*(.947+.103*(i==N?0:random()))
 if(i===N)pts.push(...pts.slice(-3*N,-3*N+3))
 else pts.push(d*x+tx*y,y-k*.61+.067*x-.097*z+random()*.017,d*z+tz*y)
 let c=m*(.85+random()*.22)
 cols.push(c,c,c);uv.push(i/N*2,y)
 let a=(N+1)*j+i;if(j&&i)idx.push(a-N-2,a-N-1,a,a-N-2,a,a-1)
 }}
 let last=(layers.length-1)*(N+1)
 for(let i=1;i<N-1;i++)idx.push(last,last+i,last+i+1)
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 return g
}
