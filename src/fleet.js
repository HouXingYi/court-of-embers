import {duration} from './cinema.js'
import * as T from './three.module.js'

const tau=2*Math.PI
const gold=0xd7a35c, iron=0x383336, keel=0x362623, oak=0x764b36, pine=0xaa7452

function sailcloth(red,rnd){
  const c=document.createElement('canvas')
  c.width=384;c.height=512
  const g=c.getContext('2d')
  g.fillStyle=red?'#902233':'#d2aa7a';g.fillRect(0,0,384,512)
  g.strokeStyle=red?'#efc880':'#733428'
  g.lineWidth=5
  g.strokeRect(9,10,366,487);g.lineWidth=2;g.strokeRect(16,16,352,474)
  const path=(...a)=>{g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.stroke()}
  const ring=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,tau);g.stroke()}
  for(let i=0;i<32;i++){
    let a=tau*i/32,r=i%4?94:123
    g.lineWidth=i%4?2:5
    path(192+Math.sin(a)*74,210+Math.cos(a)*74,192+Math.sin(a)*r,210+Math.cos(a)*r)
  }
  g.lineWidth=5
  ring(192,210,73);ring(192,210,61)
  for(let s of [-1,1]){
    path(192,42,192+s*24,170,192,326,192-s*24,170,192,42)
    path(192+s*133,127,192+s*133,238,192,386,192,436)
    path(192+s*116,281,192,412)
  }
  for(let i=0;i<24000;i++){
    g.fillStyle='rgba(29,16,12,'+rnd()*.16+')'
    g.fillRect(rnd()*384,rnd()*512,.5+3*rnd(),2+16*rnd())
  }
  for(let i=1;i<10;i++) {
    g.fillStyle='#230e0944';g.fillRect(i*38.4,0,1.9,512)
    g.fillStyle='#dec29838';g.fillRect(i*38.4+2,0,2,512)
  }
  for(let i=0;i<115;i++)g.clearRect(384*rnd(),512-316*rnd()**3,2+4*rnd(),4+20*rnd())
  for(let i=0;i<22;i++){
    let x=rnd()*384,h=12+130*rnd()**2
    g.clearRect(x,512-h,1.9+rnd()*5,h)
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  return new T.MeshLambertMaterial({side:T.DoubleSide,map,alphaTest:.46,emissiveMap:map,emissive:0x756456})
}

// Local coordinates for grain and caulking. The dark tide mark follows
// open water, so the highlights travel over the hull as the ship heels.
function tarAndOak(material){
  material.customProgramCacheKey=()=> 'strakes-v1'
  material.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 vHull;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vHull=position;
    `)
    sh.fragmentShader='varying vec3 vHull;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      if(vHull.y<6.55){
        float sheer=pow(min(abs(vHull.x)*.066,1.),4.)*mix(2.,2.8,step(0.,vHull.x));
        vec2 uv=vec2(vHull.x,vHull.y-sheer);
        vec2 wood=texture2D(uField,uv*vec2(.014,.238)).rg;
        float fibre=texture2D(uField,uv*vec2(.039,.83)+.024*wood).g;
        float water=vWs.y+109.+.35*(wood.x-.5)+.12*(fibre-.5);
        float wet=1.-smoothstep(-.14,1.13,water);
        float salt=exp(-abs(water-.42)*6.)*wood.y;
        float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        outgoingLight*=mix(vec3(1.),vec3(.39,.49,.47),wet)*(.60+.51*wood.g+.31*fibre);
        outgoingLight+=vec3(.033,.057,.066)*(wet*(.18+1.2*rim)+salt);
      }
      #include <opaque_fragment>
    `)
  }
}

