import * as T from './three.module.js'
const {sin,cos}=Math
const color=hex=>new T.Color(hex)
const stone=color(0x877767),ash=color(0x3b3538),copper=color(0xc1955b)
const slate=color(0x34474b),edge=color(0xafa088),umber=color(0x644335)
const amber=new T.Color(1.48,.72,.27)
const quiet=color(0x251f25)
function face(mesh,tint,...points){mesh.face(...points.map(p=>mesh.v(...p,tint)))}

// A square campanile with an exposed bell. The paired spires flank a
// hammerbeam frame, so the line of mountains remains visible behind it.
export function campanile(city,lights,x,y,z){
 const at=(u,v,d=0)=>[x+.423*u-.906*d,y+v,z+.906*u+.423*d]
 function beam(a,b,r,R,c,n=6){
    city.limb(new T.Vector3(...at(...a)),new T.Vector3(...at(...b)),r,R,c,n)
 }
 const shaft=(u,d,n,c,h,g=city)=>{
   const [X,,Z]=at(u,0,d)
   g.tower(X,y,Z,n,c,h,-.436+Math.PI/n)
 }
 shaft(0,0,8,stone,[[-13,20],[4,18],[8,16],[19,14],[22,17],[24,17],[26,14]])
 shaft(0,0,8,ash,[[6,17],[8,16.3]])
 shaft(0,0,8,edge,[[21,17.8],[22,18],[23,17.2]])
 for(let k=0;k<8;k++){
   const a=Math.PI*k/4
   shaft(14*cos(a),14*sin(a),6,stone,[[-3,3],[16,2.4],[26,2.8],[31,1.1],[39,.1]])
   shaft(14*cos(a),14*sin(a),6,copper,[[25,2.98],[25.86,3.12]])
 }
 for(const s of [-1,1]){
   for(const d of [-4.27,4.27]){
     const u=s*14.5
     shaft(u,d,8,stone,[[18,3.37],[30,3.15],[31,2.47],[56,2.32],[61,3.58],[67,3.28]])
     shaft(u,d,8,edge,[[30,3.66],[31.7,3.73]])
     shaft(u,d,8,copper,[[55,2.68],[55.7,2.76]])
     shaft(u,d,8,slate,[[66.4,4.14],[70,3.11],[82,.05]])
     shaft(u,d,8,amber,[[62,3.63],[63,3.5]],lights)
     beam([u,49,d],[s*6,62,d],1.47,1.27,ash)
     beam([u,41,d],[s*10,57,d],.72,.83,copper)
     beam([u,64,d],[0,76,d],1.69,1.37,slate)
     beam([u,65,d],[0,77.3,d],.47,.44,copper)
     beam([u,28,d],[u,64,d],.75,.68,ash)
     beam([u,36,d+2.2],[u,56,d+2.2],.39,.38,copper)
   }
   shaft(s*14.5,0,8,stone,[[25,3.45],[58,3.97],[64,4.61],[70,4.17],[73,4.96]])
   shaft(s*14.5,0,8,slate,[[73,5.17],[78,3.4],[84,2.1],[96,.1]])
   shaft(s*14.5,0,6,copper,[[91,.77],[96,.56],[100,.03]])
   beam([-18,62,4.1*s],[18,62,4.1*s],1.72,1.72,ash)
   beam([-18,63.3,4.1*s],[18,63.3,4.1*s],.56,.56,copper)
   beam([0,62,s*4.1],[0,76,s*4.1],.94,1.12,stone)
   beam([-7,62,s*4.1],[0,70,s*4.1],.58,.57,stone)
   beam([7,62,s*4.1],[0,70,s*4.1],.58,.57,stone)
 }
 beam([0,62,-5.2],[0,62,5.2],2.04,2.04,umber)
 shaft(0,0,8,ash,[[56.1,1.8],[56.8,2.4],[59,2.42],[60.3,1.33]])
 shaft(0,0,6,copper,[[74,2.2],[77,2.18],[80,1.33],[89,.02]])
 shaft(0,0,16,copper,[[30,.7],[31,1.83],[33,1.48],[34,.81],[37,.93],
           [37.2,8.6],[38,9.32],[39,8.94],[43,6.42],[54,4.58],[56,3.49],[57,1.48],[63,1.44]])
 shaft(0,0,12,umber,[[30.3,1.12],[31,2],[32,1.85],[32.76,1.65]])
 shaft(0,0,16,slate,[[39.2,8.92],[40.1,8.53]])
 shaft(0,0,16,umber,[[52.1,5.1],[53.35,5.03]])
 shaft(0,0,16,amber,[[41,7.99],[41.42,7.78]],lights)
 for(let k=0;k<14;k++){
   const a=k*Math.PI/7
   const p=(h,r,t)=>at(r*cos(a+t),h,r*sin(a+t))
   face(city,ash,p(43.4,6.51,0),p(48,5.85,.15),p(51.8,5.16,0),p(48,5.85,-.15))
 }
}

