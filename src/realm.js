import * as T from './three.module.js'
import {Mason,seeded} from './masonry.js'
import {sluices} from './sluices.js'
import {archipelago,mountains} from './terrain.js'
const tau=2*Math.PI, {cos,sin,abs}=Math
export function buildRealm(scene){
 sluices(scene)
 const rng=seeded(792), rnd=(a,b)=>a+(b-a)*rng(), stone=new T.Color(0x575354),slate=new T.Color(0x353644),black=new T.Color(0x28252a)

 const city=new Mason(),lights=new Mason(),branches=new Mason()
 const candle=new T.Color(.97,.39,.108),hearth=new T.Color(.46,.13,.046)
 const island=archipelago(scene)
 mountains(scene)
 function spire(x,y,z,r,h,roof=true){
   let n=8,base=stone.clone().multiplyScalar(rnd(.55,1.21))
   city.tower(x,y,z,n,base,[[-7,r*1.24],[1,r*1.2],[3,r],[h*.65,r],[h*.66,r*1.09],[h*.7,r],[h-2,r],[h-1,r*1.17],[h,r*1.17],[h+.3,r*1.23]])
   if(roof){
     let tip=r*rnd(2.35,5.8)
     city.tower(x,y+h,z,n,slate,[[0,r*1.29],[tip*.26,r*.76],[tip*.86,r*.12],[tip,.1],[tip+2,.01]])
   }
   for(let i=0;i<n;i++){
     let a=tau*i/n,dx=cos(a),dz=sin(a),hp=rnd(1,roof?6:2.4)
     city.tower(x+r*dx,y+h-.7,z+r*dz,4,base,[[0,r*.18],[1.7,r*.15],[hp+1,.01]])
     if(h>15 && r>2){
       city.tower(x+r*dx,y,z+r*dz,4,base,[[-4,.18*r],[h*.64,r*.09],[h*.93,r*.09]])
       let b=a+tau/16
       for(let j=h-4;j>2;j-=5)if(rng()<.42){
        let k=lights.p.length/3
        const w=(i%2?.103:.067),H=i%2?.75:1.39
        for(let [t,v] of [[-w,0],[w,0],[w,H],[-w,H]])lights.v(x+r*.94*cos(b+t),y+j+v,z+r*.94*sin(b+t),j%3?hearth:candle)
        lights.face(k,k+1,k+2,k+3)
       }
     }
   }
 }
 for(const s of [-1,1]){
   spire(17*s,7,171,7,34)
   spire(32*s,7,180,9,22)
   city.box(23*s,-14,174,28,34,11,stone)
 }
 // Lifeless wind-twisted trees on the edge of the ravine.
 function tree(x,y,z,k){
   function fork(p,dir,r,depth){
     let mid=p.clone().addScaledVector(dir,.53);mid.x+=rnd(-r,r);mid.z+=rnd(-r,r)
     let q=p.clone().add(dir)
     branches.limb(p,mid,r,.84*r,black);branches.limb(mid,q,r*.84,r*.63,black)
     if(depth<=0)return
     let n=depth>=4?3:2
     for(let i=0;i<n;i++){
       let a=rnd(0,tau),l=dir.length()*rnd(.5,.83)
       let d=new T.Vector3(cos(a),rnd(-.45,.95),sin(a)).addScaledVector(dir,.84/dir.length()).normalize().multiplyScalar(l)
       d.x-=l*.17
       fork(q,d,r*(i?.55:.7),depth-1)
     }
   }
   fork(new T.Vector3(x,y-2,z),new T.Vector3(-1,7,.3).multiplyScalar(k),1.21*k,6)
 }

 for(let [x,y,z,s] of [[-72,19,-95,1.3],[62,18,-82,1.6],[26,4,149,1.12],[-27,5,149,1.15]]){
   island(x,y,z,8,11,14);tree(x,y,z,s)
 }
 // Twin sluices sunk into the headland, with buttresses below the parapet.
 const trim=new T.Color(0xb09462),ash=new T.Color(0x787278),fire=new T.Color(1.34,.531,.19)
 function sconce(x,y,z,w,hot){
    const rise=1.58*w
    city.tower(x,y,z,8,trim,[[-.47*w,.04*w],[0,.72*w],[.12*w,.69*w]])
    lights.tower(x,y,z,8,hot?fire:candle,[[.11*w,.38*w],[rise*.66,.52*w],[rise,.36*w]])
    city.tower(x,y,z,8,trim,[[rise,.69*w],[rise+.12*w,.72*w],[rise+.79*w,.09*w]])
    for(const i of [-1,0,1]){
      const a=i*.98
      city.box(x+.515*w*sin(a),y,z+.515*w*cos(a),.073*w,rise,.083*w,slate)
    }
 }
 for(const sign of [-1,1]){
   const x=sign<0?-45:42
   const z=-62
   city.box(x,-14,-73,18,44,20,stone)
   for(const k of [-1,1]){
      const u=x+k*6.5
      city.tower(u,0,z,8,ash,[[-74,3.8],[-34,3.5],[-12,2.46],[-10,3.31],[9,2.3],[10,3.4],[12,3.4],[13,2.5],[27,2.5],[29,3.3],[30,3.22],[31,2.7]])
      city.tower(u,0,z,8,slate,[[31,2.91],[33,1.84],[40,.05]])
      for(const h of [-11,11,28,31])city.tower(u,h,z,8,trim,[[0,3.25],[.31,3.3]])
      for(const h of [0,16]){
        city.box(u,h+.88,z+2.4,1.66,4.33,.47,slate)
        city.box(u,h+1.71,z+2.76,1.52,.39,1.17,trim)
        sconce(u,h+2.05,z+3.14,1.06,h>0)
      }
   }
   city.box(x,16,z-.65,9,11,1.14,slate)
   city.box(x,27,z-.36,16,1.13,2.61,ash)
   for(let j=0;j<3;j++){
     let xx=sign*(16+j*8)
     city.tower(xx,0,-58,8,stone,[[-105,5],[-45,4.39],[-42,5],[-40,4.2],[3,3.28],[6,4.31],[9,4.31],[11,3.74],[23,3.29],[26,4.28],[29,4.31]])
     for(let h of [5,24])city.tower(xx,h,-58,8,ash,[[0,4.41],[.9,4.52]])
     city.box(xx,-10,-54,2.22,9.47,.41,slate)
     for(const h of [-10,-1.6])city.box(xx,h,-53.9,2.81,.63,.93,trim)
     sconce(xx,-6.45,-53.17,1.61,j===1)
   }
   city.box(24*sign,26,-61,25,3.5,13,ash)
 }
 // Hanging iron links spanning the great rift
 const link=new T.TorusGeometry(1,.188,5,10)
 link.scale(1.54,1,1)
 const chains=[]
 for(let s of [-1,1])for(let [x,y,z,X,Y,Z,sag] of [[27,20,-61,26,5,154,72],[4,4,156,20,18,-59,99]]){
    const at=t=>new T.Vector3(s*(x+(X-x)*t),y+(Y-y)*t-4*t*(1-t)*sag,z+(Z-z)*t)
    for(let t=0,i=0;t<1;i++){
      const p=at(t),d=at(t+.001).sub(p),m=new T.Object3D()
      m.position.copy(p);t+=.0025/d.length()
      m.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize());m.rotateX(i%2?1.49:.1)
      m.updateMatrix();chains.push(m.matrix)
    }
 }
 const links=new T.InstancedMesh(link,new T.MeshStandardMaterial({color:0x443937,roughness:.67,metalness:.41}),chains.length)
 chains.forEach((m,i)=>links.setMatrixAt(i,m));scene.add(links)
 branches.build(scene,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 city.build(scene,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})).name="Outer masonry"
 lights.build(scene,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
}