// Each ship crosses the camera's sightline near the long axis of a separate
// circuit. The tangent gives an unbroken heading even round the headlands.
function course(boat,wake,cx,cz,yaw,scale,id){
  const bearing=Math.cos(yaw),side=Math.sin(yaw)
  const a=[34,26,31,27][id],b=[20,17,20,16][id],delay=[54,50,59,44][id]
  return seconds=>{
    const u=tau*(seconds-delay)/duration
    const dx=a*Math.sin(u),dz=b*(1-Math.cos(u))
    const heading=yaw-Math.atan2(b*Math.sin(u),a*Math.cos(u))
    const x=cx+bearing*dx+side*dz,z=cz-side*dx+bearing*dz
    boat.position.set(x,-109,z)
    boat.rotation.y=heading
    // Inverse hull transform for the wake in the ocean shader.
    wake.set(x,z,Math.cos(heading)/scale,-Math.sin(heading)/scale)
  }
}

export function createFleet(scene,air,wakes){
  let seed=2765
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const cloth=[sailcloth(false,rnd),sailcloth(true,rnd)]
  const fleet=new T.Group(),movement=[]
  fleet.name='Pilgrims of the inner sea'
  scene.add(fleet)
  function vessel(cx,cz,yaw,scale,id){
    const rich=id===0
    const boat=new T.Group(),hull=new T.Group()
    fleet.add(boat);boat.add(hull)
    boat.scale.setScalar(scale)
    const points=[],colors=[],hot=[],emission=[],lanterns=[]
    function tri(a,b,c,col,k=1){
      const lit=k>2, vs=lit?hot:points,cs=lit?emission:colors
      vs.push(...a,...b,...c)
      const tint=new T.Color(col).multiplyScalar(k)
      for(let i=0;i<3;i++)cs.push(tint.r,tint.g,tint.b)
    }
    function quad(a,b,c,d,col,k){tri(a,b,c,col,k);tri(a,c,d,col,k)}
    function beam(a,b,r,c,k=1,n=4,r2=r){
      const axis=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).normalize()
      const u=new T.Vector3(.13,.18,1).cross(axis).normalize(),v=u.clone().cross(axis)
      function ring(p,s){
        return Array.from({length:n},(_,i)=>new T.Vector3(...p)
          .addScaledVector(u,s*Math.cos(i*tau/n)).addScaledVector(v,s*Math.sin(i*tau/n)).toArray())
      }
      let root=ring(a,r),end=ring(b,r2)
      for(let i=0;i<n;i++)quad(root[i],root[(i+1)%n],end[(i+1)%n],end[i],c,k)
    }
    function lamp(x,y,z,k=1){
      const p=a=>[x,y+a*k,z]
      if(rich){
        const phase=.5+.5*Math.sin(x*7.21+z*2.74+y)
        lanterns.push({x,y,z,power:k*(.41+.59*phase)})
        const cage=(i,h,r)=>[x+k*r*Math.sin(i*tau/6),y+k*h,z+k*r*Math.cos(i*tau/6)]
        beam(p(-.69),p(-.29),.087*k,iron)
        beam(p(-.31),p(-.19),.17*k,iron,1,6,.327*k)
        beam(p(-.2),p(-.135),.335*k,gold,1,6)
        beam(p(-.142),p(.305),.236*k,phase>.72?0xffc979:phase>.23?0xff9e39:0xc45422,2.12+phase*1.37,6)
        beam(p(.294),p(.38),.37*k,iron,1,6)
        beam(p(.38),p(.673),.411*k,0x805032,1,6,.062*k)
        beam(p(.63),p(.748),.091*k,gold,1,5,.008*k)
        for(let j=0;j<6;j++){
          beam(cage(j,-.17,.268),cage(j,.32,.304),k*.031,iron,1,4)
          beam(cage(j,.38,.41),cage(j+1,.38,.41),k*.026,gold,1,4)
        }
        return
      }
      beam(p(-.6),p(-.29),.084*k,iron)
      beam(p(-.29),p(-.16),.21*k,gold,1,5,.35*k)
      beam(p(-.16),p(.27),.26*k,0xffa945,2.9,6)
      beam(p(.27),p(.62),.41*k,gold,1,6,.03*k)
    }
    // Each strake follows a section of the keeled hull, rising toward bow and stern.
    function shape(t,v,s){
      let w=Math.max(0,1-Math.abs(t)**2.35)
      return [t*(13.82+1.57*v),-2.31+5.52*v+(t>0?2.8:2)*t**4, s*(.085+w**.81*(1.03+2.69*Math.sin(v*1.94)))]
    }
    let N=rich?27:16,rows=rich?10:6
    for(let i=0;i<N;i++){
      let t=2*i/N-1,u=t+2/N
      quad(shape(t,1,-1),shape(t,1,1),shape(u,1,1),shape(u,1,-1),oak,.84+.25*rnd())
      for(let s of [-1,1]){
        if(rich){
          for(let j=3;j<rows;j++){
            const h=j/rows
            beam(shape(t,h,s),shape(u,h,s),.029,keel,.67,3)
            if((i+j*3+(j%3))%5===0){
              beam(shape(t,h,s),shape(t,h+.10,s),.029,keel,.52,4)
              for(const d of [-.009,.009]){
                const [x,y,z]=shape(t+d,.05+h,s)
                beam([x,y,z-.061*s],[x,y,z+.042*s],.06,iron,1.2,5,.014)
              }
            }
          }
          for(let j=1;j<5;j++){
            const v=.643+j*.042
            const p=(f,h)=>{
              const [x,y,z]=shape(t+(u-t)*f,v+h,s)
              return [x,y,z+.024*s]
            }
            tri(p(.08,0),p(.72,.006),p(.19,.011),pine,.56)
          }
        }
        for(let j=0;j<rows;j++){
          let a=j/rows,b=(j+1)/rows
          quad(shape(t,a,s),shape(u,a,s),shape(u,b,s),shape(t,b,s),j%3===0?keel:oak,(.58+.59*rnd())*(rich?.93+.24*Math.cos(.97*Math.floor((i+3*j)/5)+3.1*j):1))
        }
        for(let h of [.58,.87,1])beam(shape(t,h,s),shape(u,h,s),h===1?.18:.089,h===.58?pine:gold,.87,3)
        const rail=(t,h)=>{let [x,y,z]=shape(t,1,s);return [x,y+h,z]}
        beam(rail(t,0),rail(t,.86),.086,oak)
        beam(rail(t,.86),rail(u,.86),.088,pine,1,3)
        if(rich){
          beam(rail(t,.36),rail(u,.36),.047,gold,1,3)
          for(let v of [.1,.62]) {
            const a=t+(u-t)*v
            let [x,y,z]=shape(a,.783,s)
            if(i%4!==0||i<2||i>22){
              beam([x,y-.13,z],[x,y+.13,z],.069,gold,.73,4)
            }else if(v<.5){
              const q=(a,h)=>{
                const p=shape(a/(13.82+1.57*.783)+t+(u-t)*.35,.783+h/5.52,s)
                p[2]+=.039*s
                return p
              }
              const corners=[q(0,.23),q(.32,0),q(0,-.23),q(-.32,0)]
              for(let j=0;j<4;j++)beam(corners[j],corners[(j+1)%4],.045,gold,.97)
            }
          }
        }
        if(rich){
          if([2,7,14,22,25].includes(i))lamp(...rail(t,1.29),i===14?1.19:i===22?.79:.93)
        }else if(i%4===2)lamp(...rail(t,1.22),.81)
      }
    }
    // Curling bronze prow and matching carved transom.
    for(let s of [-1,1]){
      let [x,y]=shape(s,1,1)
      beam([x,y-.4,0],[x+s*1.3,y+2.3,0],.46,oak,1,6,.3)
      let p=[x+s*1.3,y+2.3,0]
      for(let j=1;j<=18;j++){
        const a=j*.286,r=1.33-.047*j
        let q=[x+s*(r*Math.cos(a)+.02),y+2.3+r*Math.sin(a),0]
        beam(p,q,.247-j*.008,gold,1,5)
        p=q
      }
      lamp(x,y+2.51,0,1.16)
      for(let side of [-1,1]){
        const top=[x+s*1.26,y+2.04,side*.26]
        for(let j=1;j<=4;j++){
          const a=shape(s*(1-.029*j),1,side)
          beam(a,[top[0]-.08*s*j,top[1]-.32*j,top[2]],.062,gold,1.08,4,.092)
        }
        beam(shape(s,.27,side),[x+s*1.31,y+2.27,side*.18],.069,gold,1,4)
      }
      beam([x,y-.08,0],[x,y+2.29,0],.106,iron)
    }
    for(let s of [-1,1]){
      let z=1.94*s
      quad([-12,3.54,z],[-8,3.23,z],[-8,5.37,z],[-12,5.37,z],keel)
      quad([-12.5,5.3,z*1.21],[-7.6,5.3,z*1.21],[-7.6,6.48,0],[-12.5,6.48,0],iron)
      for(let j=0;j<5;j++){
        let x=-11.6+.76*j
        if(rich){
          const q=(a,h)=>[x+a,h,z+s*.038]
          quad(q(-.25,4),q(.25,4),q(.25,4.99),q(-.25,4.99),j===1?0xcc6123:0xffac51,[2.3,2.1,3.15,2.55,2.12][j])
          for(const d of [-.26,0,.26])beam(q(d,3.95),q(d,5.07),.039,iron)
          for(const h of [4,4.62,5])beam(q(-.295,h),q(.295,h),.044,h===4.62?iron:pine)
        }else beam([x,4.1,z],[x,4.98,z],.222,0xff9943,2.14,5)
        beam([x-.3,3.52,z],[x-.3,5.32,z],.075,pine)
      }
      const x=s<0?-12:-8
      quad([x,3.47,-1.94],[x,3.47,1.94],[x,5.38,1.94],[x,5.38,-1.94],oak)
      tri([x,5.32,-2.3],[x,5.32,2.3],[x,6.52,0],gold,.73)
    }
    if(rich){
      // Gear is baked into the wood batch. The coils have a hanging turn
      // outside the rail so their weight reads even down at the waterline.
      const hemp=0xad8257,linen=0xb9a27e,tar=0x332421
      const deck=x=>shape(x/15.39,1,1)[1]
      function run(n,p,r,col){
        let a=p(0)
        for(let i=1;i<=n;i++){
          const b=p(i/n)
          beam(a,b,r,col,.95,4);a=b
        }
      }
      function bollard(x,z,h){
        const post=t=>[x,deck(x)+t,z]
        beam(post(-.09),post(h),.16,oak,.84,7,.135)
        beam(post(.04),post(.22),.205,iron,1,7)
        beam(post(h-.15),post(h),.205,tar,1,7)
        beam(post(h),post(h+.046),.206,gold,.58,7,.001)
        beam([x-.31,deck(x)+h*.68,z],[x+.31,deck(x)+h*.68,z],.057,iron,.91,6)
      }
      for(const s of [-1,1]){
        for(const x of [-6.3,3.66,9.6]){
          const [,y,w]=shape(x/15.39,1,s)
          const z=w-.33*s
          bollard(x,z,1.06)
          bollard(x+.54,z,1.01)
          run(54,u=>{
            const a=u*tau*3.15
            return [x+.26+.48*Math.cos(a),y+.29+u*.31,z+.227*Math.sin(a)]
          },.053,hemp)
          run(8,u=>[x+.12,y+.52+.5*Math.sin(u*2.66),z+s*u*.53],.055,hemp)
          run(48,u=>[x+.12+(.27+.1*u)*Math.cos(u*tau*3),
            y+.23+(.61+.12*u)*Math.sin(u*tau*3),w+s*(.14+.146*u)],.053,hemp)
        }
        // Lashings indent the furled canvas on the open waist.
        for(const [x,len,z,r] of [[-.53,4.23,2.38,.43],[-5.26,2.59,2.23,.35],[5.64,2.38,1.63,.38]]){
          const at=t=>[x+t*len,deck(x+t*len)+r+.08,z*s]
          const rad=j=>r*(j%4===2?.92:1+.042*Math.sin(7.8*j))
          for(let j=0;j<12;j++){
            beam(at(j/12),at((j+1)/12),rad(j),linen,.83+.19*Math.cos(.42*j),11,rad(j+1))
            if(j%4===2)beam(at(j/12-.018),at(j/12+.018),1.013*r,tar,1,11)
          }
          for(const t of [0,1]){
            const [X,Y,Z]=at(t)
            beam(at(t),[X+(t-.5)*.05,Y,Z],r,linen,.7,11,.01)
            run(28,u=>[X+(t-.5)*.12,Y+r*u*.82*Math.sin(u*tau*2),Z+r*u*.82*Math.cos(u*tau*2)],.024,tar)
          }
        }
        for(const x of [-4.8,-3.71,.71,5.2]){
          const y=deck(x),z=s*1.15
          const at=h=>[x,y+h,z]
          beam(at(0),at(.6),.375,oak,1.46,10,.451)
          beam(at(.6),at(1.16),.451,pine,.76,10,.375)
          beam(at(1.16),at(1.18),.38,oak,1,10,0)
          for(const h of [.12,.46,.89,1.08])beam(at(h),at(h+.072),.41+.064*Math.sin(h*2.65),iron,1,10)
        }
        // A slack backstay and a lighter downhaul between the yards.
        for(const [a,b,slack] of [[[-1,22.7,0],[-10.16,17.3,1.43*s],.92],
          [[-1,21.83,0],[9.17,17.16,s*1.36],1.25],[[9.17,16.2,0],[15.3,6.66,s*.27],.61],
          [[-1,21.14,0],[-13.48,5.13,s*.88],.55]]){
          run(12,t=>a.map((v,j)=>v+(b[j]-v)*t-(j===1?4*slack*t*(1-t):0)),.037,tar)
        }
      }
    }
    const animate=[]
    function pennant(x,y,length){
      const g=new T.PlaneGeometry(1,1,16,2)
      const pos=g.attributes.position
      const colors=[]
      for(let i=0;i<pos.count;i++){
        const shade=new T.Color(i<17||i>=34?gold:0xa61624)
        colors.push(shade.r,shade.g,shade.b)
      }
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
      hull.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
      animate.push(time=>{
        for(let j=0;j<pos.count;j++){
          const u=(j%17)/16,v=Math.floor(j/17)-1
          const a=9*u-time*3+x
          pos.setXYZ(j,x-length*u,y+.41*v*(1-.67*u)-u*.24+u*.19*Math.sin(a*.61),
                       -u*(1.12+.45*Math.cos(a)))
        }
        pos.needsUpdate=true;g.computeVertexNormals()
      })
    }
    function mast(x,height,w,h,red,twist){
      const top=height-2.33
      beam([x,3.15,0],[x,height,0],.267,oak,1,8,.115)
      lamp(x,height+.22,0,1.23)
      if(x===-1 || rich)pennant(x,height-.71,x===-1?5.1:3.1)
      if(x===-1){
        const y=height-1.87
        beam([x,y-.54,0],[x,y,0],.31,oak,1,10,1.01)
        const ring=(i,h)=>[x+Math.cos(i*tau/10),y+h,Math.sin(i*tau/10)]
        for(let i=0;i<10;i++){
          beam(ring(i,0),ring(i,.59),.041,gold)
          beam(ring(i,.59),ring(i+1,.59),.052,pine)
          beam(ring(i,0),ring(i+1,0),.081,gold)
        }
      }
      const yard=(u,v)=>[x+w*u,top-h*v,w*u*twist]
      beam(yard(-.56,0),yard(.56,0),.124,pine,1,5)
      for(let side of [-1,1]){
        let deck=shape((x+side*3)/15.39,1,side)
        beam([x,height-.54,0],deck,.054,iron,1,3)
        beam([x,height-.25,0],yard(side*.55,0),.048,iron,1,3)
        beam(yard(side*.5,0),deck,.038,keel,1,3)
        beam(yard(side*.46,1),shape((x+side*5)/15.39,1,-side),.052,keel,1,3)
        if(rich){
          const foot=shape((x-2.5)/15.39,1,side)
          const crown=new T.Vector3(x,height-.43,0)
          beam(crown.toArray(),foot,.042,iron,1,3)
          const start=new T.Vector3(...foot), end=new T.Vector3(...deck)
          if(side>0) for(let j=0;j<14;j++){
            const f=j/18
            beam(start.clone().lerp(crown,f).toArray(),end.clone().lerp(crown,f).toArray(),.027,oak,1,3)
          }
        }
      }
      if(rich){
        const crown=new T.Vector3(x,height-.43,0)
        const start=new T.Vector3(...shape((x-3)/15.39,1,-1))
        const end=new T.Vector3(...shape((x+.4)/15.39,1,-1))
        beam(end.toArray(),crown.toArray(),.044,keel,1,3)
        for(let j=0;j<14;j++){
          const f=j/18
          beam(start.clone().lerp(crown,f).toArray(),end.clone().lerp(crown,f).toArray(),.031,oak,1.05,3)
        }
      }
      const nx=rich?24:12, ny=rich?13:7
      const g=new T.PlaneGeometry(w,h,nx,ny),p=g.attributes.position
      const fray=Array.from({length:nx+1},()=>rnd()**4*.69)
      const sail=new T.Mesh(g,cloth[red?1:0])
      hull.add(sail)
      animate.push(time=>{
        for(let i=0;i<p.count;i++){
          let u=(i%(nx+1))/nx-.5,v=Math.floor(i/(nx+1))/ny
          const billow=Math.sin(Math.PI*v)*(.84+.13*Math.cos(time*1.5+x))
          const fold=Math.sin(28*u+3*v-time*1.62+x)*v
          p.setXYZ(i,x+w*u*(1-.085*v)+.27*billow,top-h*v+(1.2-5*u*u+fray[i%(nx+1)])*v**4+.17*fold,
            w*u*twist-billow*w*.16+.21*fold)
        }
        p.needsUpdate=true;g.computeVertexNormals()
      })
    }
    mast(-1,24.6,12.73,14.61,id!==1,.35)
    mast(9.17,18.5,7.48,9.51,id===1,.48)
    if(rich||id===2)mast(-10.16,18.8,6.92,8.83,false,.53)
    beam([-1,24.34,0],[9.17,18.27,0],.048,keel,1,3)
    beam([9.17,18.27,0],[15.3,6.41,0],.048,keel,1,3)
    beam([-1,24.34,0],[-15,5.54,0],.048,keel,1,3)
    function batch(pos,col,mat){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
      g.setAttribute('color',new T.Float32BufferAttribute(col,3))
      g.computeVertexNormals()
      hull.add(new T.Mesh(g,mat))
    }
    const wood=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
    if(rich){
      tarAndOak(wood)
      // Bake nearby pools of firelight once, in the ship's own frame.
      for(let i=0;i<points.length;i+=3){
        for(const lamp of lanterns){
          const dx=points[i]-lamp.x
          if(Math.abs(dx)>2.65)continue
          const dy=points[i+1]-lamp.y,dz=points[i+2]-lamp.z
          const d=dx*dx+dy*dy+dz*dz
          if(d>7)continue
          const light=lamp.power*(1-d/7)**2/(.6+d)
          colors[i]+=(.068+.86*colors[i])*light
          colors[i+1]+=(.019+.45*colors[i+1])*light
          colors[i+2]+=.003*light
        }
      }
    }
    batch(points,colors,wood)
    batch(hot,emission,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}))
    const sail=course(boat,wakes[id],cx,cz,yaw,scale,id)
    movement.push(time=>{
      const phase=time*.74+id*2.3
      sail(time)
      const swell=Math.sin(.53*time+id*.9)
      hull.position.y=.134*Math.sin(phase)+.058*swell
      hull.rotation.x=.032*Math.sin(phase*.74)+.013*swell+.014
      hull.rotation.z=.014*Math.sin(phase*.94+.86)+.005*Math.cos(phase*1.36)
      for(let step of animate)step(time)
    })
  }
  vessel(167,58,-2.65,1,0)
  vessel(122,80,-2.44,.72,1)
  vessel(185,-24,-2.31,.84,2)
  vessel(265,-107,-2.58,.69,3)
  fleet.traverse(m=>m.userData.distant=true)
  if(air)air.weather(fleet,false)
  movement.forEach(f=>f(0))
  return t=>movement.forEach(f=>f(t))
}
