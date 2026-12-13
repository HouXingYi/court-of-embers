import * as T from './three.module.js'
import {Mason,seeded} from './masonry.js'

// The twin channel mouths sit just forward of the towers in the gatehouse.
export function sluices(scene){
 const stone=new Mason(),lights=new Mason(),rng=seeded(493)
 const basalt=new T.Color(0x3c3940),crown=new T.Color(0x978475),inset=new T.Color(0x171921)
 const steel=new T.Color(0x342c28),gold=new T.Color(0x916636),amber=new T.Color(1.27,.479,.13)
 const {cos,sin,PI}=Math
 function mouth(x,y,z,k){
   const box=(i,j,h,w,l,d,c)=>stone.box(x+i*k,y+j*k,z+h*k,w*k,l*k,d*k,c)
   const pt=(i,j,h)=>new T.Vector3(x+i*k,y+j*k,z+h*k)
   const rod=(p,q,a,b,c,n=7)=>stone.limb(p,q,k*a,k*b,c,n)
   const pier=(u,v,sides,c,profile)=>stone.tower(x+u*k,y,z+v*k,sides,c,profile.map(([h,r])=>[k*h,k*r]))
   const at=(angle,r,h)=>pt(cos(angle)*r,1.06+sin(angle)*r,h)
   // Each voussoir has its own recessed joint and protruding cornice.
   function arch(r,R,h,depth,count,c){
     for(let i=0;i<count;i++){
       const a=PI*(i+.014)/count,b=PI*(i+.986)/count
       const face=h+depth*(.97+rng()*.09)
       const first=stone.p.length/3,color=c.clone().multiplyScalar(.62+.53*rng())
       for(let t of [h,face])for(let [angle,radius] of [[a,r],[a,R],[b,R],[b,r]]){
         const p=at(angle,radius,t)
         stone.v(p.x,p.y,p.z,color)
       }
       stone.face(first+4,first+5,first+6,first+7)
       for(let j=0;j<4;j++){
          const next=first+(j+1)%4
          stone.face(first+j,next,next+4,first+j+4)
       }
     }
   }
   box(0,-3,-1.27,10.6,10,2.4,basalt)
   box(0,-1,.055,8.2,6,.29,inset)
   box(0,-1.2,.67,9.79,1.,1.79,basalt)
   box(0,-.43,1.01,9.72,.19,1.8,crown)
   arch(4,4.23,.13,.94,31,gold)
   arch(4.23,4.76,.1,.72,25,crown)
   arch(4.76,4.96,.14,.85,29,steel)
   arch(4.96,5.18,.12,.81,33,crown)
   for(let i=-7;i<=7;i++){
     const u=i*.525
     const height=1.06+Math.sqrt(16-u*u)
     rod(pt(u,-.45,.52),pt(u,height,.52),.082,.082,steel)
     for(let h of [1.24,2.47])if(h<height-.16){
        box(u,h,.55,.21,.23,.25,gold)
        rod(pt(u,h+.115,.55),pt(u,h+.34,.55),.094,.008,gold)
     }
     if(i>-6&&i<6&&i%3===0)lights.box(x+k*(u+.245),y+1.53*k,z+.252*k,.244*k,.65*k,.041*k,amber)
   }
   // Recess the grille's luminous wedges behind the wet ironwork.
   for(let i=0;i<19;i++){
     const first=lights.p.length/3
     const ink=amber.clone().multiplyScalar(i%2?.63:i%3?.29:.08)
     for(let [u,r] of [[i+.12,2.23],[i+.86,2.23],[i+.86,3.71],[i+.12,3.71]]){
       const p=at(.63+u*(PI-1.26)/19,r,.277)
       lights.v(p.x,p.y,p.z,ink)
     }
     lights.face(first,first+1,first+2,first+3)
   }
   for(let h of [1.19,2.42])box(0,h,.54,8.,.106,.151,steel)
   for(let i=1;i<26;i++){
      let a=PI*i/26
      rod(at(a,4.48,.81),at(a,4.48,1.07),.116,.019,gold)
   }
   box(0,5.18,.69,.79,1.45,1.12,crown)
   rod(pt(0,5.58,1.16),pt(0,5.58,1.5),.58,.46,steel,11)
   rod(pt(0,5.58,1.49),pt(0,5.58,1.72),.36,.21,gold,11)
   for(let side of [-1,1]){
      const i=side*4.63
      pier(i,1.02,10,basalt,[[-4,.7],[-1,.72],[-.69,.53],[1,.52],[1.1,.77],[1.33,.73],[1.5,.41],[2.5,.06]])
      for(let j=-3;j<=1;j++)pier(i,1.02,10,crown,[[j,.735],[j+.13,.73]])
      for(let j=-2;j<=2;j++){
         const a=Math.PI*j/6
         const d=pt(i+.6*Math.sin(a),-2.61,1.02+.62*Math.cos(a))
         rod(d,d.clone().add(new T.Vector3(0,3.57*k,0)),.083,.085,crown)
      }
      if(k>.7){
        // Clustered supports and long slits on the wet, lower pilasters.
        const u=side*6.5
        for(let j=-4;j<=4;j++){
          const a=PI*j/9
          const dx=u+2.29*sin(a),dz=2.29*cos(a)
          pier(dx,dz,7,crown,[[-30,.32],[-29,.17],[-26,.13],[-13,.16],[-11,.31],[-10,.21],[4,.16],[6,.34]])
          if(j%2===0){
            const p=pt(u+2.54*sin(a),-9,2.54*cos(a))
            rod(p,p.clone().add(new T.Vector3(0,3.76,0)),.155,.16,steel)
          }
        }
        for(let h of [-30,-11,-9.5,5.15,6.55]){
          pier(u,0,14,crown,[[h-.24,2.51],[h,2.85],[h+.18,2.87],[h+.47,2.53]])
          pier(u,0,14,gold,[[h+.21,2.88],[h+.263,2.88]])
        }
      }
   }
 }
 for(let x of [-45,42])mouth(x,21,-61.9,1)
 mouth(53,22,-68,.345)
 const m=stone.build(scene,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.66,flatShading:true}))
 m.name='Spillway masonry'
 lights.build(scene,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
}
