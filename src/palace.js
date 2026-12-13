import {eastGate} from './eastgate.js'

// The high city perches on separate bastions. All the dimensions are in world
// units, so the arcade spans and their foundations can be seen from below.
export function createPalace({local,panel,block,shaft,rib,rand,flush}){
  const {PI,cos,sin,hypot,atan2,max,round} = Math, turn=PI*2
  const schist=0x333239, crag=0x534f4e, flint=0x555257, stone=0x847b74,
        pale=0xaa9d87, brass=0xc09861, gilt=0xecd398, slate=0x383948, iron=0x25212a
  const lit=()=>rand()<.36?iron:-(rand()<.4?0xff9d36:rand()<.8?0xffd889:0xf76022)
  function radial(n,x,z,fn){
    for(let i=0;i<n;i++)local(x,z,i*turn/n,()=>fn(i))
  }
  function plane(x,y,z,w,h,m,k=1){
    panel([x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],m,k)
  }
  function light(x,y,z,w,h,m){
    const power=m<0?.3+.38*(.5+.5*sin(2*x+z+y*.72)):1
    plane(x,y,z,w,h*.79,m,power)
    panel([x-w/2,y+h*.79,z],[x+w/2,y+h*.79,z],[x,y+h,z],null,m,power)
    if(m<0&&h>4*w){
      for(let j=1;j<4;j++)plane(x,y+h*j*.212,z+.018,w*1.09,h*.038,iron)
    }
  }
  function cusp(x,y,z,r,h,rich=false){
    shaft(x,y,z,r,h*.18,r*.79,stone,5,false)
    shaft(x,y+h*.18,z,r*.98,h*.82,0,slate,5)
    if(rich){
      shaft(x,y+h*.175,z,r,h*.057,r*1.15,pale,5)
      shaft(x,y+h*.76,z,r*.31,h*.32,0,brass,5)
    }
  }
  // Broken strata under each military terrace. Irregular cuts are fixed as
  // the cliff ascends to preserve dark vertical crevices across courses.
  function cliff(x,z,Y,rx,rz,n=19){
    const offsets=Array.from({length:n},()=>.8+rand()*.31)
    let prev
    for(const [y,k,distortion] of [[-145,1.46,.34],[-43,1.21,.19],[Y*.44-16,1.13,.21],[Y*.81,1,.13],[Y,.95,.05]]){
      const r=offsets.map((o,i)=>{
        const a=i*turn/n,r=o*k+rand()*distortion
        const px=x+rx*r*sin(a),pz=z+rz*r*cos(a)
        // Taper the buried parts of the cliffs at the edge of the district.
        return [px>225?225+(px-225)*.1:px,y+(rand()-.7)*distortion*65,
                pz < -610 ? -610+(pz+610)*.1 : pz]
      })
      for(let j=0;j<n;j++){
        const u=(j+1)%n
        if(prev){
          const m=rand()<.51?schist:crag
          panel(prev[j],prev[u],r[u],r[j],m,.52+rand()*.56)
        }
        if(y===Y)panel(r[j],r[u],[x,Y,z],null,crag)
      }
      prev=r
    }
    for(let j=0;j<n;j++){
      const a=j*turn/n,r=.77+.17*rand(),X=x+rx*sin(a)*r,Z=z+rz*cos(a)*r
      const h=(.52+rand()*.48)*(Y+100),R=rx*(.06+.12*rand())
      shaft(X,-115,Z,R*2,h,R,rand()<.5?crag:schist,5,false)
      shaft(X,h-115,Z,R,13,0,flint,5)
    }
  }
  // The lower ward is built out from the cliff on stone corbels. The support
  // arches have a different radius to the upper parapet, revealing the rock
  // through the openings and giving the city a second silhouette in profile.
  function galleries(x,z,r,y,n){
    const R=r*1.162, W=2*R*sin(PI/n), Z=R*cos(PI/n)
    const scale=r/53
    const start=y-16, end=start-W*1.45, deck=start-W*.314
    radial(n,x,z,i=>{
      const X=-W*.5
      // End piers, stepped into the cliff and repeated once per segment.
      shaft(X,-119,Z,W*.173,119+end,W*.104,flint,6)
      shaft(X,end-2,Z,W*.137,start-end+2,W*.096,stone,6)
      shaft(X,end,Z,W*.157,1.22,W*.149,pale,6)
      shaft(X,end+1.29,Z,W*.126,3.22,W*.112,crag,6)
      block(X,end+3,Z+W*.072,W*.076,start-end-1,W*.089,flint)
      block(X,start-2.45,Z,W*.271,1.31,W*.272,brass)
      block(X,start-1.14,Z,W*.259,1.18,W*.253,pale)
      const st=(i%3===0 ? 1.23:.77)
      cusp(X,start,Z,3.1*scale,17.65*scale*st,true)
      // Deep gallery soffit, raised protective coping, and coloured glass.
      block(0,deck,Z-W*.115,W,.65+W*.235,W*.24,flint)
      block(0,deck-.73,Z-W*.105,W+.23,1.15,W*.28,stone)
      block(0,deck+W*.26,Z-W*.117,W+.23,.83,W*.286,pale)
      block(0,deck+W*.26+.83,Z-W*.015,W+.11,1.28,1.36,flint)
      const count=6
      for(let j=1;j<count;j++){
        const xx=(j/count-.5)*W
        light(xx,deck+1.07,Z+.22,W*.082,W*.195,iron)
        if(rand()>.24) light(xx,deck+W*.054,Z+.29,W*.031,W*.123,lit())
        block(xx,deck+W*.26+2,Z-W*.015,W*.074,1.33,1.44,stone)
      }
      for(const s of [-1,1]){
        let a=s*W*.47,b=end+4
        const span=deck-b
        for(let k=1;k<=6;k++){
          const t=k/6,c=s*W*.47*(1-t*t),d=end+4+span*(1.4*t-.4*t*t)
          // A narrow pair of framing ribs projects proud of the vault.
          rib(a,b,c,d,Z-3.2,2.45*scale,5,stone)
          rib(a,b,c,d,Z+1.78,.72*scale,.34,brass)
          panel([a,b,Z+.97],[c,d,Z+.97],[c,deck,Z+.97],[a,deck,Z+.97],flint)
          a=c;b=d
        }
      }
      // A second tier of projecting, enclosed chapels beneath some arches.
      if(i%3===1 && r>37){
        const Y=end+W*.15
        block(0,Y,Z-W*.154,W*.54,W*.34,W*.44,flint)
        for(const s of [-1,1]){
          rib(s*W*.31,Y-.82,s*W*.46,Y-11,Z-1.06,1.95,2.61,stone)
          rib(s*W*.22,Y-.82,s*W*.46,Y-17,Z-1.14,.79,1.98,stone)
          cusp(s*W*.25,Y+W*.36,Z+W*.078,1.35,6)
          light(s*W*.12,Y+W*.066,Z+W*.07,W*.069,W*.204,lit())
        }
        block(0,Y-.64,Z-W*.15,W*.68,1.39,W*.48,pale)
        block(0,Y+W*.34,Z-W*.15,W*.56,1.37,W*.471,pale)
        block(0,Y+W*.34+1.37,Z-W*.15,W*.51,1.13,W*.452,stone)
      }
    })
  }
  function terrace(x,z,r,y,n=10){
    cliff(x,z,y-15,r*1.036,r*1.038)
    galleries(x,z,r,y,n)
    shaft(x,y-72,z,r*.98,70,r,flint,n,false)
    shaft(x,y-3,z,r,3,r+1.1,pale,n)
    shaft(x,y-6,z,r+1,.61,r+1,stone,n,false)
    const W=2*r*sin(PI/n),Z=r*cos(PI/n),cols=max(2,round(W/6))
    radial(n,x,z,()=>{
      for(let j=0;j<cols;j++){
        const X=W*((j+.5)/cols-.5)
        light(X,y-16,Z+.06,2.45,9,iron)
        if(rand()>.18)plane(X,y-13,Z+.11,1.05,2.3,lit(),.54)
        shaft(X+W*.45/cols,y-37,Z,1.36,34,1.15,stone,5,false)
      }
      block(0,y,Z,W+1,1.47,1.12,stone)
      block(-W/2,y-41,Z,2.38,42.54,2.85,flint)
      cusp(-W/2,y+1,Z,1.53,5.64)
    })
  }
  // Tall pointed openings cross the ravine. Their soffits and spandrels have
  // full depth, including the narrow gold coping along the underside.
  function viaduct(x,z,X,Z,Y,arches,width,grand=false,landing=0){
    const span=hypot(X-x,Z-z)/arches, side=width*.5
    const archH=span*(grand ? .85:.65),q=grand?1.55:1
    local(x,z,-atan2(Z-z,X-x),()=>{
      const L=span*arches
      block(L/2,Y-2.86,0,L,3.14,width,stone)
      block(L/2,Y-.73,0,L,.75,width+.81,pale)
      for(const s of [-1,1]){
        block(L/2,Y+.23,s*side,L,1.37*q,1.09,flint)
        block(L/2,Y+1.49*q,s*side,L,.39,1.24,brass)
      }
      for(let j=0;j<=arches;j++){
        const x=j*span,R=q*3.6
        if(j!==0 && j!==arches){
          shaft(x,-141,0,R*2.27,Y+139,R,flint,8)
          block(x,Y-archH*1.37,0,R*1.31,archH*1.41,width*1.17,stone)
          shaft(x,Y-archH+1,0,R*1.23,1.52,R*1.38,pale,8)
          for(const s of [-1,1]){
            shaft(x,Y-archH*1.63,s*side,R*.4,archH*1.66,R*.28,flint,6)
            cusp(x,Y,s*side,1.39*q,9.82*q,true)
          }
        }
        if(j===0 || j===arches){
          shaft(x,-141,0,R*1.65,Y+141,R*1.04,flint,8)
        }
        if(j===arches)break
        // A sloping cliff clips the landward bay. Re-centre that arch
        // on the visible opening so both springers finish on stone.
        const start=landing>x && landing<x+span ? landing:x
        const half=(x+span-start)*.5,left=start+half
        const rise=start===x?archH:half*1.39
        const y=Y-rise-3
        for(const s of [-1,1]){
          let a=left+s*half,b=y
          for(let k=1;k<=7;k++){
            const t=k/7,c=left+s*half*(1-t*t),d=y+rise*t*(1.35-.35*t)
            for(const f of [-side,side]){
              panel([a,b,f],[c,d,f],[c,Y-2.72,f],[a,Y-2.72,f],flint,.78+.15*rand())
              rib(a,b,c,d,f-.54,1.59*q,1.08,k%2===1?stone:pale)
            }
            panel([a,b,-side],[a,b,side],[c,d,side],[c,d,-side],iron)
            a=c;b=d
          }
        }
        const N=round(span/4)
        for(let k=1;k<N;k++){
          const a=x+k*span/N
          block(a,Y+1.35*q,side,1.29,.98*q,1.32,stone)
          if(k%2)plane(a,Y-.62,side+.57,.51,.55,-0xffbd65)
        }
      }
    })
  }
  // Several storeys share one motif. Warm rooms form pockets between dark
  // bays, with a few blue panes high in the north light.
  function wheel(y,Z,r,ink,power,petals){
    const at=(a,rho,d)=>[sin(a)*rho*r,y+cos(a)*rho*r,Z+d]
    for(let i=0;i<petals;i++){
      const a=i*turn/petals,b=(i+1)*turn/petals,m=(a+b)*.5
      panel(at(a,0,.16),at(a,1,.16),at(b,1,.16),null,iron)
      panel(at(a,.87,.24),at(a,1,.24),at(b,1,.24),at(b,.87,.24),i%2?pale:brass)
      panel(at(m,.21,.21),at(a+.041,.55,.21),at(m,.81,.21),at(b-.041,.55,.21),
        i%2?ink:-0xf49749,power*(i%2?1:.48))
      panel(at(a,0,.23),at(a,.18,.23),at(b,.18,.23),null,-0xffe09d,power*1.68)
    }
  }
  function windows(W,H,y,Z,motif,rich,tones,accent){
    const paint=tones.find(c=>c<0)
    const power=!paint?.039:accent*(rich?1:.71)
    const ink=paint||-0x83a1ad
    const R=Math.min(W*.29,H*.287)
    const Y=y+H*.31
    if(motif===0){
      // Recessed wheel, surrounded by a stone archivolt.
      wheel(Y,Z,R,ink,power,rich?12:8)
      plane(0,Y-R-H*.025,Z+.22,R*2.34,H*.033,pale)
    }else if(motif===1){
      // A fan of wedge-shaped panes, with a row of low openings below.
      const r=Math.min(W*.315,H*.32)
      for(let i=0;i<9;i++){
        const at=(j,s,d)=>[cos(j*PI/9)*s*r,Y+sin(j*PI/9)*s*r,Z+d]
        panel(at(i,.18,.14),at(i,.89,.14),at(i+1,.89,.14),at(i+1,.18,.14),iron)
        panel(at(i+.13,.32,.17),at(i+.13,.83,.17),at(i+.87,.83,.17),at(i+.87,.32,.17),
          i%2?ink:-0xd67235,power*(i%2?.87:.47))
        panel(at(i,.9,.2),at(i,1,.2),at(i+1,1,.2),at(i+1,.9,.2),pale)
      }
      plane(0,Y-H*.029,Z+.25,r*2.18,H*.029,brass)
      for(let i=-1;i<=1;i++){
        plane(i*r*.59,Y-H*.222,Z+.16,r*.48,H*.18,iron)
        plane(i*r*.59,Y-H*.193,Z+.21,r*.32,H*.118,ink,power*(i===0?.84:.38))
      }
    }else if(motif===2){
      // Shaded loggia. Only light escaping the low balustrade is visible.
      plane(0,Y-H*.16,Z+.14,W*.62,H*.33,iron)
      for(let i=-1;i<=1;i++){
        plane(W*.176*i,Y-H*.108,Z+.2,W*.128,H*(i?.145:.196),ink,power*(i===0?.81:.36))
        plane(W*.176*i,Y-H*.064,Z+.26,W*.14,H*.024,iron)
      }
      plane(0,Y-H*.18,Z+.26,W*.75,H*.078,flint)
      plane(0,Y-H*.115,Z+.27,W*.775,H*.026,brass)
      plane(0,Y+H*.167,Z+.23,W*.736,H*.043,pale)
    }else{
      const count=rich?2:1
      for(let i=0;i<count;i++){
        const x=rich?(i-.5)*W*.226:0,w=W*(rich?.135:.18),h=H*(rich?.414:.352)
        const color=tones[i]<0?tones[i]:-0x664b3e
        const k=tones[i]<0?power:.075
        for(let j=0;j<3;j++){
          plane(x,y+H*.074+h*j/3,Z+.158,w,h*.283,color,k*[.42,.94,.63][j])
        }
        panel([x-w/2,y+H*.074+h,Z+.16],[x+w/2,y+H*.074+h,Z+.16],
              [x,y+H*.074+h+w*.87,Z+.16],null,color,k*.43)
        plane(x,y+H*.074,Z+.19,w*.095,h,iron)
      }
      if(rich===2)wheel(y+H*.58,Z,R*.294,ink,power*.7,6)
    }
  }
  // Combine ashlar drums, dark recesses and gold tracery. Tapered pier bundles
  // run the full height and continue past the roof as a ring of finials.
  function drum(x,z,base,Y,r,n=8,rows=3,rich=0){
    const h=Y-base,W=2*r*sin(PI/n),Z=r*cos(PI/n)
    const step=h/rows,w=max(.41,W*.12),d=max(.46,r*.077)
    shaft(x,base,z,r,h,r,stone,n,false)
    for(let j=0;j<rows;j++){
      const y=base+j*step
      shaft(x,y,z,r*1.067,d,r*1.036,j%2?flint:pale,n)
      if(rich)shaft(x,y+d*.93,z,r*1.042,d*.13,r*1.046,brass,n,false)
    }
    shaft(x,Y-d*2,z,r,d*2,r*1.09,flint,n)
    shaft(x,Y-.16,z,r*1.12,d*.88,r*1.11,rich?brass:pale,n)
    radial(n,x,z,i=>{
      for(let j=0;j<rows;j++){
        const y=base+j*step+step*.16
        light(0,y,Z+.058,W*.56,step*.69,iron)
        // Keep the district's geometry seed independent of the pattern.
        const tones=rich?[lit(),lit(),lit(),lit()]:[lit()]
        const district=Math.abs(round(x*3-z*.2))
        const key=(district+2*j+Math.floor(i*.5))%9
        const motif=x===38&&z===-370?[2,3,1,2,0][j]:[2,1,3,2,0][(j+district)%5]
        if(key===1||key===5)tones.fill(iron)
        else if(key===7)tones[0]=-0x84b4c5
        const accent=key===8?.92:key<4?.36:.59
        windows(W,step,y,Z,motif,rich,tones,accent)
        if(rich){
          for(const s of [-1,1]){
            plane(s*W*.288,y,Z+.125,w*.23,step*.55,pale)
            if(rich===2)rib(s*W*.295,y+step*.54,0,y+step*.709,Z,w*.22,.42,pale)
          }
        }
      }
      if(rich){
        shaft(W/2,base,Z,w*.76,h,w*.73,flint,5)
        if(rich===2){
          block(W*.5,base,Z,w*2.3,h*.53,w*2.3,flint)
          cusp(W*.5,base+h*.53,Z,w*1.41,r*1.04)
          block(W*.5,base+h*.53,Z,w*2.52,.72,w*2.55,pale)
          block(W*.5,base+h*.22,Z,w*2.52,.67,w*2.6,brass)
          for(let j=0;j<rows;j++)block(0,base+step*(j+.1),Z,W*.77,d*.65,d*1.46,pale)
        }
        cusp(W*.5,Y,Z,w*1.12,r*(i%2?1.24:2.05),rich===2)
        if(rich===2){
          const R=W/2
          const k=r*(i%2 ? .46:.76)
          // Tall hoods bridge each pair of corner pinnacles.
          for(const s of [-1,1]){
            rib(s*R,Y,0,Y+k,Z-.26,w*.39,.65,pale)
            rib(s*R,Y+.47,0,Y+k+.47,Z-.16,w*.11,.71,brass)
          }
          cusp(0,Y+k,Z,.59,3.58)
        }
      }
    })
  }
  function roof(x,z,Y,r,H,n,kind){
    const dome=kind===1, lantern=kind===2
    const profile=dome ? [[1.12,0],[1.02,.1],[.95,.27],[.75,.42],[.51,.54],[.25,.64],[.19,.84],[.12,.91],[0,1]]
      :lantern ? [[1.08,0],[.68,.17],[.65,.39],[.73,.41],[.31,.58],[.15,.8],[.11,.89],[.13,.91],[0,1]]
      :[[1.08,0],[.52,.23],[.13,.73],[.12,.77],[0,1]]
    for(let j=1;j<profile.length;j++){
      const [p,u]=profile[j-1],[q,v]=profile[j]
      const m=(dome&&j===1)||(lantern&&j===3)||j===profile.length-1?brass:lantern&&j===2?stone:slate
      shaft(x,Y+H*u,z,r*p,H*(v-u),r*q,m,n,false)
      if(dome||lantern){
        radial(n,x,z,()=>{
          const a=p*r*cos(PI/n)+.07,b=q*r*cos(PI/n)+.07
          const h=Y+H*u,t=Y+H*v,w=r*.021
          panel([-w,h,a],[w,h,a],[w*.71,t,b],[-w*.71,t,b],dome?brass:pale)
          if(lantern&&j===2)light(0,h+1,a+.17,r*.16,H*.16,lit())
        })
      }
    }
    if(dome||lantern){
      const y=dome ? .65 : .4
      shaft(x,Y+H*y,z,r*(dome ? .25:.73),.77,r*(dome ? .29:.74),gilt,n)
      shaft(x,Y+H*.94,z,r*.083,H*.16,0,brass,5)
    }
  }
  function belfry(x,z,base,Y,r,H,kind=0,rich=0){
    const n=kind===1?12:rich?8:6
    drum(x,z,base,Y,r,n,rich===2?4:3,rich)
    roof(x,z,Y+.31,r,H,n,kind)
  }
  function rowHouses(x,z,Y,w,d,cols,rows){
    const u=w/cols,v=d/rows
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const X=x+(i+.5)*u-w/2,Z=z+(j+.5)*v-d/2,h=8+rand()*12,r=u*(.44+rand()*.09)
      const e=Y+h,F=v*.447,H=e+5+rand()*6
      local(X,Z,(rand()-.5)*.18,()=>{
        block(0,Y-3,0,2*r,h+3,2*F,rand()<.6?flint:stone)
        for(const s of [-1,1]){
          const A=[-r,e,s*F],B=[r,e,s*F],C=[0,H,s*F]
          panel(A,B,C,null,stone)
          panel([s*r,e,-F],[s*r,e,F],[0,H,F],[0,H,-F],slate)
          for(const f of [-1,1]){
            for(let k=0;k<2;k++)light(r*.49*f,e-4-k*4,s*(F+.03),r*.23,2.93,lit())
          }
        }
        if(rand()<.26)cusp(0,H-.25,F,.62,4.67)
      })
    }
  }
  function shrine(x,z,Y,w,d,H){
    local(x,z,0,()=>{
      block(0,Y,-d*.5,w,H,d,stone)
      const h=w*.87,e=Y+H
      panel([-w*.5,e,0],[w*.5,e,0],[0,e+h,0],null,flint)
      panel([-w*.5,e,-d],[w*.5,e,-d],[0,e+h,-d],null,stone)
      for(const s of [-1,1]){
        const X=w*.5*s
        panel([X,e,0],[0,e+h,0],[0,e+h,-d],[X,e,-d],slate)
        rib(X,e,0,e+h,0,1.37,1.23,pale)
        for(let j=0;j<4;j++){
          const P=w*(.052+j*.115)*s
          light(P,e+.32,.14,w*.07,h*(.74-j*.17),iron)
          light(P,e+.7,.24,w*.027,h*(.67-j*.17),lit())
        }
        for(let i=0;i<6;i++){
          const Z=-i*d/6
          block(X,Y,Z,2.76,H+2,2.76,flint)
          cusp(X,Y+H+2,Z,2.46,i%2?12:17,true)
          local(X,Z,s*PI/2,()=>{
            light(s*d/12,Y+3,.15,d*.087,H-6,iron)
            light(s*d/12,Y+6,.19,d*.042,H-12,lit())
          })
        }
        light(w*.21*s,Y+3,.14,w*.23,H-6,iron)
        for(const f of [-1,1]){
          const P=w*(.21*s+.043*f)
          light(P,Y+4,.21,w*.045,H-9,lit())
          for(let k=1;k<6;k++)plane(P,Y+4+k*(H-9)/6,.236,w*.05,.42,iron)
        }
        for(const f of [-1,1]){
          const P=w*(.21*s+.119*f)
          rib(P,Y+3,P,e-H*.21,0,.69,.75,pale)
          rib(P,e-H*.21,w*.21*s,e-2,0,.69,.75,pale)
        }
        for(let i=0;i<5;i++){
          const X=s*w*.5,z=-(i+.49)*d/6
          local(X,z,s*PI/2,()=>{
            for(let k=1;k<5;k++)plane(0,Y+6+k*(H-12)/5,.28,d*.046,.56,iron)
          })
        }
      }
      block(0,e-1,.16,w,1.29,1.65,pale)
      cusp(0,e+h-.21,0,2.55,20,true)
      // The lantern chapels carry a smaller, pierced sun above their choir.
      const p=(t,k,v)=>[k*w*sin(t),e+h*.27+k*w*cos(t),v]
      for(let i=0;i<36;i++){
        const a=i*turn/36,b=(i+1)*turn/36
        panel(p(a,0,.36),p(a,.176,.36),p(b,.176,.36),null,iron)
        panel(p(a,.164,.91),p(a,.19,.91),p(b,.19,.91),p(b,.164,.91),brass)
        panel(p(a,.19,.3),p(a,.19,.91),p(b,.19,.91),p(b,.19,.3),flint)
        panel(p(a,.045,.71),p(a+.084,i%3===1 ? .155:.115,.71),p(b,.045,.71),null,-0xffad45)
        panel(p(a,0,.76),p(a,.037,.76),p(b,.037,.76),null,-0xfff1ac)
      }
    })
  }
  // A hollow lantern at the capital of the central needle. Eight articulated
  // flying ribs and the split bronze diadem support its uppermost chamber.
  function crown(x,z){
    drum(x,z,178,273,31,12,5,2)
    drum(x,z,271,309,20,12,2,1)
    for(const [y,R] of [[275,29],[300,23],[342,14]]) {
      shaft(x,y,z,R,2.38,R+.82,brass,12)
      shaft(x,y-1,z,R+.36,1.04,R+.36,flint,12)
      shaft(x,y+1.72,z,R+.89,.41,R+.89,-0xf3ab57,12,false)
    }
    radial(12,x,z,i=>{
      const outer=30+(i%2)*3.2
      shaft(0,214,outer,2.56,75,1.92,stone,6)
      shaft(0,286,outer,2.56,2.18,2.37,brass,6)
      cusp(0,288,outer,2.51,i%2?20:33,true)
      local(0,0,-PI*.5,()=>{
        rib(outer,265,15,300,-.77,2.39,1.54,pale)
        rib(outer,273,15,308,-.88,1.2,1.76,brass)
        rib(21,298,10,341,-.75,1.92,1.5,stone)
        rib(21,308,10,341,-.33,.92,.66,brass)
      })
      shaft(0,309,11,1.49,34,1.11,pale,6)
      shaft(0,310,12.45,.18,31,.16,brass,4)
      shaft(0,315,11,1.67,.56,1.74,brass,6)
      shaft(0,336,11,1.67,.56,1.74,brass,6)
      shaft(0,342,13,1.5,3,1.47,gilt,5)
      cusp(0,344,13,1.58,14+i%2*9,true)
    })
    // Faceted ember stretched between the open ribs.
    shaft(x,309,z,.38,16,8,-0xff8c22,8,false)
    shaft(x,325,z,8,16,.38,-0xffdf90,8,false)
    // Fine bronze rings carry a zodiac around the suspended flame.
    for(let j=0;j<2;j++){
      const orbit=(a,r)=>[x+r*sin(a),325+r*cos(a)*(j?.55:-.55),z+r*cos(a)*.835]
      for(let i=0;i<48;i++){
        const a=i*turn/48,b=(i+1)*turn/48
        panel(orbit(a,9.3),orbit(a,9.95),orbit(b,9.95),orbit(b,9.3),brass)
        if(i%2)panel(orbit(a,9.38),orbit((a+b)/2,10.85),orbit(b,9.38),null,-0xffcd77,1.55)
      }
    }
    drum(x,z,344,362,9.8,8,1,1)
    roof(x,z,362,10.1,48,8,0)
    shaft(x,360,z,11.64,.38,11.62,-0xffbb64,8,false)
    shaft(x,398,z,1.29,22,0,-0xffcd73,6)
    shaft(x,393,z,1.88,4,2.63,brass,8)
    shaft(x,397,z,2.66,4,.92,-0xffbc58,8)
    radial(8,x,z,i=>{
      // The crown's gilded needles surround the ember without obscuring it.
      const R=15+(i%2)*3
      shaft(0,339,R,1.49,17,1.16,stone,6)
      shaft(0,355,R,1.5,.74,1.39,-0xf2a441,6)
      shaft(0,355.74,R,1.21,i%2?21:16,0,brass,6)
      local(0,0,-PI/2,()=>{
        rib(R,341,7,349,-.76,1.19,1.5,stone)
        rib(R,354,7,361,-.48,.83,.96,brass)
        const y=i%2?377:372
        rib(R,y-1.4,R+.11,y+3.02,-.23,.42,.46,-0xffaf52)
      })
    })
    // Fine inlay on the crown roof.
    radial(8,x,z,()=>{
      panel([-.38,362,10.6],[.38,362,10.6],[.21,373,5.15],[-.21,373,5.15],-0xd68d46)
      panel([-.21,373,5.15],[.21,373,5.15],[0,397.1,1.48],null,-0xf9b859)
    })
    for(const [X,Z,r,h,H] of [[-41,5,7,237,48],[37,20,7,254,54],[-28,-29,7,276,44],[46,-29,9,254,74],[-18,35,6,224,54]]){
      belfry(x+X,z+Z,152,h,r,H,2,1)
    }
  }
  // The crown district and its stepped procession of lower chapels.
  terrace(38,-370,67,154,12)
  shaft(38,150,-370,39,32,38,flint,12)
  crown(38,-370)
  shrine(38,-315,154,29,33,34)
  rowHouses(-5,-362,154,19,48,2,4)
  rowHouses(86,-370,154,21,54,2,4)
  rowHouses(35,-416,154,48,20,5,2)
  belfry(2,-332,154,215,9.7,41,2,1)
  belfry(72,-332,154,224,11.1,37,0,1)
  belfry(15,-413,154,220,10,37,1,1)
  terrace(-8,-279,51,88)
  shrine(0,-245,88,32,59,54)
  for(const s of [-1,1])belfry(s*16,-247,88,140,5.29,32,2,1)
  rowHouses(-34,-277,88,21,52,2,4)
  belfry(-39,-299,88,165,11,31,1,1)
  belfry(23,-282,88,151,9,29,0,1)
  viaduct(0,-186,0,-251,31.25,2,9)
  flush('Lantern of the heights')
  // The vaulted west district stands clear of the eclipse.
  terrace(-130,-374,52,108)
  belfry(-126,-379,106,208,15,58,2,2)
  belfry(-151,-368,108,175,9.32,52,0,1)
  belfry(-114,-346,108,168,9.13,36,0,1)
  belfry(-107,-392,108,186,8.3,31,1,1)
  belfry(-130,-346,108,143,5.8,29,2)
  rowHouses(-153,-390,108,26,27,3,2)
  rowHouses(-99,-365,108,20,33,2,3)
  terrace(-178,-264,29,41,8)
  belfry(-182,-267,41,101,9.85,39,0,1)
  belfry(-166,-268,41,78,5.15,22,2)
  rowHouses(-174,-251,41,24,13,3,1)
  viaduct(-130,-374,38,-370,194,2,9,true)
  viaduct(-123,-352,-24,-286,84,3,6)
  viaduct(-178,-264,-141,-345,38,2,6)
  viaduct(-180,-257,-47,-178,30.8,3,8)
  flush('The western arcade')
  // The eastern crown is a low ribbed cupola and four monumental minarets.
  terrace(160,-305,52,98)
  belfry(160,-312,98,166,21,43,1,2)
  belfry(187,-300,98,195,7.2,55,2,1)
  belfry(136,-298,98,174,8.8,35,0,1)
  belfry(145,-344,98,228,9,53,2,2)
  belfry(188,-331,98,149,6,31)
  rowHouses(159,-272,98,57,18,6,2)
  belfry(189,-282,98,126,4.32,14,2)
  rowHouses(191,-313,98,11,17,1,2)
  rowHouses(124,-312,98,18,42,2,3)
  cliff(205,-236,58,16,18)
  belfry(205,-236,41,121,11,27,1,2)
  for(const t of [-1,1])belfry(205+t*8,-231,46,79,3.55,18)
  viaduct(72,-337,152,-309,158,2,7,true)
  viaduct(188,-290,205,-236,69,2,8)
  // At road height, the basalt intersects the road at station 46–51.
  // Set the front just beyond it to leave room for the splayed vault.
  const landing=57.8, bearing=atan2(-126,106)
  viaduct(163,-274,37,-168,30,4,8,false,landing)
  local(163+sin(bearing)*landing,-274+cos(bearing)*landing,bearing,()=>{
    // Keep the receiving gate local to the bridge, including its height.
    const up=([x,y,z])=>[x,y+30,z]
    eastGate({
      panel:(a,b,c,d,...mat)=>panel(up(a),up(b),up(c),d&&up(d),...mat),
      rib:(x,y,X,Y,...args)=>rib(x,y+30,X,Y+30,...args),
      wheel:(y,...args)=>wheel(y+30,...args)
    })
  })
  viaduct(205,-236,187,-300,108,1,4)
  flush('Vault of the east')
  // A second tier, set well behind the crown, breaks the skyline on both
  // sides while leaving a gap of open sky between the western towers.
  terrace(-58,-512,65,161)
  belfry(-55,-530,160,263,17,71,2,2)
  belfry(-86,-515,160,243,8,46,0,1)
  belfry(-87,-486,160,204,9,25,1)
  belfry(-29,-496,160,223,12,61,0,1)
  belfry(-27,-531,160,265,6,38,0,1)
  rowHouses(-91,-538,161,28,23,3,2)
  rowHouses(-52,-476,161,36,23,4,2)
  shrine(-62,-471,161,27,47,58)
  viaduct(-54,-509,34,-398,197,3,8,true)
  viaduct(-88,-482,-132,-366,121,3,9)
  terrace(119,-492,61,123)
  shrine(122,-450,123,41,65,57)
  rowHouses(88,-487,123,18,51,2,5)
  rowHouses(153,-490,123,20,56,2,4)
  belfry(120,-514,123,241,17,48,1,1)
  belfry(102,-456,123,211,9,46,0,1)
  belfry(151,-513,123,198,7,50,0,1)
  belfry(86,-521,123,213,9,39,2,1)
  belfry(145,-461,123,160,5.53,21,2,1)
  rowHouses(118,-534,123,23,9,2,1)
  viaduct(-35,-501,117,-519,145,4,8)
  viaduct(128,-468,167,-320,108,4,6)
  viaduct(119,-495,64,-390,171,3,7)
  flush('Northern basilica')

}
