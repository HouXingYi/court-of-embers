import * as T from './three.module.js'
import {layPavement} from './causeway.js'

// All building coordinates are relative to the sloping pavement.
const grade = z => 32 - .1 * (z + 68)
const span = 218 / 7
const tau = Math.PI * 2
const rgb = (c, v=1) => new T.Color(c).multiplyScalar(v)
const stone=0x54505a, pale=0x817973, dark=0x2f2b33, bronze=0x99734a, gilt=0xd9a958

export function createBridge(scene) {
  let seed=7163
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const group=new T.Group()
  group.name='Causeway of the vigil'
  scene.add(group)
  let vertices=[],colors=[]
  const standards=[],coals=[], detail=Array.from({length:14},()=>({v:[],c:[]}))
  // Fine masonry is drawn only within two spans. Main silhouettes remain at every range.
  function nearby(z,make) {
    const p=vertices,c=colors, batch=detail[T.MathUtils.clamp(Math.floor((z+68)*14/218),0,13)]
    vertices=batch.v;colors=batch.c
    make()
    vertices=p;colors=c
  }
  let wear=482498201
  const fleck=()=>((wear=Math.imul(1664525,wear)+1013904223>>>0)/4294967296)
  const add=(p,c)=>{
    const [x,y,z]=p
    vertices.push(x,y+grade(z),z)
    colors.push(c.r,c.g,c.b)
  }
  const tri=(a,b,c,col)=>{add(a,col);add(b,col);add(c,col)}
  const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)}
  function join(a,b,col) {
    for(let i=0;i<a.length;i++){
      let j=(i+1)%a.length
      quad(a[i],a[j],b[j],b[i],col)
    }
  }
  function cap(a,col) {for(let i=2;i<a.length;i++)tri(a[0],a[i-1],a[i],col)}
  function rect(x,y,z,w,l) {
    return [[x-w/2,y,z+l/2],[x+w/2,y,z+l/2],[x+w/2,y,z-l/2],[x-w/2,y,z-l/2]]
  }
  function box(x,y,z,w,h,l,c,v=1,k=1) {
    let a=rect(x,y,z,w,l), b=rect(x,y+h,z,w*k,l*k)
    join(a,b,rgb(c,v));cap(b,rgb(c,v*1.14));cap(a.reverse(),rgb(c,v*.53))
  }
  function pyr(x,y,z,r,h,r2,n,c,v=1,ang=0) {
    const loop=(radius,level)=>Array.from({length:n},(_,i)=>{
      let a=(i+.5)*tau/n+ang
      return [x+radius*Math.cos(a),level,z-radius*Math.sin(a)]
    })
    let a=loop(r,y),b=loop(r2,y+h)
    join(a,b,rgb(c,v));cap(b,rgb(c,v*1.1))
  }
  function rod(a,b,r,c,v=1,sides=5,r2=r){
    const axis=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).normalize()
    const u=new T.Vector3(.19,0,1).cross(axis).normalize(), w=u.clone().cross(axis)
    const end=(p,k)=>Array.from({length:sides},(_,i)=>new T.Vector3(...p)
      .addScaledVector(u,k*Math.sin(i*tau/sides)).addScaledVector(w,k*Math.cos(i*tau/sides)).toArray())
    join(end(a,r),end(b,r2),rgb(c,v))
  }
  // Hand-cut blocks with clipped edges and two-tone chamfers.
  function slab(x,y,z,w,h,l,c,v) {
    const b=Math.min(.026+fleck()*.018,h*.25)
    const rim=rect(x,y,z,w,l)
    if(fleck()<.72) {
      const i=~~(4*fleck()), [a,,d]=rim[i], [e,,f]=rim[(i+3)%4], [g,,k]=rim[(i+1)%4]
      const m=.036+fleck()**2*.15
      rim.splice(i,1,[a+(e-a)*m,y,d+(f-d)*m],[a+(g-a)*m,y,d+(k-d)*m])
    }
    // Spalling runs along the exposed outer fillets. Irregular wear along
    // each long edge is visible from the knight-height tracking camera.
    if(y>.36){
      for(let i=rim.length-1;i>=0;i--){
        const a=rim[i],q=rim[(i+1)%rim.length]
        if(Math.abs(a[2]-q[2])<1.2)continue
        const blend=(f,k)=>[a[0]*(1-f)+q[0]*f+Math.sign(x-a[0])*k,y,a[2]*(1-f)+q[2]*f]
        let u=.19+.56*trim()
        rim.splice(i+1,0,blend(u-.08,0),blend(u,trim()**2*.097),blend(u+.10,.004))
      }
    }
    let mid=rim.map(([a,,d])=>[a,y+h-b-trim()*.016,d])
    let top=rim.map(([a,,d])=>[a+Math.sign(x-a)*(b+trim()*.012),y+h-trim()*.008,d+Math.sign(z-d)*b])
    join(rim,mid,rgb(c,v*.39));join(mid,top,rgb(c,v*1.36));cap(top,rgb(c,v))
  }
  // Bronze inlay, partly buried in the paving.
  function line(x,z,u,w,d,c,v,y=.006) {
    let a=Math.atan2(w-z,u-x)
    let dx=Math.sin(a)*d/2,dz=-Math.cos(a)*d/2
    quad([x-dx,y,z-dz],[u-dx,y,w-dz],[u+dx,y,w+dz],[x+dx,y,z+dz],rgb(c,v))
  }
  box(0,-1.35,41,11.92,1.17,218,dark,.4)
  // The old bronze wayfinding marks fit in two narrow basalt channels.
  let patina=622315
  const trim=()=>((patina=Math.imul(1664525,patina)+1013904223>>>0)/4294967296)
  const row=218/210
  for(let i=0;i<210;i++){
    const z=-68+(i+.5)*row
    for(let s of [-1,1]){
      let a=z-row*.5+.049,b=z+row*.5-.049,u=s*1.36
      const shine=.41+trim()*.53
      box(u,-.176,z,.437,.176,row-.021,0x48434a,.65+.40*trim())
      if(i%7===4){
        for(let q of [-1,1])for(let h of [-1,1])line(u+q*.144,z,u,z+h*.37,.029,gilt,shine*.74)
        pyr(u,.006,z,.065,.015,.038,6,bronze)
      }else if(trim()>.09){
        line(u,a,u,b,.036,bronze,shine)
      }
      nearby(z,()=>{
        for(let q of [-1,1]){
          if(trim()>.1)line(u+q*.147,a,u+q*.147,b,.0165,gilt,shine*.64)
          if(i%7!==4 && trim()<.67)for(let k of [-1,1]){
            line(u,z+k*.345,u+q*.08,z+k*.425,.02,bronze,shine)
          }
        }
      })
    }
  }

  // Masonry vaults and banded archivolts.
  function vault(cz) {
    const half=span/2
    for(let sign of [-1,1]){
      function p(i,x,offset){
        let a=i*Math.PI/36
        return [x,-20.8+(18.3+offset)*Math.sin(a*.83),cz+sign*(half-2+offset)*Math.cos(a)]
      }
      for(let i=0;i<18;i++){
        // Mirrored lancets rise towards the centre of each span.
        let a=p(i,5.51,0), b=p(i+1,5.51,0)
        let e=[-5.51,a[1],a[2]], f=[-5.51,b[1],b[2]]
        quad(a,b,f,e,rgb(dark,.85))
        for(let s of [-1,1]){
          let x=s*5.5, d=s*5.91
          let l=[x,a[1],a[2]],r=[x,b[1],b[2]]
          quad(l,r,[x,-1.2,r[2]],[x,-1.2,l[2]],rgb(stone,.66))
          let o=[d,a[1],a[2]],u=[d,b[1],b[2]],y=p(i+.02,d,1.15),v=p(i+.98,d,1.15)
          quad(o,u,v,y,rgb(pale,.63+.4*rand()))
          quad(o,u,r,l,rgb(dark))
          quad(v,y,[x,y[1],y[2]],[x,v[1],v[2]],rgb(pale))
          // A projecting carved rib along the intrados and a shadow gap below the key.
          let tip=s*6.08
          for(const [a1,a2,r1,r2,c] of [[.04,.19,d,tip,pale],[.19,.27,tip,d,bronze],[.78,.93,d,tip,dark],[.93,1.07,tip,d,pale]]){
            quad(p(i,r1,a1),p(i+1,r1,a1),p(i+1,r2,a2),p(i,r2,a2),rgb(c,.85))
          }
          const rib=u=>[p(u,s*3.8,0),p(u,s*3.6,-.42),p(u,s*3.28,-.5),p(u,s*3.01,-.42),p(u,s*2.81,0)]
          join(rib(i),rib(i+1),rgb(stone,1.05))
        }
      }
    }
    for(let s of [-1,1]){
      box(5.65*s,-1.75,cz,.92,.51,span,pale,.68)
      box(5.78*s,-.69,cz,.65,.44,span,pale,.72)
      for(let j=-3;j<4;j++){
        const y=-2.73-j*j*.62,z=cz+j*4.23
        box(5.8*s,y,z,.63,-1.71-y,.76,stone,1,1.25)
        box(5.8*s,-2.34,z,.96,.54,1.03,pale,.83,1.17)
        pyr(5.83*s,y-.82,z,.05,.92,.56,4,pale,.8)
        if(j!==0){
          const x=6.19*s
          for(let k of [-1,1])rod([x,y+.13,z+k*.28],[x,-2.1,z+k*.28],.101,pale,.91,4)
        }
      }
    }
  }
  for(let i=0;i<7;i++)vault(-68+(i+.5)*span)
  for(let i=0;i<=7;i++){
    let z=-68+i*span
    box(0,-160,z,14.2,141,7.4,stone,.71,.69)
    for(let side of [-1,1]){
      for(let j=-1;j<=1;j++){
        const x=j*3.83
        rod([x,-156,z+side*3.66],[x,-20.8,z+side*2.38],.74,stone,.88,6,.48)
        for(let h of [-103,-70,-42,-25])pyr(x,h,z+side*(2.38+(-h-20)*.009),.98,.78,1.12,6,pale,.6)
      }
    }
    box(0,-21,z,12.4,1.5,6.34,pale,.71)
    for(let s of [-1,1]){
      let x=6.1*s
      pyr(x,-160,z,5.82,139,2.44,10,stone,.73)
      // Ten projecting ribs form a bundled shaft disappearing into the tidal basin.
      for(let k=-3;k<4;k++){
        let a=k*Math.PI/5
        const v=(h,r)=>[x+s*r*Math.cos(a),h,z+r*Math.sin(a)]
        rod(v(-159,5.52),v(-20.98,2.36),.61,pale,.66,5,.27)
        rod(v(-20,2.20),v(-1.6,1.81),.23,pale,.8,5,.16)
        if(k%2===0){
          const [u,,w]=v(-10,2.28)
          pyr(u,-14.3,w,.06,1.45,.56,6,pale,.69)
          pyr(u,-12.9,w,.6,.24,.66,6,stone)
          pyr(u,-12.67,w,.49,5.7,.37,6,pale,.77)
          pyr(u,-7,w,.59,2.98,.02,6,dark)
        }
      }
      for(let h of [-107,-72,-46,-30,-21,-19,-5]){
        let r=h < -20? 2.73+(-h-21)*.024:2.54
        pyr(x,h,z,r,.82,r+.33,10,pale,.73)
        pyr(x,h+.82,z,r+.33,.29,r+.29,10,dark)
        pyr(x,h+1.11,z,r+.29,.35,r,10,stone,1.12)
      }
      pyr(x,-20.5,z,2.32,19.3,1.82,10,stone)
      pyr(x,-2,z,1.89,1.94,2.14,8,pale,.8)
      pyr(x,-.1,z,2.17,.2,2.17,8,stone)
      spire(x,.1,z,.95, (s<0&&z>58)||i===6||rand()<.22)
    }
  }
  function spire(x,y,z,r,ruin) {
    box(x,y,z,2*r,.38,2*r,pale,.77)
    box(x,y+.38,z,1.77*r,1.33,1.77*r,stone,.96,.92)
    box(x,y+1.7,z,2*r,.28,2*r,pale,.79)
    for(let k=0;k<4;k++){
      const u=x+Math.cos(k*tau/4)*1.05,v=z+Math.sin(k*tau/4)*1.05
      pyr(u,y+.37,v,.24,1.39,.19,6,pale,.72)
    }
    nearby(z,()=>{
      const h=.89*r
      for(let side=0;side<4;side++){
        const a=side*tau/4
        const point=(u,v,d=0)=>[x+u*Math.cos(a)+(h+d)*Math.sin(a),y+v,z-u*Math.sin(a)+(h+d)*Math.cos(a)]
        for(let i=-1;i<=1;i++){
          const u=i*.54
          let p=(t,v,f)=>point(u+t,v,.003+f)
          const recess=rgb(dark,.44+fleck()*.23)
          quad(p(-.215,.395,0),p(.215,.395,0),p(.215,1.27,0),p(-.215,1.27,0),recess)
          tri(p(-.215,1.27,0),p(.215,1.27,0),p(0,1.571,0),recess)
          for(let d of [-1,1]){
            const col=(t,v)=>p(t*d,v,.048)
            rod(col(.233,.39),col(.233,1.27),.045,pale,.98,4)
            rod(col(.233,1.27),col(.168,1.45),.049,pale,.94,4)
            rod(col(.168,1.45),col(0,1.59),.049,pale,.96,4)
          }
          if(i===0||fleck()>.36){
            // A small eroded votive relief in each surviving niche.
            const [px,,pz]=p(0,0,.069)
            const height=.54+fleck()*.23
            pyr(px,y+.428,pz,.17,height,.08,6,pale,.86)
            pyr(px,y+.428+height,pz,.109,.186,.026,6,stone,1.08)
            for(let dir of [-1,1])rod(p(dir*.129,.56,.11),p(dir*.061,.42+height,.12),.038,pale,.65,4)
            if(i===0 && fleck()>.32){
              for(let j=0;j<10;j++){
                const piece=k=>p(.139*Math.cos(tau*k/10),height+.53+.139*Math.sin(tau*k/10),.03)
                rod(piece(j),piece(j+1),.015,bronze,.98,3)
              }
            }
          }
        }
      }
      box(x,y+1.57,z,1.901,.04,1.901,bronze,.79)
      box(x,y+1.61,z,1.932,.08,1.932,pale,.78)
    })
    if(ruin){
      pyr(x,y+1.92,z,.86,.31,.65,6,dark)
      for(let k=0;k<7;k++){
        let a=k*tau/7
        pyr(x+.56*Math.cos(a),y+1.94,z+.56*Math.sin(a),.26,.23+fleck()*.58,.09+fleck()*.13,5,stone,.71+fleck()*.46)
      }
      return
    }
    pyr(x,y+1.94,z,.87,2.5,.74,8,stone,.92)
    for(let i=0;i<4;i++){
      let u=x+.55*Math.sign(Math.sin(i*1.57+.8)),v=z+.55*Math.sign(Math.cos(i*1.57+.8))
      pyr(u,y+1.94,v,.24,2.9,.18,4,pale,.8)
      pyr(u,y+4.84,v,.27,1.13,.01,4,dark)
    }
    pyr(x,y+4.3,z,.96,.22,.89,8,pale,.85)
    pyr(x,y+4.5,z,.83,3.2,.08,8,dark)
    pyr(x,y+7.55,z,.05,.25,.17,5,bronze)
    pyr(x,y+7.8,z,.17,.92,.001,5,gilt,.76)
  }


  // Pierced balustrade with paired cusped lancets, kept below the horizon.
  function arcade(s,z,length){
    const x=s*5.61
    slab(x,0,z,.69,.20,length-.016,stone,1.1)
    slab(x,.91,z,.71,.14,length-.02,pale,.91)
    nearby(z,()=>{
      box(x,.875,z,.573,.044,length-.044,stone,.78)
      box(x,.853,z,.529,.03,length-.061,pale,.92)
      for(let side of [-1,1]){
        let post=z+side*length*.392
        box(x,.966,post,.72,.093,.065,bronze,.57)
        const head=x-s*.361
        pyr(head,.988,post,.027,.042,.022,6,gilt,.87)
      }
    })
    for(let k=-1;k<2;k++) {
      const p=z+k*length*.46
      box(x,.19,p,.43,.73,.165,stone,1.22)
      box(x,.20,p,.52,.14,.22,pale,.74,.8)
      box(x,.57,p,.47,.068,.194,pale,.97)
    }
    for(let v of [-1,1]) {
      let center=z+v*length*.23
      for(let sign of [-1,1]){
        function edge(t,d=0,off=0) {
          const a=t*Math.PI/2
          return [x+d,.61+(.284+off)*Math.sin(a*.77),center+sign*(.445+off)*Math.cos(a)]
        }
        for(let i=0;i<4;i++){
          let a=i*.25,b=a+.25
          for(let dx of [-.22,.22]){
            const p=edge(a,dx),q=edge(b,dx)
            quad(p,q,[q[0],.93,q[2]],[p[0],.93,p[2]],rgb(stone,1.33))
          }
          quad(edge(a,-.22),edge(a,.22),edge(b,.22),edge(b,-.22),rgb(dark))
          nearby(z,()=>{
            quad(edge(a,-s*.229),edge(a,-s*.229,.052),edge(b,-s*.229,.052),edge(b,-s*.229),rgb(pale,.91))
          })
        }
        nearby(z,()=>{
          const end=center+sign*.417
          rod([x-s*.241,.27,end],[x-s*.241,.615,end],.042,pale,1,4)
          const root=edge(.39,-s*.203),tip=[root[0],.606,center+sign*.24]
          rod(root,tip,.046,pale,.95,4,.011)
        })
      }
    }
  }
  // Small votive offerings placed on the ledges of ruined posts.
  function offering(x,y,z){
    nearby(z,()=>{
      let count=3+Math.floor(fleck()*5)
      for(let i=0;i<count;i++){
        let a=i*tau/count,u=x+.30*Math.sin(a),w=z+.29*Math.cos(a)
        const h=.09+.21*fleck(),r=.04+fleck()*.031
        pyr(u,y,w,.09,.04,r,6,0xc69d6e,.81)
        pyr(u,y+.03,w,r,h,r*.9,6,0xcaa780,1.08)
        if(fleck()>.24){
          pyr(u,y+h+.033,w,.009,.059,.041,5,0xff761e,3)
          pyr(u,y+h+.09,w,.041,.081,.002,5,0xffcb4b,4)
        }
      }
    })
  }
  function fire(x,z) {
    box(x,-.066,z,1.12,.205,1.12,pale,.71,.992)
    box(x,.13,z,1.13,.088,1.13,stone,.92,.89)
    box(x,.215,z,1.016,.044,1.016,pale,.82)
    pyr(x,.22,z,.55,.25,.35,8,dark)
    pyr(x,.47,z,.36,.98,.27,8,stone)
    for(let h of [.47,1.29])pyr(x,h,z,.40,.12,.4,8,bronze)
    pyr(x,1.41,z,.43,.27,.72,20,dark)
    pyr(x,1.68,z,.74,.12,.74,20,bronze)
    pyr(x,1.8,z,.669,.07,.42,18,0xff6715,3)
    for(let h of [.25,.61,1.19,1.41])pyr(x,h,z,h===.25?.47:.356,.04,h===.25?.5:.356,8,bronze)
    for(let j=0;j<16;j++){
      let a=tau*j/16,u=Math.sin(a),v=Math.cos(a)
      pyr(x+u*.698,1.702,z+v*.698,.061,.067,.055,4,gilt)
      if(j%2)continue
      pyr(x+u*.294,.57,z+v*.294,.061,.64,.04,5,bronze,.74)
      pyr(x+u*.294,.79,z+v*.294,.046,.12,.098,4,bronze)
      pyr(x+u*.294,.91,z+v*.294,.098,.12,.042,4,gilt,.8)
    }
    pyr(x,1.54,z,.6,.043,.631,10,gilt,.84)
    pyr(x,1.82,z,.49,.06,.35,10,0xffbc2e,4)
    for(let j=0;j<8;j++){
      let a=tau*j/8
      pyr(x+.63*Math.cos(a),1.7,z+.63*Math.sin(a),.083,.47,.004,4,bronze)
    }
    nearby(z,()=>{
      // The two flared lips hold the iron fire basket off the stone plinth.
      for(const [base,r,top,hue] of [[.278,.522,.49,stone],[.425,.404,.409,bronze],
          [.59,.395,.378,gilt],[1.27,.391,.411,gilt],[1.431,.47,.504,bronze],
          [1.583,.61,.636,bronze],[1.655,.714,.752,0x362822],[1.79,.761,.738,bronze]]){
        pyr(x,base,z,r,.038,top,20,hue,.82)
      }
      for(let j=0;j<16;j++){
        let a=tau*(j+.5)/16
        let x1=x+.722*Math.cos(a),z1=z+.722*Math.sin(a)
        pyr(x1,1.703,z1,.042,.032,.058,5,0x755036)
        pyr(x1,1.735,z1,.058,.038,.017,5,0xe1b16f)
        const toe=[x+.333*Math.cos(a),.597,z+.333*Math.sin(a)]
        rod(toe,[x+.303*Math.cos(a),1.274,z+.303*Math.sin(a)],.024,bronze,.74,4)
      }
      // Cast bronze ribs curl up the outside of each fire bowl.
      for(let i=0;i<8;i++){
        const a=i*tau/8, pt=(r,y)=>[x+r*Math.cos(a),y,z+r*Math.sin(a)]
        rod(pt(.364,1.27),pt(.696,1.59),.04,bronze,.86,4,.071)
        rod(pt(.696,1.59),pt(.761,1.77),.071,gilt,.88,4,.025)
        let [u,,v]=pt(.64,1.74)
        pyr(u,1.81,v,.069,.08,.068,5,gilt,.98)
        pyr(u,1.89,v,.068,.037,.041,5,dark,.8)
        ;[u,,v]=pt(.34,1.87)
        pyr(u,1.861,v,.126,.06+fleck()*.052,.062,5,0xff6e17,1.6+fleck()*2)
      }
    })
    coals.push([x,grade(z)+1.78,z])
  }
  function flag(x,z,s){
    const y=7.7+rand()*.74
    pyr(x,.1,z,.45,.9,.28,6,stone)
    pyr(x,.9,z,.126,y-.92,.078,6,dark)
    pyr(x,y-.2,z,.14,.37,.14,6,bronze)
    pyr(x,y+.17,z,.175,.82,.001,6,gilt,.77)
    box(x-s*1.13,y-.23,z,2.93,.124,.124,bronze)
    for(let f=-2;f<=2;f++)box(x-s*1.31+.47*f,y-.435,z,.09,.388,.2,bronze,.7)
    for(let r=0;r<5;r++)pyr(x,1.32+r*1.45,z,.15,.09,.157,8,bronze,.76)
    nearby(z,()=>{
      pyr(x,.19,z,.455,.218,.399,10,pale,.8)
      pyr(x,.825,z,.357,.123,.297,10,pale)
      pyr(x,.951,z,.25,.274,.147,10,bronze)
      for(let n=0;n<5;n++){
        const h=1.32+n*1.45
        for(let l of [-.035,.098])pyr(x,h+l,z,.164,.025,.169,9,0xc79952,.73)
        for(let i=0;i<6;i++){
          const a=tau*i/6
          rod([x+.118*Math.cos(a),h+.09,z+.118*Math.sin(a)],[x+.104*Math.cos(a),h+.255,z+.104*Math.sin(a)],.038,bronze,.73,4,.002)
        }
      }
      for(let f=-2;f<=2;f++){
        const px=x-s*1.31+.47*f
        for(let i=0;i<8;i++){
          const a=tau*i/8,b=tau*(i+1)/8
          rod([px,y-.229+.164*Math.sin(a),z+.143*Math.cos(a)],[px,y-.229+.164*Math.sin(b),z+.143*Math.cos(b)],.027,gilt,.73,4)
        }
      }
    })
    const pole=x-2.5*s
    pyr(pole,y-.33,z,.135,.19,.065,6,gilt)
    standards.push([x-s*1.31,y-.32,z])
  }
  for(let s of [-1,1]){
    for(let i=0;i<7;i++){
      let z=-68+i*span
      if(s<0&&[0,2,4].includes(i))flag(s*5.33,z+(i===4?1.6:8.4),s)
      if(s>0&&[0,3,5].includes(i))flag(s*5.55,z+(i===5?36.6:6.5),s)
      if(i===6 || i===5 || i===0 || fleck()<.82)fire(s*(s>0&&i===6?4.23:4.49),z+(i===6?(s<0?-2.71:.85):i===5?-3.94:3.1))
      if(i===5 || i===4 || fleck()<.39)fire(s*4.58,z+15.3+fleck()*2.6)
      let gap=~~(rand()*13)
      for(let j=0;j<14;j++){
        let l=span/14, v=z+(j+.5)*l, broken=Math.abs(gap-j)<2
        let n=broken?(rand()<.5?1:0):(rand()>.13?2:1)
        if(n===2 && j%3!==0 && ((i+j)%4!==3))arcade(s,v,l)
        else {
          for(let m=0;m<n;m++)slab(s*5.61,m*.413,v,.74,.41,l-.03,stone,.94+.39*rand())
          if(n===2)slab(s*5.61,.82,v,.87,.19,l-.018,pale,.84)
          if(n===1 && j%3!==0)nearby(v,()=>{
            for(let k=0;k<4;k++){
              let z=v+.41*k-.64
              pyr(5.61*s,.41,z,.17+fleck()*.09,.023+.16*fleck(),.139,5,stone,.89)
            }
          })
        }
        if(j%3===0 && j>0 && !broken){
          box(s*5.61,0,v,1.09,1.33,1.08,stone)
          box(s*5.61,1.32,v,1.22,.23,1.22,pale,.89,.8)
          const type=(j/3+i+(s===1?2:0))%4
          if(type===0 || type===3) {
            pyr(s*5.61,1.55,v,.55,.27,.19,4,dark)
            pyr(s*5.61,1.81,v,.228,.11,.223,4,pale)
            if(type===0) {
              pyr(s*5.61,1.92,v,.096,.175,.16,6,bronze)
              pyr(s*5.61,2.095,v,.16,.29,.002,6,gilt,.62)
            }
          }else if(type===1){
            offering(s*5.61,1.55,v)
            pyr(s*5.61,1.55,v,.155,.203,.091,5,bronze)
          }else{
            pyr(s*5.61,1.55,v,.47,.09,.38,4,pale,.92)
            pyr(s*5.61,1.64,v,.326,.19,.28,8,stone)
            pyr(s*5.61,1.83,v,.28,.13,.096,8,pale)
          }
          nearby(v,()=>{
            for(let u of [-.438,.438]){
              const x=s*5.06,z=v+u
              pyr(x,.332,z,.11,.81,.083,6,pale,.91)
              for(let y of [.373,1.06])pyr(x,y,z,.112,.074,.13,6,bronze)
            }
            // Chiseled inset above the bronze lozenge.
            for(let t of [-1,1]){
              const x=s*5.041
              rod([x,.469,v+t*.349],[x,.905,v+t*.349],.033,pale,.97,5)
              rod([x,.905,v+t*.349],[x,1.118,v],.034,pale,1,5)
            }
          })
          box(s*5.61,.1,v,1.24,.27,1.22,pale,.68,.93)
          box(s*5.61,1.15,v,1.09,.17,1.08,pale,.73,1.14)
          box(s*5.61,1.24,v,1.23,.045,1.23,bronze,.58)
          for(let k=0;k<4;k++){
            let a=k*tau/4,dx=Math.sin(a),dz=Math.cos(a)
            let rx=s*5.61+dx*.549,rz=v+dz*.549
            const diamond=(w,h,c,off)=>{
              let x=rx+off*dx,z=rz+off*dz
              quad([x,.76+h,z],[x-dz*w,.76,z+dx*w],[x,.76-h,z],[x+dz*w,.76,z-dx*w],rgb(c))
            }
            diamond(.285,.387,dark,.003)
            diamond(.2,.295,bronze,.01)
            diamond(.119,.22,dark,.017)
            nearby(v,()=>{
              const point=(t,y,d)=>[rx+dx*d-dz*t,y,rz+dz*d+dx*t]
              const tip=point(0,.76,.09)
              for(let k of [-1,1])for(let sign of [-1,1]){
                tri(tip,point(.077*k,.76,.021),point(0,.76+sign*.146,.021),rgb(bronze,.89))
              }
            })
          }
        }
      }
      // Draped wrought iron cables between stone finials.
      const px=5.58*s
      for(let j=3;j<=9;j+=3){
        if(rand()<.29||Math.abs(gap-j)<2||Math.abs(gap-j-3)<2)continue
        for(let t=0;t<12;t++){
          let a=(j+.5+t/4)*span/14+z,b=a+span/56
          let f=u=>1.555-.40*Math.sin(Math.PI*u/12)
          let q=u=>[[px-.045,f(u),u===t?a:b],[px,f(u)+.056,u===t?a:b],[px+.045,f(u),u===t?a:b],[px,f(u)-.056,u===t?a:b]]
          join(q(t),q(t+1),rgb(bronze,t%2?.52:.84))
        }
      }
    }
    // Wind and footfall gather fragments in the gutter. Preserve the
    // placement stream for the wall courses, vary each chip independently.
    for(let j=0;j<720;j++){
      let z=-68+rand()*218
      let x=s*(5.2-rand()**2.25*3.42)
      let r=.032+rand()**3*(Math.abs(x)<2.86?.054:.219)
      let a=rand()*tau
      const v=Array.from({length:5},rand)
      if(r>.106)shard(x,z,r,a,v[0])
      nearby(z,()=>{
        if(r<=.106)shard(x,z,r,a,v[0])
        if(j%3===0){
          for(let n=1;n<4;n++){
            let angle=a+v[n]*tau,length=.1+v[n]*.39
            shard(x+Math.cos(angle)*length,z+Math.sin(angle)*length,.026+v[4-n]*.044,angle,v[n])
          }
        }
        if(j%8===0)shard(s*(.82+.33*trim()),z,.021+.025*trim(),a,v[0])
      })
    }
  }
  function shard(x,z,r,a,v){
    const tone=trim()<.24?0x897866:trim()<.31?0x524845:0x686160
    const count=r>.108?6:4
    const foot=[],ridge=[],height=r*(.32+v*.39),aspect=.41+trim()*.46
    const slope=trim()*.41-.146
    for(let i=0;i<count;i++){
      let t=tau*(i+.29*trim())/count
      let u=Math.cos(t)*r*(.79+trim()*.45),d=Math.sin(t)*r*aspect
      let dx=u*Math.cos(a)-d*Math.sin(a),dz=d*Math.cos(a)+u*Math.sin(a)
      foot.push([x+dx,-.065,z+dz])
      let k=trim()*.42+.47
      ridge.push([x+dx*k+.12*r,height*(.35+.44*trim())+dx*slope,z+dz*k])
    }
    const crown=[x+r*.08,height,z-r*.10]
    for(let i=0;i<count;i++){
      const j=(i+1)%count
      quad(foot[i],foot[j],ridge[j],ridge[i],rgb(tone,.46+.29*trim()))
      tri(ridge[i],crown,ridge[j],rgb(tone,.83+.42*trim()))
    }
  }
  // Gold votive medallions set into the limestone at the head of each arch.
  for(let i=0;i<=7;i++){
    let z=-68+i*span+(i===7?-2.8:2.8)
    // Inset dark stone and an incised ring of short radial ticks.
    pyr(0,-.051,z,1.021,.052,.98,40,dark,1.05)
    nearby(z,()=>{
      for(let n=0;n<64;n++){
        const a=n*tau/64,r=n%4?.849:.895
        line(.825*Math.sin(a),z+.825*Math.cos(a),r*Math.sin(a),z+r*Math.cos(a),.018,gilt,.84)
      }
    })
    for(let j=0;j<40;j++){
      let a=tau*j/40, b=tau*(j+1)/40
      for(let r of [.65,.78,.9]){
        line(r*Math.sin(a),z+r*Math.cos(a),r*Math.sin(b),z+r*Math.cos(b),r===.78?.045:.024,bronze,.52+rand()*.53)
      }
      if(j%5===0){
        const d=j%10===0?.86:.55
        for(let s of [-1,1]){
          let u=.22*Math.sin(a+s*.4),v=z+.22*Math.cos(a+s*.4)
          line(d*Math.sin(a),z+d*Math.cos(a),u,v,.047,bronze,.87)
          line(u,v,.07*Math.sin(a),z+.07*Math.cos(a),.032,gilt,.62)
        }
      }
    }
  }
  // Wind-bent dry grass rooted in the cracks at the edges.
  for(let j=0;j<650;j++){
    let x=(rand()<.5?-1:1)*(4.25+rand()*1.11),z=-68+rand()*218,r=.15+rand()**2*.54
    nearby(z,()=>{
      for(let n=0;n<9;n++){
        let a=rand()*tau,h=.08+rand()*r
        let u=x+.24*rand()*Math.sin(a),v=z+.24*rand()*Math.cos(a)
        let dx=.56*h*Math.sin(a)+.28*h,dz=.64*h*Math.cos(a)+.35*h
        let cx=u+dx*.47,cz=v+dz*.47,w=.013+rand()*.019
        let hue=rand()<.24?0xb89159:0x67503b
        const left=[cx-w,h*.65,cz], right=[cx+w,h*.65,cz]
        quad([u-w,0,v],[u+w,0,v],right,left,rgb(hue,.29))
        tri(left,right,[u+dx,h,v+dz],rgb(hue,.4+.66*rand()))
      }
    })
  }
  // Pale sand and gravel fan out from the bases of the piers.
  for(let j=0;j<430;j++){
    const x=(trim()<.5?-1:1)*(1.7+3.52*trim())
    const z=-68+218*trim()
    nearby(z,()=>{
      const tint=trim()<.47?0x625548:0x91877c
      for(let n=0;n<9;n++){
        const u=x+.34*(trim()-.5),w=z+(trim()-.5)*.69
        const r=.009+.023*trim()
        const p=[u-r,-.029,w-r],q=[u+r,-.029,w-r],s=[u,-.034,w+r]
        const a=[u,.003+r*.69,w], t=rgb(tint,.45+trim())
        tri(p,q,a,t);tri(q,s,a,t);tri(s,p,a,t)
      }
    })
  }
  function materialize(vertices,colors){
    // Bake ambient occlusion around the balustrade and torch plinths.
    for(let i=0;i<vertices.length;i+=3){
      const x=Math.abs(vertices[i]),z=vertices[i+2],h=vertices[i+1]-grade(z)
      if(h>.27||h<-.35||x<2.5)continue
      let f=.98-.52*T.MathUtils.smoothstep(x,3.2,5.5)
      if(h<.05&&x>3.5) for(const [px,,pz] of coals){
        if(px*vertices[i]<0 || Math.abs(z-pz)>1.4)continue
        f*=.19+.81*T.MathUtils.smoothstep(Math.hypot(px-vertices[i],pz-z),.31,1.38)
      }
      colors[i]*=f;colors[i+1]*=f;colors[i+2]*=f
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals()
    const body=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.81}))
    body.receiveShadow=true
    return body
  }
  group.add(materialize(vertices,colors))
  for(let i=0;i<detail.length;i++){
    const z=-68+(i+.5)*218/detail.length
    const lod=new T.LOD(), mesh=materialize(detail[i].v,detail[i].c)
    lod.position.set(0,grade(z),z)
    mesh.position.copy(lod.position).negate()
    lod.addLevel(mesh,0)
    lod.addLevel(new T.Group(),48,.11)
    group.add(lod)
  }
  layPavement(group,grade,coals)
  const cloth=makeStandards(group,standards,rand)
  const flames=makeFire(group,coals,rand)
  return time=>{cloth(time);flames(time)}
}

