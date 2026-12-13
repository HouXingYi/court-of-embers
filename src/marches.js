import {campanile,rooftop,reveal,tree} from './town.js'
import {millponds} from './mill.js'
import * as T from './three.module.js'
import {Mason,seeded} from './masonry.js'
const tau=Math.PI*2,{sin,cos}=Math
const color=v=>new T.Color(v)
const dark=color(0x312f38), wall=color(0x716962), chalk=color(0x9a8c78),gold=color(0xbe945b), patina=color(0x425657)
const amber=new T.Color(1.22,.54,.143)
const glint=new T.Color(1.61,.92,.38),coal=new T.Color(.48,.12,.038)
const dusk=new T.Color(.18,.36,.47),honey=new T.Color(.71,.31,.12)
const stone=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
const lamp=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
function panel(g,c,a,b,d,e){g.face(...[a,b,d,e].map(p=>g.v(...p,c)))}
function makeDistrict(scene,seed,water){
 const city=new Mason(),lights=new Mason(),woods=new Mason()
 const roll=seeded(seed),rand=(a,b)=>a+(b-a)*roll()
 const box=(...p)=>city.box(...p)
 function arch(x,y,z,w,h,depth,steps=20){
   const end=x+w,post=w*.13
   const height=t=>y-2.3-h*(1-Math.sqrt(1-t*t))
   let prev
   for(let i=0;i<=steps;i++){
     const a=Math.PI*i/steps,point=-cos(a)
     const X=x+w*(point+1)*.5,H=height(point)
     let k=city.p.length/3
     for(const [j,d] of [[y,-depth],[y,depth],[H,depth],[H,-depth]])city.v(X,j,z+d,wall)
     if(i){
       city.join(prev,k,4)
       const prevX=x+w*(1-cos(a-Math.PI/steps))*.5,prevH=height(cos(a-Math.PI/steps))
       const u=wall.clone().lerp(chalk,rand(.27,.94))
       for(const s of [-1,1]){
         let Z=z+(depth+.24)*s
         panel(city,u,[prevX,prevH,Z],[X,H,Z],[X,H+1.76,Z],[prevX,prevH+1.76,Z])
       }
     }
     prev=k
   }
   box(x+w*.5,y,z,w,1.6,2*depth+1.2,chalk)
   for(let s of [-1,1])box(x+w*.5,y+1.6,z+depth*s,w,1.18,.88,dark)
   for(const v of [x,end]){
     box(v,-124,z,post,124+y,depth*2,wall)
     box(v,y-h-3,z,post*1.4,1.72,depth*2.54,chalk)
     box(v,y-h-4,z,post*1.27,.86,depth*2.38,dark)
     box(v,-123,z,post*.63,123+y,depth*2.29,dark)
     for(let s of [-1,1]){
       city.tower(v,y,z+s*depth,6,wall,[[-124-y,post*.76],[-h-15,post*.43],[-h-13,post*.55],[-h-10,post*.43],[-4,post*.37],[0,post*.52],[2,post*.48],[3,post*.38],[7,.07]])
     }
   }
 }
 function viaduct(x,y,z,count,span){
   for(let i=0;i<count;i++){
     const start=x+i*span
     arch(start,y-16,z,span,span*.91,6)
     for(let j=0;j<7;j++){
       const k=span/7,xx=start+k*j
       const a=xx+k/2
       box(xx,y-15,z,1.5,15,9.6,wall)
       box(xx,y-8,z,2.1,1.13,10.3,chalk)
       for(let s of [-1,1]){
         const oldZ=z+4.64*s
         for(let n=0;n<8;n++){
           let a1=Math.PI*n/8,a2=a1+Math.PI/8
           const pos=q=>[a+k*.52*cos(q),y-7.5+sin(q)*4.5,oldZ]
           let b=pos(a1),c=pos(a2)
           panel(city,wall,b,c,[c[0],y,oldZ],[b[0],y,oldZ])
         }
         if(j%2===1)lights.box(xx,y-7.6,z+5.21*s,.55,2,.55,amber)
       }
     }
     box(start+span/2,y,z,span,1.6,11,wall)
     for(let s of [-1,1]){
       box(start+span/2,y+1.67,z+4.9*s,span,.86,1.08,chalk)
       box(start+span/2,y+2.5,z+4.9*s,span,.36,1.12,gold)
     }
     if(i%3!==1)spire(start,y+1,z,6.91,rand(16,27))
   }
 }
 function spire(x,y,z,r,h){
    city.tower(x,y,z,8,wall,[[-6,r*1.12],[2,r],[h*.72,r*.84],[h*.78,r],[h,r],[h+.9,r*1.12]])
    city.tower(x,y+h,z,8,patina,[[0,r*1.18],[r*.69,r*.77],[r*2,r*.19],[r*3,.016]])
    for(let i=0;i<8;i++){
       const a=tau*(i+.5)/8
       const dx=cos(a),dz=sin(a)
       city.tower(x+r*dx,y+h*.68,z+r*dz,5,dark,[[-2,r*.2],[h*.38,r*.19],[h*.38+r*.91,.04]])
       if(i%3!==1)lights.tower(x+.94*r*dx,y+h*.824,z+.94*r*dz,5,i%2?coal:honey,
              [[0,.04],[h*.027,.49],[h*.054,.38],[h*.082,.01]])
    }
    for(const [f,m] of [[.32,dark],[.69,chalk],[.98,gold]]){
       city.tower(x,y+h*f,z,8,m,[[0,r*1.015],[.71,r*1.035]])
    }
    for(let i=0;i<8;i++){
       const a=i*tau/8
       city.tower(x+r*cos(a),y,z+r*sin(a),5,wall,[[0,.94],[h*.72,.72],[h*.76,.94],[h+.5,.7],[h+5,.01]])
       const b=a+tau/16
       if(i%2)for(let s of [-1,1])lights.tower(x+r*.92*cos(b+.099*s),y+.44*h,z+r*.92*sin(b+.099*s),4,i%3?honey:dusk,
               [[0,.24],[h*.056,.24],[h*.071,.02]])
    }
 }
 function belfry(x,y,z,k){
   const shaft=(r,h,d,mat=wall,n=12)=>city.tower(x,y,z,n,mat,[[h*k,r*k],[(h+d)*k,r*k]])
   const profile=(mat,P,n=16)=>city.tower(x,y,z,n,mat,P.map(([h,r])=>[h*k,r*k]))
   profile(wall,[[-52,28],[0,26],[2,26],[7,22],[19,22],[22,24],[25,24],[26,18],[39,18],[43,23]])
   for(let i of [6,20,24,40,44])shaft(i>23&&i<40?21:23.5,i,.87,chalk)
   for(let i=0;i<12;i++){
     const a=i*tau/12,b=(i+.5)*tau/12
     const shaftAt=(g,dist,ang,n,c,prof)=>g.tower(x+dist*k*cos(ang),y,z+dist*k*sin(ang),n,c,prof.map(([h,r])=>[h*k,r*k]))
     shaftAt(city,22,a,7,wall,[[-12,3.7],[16,3.4],[18,4],[26,2.8],[38,1.9],[47,1.9],[54,.1]])
     shaftAt(city,18,a,8,chalk,[[40,2.5],[45,2.6],[46,1.76],[82,1.76],[84,2.5],[89,2.5],[91,1.7],[103,.01]])
     shaftAt(city,17.85,a+.054,6,gold,[[47,.24],[82,.24]])
     // The lantern above the bell is pierced by a series of scalloped fans.
     const pt=(u,v,r)=>[x+k*(r*cos(b)-u*sin(b)),y+v*k,z+k*(r*sin(b)+u*cos(b))]
     const fan=(j,r,d)=>pt(cos(j*Math.PI/7)*r,93+sin(j*Math.PI/7)*r,18.2+d)
     for(let j=0;j<7;j++){
       panel(city,dark,fan(j,0,0),fan(j,2.87,0),fan(j+1,2.87,0),fan(j+1,0,0))
       panel(city,gold,fan(j,2.87,.15),fan(j,3.12,.15),fan(j+1,3.12,.15),fan(j+1,2.87,.15))
       if(i%3!==2||j===3)panel(lights,j%2?i%3===0?amber:honey:coal,
         fan(j+.09,.78,.09),fan(j+.09,2.5,.09),fan(j+.91,2.5,.09),fan(j+.91,.78,.09))
     }
     panel(city,chalk,pt(-3.36,92.6,18.6),pt(3.36,92.6,18.6),pt(3.36,93.13,18.6),pt(-3.36,93.13,18.6))
     // Four recessed dials, each framed by a pair of lower copper arcades.
     if(i%3===1){
       const dial=(j,r,d)=>pt(sin(j*tau/48)*r,32.8+cos(j*tau/48)*r,18.16+d)
       for(let j=0;j<48;j++){
         for(const [r,R,d,c] of [[0,4.48,0,dark],[4.19,4.48,.18,gold],[2.99,3.16,.23,patina]]){
           panel(city,c,dial(j,r,d),dial(j,R,d),dial(j+1,R,d),dial(j+1,r,d))
         }
         panel(lights,j%4?honey:glint,dial(j-.23,j%4?3.65:3.22,.27),dial(j-.23,4,.27),
             dial(j+.23,4,.27),dial(j+.23,j%4?3.65:3.22,.27))
         if(j%6===0)panel(lights,j%12?honey:amber,dial(j,.46,.23),dial(j-2,1.44,.23),
             dial(j,j%12?1.99:2.84,.23),dial(j+2,1.44,.23))
       }
       for(let h of [10,44])panel(lights,glint,dial(h,3.54,.41),dial(h-10,.32,.41),
              dial(h+24,.74,.41),dial(h+10,.32,.41))
     }else{
       for(let j=-1;j<=1;j++){
         const u=j*1.95
         panel(city,dark,pt(u-.84,30,18.03),pt(u+.84,30,18.03),pt(u+.84,35,18.03),pt(u-.84,35,18.03))
         if((i+j)%4)panel(lights,i%2?coal:honey,pt(u-.55,30.7,18.19),pt(u+.55,30.7,18.19),
           pt(u+.55,32.46,18.19),pt(u-.55,32.46,18.19))
         panel(city,patina,pt(u-.84,35,18.1),pt(u,36.8,18.1),pt(u+.84,35,18.1),pt(u,34.15,18.1))
       }
     }
     if(i%3===0)spire(x+26*k*cos(a),y+4*k,z+26*k*sin(a),4.2*k,37*k)
   }
   for(let i=0;i<12;i++){
     const a=i*tau/12
     for(const t of [.11,-.11]){
       const p=new T.Vector3(x+18*k*cos(a),y+74*k,z+18*k*sin(a))
       const q=new T.Vector3(x+18*k*cos(a+t*2.38),y+83.02*k,z+18*k*sin(a+t*2.38))
       city.limb(p,q,.98*k,.67*k,chalk)
     }
     for(const h of [46,50,72,81]){
       city.tower(x+18*k*cos(a),y+h*k,z+18*k*sin(a),8,gold,[[0,2.12*k],[.62*k,2.12*k]])
     }
   }
   for(const [h,r] of [[44,23],[46,19.7],[84,19],[91,19],[98,19],[102,20]])shaft(r,h,.55,gold,24)
   // Bronze bell, visible in the void between the clustered columns.
   profile(gold,[[46,.62],[47.71,2.31],[49.1,1.87],[49.7,1.12],[52.2,1.13]])
   profile(gold,[[52,11],[53,12],[55,10],[58,8],[69,6],[72,4],[73,1.2],[84,1.2]])
   for(let i of [54,57,68])shaft(i===54?11.7:i===57?9.33:7.34,i,.91,dark)
   for(const [h,r] of [[52.54,11.88],[55.86,9.61],[58.25,8.15],[67.18,6.46],[69.43,5.94]]){
     shaft(r,h,.26,patina,32)
     shaft(r+.07,h+.27,.15,gold,32)
   }
   for(let j=0;j<24;j++){
     const p=(i,h,r)=>[x+r*k*cos(tau*i/24),y+h*k,z+r*k*sin(tau*i/24)]
     panel(city,j%2?patina:dark,p(j,66.58,6.56),p(j+.35,62.21,7.32),p(j,59.23,7.97),p(j-.35,62.21,7.32))
     panel(lights,j%2?coal:honey,p(j,63.8,7.18),p(j+.13,62.21,7.45),p(j,60.88,7.68),p(j-.13,62.21,7.45))
   }
   profile(wall,[[83,17],[86,21],[89,22],[91,18],[98,18],[100,20]])
   profile(patina,[[99,20],[103,19.6],[110,15],[116,7],[119,4],[120,1]])
   for(let i=0;i<16;i++){
     const a=i*tau/16,at=(r,h)=>new T.Vector3(x+r*k*cos(a),y+h*k,z+r*k*sin(a))
     for(let [r,h,R,H] of [[20,99,19.7,103],[19.7,103,15,110],[15,110,7,116],[7,116,1,120]]){
       city.limb(at(r,h),at(R,H),k*.37,k*.34,gold,4)
     }
   }
   profile(gold,[[118,3],[121,3],[124,1.15],[138,.01]])
 }
 function village(x,y,z,r,rows,azimuth){
   // Curved lanes follow the contour of the islands, with irregular steep roofs.
   for(let j=0;j<rows;j++){
     const radius=r*(.38+.155*j),count=Math.floor(tau*radius/13)
     for(let i=0;i<count;i++){
       const a=i*tau/count+j*.16
       if(Math.cos(a-azimuth)>.91||roll()<.14)continue
       const cx=x+radius*cos(a),cz=z+radius*sin(a)
       const w=rand(6,10),d=rand(5,9),h=rand(5,16)+2*(rows-j)
       const X=cos(a),Z=sin(a)
       const pos=(u,v,f)=>[cx+u*X-f*Z,y+v,cz+u*Z+f*X]
       const tint=wall.clone().multiplyScalar(rand(.7,1.27))
       const roof=dark.clone().lerp(patina,rand(0,.78))
       const rise=rand(2,5)+(x>0&&z<0&&i%5===1?2.5:0)
       const detailed=x>0&&z<0&&j>=rows-2&&X-.62*Z<.53
       if(detailed)roof.lerp(i%5===2?color(0x7a4535):color(0x585667),.36)
       for(let s of [-1,1]){
          const side=s*w*.5,front=s*d*.5
          panel(city,tint,pos(side,-4,-d/2),pos(side,-4,d/2),pos(side,h,d/2),pos(side,h,-d/2))
          panel(city,tint,pos(-w/2,-4,front),pos(w/2,-4,front),pos(w/2,h,front),pos(-w/2,h,front))
          panel(city,roof,pos(-w*.55,h,front*1.2),pos(w*.55,h,front*1.2),pos(w*.55,h+rise,0),pos(-w*.55,h+rise,0))
          panel(city,tint,pos(side,h,-d/2),pos(side,h,d/2),pos(side,h+rise,0),pos(side,h+rise,0))
          for(let f=-1;f<=1;f++)for(let floor=2;floor<h-1.7;floor+=4){
            if(roll()<.38)continue
            const t=f*d*.283,xx=detailed&&s===1?side+.138:side*1.023
            const hash=Math.abs(i*7+j*23+floor*3+f)
            if(hash%7===0||((i+j)%6===2&&floor>4))continue
            const color=(i+floor)%11===2?dusk:hash%6===0?amber:hash%3?coal:honey
            const half=f===0?.62:.38,top=floor+(hash%4?.95:1.56)
            if(detailed&&s===1&&floor===2&&f===0)continue
            if(detailed&&s===1)reveal(city,pos,side,half,t,floor,top)
            panel(lights,color,pos(xx,floor,t-half),pos(xx,floor,t+half),pos(xx,top,t+half),pos(xx,top,t-half))
          }
       }
       if(detailed)rooftop(city,lights,pos,w,d,h,rise,tint,roof,i+3*j)
       else box(cx+1,y+h,cz+1,.88,rise+1,.93,tint)
     }
   }
 }
 function grove(x,y,z,r,count){
   const leaf=color(0x45463c)
   for(let i=0;i<count;i++){
      const a=rand(0,tau),rad=r*Math.sqrt(roll())
      const h=rand(2,10),w=h*.146
      const c=leaf.clone().lerp(color(0x9e6337),rand(0,.5)).multiplyScalar(rand(.42,1))
      if(x>0&&z<0&&i%4!==3)tree(woods,x+cos(a)*rad,y-.36,z+sin(a)*rad,w,h,c,i)
      else woods.tower(x+cos(a)*rad,y-.36,z+sin(a)*rad,5,c,[[-1,.16*w],[.12*h,w*.62],[.33*h,w],[.8*h,.45*w],[h,.01]])
   }
 }
 function reservoir(x,y,z,r){water.pool(city,lights,x,y,z,r)}
 function precinct(x,y,z,r){
   // Slender buttresses and pointed windows trace the curved parapet.
   const count=50
   for(let i=0;i<count;i++){
      const a=tau*i/count,b=tau*(i+1)/count
      if(sin(a)>.877)continue
      const arc=(ang,s,h)=>[x+s*cos(ang),y+h,z+s*sin(ang)]
      const pt=(ang,s,h)=>new T.Vector3(...arc(ang,s,h))
      const k=i%4===0
      const lo=-12+2*sin(a*2)
      panel(city,wall,arc(a,r,lo),arc(b,r,lo),arc(b,r,5),arc(a,r,5))
      for(const h of [-3,3,5])city.limb(pt(a,r,h),pt(b,r,h),.81,.81,h===3?gold:chalk)
      const [u,,v]=arc(a,r,0)
      city.tower(u,y,v,6,k?chalk:wall,[[lo,2.4],[-4,1.8],[-2,2.3],[1,1.43],[6,1.41],[k?13:7,.01]])
      const mid=(a+b)*.5
      const p=arc(mid,r+.12,.11)
      if(i%3===0)lights.tower(p[0],p[1],p[2],5,honey,[[-.2,.04],[.55,.71],[1.36,.59],[1.99,.01]])
   }
 }
 function finish(){
    for(let [g,m] of [[city,stone],[woods,stone],[lights,lamp]]){
       if(!g.p.length)continue
       const obj=g.build(scene,m);obj.userData.distant=true
    }
 }
 return {arch,viaduct,spire,belfry,village,grove,precinct,reservoir,finish,
   bellFrame:(x,y,z)=>campanile(city,lights,x,y,z)}
}

