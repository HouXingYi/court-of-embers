import * as T from './three.module.js'
import {Mason,seeded} from './masonry.js'

const turn=2*Math.PI
const {sin,cos,floor,abs,max,min}=Math
const {lerp,clamp,smoothstep}=T.MathUtils
const gen=seeded(8855)
const grid=Float32Array.from({length:65536},()=>gen()*2-1)
function field(x,y){
 const i=floor(x),j=floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy)
 const a=(i+j*256)&65535
 return lerp(lerp(grid[a],grid[a+1&65535],u),lerp(grid[a+256&65535],grid[a+257&65535],u),v)
}
function ridge(x,z,phase){
 let value=0,amplitude=.62,weight=1
 for(let k=0;k<6;k++){
   let r=1-abs(field(x+phase,z-phase))
   r=r*r*weight
   value+=amplitude*r
   weight=clamp(1.7*r,.16,1)
   const prev=x;x=1.74*x-1.05*z;z=1.05*prev+1.74*z
   amplitude*=.54
 }
 return value
}
// Broken, overlapping ranges seen across several kilometres of water. Valley floors
// are submerged and the leeward faces are shallower than the seaward escarpments.
export function mountains(scene){
 const stone=new T.Color(0x525363),ice=new T.Color(0xc7d0d4)
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 mat.userData.rock=true
 for(let layer=0;layer<3;layer++){
   const radius=[1280,1970,3030][layer]
   const scale=[310,500,780][layer]
   const count=[860,1000,1096][layer]
   const rows=[29,27,25][layer]
   const g=new Mason()
   for(let i=0;i<count;i++){
     const a=turn*i/count
     const h=radius*(1+.082*sin(a*5+layer)+.046*sin(a*11+layer*5))
     const gap=smoothstep(sin(3*a+.75*layer+1.6)+.57*cos(7*a),-1.16,1.03)
     for(let j=0;j<rows;j++){
       const t=j/(rows-1)
       const r=h+scale*1.85*(t-.45)
       const x=r*cos(a),z=r*sin(a)
       const k=x/scale,l=z/scale
       const warp=field(k*2.74,l*2.74)*.095
       const v=ridge(k*1.18+warp*.38,l*1.18+warp*.38,layer*11)
       const core=1-smoothstep(abs(t-.55+warp),.016,.44)
       const altitude=(.34+v*.50+field(k*1.32,l*1.32)*.11)*core
       const y=-132+altitude*scale*(.48+gap*.72)+field(k*14,l*14)*scale*.023
       const snow=smoothstep((y+59)/scale+field(k*19,l*19)*.14,.61,.91)
       const c=stone.clone().lerp(ice,snow*.35).multiplyScalar(.7+.51*v)
       g.v(x,y,z,c)
       const n=i*rows+j,m=((i+1)%count)*rows+j
       if(j)g.face(n-1,n,m,m-1)
     }
   }
   const mesh=g.build(scene,mat)
   mesh.name='Horizon '+layer
   mesh.userData.distant=true
   mesh.receiveShadow=mesh.castShadow=false
 }
}
// Make one broken headland out of several overlapping basalt outcrops.
// Every rim crosses the waterline. This prevents grazing views of very
// low shoals from exposing isolated triangles of the submerged cap.
function skerries(g,x,y,z,rx,rz,n){
 const sea=-109
 const dice=seeded(Math.floor(x*11937+z*17597))
 const roll=(a,b)=>a+(b-a)*dice()
 const size=min(rx,rz)
 const low=y<sea+3
 const H=clamp(y-sea,7+size*.36,12+size*1.52)
 const scale=low ? .45:1
 const wet=new T.Color(0x283039),dry=new T.Color(0x69646a),lichen=new T.Color(0x918566)
 const leanX=roll(-.24,.24),leanZ=roll(-.2,.2)
 function crown(cx,cz,w,d,h,N){
   const start=roll(0,turn)
   const cut=Array.from({length:N},(_,i)=>{
     const a=i*turn/N+start+roll(-.18,.18)*turn/N
     const raw=1+.15*cos(3*a+start)+.096*sin(5*a)
     return [cos(a),sin(a),raw*roll(.78,1.13),roll(.59,1.26),roll(.62,1.17)]
   })
   let last
   for(const [t,k] of [[-1,1.27],[0,1.09],[.1,1.05],[.53,.86],[.84,.51],[1,.12]]){
     const row=g.p.length/3
     for(const [u,v,r,peak,shade] of cut){
       const f=max(0,t)
       const R=r*k*roll(.94,1.08)
       const Y=t<0 ? -14:t===0 ? -.7:.82+h*f*peak
       const X=cx+w*(R*u+leanX*f),Z=cz+d*(R*v+leanZ*f)
       const col=wet.clone().lerp(dry,smoothstep(Y,.42,5.3))
       if(t>.5)col.lerp(lichen,roll(.06,.45))
       g.v(X,sea+Y,Z,col.multiplyScalar(shade*(.75+f*.26)))
     }
     if(last!=null)g.join(last,row,N)
     last=row
   }
   const summit=g.v(cx+leanX*w,sea+h*1.02,cz+leanZ*d,dry)
   for(let i=0;i<N;i++)g.face(last+i,summit,last+(i+1)%N)
 }
 crown(x,z,rx*scale,rz*scale,H,n*2-3)
 const pieces=low?6:size>24?4:2
 for(let j=0;j<pieces;j++){
   const a=turn*(j+roll(.08,.72))/pieces
   const spread=low?roll(.62,1.37):roll(.74,1.08)
   const w=roll(.14,.36)
   crown(x+rx*spread*cos(a),z+rz*spread*sin(a),rx*w,rz*w*roll(.66,1.22),
     max(3,H*roll(.33,.73)),7)
 }
}
// Strata share fault lines from top to bottom. Smaller ribs are generated only
// on the exposed outer edges of each island.
export function archipelago(scene){
 const rng=seeded(941),rand=(a,b)=>a+(b-a)*rng()
 const rock=new T.MeshStandardMaterial({roughness:.94,flatShading:true,vertexColors:true,side:T.DoubleSide})
 rock.userData.rock=true
 const basalt=new T.Color(0x535262),lichen=new T.Color(0x75714e)
 function island(x,y,z,rx,rz,n=36,columns=0){
   const g=new Mason()
   const clip=rand(0,20)
   function mesa(cx,cy,cz,w,d,N,slant){
      const h=cy+125
      const r0=rand(0,10),dv=rand(-1,1)
      let prev=-1
      const edges=Array.from({length:N},(_,i)=>{
        const a=i*turn/N+r0
        return {u:cos(a),v:sin(a),fault:.97+.083*sin(3*a+clip)+rand(-.086,.086),chip:rand(-1,1)}
      })
      const shoal=cy<-32&&N>=9
      const rows=shoal?[[0,1.89],[.5,1.35],[.79,1.19],[.96,.76],[1,.28],[1,.001]]:slant?[[0,1.48],[.29,1.21],[.74,1.05],[.94,1.03],[1,.71],[1,.002]]:
        [[0,1.29],[.13,1.23],[.28,1.15],[.42,1.075],[.45,1.11],[.66,1.01],[.68,1.055],[.87,1.012],[.94,1.01],[.99,.98],[1,.89],[1,.002]]
      for(const [t,k] of rows){
        const row=g.p.length/3
        for(const {u,v,fault,chip} of edges){
           const r=k*(fault+rand(-.03,.03))
           const bend=slant?(1-t)*dv*.052*h:0
           const xx=cx+r*u*w+bend,zz=cz+v*r*d+.34*bend
           const yy=-125+h*t+(shoal?dv*t*t*h*u*.24+chip*t*.123*h:0)+chip*min((1-t)*28,4)+rand(-1,1)*min(3,(1-t)*19)
           const tint=basalt.clone().lerp(lichen,t===1?rand(.3,.94):.04)
           g.v(xx,yy,zz,tint.multiplyScalar((.66+.26*t+.18*chip)*rand(.72,1.2)))
        }
        if(prev>=0)g.join(prev,row,N)
        prev=row
      }
   }
   // Keep the island distribution independent of the extra reef detail.
   // The original random stream still picks locations for all later sites.
   const cut=y<-32&&n>=9&&x<22&&z>-390&&z<380
   mesa(x,y,z,rx,rz,n,false)
   for(let i=0;i<columns;i++){
     const a=i*turn/columns+rand(-.032,.032),s=rand(.035,.129),dist=rand(.94,1.12)
     const h=rand(.52,1)
     mesa(x+rx*dist*cos(a),-112+(y+112)*h,z+rz*dist*sin(a),rx*s,rz*s,6,true)
   }
   if(cut){
     g.p.length=g.c.length=g.idx.length=0
     skerries(g,x,y,z,rx,rz,n)
   }
   const mesh=g.build(scene,rock);mesh.name='Basalt shelves'
   mesh.userData.distant=Math.hypot(x,z)>420
 }
 // Gatehouse headland and opposite landing
 island(0,29,-139,87,78,64,80)
 island(0,8,209,67,70,45,56)
 island(-291,34,-36,45,44,44,37)
 island(300,21,-296,63,72,48,36)
 island(558,61,-275,84,105,54,51)
 island(832,89,-294,112,149,62,55)
 island(-455,43,-442,107,108,58,69)
 island(-761,116,-526,100,147,53,46)
 island(328,-26,313,115,122,42,28)
 island(-310,-7,438,93,151,38,24)
 // Skerries, steep enough that the water can be seen between them from above.
 for(let i=0;i<74;i++){
    const a=i*2.39997,r=rand(342,896)
    const width=rand(10,60),h=rand(-113,-43)
    if(cos(a)*r>68&&cos(a)*r<340&&sin(a)*r>-201&&sin(a)*r<176)continue
    island(cos(a)*r,h,sin(a)*r,width,width*rand(.52,1.56),14,2)
 }
 for(let i=0;i<38;i++){
    const a=i*2.4,r=rand(76,300),w=rand(4,17)
    if(cos(a)*r>68&&sin(a)*r>-201&&sin(a)*r<176)continue
    island(cos(a)*r,rand(-109,-64),sin(a)*r,w,w*rand(.55,1.49),9,0)
 }
 return island
}