// Torn woven standards bearing a split solar seal.
function makeStandards(group,standards,rand) {
  const canvas=document.createElement('canvas')
  canvas.width=256;canvas.height=640
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#9b1423';ctx.fillRect(0,0,256,640)
  ctx.strokeStyle='#e8ae55';ctx.lineWidth=4
  ctx.strokeRect(8,10,240,612);ctx.strokeRect(16,18,224,596)
  function path(...v) {ctx.beginPath();for(let i=0;i<v.length;i+=2)ctx.lineTo(v[i],v[i+1]);ctx.stroke()}
  for(let s of [-1,1]){
    path(128,34,128+31*s,170,128+12*s,251,128,512)
    path(128+s*93,97,128+s*93,245,128,344)
    path(128+s*72,262,128,386)
  }
  for(let r of [62,72]){
    ctx.beginPath();ctx.arc(128,208,r,0,tau);ctx.stroke()
  }
  for(let i=0;i<32;i++){
    let a=i*tau/32,d=i%4?78:90
    path(128+Math.cos(a)*72,208+Math.sin(a)*72,128+Math.cos(a)*d,208+Math.sin(a)*d)
  }
  for(let i=0;i<12500;i++){
    ctx.fillStyle='rgba(24,7,13,'+rand()*.4+')'
    ctx.fillRect(256*rand(),640*rand(),rand()*3,rand()*8)
  }
  // A weathered woven border, drawn once. Only the cloth moves.
  ctx.lineWidth=1.7
  ctx.strokeStyle='#d9a662'
  for(let x of [22,234]){
    for(let y=32;y<586;y+=35)path(x,y-11,x+5,y,x,y+11,x-5,y,x,y-11)
    for(let y=32;y<578;y+=2){
      ctx.fillStyle='rgba(203,178,128,.086)'
      ctx.fillRect(x-12,y,24,1)
    }
  }
  for(let y=0;y<640;y+=3) {
    ctx.fillStyle='rgba(21,6,14,.16)'
    ctx.fillRect(0,y,256,1)
  }
  for(let i=0;i<90;i++) {
    let x=256*rand(),y=625-306*rand()**2
    ctx.clearRect(x,y,1.6+rand()*3.5,2+rand()**3*19)
  }
  for(let i=0;i<19;i++){
    let x=256*rand(), h=12+rand()**2*110
    ctx.clearRect(x,634-h,1.3+rand()*3,h+7)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshLambertMaterial({map,emissiveMap:map,emissive:0x655746,alphaTest:.46,side:T.DoubleSide})
  const parts=[]
  for(let [x,y,z] of standards){
    const g=new T.PlaneGeometry(2,5.42,24,18)
    const pos=g.attributes.position
    let fray=Array.from({length:25},(_,i)=>rand()**5*.87+.29*Math.cos(i*.48)+.19*Math.sin(i*.22))
    let phase=rand()*tau
    const mesh=new T.Mesh(g,mat)
    group.add(mesh)
    mesh.position.set(x,grade(z)+y,z)
    parts.push(t=>{
      for(let j=0;j<pos.count;j++){
        let u=j%25/24,v=Math.floor(j/25)/18
        let a=t*2.21-v*6+u*3+phase
        let f=Math.sin(14*u+v*2+t*1.82)
        let gust=.62+.28*Math.sin(t*.73+phase)+.14*Math.sin(t*1.68)
        let pleat=Math.sin(32*u+v*4+gust*Math.sin(a))
        let lift=v*v*gust
        pos.setXYZ(j,
          2.05*(u-.5)+lift*(.72+.46*Math.sin(a))+.026*v*pleat,
          -5.14*v+fray[j%25]*v**7+v*.16*f+lift*(.39+.11*Math.cos(a)),
          .079*f+.061*pleat+v*(.52+.41*Math.sin(a)+.11*Math.sin(a*2.2))+.55*lift)
      }
      pos.needsUpdate=true
      g.computeVertexNormals()
    })
  }
  return t=>parts.forEach(p=>p(t))
}


// Flame cards, ground light and drifting cinders share a single additive pass.
function makeFire(group,coals,rand) {
  const positions=[], parameters=[], uvs=[]
  for(let [x,y,z] of coals) {
    for(let i=-2;i<39;i++){
      const phase=rand()*46
      for(let [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
        positions.push(x,y,z)
        uvs.push(u-.5,v-.5)
        parameters.push(i,phase)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('effect',new T.Float32BufferAttribute(parameters,2))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
  const material=new T.ShaderMaterial({
    uniforms:{time:{value:0}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    side:T.DoubleSide,forceSinglePass:true,
    vertexShader:`
      attribute vec2 effect;
      varying vec2 coord;
      varying float kind, age, fade, phase;
      uniform float time;
      void main(){
        phase=position.z*.519+position.x;
        coord=uv;
        kind=effect.x;
        float ph=effect.y;
        age=0.;
        vec4 p=modelViewMatrix*vec4(position,1.);
        fade=smoothstep(-226.,-35.,p.z);
        if(kind< -1.5) {
          vec3 glow=position+vec3(uv.x*9.,-1.752-uv.y*.9,uv.y*9.);
          glow.x=clamp(glow.x,-5.63,5.63);
          coord.x=(glow.x-position.x)/9.;
          p=modelViewMatrix*vec4(glow,1.);
        }else if(kind< -.5){
          p.xy+=9.*uv+vec2(0.,.37);
        }else if(kind<.5){
          p.xy+=vec2(2.05*uv.x,(uv.y+.5)*1.80-.07);
        }else{
          age=fract(time*(.35+.12*sin(ph))+ph);
          p.xy+=vec2(.25*cos(ph*31.)+.12*sin(6.*age+ph)+age*.47,
                     3.3*age*(.8+.23*sin(ph)));
          p.xy+=uv*vec2(.032,.074)*(1.2-age);
        }
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec2 coord;
      varying float kind, age, fade, phase;
      uniform float time;
      float hash(vec2 p){return fract(sin(dot(p,vec2(117.19,316.23)))*4312.21);}
      float noise(vec2 p){
        vec2 a=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
      }
      void main(){
        vec3 color=vec3(1.,.328,.077);
        float r=length(coord);
        float t=time+phase;
        float gain=.89+.12*sin(t*13.)+.09*sin(t*21.);
        if(kind< -1.5 && gl_FrontFacing) discard;
        if(kind< -1.5)color*=.42*gain*pow(max(0.,1.-2.*r),2.);
        else if(kind< -.5)color*=gain*(.49*exp(-11.*r)+.79*exp(-29.*r));
        else if(kind<.5){
          vec2 p=coord+vec2(0.,.5);
          float gust=.64+.18*sin(t*2.1)+.14*sin(t*4.5);
          p.y*=1.02+.12*sin(t*3.2);
          vec2 flow=vec2(p.x*7.,p.y*5.-t*3.4);
          float eddy=noise(flow*.74+vec2(0.,t*.71));
          flow.x+=(eddy-.5)*2.7;
          float n=.53*noise(flow)+.28*noise(flow*2.28)+.11*noise(flow*5.)+.08*noise(flow*11.4);
          float axis=p.x-gust*p.y*.27-.081*p.y*sin(7.*p.y-5.*t)+.20*(eddy-.5)*(p.y+.13);
          float f=.96-length(vec2(axis*3.4,p.y*1.36))+1.01*(n-.50);
          float mask=smoothstep(0.,.125,p.y+.035)*smoothstep(.0,.12,f);
          color=mix(vec3(1.,.137,.018),vec3(1.85,.81,.20),smoothstep(.08,.72,f))*mask;
          color+=smoothstep(.57,.94,f)*vec3(1.2,1.11,.43)*mask;
        }else color=vec3(1.,.66,.19)*(1.-age)*(1.-smoothstep(.15,.51,r));
        gl_FragColor=vec4(color*fade,1.);
      }`
  })
  const mesh=new T.Mesh(geo,material)
  mesh.renderOrder=3
  group.add(mesh)
  return t=>{material.uniforms.time.value=t}
}