export function buildMarches(scene){
 const water=millponds(scene)
 const east=makeDistrict(scene,43,water)
 east.viaduct(183,94,-300,8,81)
 east.belfry(558,61,-268,1.29)
 east.village(560,61,-275,83,3,Math.PI/2)
 east.village(300,21,-294,61,3,Math.PI/2)
 east.grove(263,21,-302,15,66)
 east.grove(325,21,-263,11,40)
 east.bellFrame(839,89,-292)
 east.village(834,89,-294,113,4,Math.PI)
 east.reservoir(546,61,-207,21)
 east.precinct(558,61,-275,75)
 east.reservoir(298,21,-254,17)
 east.grove(523,61,-228,9,37)
 east.grove(586,61,-219,11,85)
 east.grove(601,61,-288,11,49)
 east.grove(481,61,-276,4,12)
 east.grove(764,89,-246,8,11)
 east.grove(799,89,-198,11,18)
 east.grove(767,89,-329,8,14)
 east.grove(794,89,-376,9,12)
 east.grove(878,89,-255,9,20)
 east.grove(595,61,-244,6,11)
 east.finish()
 const west=makeDistrict(scene,201,water)
 for(let j=0;j<7;j++)west.arch(-726+43*j,47,-461,43,36,3.6)
 west.village(-455,43,-441,105,4,Math.PI/2)
 west.belfry(-460,43,-441,.65)
 for(let i=0;i<9;i++)west.spire(-761+53*cos(i*2.4),116,-526+75*sin(i*2.4),8+i%4,46+18*(i%3))
 west.belfry(-761,116,-526,1.41)
 west.grove(-484,43,-379,17,79)
 west.grove(-412,43,-407,25,144)
 west.precinct(-455,43,-442,94)
 west.reservoir(-454,43,-373,19)
 west.finish()
 const south=makeDistrict(scene,826,water)
 south.belfry(324,-26,308,.84)
 south.village(328,-26,313,109,4,-Math.PI/2)
 south.grove(372,-26,274,28,138)
 south.village(-312,-7,435,94,4,0)
 south.spire(-310,-7,438,13,42)
 south.grove(36,8,198,20,71)
 south.grove(-38,8,205,21,60)
 south.arch(-16.8,37,171,33.6,17,4.8)
 south.spire(0,43,171,5.25,13)
 for(let i=-3;i<=3;i++)south.spire(i*4.4,43,171,1.52,4)
 south.village(0,8,213,50,3,-Math.PI/2)
 south.grove(19,8,218,15,78)
 south.grove(-9,8,221,9,37)
 south.finish()
 water.finish()
}
