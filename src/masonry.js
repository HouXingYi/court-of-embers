import * as T from './three.module.js'
const tau=2*Math.PI, {sin,cos,pow,abs}=Math
export function seeded(s){ return ()=> ((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296) }

// A small static mesh builder. Varying the vertex colors breaks up repeated stonework.
export class Mason {
  p=[]; c=[]; idx=[]
  v(x,y,z,c) { this.c.push(c.r,c.g,c.b);this.p.push(x,y,z);return this.p.length/3-1 }
  face(a,b,c,d){this.idx.push(a,b,c);if(d!==undefined)this.idx.push(c,d,a)}
  join(a,b,n){for(let i=0;i<n;i++){let j=(i+1)%n;this.face(a+i,b+i,b+j,a+j)}}
  ring(x,y,z,r,n,c,a=0,rz=r){
    const start=this.p.length/3
    for(let i=0;i<n;i++) this.v(x+r*cos(a+tau*i/n),y,z+rz*sin(a+tau*i/n),c)
    return start
  }
  tower(x,y,z,n,c,profile,a=0){
    let last
    for(const [h,r,tint=1] of profile){
      const row=this.ring(x,y+h,z,r,n,c.clone().multiplyScalar(tint),a)
      if(last!==undefined)this.join(last,row,n)
      last=row
    }
    for(let i=2;i<n;i++)this.face(last,last+i,last+i-1)
  }
  box(x,y,z,w,h,d,c){
    const b=this.ring(x,y,z,w*.7071,4,c,Math.PI/4,d*.7071)
    this.join(b,b+4,4);this.ring(x,y+h,z,w*.7071,4,c,Math.PI/4,d*.7071)
    this.face(b+4,b+7,b+6,b+5);this.face(b,b+1,b+2,b+3)
  }
  limb(p,q,ra,rb,c,n=5){
    let axis=q.clone().sub(p).normalize(),u=new T.Vector3(.2,0,1).cross(axis).normalize(),v=u.clone().cross(axis)
    const b=this.p.length/3
    for(let j=0;j<=1;j++){
      let r=j?rb:ra,o=j?q:p
      for(let i=0;i<n;i++){
        let a=tau*i/n,pt=o.clone().addScaledVector(u,r*cos(a)).addScaledVector(v,r*sin(a))
        this.v(pt.x,pt.y,pt.z,c)
      }
    }
    this.join(b,b+n,n)
  }
  build(scene,mat){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
    g.setIndex(this.idx)
    if(!mat.isMeshBasicMaterial)g.computeVertexNormals()
    const m=new T.Mesh(g,mat); scene.add(m);return m
  }
}