// Broken terracotta pots and overhanging fascia give the two street-facing
// rows a stepped silhouette. Details only use the existing masonry batches.
export function rooftop(city,lights,pos,w,d,h,rise,tint,roof,i){
 const cap=roof.clone().lerp(edge,.34)
 for(const s of [-1,1]){
   let e=s*d*.6
   face(city,ash,pos(-w*.55,h,e),pos(w*.55,h,e),pos(w*.55,h-.51,e),pos(-w*.55,h-.51,e))
   const p=(f,r)=>pos(s*w*.554,h+rise*(1-Math.abs(f))-.12+r,e*f)
   for(let j=-1;j<1;j++)face(city,cap,p(j,0),p(j+1,0),p(j+1,-.41),p(j,-.41))
   face(city,ash,pos(s*w*.51,h-.48,-d*.5),pos(s*w*.51,h-.48,d*.5),pos(s*w*.51,h-.82,d*.5),pos(s*w*.51,h-.82,-d*.5))
 }
 const gable=(u,v,depth=.16)=>pos(w*.5+depth,v,u)
 const timber=ash.clone().lerp(umber,.55)
 for(const s of [-1,1]){
   const a=d*.443*s
   face(city,timber,gable(a-.18,.05),gable(a+.18,.05),gable(a+.18,h-.5),gable(a-.18,h-.5))
   face(city,timber,gable(0,h-.48),gable(.38*s,h-.48),gable(a,h-2.4),gable(a,h-3.17))
 }
 // Mullions and the gable beams catch raking light above the entrance.
 const porch=(f,v,t)=>gable(f,v,t)
 face(city,ash,porch(-1.38,.02,.26),porch(1.38,.02,.26),porch(1.38,3.41,.26),porch(-1.38,3.41,.26))
 face(city,i%2?umber:quiet,porch(-.84,.1,.28),porch(.84,.1,.28),porch(.84,2.84,.28),porch(-.84,2.84,.28))
 face(city,cap,porch(-1.56,3.02,1.5),porch(1.56,3.02,1.5),porch(1.56,3.98,0),porch(-1.56,3.98,0))
 const frac=i%3===1?.31:-.21
 const [x,y,z]=pos(w*frac,h+rise-2.6,d*(i%2?.1:-.13))
 const H=4.3+(i%5)*.61
 const brick=i%3?umber:tint
 city.tower(x,y,z,4,brick,[[0,1.02],[H-.37,.84],[H,.99],[H+.47,.95]])
 city.tower(x,y,z,4,ash,[[H+.47,.66],[H+1.15,.61]])
 if(i%4===2)city.tower(x+.36,y,z+1.24,4,brick,[[0,.73],[H-.88,.68],[H-.48,.8]])
 const px=(u,v)=>pos(w*.5+.17,h+rise*.33+v,u)
 face(city,quiet,px(-.73,-.38),px(.73,-.38),px(.73,.43),px(-.73,.43))
 if(i%5===1)face(lights,amber,...[[-.46,-.26],[.46,-.26],[.46,.23],[-.46,.23]].map(([u,v])=>pos(w*.5+.21,h+rise*.33+v,u)))
 // The adjoining blank party walls are broken by upper timber galleries.
 for(let s of [-1,1]){
   const side=(u,v,depth)=>pos(u*w,h+v,s*(d/2+depth))
   face(city,tint,side(-.54,-.7,.27),side(.54,-.7,.27),side(.54,-3.8,.27),side(-.54,-3.8,.27))
   face(city,roof,side(-.54,-3.8,.36),side(.54,-3.8,.36),side(.54,-4.38,0),side(-.54,-4.38,0))
   face(city,ash,side(-.4,-1.3,.31),side(.4,-1.3,.31),side(.4,-2.98,.31),side(-.4,-2.98,.31))
   const lit=(i+s)%3===1
   for(const j of [-1,0,1]){
      const a=j*.25
      face(city,cap,side(a-.032,-1,.38),side(a+.032,-1,.38),side(a+.032,-3.39,.38),side(a-.032,-3.39,.38))
      if(lit&&j!==1)face(lights,new T.Color(.61,.25,.071),side(a+.06,-1.53,.34),side(a+.19,-1.53,.34),side(a+.19,-2.53,.34),side(a+.06,-2.53,.34))
   }
   for(let a of [-.44,.44])face(city,timber,side(a-.043,0,.035),side(a+.043,0,.035),side(a+.043,-4.14,.035),side(a-.043,-4.14,.035))
   if(h>11)face(city,ash,side(-.51,-7.5,.071),side(.51,-7.5,.071),side(.51,-8.01,.071),side(-.51,-8.01,.071))
 }
}
export function reveal(city,pos,side,b,t,base,top){
 const p=(h,f,D)=>pos(side+D,h,t+f)
 const R=b+.25
 face(city,quiet,p(base-.15,-R,.04),p(base-.15,R,.04),p(top+.22,R,.04),p(top+.22,-R,.04))
 for(let s of [-1,1])face(city,ash,p(base,s*b,.088),p(top,s*b,.088),p(top+.22,s*R,.32),p(base-.14,s*R,.32))
 face(city,edge,p(base-.24,-R,.46),p(base-.24,R,.46),p(base,R,.14),p(base,-R,.14))
 if(b>.5)face(city,ash,p(base,-.081,.27),p(base,.081,.27),p(top,.081,.27),p(top,-.081,.27))
}

export function tree(woods,x,y,z,w,h,c,i){
 const k=w*(i%3===0?1.28:1.85)
 woods.tower(x,y,z,4,ash,[[-1,.148*w],[h*.51,.104*w]])
 const n=i%3===0?5:6
 let last
 for(const [H,r,t] of [[.29,.57,.41],[.55,1,.86],[.83,.86,1.19],[1,.33,1.52]]){
   const row=woods.p.length/3
   for(let j=0;j<n;j++){
     const a=2*Math.PI*j/n+i*.49
     const R=r*k*(.9+.23*sin(i*117+j*7.1+H))
     const top=H+.107*cos(i*23+j*53+H)
     woods.v(x+cos(a)*R+.31*k*H,y+top*h,z+sin(a)*R,c.clone().multiplyScalar(t*(1.2+.38*sin(a+H*6))))
   }
   if(last!==undefined)woods.join(last,row,n)
   last=row
 }
 for(let j=1;j<n-1;j++)woods.face(last,last+j,last+j+1)
 if(i%2===0)woods.tower(x+k*.65,y,z+k*.34,5,c,[[.21*h,.44*k,.53],[.54*h,.75*k],[.82*h,.21*k,1.38]])
}
