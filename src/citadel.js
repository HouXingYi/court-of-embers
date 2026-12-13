import {cathedralLights} from './cathedral-lights.js'
import * as T from './three.module.js'
import {decoratePortal,patina} from './portal.js'
import { createPalace } from './palace.js'

// The cathedral, fortified galleries and the needle towers share a single
// masonry batch. Separate batches carry the translucent rose windows and
// the smaller stained-glass panels.
export function createCitadel(scene) {
  const response={value:0}
  let seed = 73245
  const rand = () => ((seed = (Math.imul(seed,1664525) + 1013904223) >>> 0) / 4294967296)
  const {PI,cos,sin,sqrt} = Math, tau = 2 * PI
  const fresh=()=>[{p:[],c:[]},{p:[],c:[]}]
  let batch = fresh()
  const stone=0x726e6c, ash=0x55535a, slab=0x918775, trim=0xc1aa82, shale=0x2c2c36,
        roof=0x454853, gold=0xb48a52, dark=0x25232a, iron=0x534c49
  const inks = new Map()
  let cx=0,cz=0,cs=1,sn=0
  function local(x,z,a,work){
    const prev=[cx,cz,cs,sn]
    cx=prev[0]+x*cs+z*sn; cz=prev[1]+z*cs-x*sn
    cs=prev[2]*cos(a)-prev[3]*sin(a); sn=prev[2]*sin(a)+prev[3]*cos(a)
    work()
    ;[cx,cz,cs,sn]=prev
  }
  function v(b,p,c,g){
    b.p.push(cx+cs*p[0]+sn*p[2],p[1],cz+cs*p[2]-sn*p[0])
    b.c.push(c.r*g,c.g*g,c.b*g)
  }
  // A negative swatch denotes unlit coloured glass.
  function panel(a,b,c,d,color,k=1){
    const o=batch[+(color<0)]
    if(!inks.has(color)) inks.set(color,new T.Color(Math.abs(color)))
    const ink=inks.get(color)
    v(o,a,ink,k);v(o,b,ink,k);v(o,c,ink,k)
    if(d){v(o,c,ink,k);v(o,d,ink,k);v(o,a,ink,k)}
  }
  function block(x,y,z,w,h,d,m=stone){
    const X=w/2,Z=d/2,Y=y+h
    const a=[x-X,y,z+Z],b=[x+X,y,z+Z],c=[x+X,y,z-Z],e=[x-X,y,z-Z]
    const f=[x-X,Y,z+Z],g=[x+X,Y,z+Z],j=[x+X,Y,z-Z],l=[x-X,Y,z-Z]
    const k=.85+rand()*.25
    panel(a,b,g,f,m,k);panel(b,c,j,g,m,k);panel(c,e,l,j,m,k);panel(e,a,f,l,m,k)
    panel(f,g,j,l,m,k);panel(e,c,b,a,m,k*.5)
  }
  function shaft(x,y,z,r,h,r2,m=stone,n=8,cap=true){
    const p=(i,H,R)=>[x+sin((i-.5)*tau/n)*R,H,z+cos((i-.5)*tau/n)*R]
    for(let i=0;i<n;i++){
      const a=p(i,y,r),b=p(i+1,y,r),c=p(i+1,y+h,r2),d=p(i,y+h,r2)
      const tint=.86+rand()*.21
      panel(a,b,c,r2?d:null,m,tint)
      if(cap && r2) panel(d,c,[x,y+h,z],null,m,tint)
    }
  }
  // A rectangular rib following a segment in the local facade plane.
  function rib(x1,y1,x2,y2,z,w,d,m) {
    const a=Math.atan2(y2-y1,x2-x1),X=-sin(a)*w/2,Y=cos(a)*w/2
    const A=[x1-X,y1-Y,z+d],B=[x2-X,y2-Y,z+d],C=[x2+X,y2+Y,z+d],D=[x1+X,y1+Y,z+d]
    const E=[x1-X,y1-Y,z],F=[x2-X,y2-Y,z],G=[x2+X,y2+Y,z],H=[x1+X,y1+Y,z]
    panel(A,B,C,D,m);panel(E,F,B,A,m,.7);panel(D,C,G,H,m);panel(F,E,H,G,m)
  }
  function pin(x,y,z,r,h,detail=0) {
    shaft(x,y,z,r,h*.27,r*.87,ash,6,false)
    shaft(x,y+h*.27,z,r*1.16,h*.042,r*1.08,slab,6)
    shaft(x,y+h*.312,z,r*.87,h*.688,0,shale,6)
    if(detail){
      shaft(x,y+h*.62,z,r*.66,h*.028,r*.74,gold,6)
      shaft(x,y+h*.93,z,r*.16,h*.27,0,gold,5)
    }
  }
  // The two arcs of the ogive meet at a sharp crown.
  function ogive(x,y,z,r,h,m,frame,n=3){
    const Y=y+h-r*1.55
    panel([x-r,y,z],[x+r,y,z],[x+r,Y,z],[x-r,Y,z],m)
    for(const s of [-1,1]){
      let a=x+s*r,b=Y
      if(frame)rib(a,y,a,b,z,r*.23,r*.22,frame)
      for(let i=1;i<=n;i++){
        const t=i/n,u=x+s*r*(1-t*t),v=Y+r*1.55*(1.28*t-.28*t*t)
        if(s===1)panel([x,Y,z],[a,b,z],[u,v,z],null,m)
        else panel([x,Y,z],[u,v,z],[a,b,z],null,m)
        if(frame)rib(a,b,u,v,z,r*.23,r*.22,frame)
        a=u;b=v
      }
    }
  }
  const glazing=cathedralLights(scene)
  const worldPoint=(x,y,z)=>[cx+cs*x+sn*z,y,cz+cs*z-sn*x]
  const noise=x=>{const a=sin(x*71.931)*43758.545;return a-Math.floor(a)}
  // Each ward has its own lighting rhythm. Upper lanterns borrow blue-grey
  // skylight, living quarters show scattered pools of low amber light, and
  // the service towers have blind niches or partially closed shutters.
  function windowBay(x,y,z,w,h,level=0,design=null){
    const [X,,Z]=worldPoint(x,y,z)
    const key=X*2.11+Z*1.76+y*.811,a=noise(key),b=noise(key+8),c=noise(key+16)
    const zone=noise(Math.floor(X/19)+Math.floor(Z/20)*5.7)
    let type=level===2 ? 5:a<.22?4:a<.42?1:a<.61?3:a<.83?2:0
    let palette=zone<.32?2:b<.4?1:0
    let strength=.43+c*1.52
    if(y>65){
      type=a<.41?6:a<.63?1:5
      palette=zone>.43?2:1
      strength*=.75
    }else if(y<38 && level===0){
      type=b<.38?4:b<.6?3:2
      palette=a>.41?0:1
      strength*=.74
    }
    if(b<.26 || (zone<.13&&a<.54)){
      palette=3;strength=.19+c*.27
      if(level===0)type=a<.42?4:6
    }
    if(design)[type,palette,strength]=design
    // Non-ceremonial openings have shorter sills and a wider spread of
    // proportions. Rows on a single storey keep their shared centreline.
    if(!level){
      const portion=[.58,.78,.56,.66,.57,.81,.51,.86][type]
      y+=h*(1-portion)*.47
      h*=portion
      w*=type===6?1.21:1.09
    }
    const silent=palette===3&&a<.39
    const full=level>0||w>=2.31
    ogive(x,y,z,w*.5,h,dark,level?slab:null,full?3:1)
    // Tall shafts are cut by a deep transom. Keep the wheels round by
    // placing an independent group of smaller panes below them.
    const tall=h>w*3.32 && level
    const split=tall ? h*.427:0
    const crown=h-split
    glazing.window(x,y+split+crown*.042,z+.047,w*.91,crown*.924,type,palette,strength,key*2,worldPoint)
    if(tall){
      const under=type===6?4:type===1?2:3
      glazing.window(x,y+h*.029,z+.047,w*.854,split*.917,under,palette===2?3:palette,strength*.77,key,worldPoint)
      block(x,y+split-.064,z+.074,w*.944,.15,.181,ash)
      block(x,y+split+.086,z+.108,w*.961,.058,.233,slab)
    }
    if(full){
      // Recessed amber splays, stone transoms, miniature hoods and bosses.
      const depth=Math.min(.24,w*.127)
      const head=type===1 ? .47:type===4 ? .56:type===6 ? .433:.585
      for(const f of [-1,1]){
        const X=x+f*w*.432
        panel([X,y,z+.05],[X+f*.042*w,y,z+depth],[X+f*.042*w,y+h*.7,z+depth],[X,y+h*.7,z+.05],iron,f===1 ? .61:1.34)
        if(level===2){
          const P=x+f*w*.126
          rib(X,y+h*.11,P,y+h*.024,z+.056,w*.041,depth*.49,stone)
        }
      }
      block(x,y-w*.13,z,w*1.27,w*.133,w*.44,slab)
      if(type===6||type===3||type===1){
        block(x,y+split+crown*head,z+.104,w*.86,crown*.031,.18,iron)
      }else if(type===5||type===0){
        const count=type===5?2:1
        for(let k=0;k<count;k++)block(x+w*.252*(k-(count-1)*.5),y+split,z+.066,w*.042,crown*(type===5 ? .59:.62),depth,ash)
      }
      if(level===2)gem(x,y+h+.001,z+.132,w*.094,w*.173,.121,silent?ash:gold)
    }
  }
  function wheel(x,y,z,r,n,pal,energy){
    const p=(t,R,D)=>[x+R*cos(t),y+R*sin(t),z+D]
    for(let j=0;j<n;j++){
      const a=j*tau/n,b=(j+1)*tau/n
      panel([x,y,z],p(a,r+.011,0),p(b,r+.011,0),null,dark)
      panel(p(a,r,.056),p(b,r,.056),p(b,r*1.11,.13),p(a,r*1.11,.13),j%3?stone:slab)
      panel(p(a,r*1.11,.13),p(b,r*1.11,.13),p(b,r*1.21,0),p(a,r*1.21,0),ash)
    }
    glazing.oculus(x,y,z+.046,r,pal,energy,worldPoint)
  }
  function tower(x,z,r,Y,H,n=8,tier=1,base=27){
    const h=Y-base,w=r*cos(PI/n),a=tau/n
    shaft(x,base,z,r,h,r,stone,n,false)
    shaft(x,base,z,r*1.22,h*.21,r,ash,n,false)
    const band=(y,R,d,m,k=R) => shaft(x,y,z,r*R,d,r*k,m,n)
    band(Y-r*.62,1,r*.36,ash,1.17)
    band(Y-r*.26,1.18,r*.12,slab)
    band(Y-r*.14,1.07,r*.25,iron)
    band(Y+r*.06,1.22,r*.11,trim)
    const start=Y+r*.17
    band(start,1.09,H*.19,shale,.677)
    band(start+H*.19,.677,H*.24,roof,.346)
    band(start+H*.43,.346,H*.57,shale,.025)
    band(start+H*.94,.08,H*.045,iron,.09)
    band(start+H*.985,.084,H*.24,gold,0)
    band(start+H*.993,.11,H*.017,gold,.08)
    if(tier>0){
      for(let j=0;j<4;j++){
        const a=j*PI/2,b=.099*r
        shaft(x+b*sin(a),start+H*.992,z+b*cos(a),r*.021,H*.063,0,gold,5)
      }
    }
    const rows = Math.max(1,Math.min(tier?4:2,Math.floor((h-.6*r)/(1.9*r))))
    const span=Math.min(h*.78/rows,r*2.75)
    for(let j=0;j<rows;j++){
      const y = Y-r*.6-(j+1)*span
      band(y,1.045,r*.076,slab)
      if(tier)band(y+r*.09,1.025,r*.13,iron)
    }
    if(tier){
      for(const q of [.19,.43,.68]){
        const R=q===.19 ? .677:q===.43 ? .346:.206
        band(Y+r*.17+H*q,R+.037,r*.05,q===.43?gold:roof,R+.025)
      }
      band(Y+H*.95,.091,r*.13,trim)
    }
    for(let i=0;i<n;i++)local(x,z,i*a,()=>{
      for(let j=0;j<rows;j++){
        const y=Y-r*.6-(j+1)*span
        const fine=tier===2&&j===0?2:tier&&j===0?1:0
        const highLantern=tier===2 && (j===1||j===3)
        const family=Math.round(Math.abs(x+z)*.6)
        const quiet=noise(family+j*.77+i*.3)<.31
        const moonlit=(family+j)%4===1
        if(highLantern){
          const R=Math.min(r*.283,span*.242)
          wheel(0,y+span*.606,w+.04,R,16,quiet?3:moonlit?2:0,quiet ? .39:1.11+noise(family*1.32+i)*.64)
          for(const s of [-1,1])windowBay(s*r*.114,y+.142*span,w+.038,r*.166,span*.269,0,
            [j===1?3:4,quiet?3:j===1?0:2,quiet ? .42:.68])
        }else if(j===0&&tier>0){
          windowBay(0,y+span*.154,w+.028,r*(tier===2 ? .528:.485),span*.708,fine,
            [family%2?5:1,quiet?3:moonlit?2:family%2,quiet ? .41:1.19+noise(family*.31+i)*.57])
        }else if(tier&&j>0&&(family+j)%3===1){
          for(const f of [-1,1])windowBay(f*r*.138,y+span*.18,w+.031,r*.205,span*.624,0,
            [f===1?3:2,quiet?3:moonlit?2:0,quiet ? .39:noise(family+i+f)*1.51+.34])
        }else windowBay(0,y+span*.145,w+.02,r*(tier ? .444:.37),span*.719,fine)
      }
      if(tier){
        let lastR=1.09,lastQ=0
        for(const [q,R] of [[.19,.677],[.43,.346],[1,.025]]){
          const a=w*lastR+.06,b=w*R+.06,lo=start+H*lastQ,hi=start+H*q
          panel([-r*.011,lo,a],[r*.011,lo,a],[r*.008,hi,b],[-r*.008,hi,b],slab)
          lastR=R;lastQ=q
        }
      }
      local(0,0,a*.5,()=>{
        const W=tier?r*.172:r*.13
        block(0,base,r,W,h+.11*r,W,ash)
        if(tier){
          block(0,Y-r*.81,r,W*1.3,r*.08,W*1.33,slab)
          block(0,Y-r*.7,r,W*1.46,r*.09,W*1.46,trim)
          if(tier===2){
            block(0,base,r,W*1.9,h*.55,W*2.6,stone)
            block(0,base+h*.55,r,W*2,r*.19,W*2.86,slab)
            pin(0,base+h*.55+r*.19,r*1.1,W*.87,r*.93)
          }
          pin(0,Y+r*.09,r*1.04,W*1.08,H*(i%2 ? .32:.62),tier===2)
          if(tier===2){
            const apex=Y+H*(i%2 ? .29:.43)
            rib(0,Y+.12*r,0,apex,r*.84,.29,.32,ash)
            panel([-.4,apex,r*.96],[.4,apex,r*.96],[.1,apex+H*.05,r*.34],[-.1,apex+H*.05,r*.34],slab)
          }
        }
      })
    })
  }
  function rose(x,y,z,r,N=12){
    const pt=(i,R,h=0)=>[x+sin(tau*i/N)*R*r,y+cos(tau*i/N)*R*r,z+h*r]
    function ring(R,w,h,m){
      const n=N*4
      for(let i=0;i<n;i++){
        const a=i/4,b=(i+1)/4
        panel(pt(a,R,h),pt(a,R+w,h),pt(b,R+w,h),pt(b,R,h),m)
        panel(pt(a,R,h),pt(b,R,h),pt(b,R,0),pt(a,R,0),m,.54)
        panel(pt(a,R+w,0),pt(b,R+w,0),pt(b,R+w,h),pt(a,R+w,h),m,.74)
      }
    }
    for(let i=0;i<N;i++){
      panel(pt(0,0),pt(i+1,1),pt(i,1),null,dark)
      const m=i%2?-0xe76e25:-0xffaf40
      const petal=[[0,.25],[-.30,.65],[-.30,.74],[0,.88],[.30,.74],[.30,.65]]
      for(let j=0;j<petal.length;j++){
        const [a,b]=petal[j],[c,d]=petal[(j+1)%petal.length]
        panel(pt(i,.60,.027),pt(i+c,d,.027),pt(i+a,b,.027),null,j%2?-0xffc763:m)
      }
      panel(pt(i,.33,.04),pt(i+.12,.65,.04),pt(i,.77,.04),pt(i-.12,.65,.04),-0xfff4ba)
      panel(pt(i+.5,.52,.025),pt(i+.67,.85,.025),pt(i+.5,.93,.025),pt(i+.33,.85,.025),-0xff973c)
      panel(pt(0,0,.04),pt(i+1,.16,.04),pt(i,.16,.04),null,-0xffebaa)
      panel(pt(i+.37,.82,.06),pt(i+.5,1.05,.06),pt(i+.63,.82,.06),null,gold)
    }
    for(let j=0;j<N;j++){
      // Fine clover tracery over each petal of glass.
      const P=(t,h)=>pt(j+.18*sin(t),.68+.143*cos(t),h)
      for(let i=0;i<12;i++){
        const a=tau*i/12,b=tau*(i+1)/12
        const A=P(a,.065),B=P(b,.065)
        rib(A[0],A[1],B[0],B[1],z+.045*r,.014*r,.032*r,iron)
      }
      for(let i=0;i<3;i++){
        const p=pt(j+i/3,1.045,.17)
        gem(...p,.042*r,.062*r,.047*r,i===0?-0xffb63e:gold)
      }
    }
    ring(.16,.06,.077,gold);ring(.56,.018,.04,slab)
    ring(.89,.045,.089,iron);ring(.94,.06,.12,gold)
    ring(1,.09,.16,slab);ring(1.09,.085,.1,ash);ring(1.17,.032,.145,trim)
  }
  function gable(x,y,z,w,h,d,m,skin){
    const L=x-w/2,R=x+w/2,Z=z-d
    const a=[L,y,z],b=[R,y,z],c=[x,y+h,z],e=[L,y,Z],f=[R,y,Z],g=[x,y+h,Z]
    panel(a,b,c,null,m);panel(f,e,g,null,m)
    panel(c,b,f,g,skin);panel(a,c,g,e,skin)
    for(const s of [-1,1]){
      rib(x+s*w*.5,y,x,y+h,z,w*.034,.52,slab)
      rib(x+s*w*.5,y-w*.07,x,y+h-w*.07,z,w*.017,.38,ash)
      for(let j=1;j<6;j++){
        const X=x+s*w*.5*(1-j/6),Y=y+j*h/6-.21
        if (w>12) pin(X,Y,z,w*.022,w*.127)
        else shaft(X,Y,z,w*.029,w*.13,0,slab,4)
      }
    }
    block(x,y+h-.17,z-d*.5,w*.036,.33,d,trim)
    pin(x,y+h,z,w*.048,w*.42,1)
  }
  function hangingSeal(x,y,z,r){
    // Faded banners mirror the sunburst device on the bridge.
    const m=0x851927
    block(x,y,z,2.42*r,.11*r,.13*r,gold)
    const warp=(u,v)=>[x+r*u,y-r*v,z+.05+r*(.05*Math.sin(10*u)+.092*v*Math.cos(6*u)/7)]
    for(let i=0;i<22;i++){
      const u=i/11-1,w=u+1/11,v=5.77-.82*Math.abs(u)+rand()*.41
      panel(warp(u,0),warp(u,v),warp(w,v+rand()*.42),warp(w,0),i===1||i===20?gold:m,.63+rand()*.42)
    }
    for(let i=0;i<28;i++){
      const a=tau*i/28,b=tau*(i+1)/28
      const p=(t,R)=>[x+Math.cos(t)*R*r,y+(Math.sin(t)*R-1.63)*r,z+.08+.09*r]
      panel(p(a,.56),p(a,.61),p(b,.61),p(b,.56),trim)
      panel(p(a,.65),p(a+.1,i%2 ? .72:.86),p(b,.65),null,gold)
    }
    for(const s of [-1,1]){
      const c=z+.08+.09*r
      panel([x,y-.29*r,c],[x+s*.22*r,y-1.52*r,c],[x,y-4.8*r,c],[x+s*.14*r,y-1.52*r,c],gold)
    }
  }
  function gateHardware(){
    for(const s of [-1,1]){
      const x=s*1.11,y=35.16
      // A bronze knocker, its backplate, studs and engraved door leaves.
      const p=(a,R,z)=>[x+R*sin(a),y+R*cos(a),z]
      for(let i=0;i<32;i++){
        const a=tau*i/32,b=tau*(i+1)/32
        panel(p(a,.38,.64),p(a,.44,.69),p(b,.44,.69),p(b,.38,.64),trim)
        panel(p(a,.44,.69),p(a,.49,.62),p(b,.49,.62),p(b,.44,.69),gold)
        panel(p(a,.49,.62),p(a,.45,.56),p(b,.45,.56),p(b,.49,.62),iron)
        panel(p(a,.45,.56),p(a,.38,.64),p(b,.38,.64),p(b,.45,.56),gold)
        panel(p(a,.51,.36),p(a+.08,i%4 ? .63:.93,.35),p(b,.51,.36),null,slab)
      }
      panel([x,y+.42,.32],[x-.36,y,.32],[x,y-.42,.32],[x+.36,y,.32],gold)
      block(x-.003,y+.29,.55,.16,.27,.36,gold)
      pin(x,y+.56,.51,.177,.81)
      for(let j=0;j<3;j++){
        const u=32.95+j*3.06
        rib(.22*s,u+2.95,2.21*s,u+.23,.304,.071,.103,iron)
        rib(2.21*s,u+.23,4.28*s,u+2.95,.304,.071,.103,iron)
        block(2.19*s,u+.22,.29,.088,2.7,.14,gold)
        for(const q of [-1,1]){
          const w=2.2*s+1.03*q,t=u+1.59
          panel([w,t-.7,.454],[w-.31,t,.454],[w,t+.7,.454],[w+.31,t,.454],gold)
          panel([w,t-.54,.47],[w-.23,t,.47],[w,t+.54,.47],[w+.23,t,.47],iron)
        }
      }
      for(let j=0;j<3;j++){
        const X=s*(.55+j*.95)
        rib(X,44.55,X,47.11-1.55*j,.19,.08,.15,iron)
      }
    }
    // Threshold copings meet the deck at z=-68.
    block(0,28,1.66,15,3.91,3.21,ash)
    for(let j=0;j<4;j++){
      for(let k=0;k<9;k++){
        block((k-4)*1.62,31.91,.431+j*.8,1.602,.09,.785,k%4===0?ash:stone)
      }
      block(0,31.993,.433+j*.8,1.6,.01,.05,gold)
    }
    for(const s of [-1,1]){
      block(s*1.03,31.99,1.64,.056,.015,3.13,gold)
      block(s*3.98,31.99,1.64,.096,.015,3.13,slab)
    }
  }
  // Hand-set lozenges, the leadwork of the rose, and the arch mouldings
  // remain legible on the close approach to the sealed door.
  function gem(x,y,z,w,h,d,m){
    const p=[[x,y+h,z],[x+w,y,z],[x,y-h,z],[x-w,y,z]]
    for(let i=0;i<4;i++)panel(p[i],p[(i+1)%4],[x,y,z+d],null,m,i%2===0?1.53:.82)
  }
  function sealMetalwork(){
    for(const s of [-1,1]){
      const X=2.23*s
      for(let j=0;j<3;j++){
        const y=34.54+j*3.05
        for(const q of [-1,1]){
          const x=X+q
          gem(x,y,.493,.125,.352,.136,trim)
          for(const t of [-1,1]){
            rib(x+.31*t,y,x+.81*t,y+.83,.34,.048,.061,gold)
            rib(x+.31*t,y,x+.81*t,y-.83,.34,.048,.061,gold)
          }
        }
        gem(X,y,.48,.26,.59,.091,gold)
        gem(X,y,.579,.16,.39,.092,-0xf18a29)
      }
      for(let i=0;i<34;i++){
        const y=32.19+i*.286
        gem(.13*s,y,.362,.043,.073,.053,trim)
        gem(4.46*s,y,.362,.067,.102,.091,trim)
      }
      for(let j=0;j<2;j++){
        const y=32.21+j*.52
        for(let i=0;i<12;i++){
          const x=(i*.349+.37)*s
          gem(x,y,.298,.147,.225,.092,iron)
          gem(x,y,.39,.079,.15,.067,gold)
        }
      }
      for(let j=0;j<3;j++){
        const q=[2,5,8][j],R=4.85+q*.425,z=.2+q*.29+.35
        const Y=42.9
        for(let i=0;i<19;i++){
          const y=33.85+i*.46,x=s*R
          gem(x,y,z,.163,.204,.147,j===1?slab:gold)
          rib(x-.206,y-.236,x-.206,y+.234,z-.148,.048,.128,trim)
          rib(x+.206,y-.236,x+.206,y+.234,z-.148,.048,.128,trim)
        }
        for(let i=0;i<14;i++){
          const a=i/14,b=(i+1)/14
          const X=R*s*(1-a*a),B=R*s*(1-b*b),u=Y+R*1.55*a*(1.28-.28*a),v=Y+R*1.55*b*(1.28-.28*b)
          const D=Math.atan2(v-u,B-X),dx=-.231*sin(D),dy=.231*cos(D)
          for(const f of [-1,1]){
            rib(X+f*dx,u+f*dy,B+f*dx,v+f*dy,z-.049,.047,.116,trim)
          }
          gem((X+B)/2,(u+v)/2,z,.155,.17,.12,j===1?slab:gold)
        }
      }
      for(const t of [-1,1]){
        const X=s*9.37+t*.84
        for(let j=0;j<3;j++){
          for(let i=0;i<12;i++){
            const a=tau*i/12
            gem(X+.33*sin(a),37.29+6.88*j,2.9+.33*cos(a),.102,.31,.072,gold)
          }
        }
      }
    }
  }
  function portal(){
    // Recessed double doors, clustered shafts and concentric stone arches.
    ogive(0,32,.02,8.4,22.7,iron,null,9)
    ogive(0,32,.06,5,17.7,dark,null,8)
    for(let i=0;i<24;i++){
      const x=(i-11.5)*.39
      const h=10.7+6.32*sqrt(1-Math.abs(x)/4.85)
      block(x,32,.087,.357,h,.16,i%3?0x37282a:0x413032)
    }
    for(let j=0;j<9;j++){
      const m=[iron,slab,stone,gold,ash,stone,iron,trim,slab][j]
      const R=4.85+j*.425,Z=.2+j*.29,W=j===3||j===7 ? .16:.35
      const Y=42.9
      for(const s of [-1,1]){
        shaft(s*R,31.78,Z,W*.92,11.2,W*.92,m,9)
        const flare=(y,l,r,r2,c)=>shaft(s*R,y,Z,W*r,l,W*r2,c,9)
        flare(31.69,1.55,1.52,1.4,ash)
        flare(33.24,.2,1.56,1.22,slab)
        flare(33.44,.29,1.2,.94,m)
        flare(39.12,.11,1.17,1.17,gold)
        flare(42.35,.35,1,1.6,slab)
        flare(42.7,.21,1.64,1.64,m)
        let ax=s*R,ay=Y
        for(let i=1;i<=14;i++){
          const u=i/14,bx=s*R*(1-u*u),by=Y+R*1.55*(1.28*u-.28*u*u)
          rib(ax,ay,bx,by,Z-.4,W*1.94,.4+W,i%3===0&&j%2===0?ash:m)
          if(j===8 && i%2===1) pin(bx,by,Z+.12,.24,.72+u*.73,1)
          ax=bx;ay=by
        }
      }
    }
    for(const s of [-1,1]){
      for(const q of [.13,4.45])block(q*s,32,.27,.156,11,.17,gold)
      for(let j=0;j<4;j++){
        const y=32.88+j*3.05
        block(2.25*s,y,.28,4.38,.29,.16,iron)
        for(let k=0;k<8;k++)block((.39+k*.55)*s,y+.07,.41,.108,.118,.13,gold)
        rib(s*.21,y+.17,s*2.15,y+2.94,.295,.123,.1,gold)
        rib(s*2.15,y+2.94,s*4.32,y+.17,.295,.123,.1,gold)
      }
      rib(s*4.1,42.8,s*.03,48.48,.31,.133,.09,gold)

    }
    block(0,31.9,.26,.047,16.92,.27,-0xffdf8d)
    block(0,31.93,.32,9.8,.12,.095,-0xffb94a)
    rose(0,43.2,.59,2.29,9)
    rose(0,53.43,3.18,1.19,8)
    for(const s of [-1,1]){
      const x=s*9.37
      block(x,31,.99,2.33,23.5,3.65,stone)
      for(let j=0;j<6;j++){
        block(x,31.91+j*3.66,1.02,2.48,.25,3.72,slab)
      }
      for(const k of [-1,1]){
        shaft(x+k*.84,31.7,2.9,.29,23,.22,slab)
        pin(x+k*.84,54.64,2.9,.31,3.72,1)
      }
      for(let j=0;j<2;j++)windowBay(x,35+j*9,2.87,1.25,7.7,2,[j?6:4,j?2:0,j ? .73:1.84])
      pin(x,54.5,1.63,1.62,13,1)
    }
  }
  function basilica(){
    local(0,-71.23,0,()=>{
      block(0,24,-38,22,45,76,stone)
      block(0,24.02,-41,38,32,61,ash)
      portal()
      gateHardware()
      sealMetalwork()
      for(let i=0;i<3;i++)block(0,54.83+i*.36,-34,22.27,.28,69+i*.45,i===1?gold:ash)
      rose(0,62,.1,4.94)
      // The choir gable has one large fan and two low flanking lights.
      // Its cooler glass leads the eye down to the warmer eclipse below.
      windowBay(0,69.35,.054,5.86,10.96,2,[7,2,1.02])
      for(const s of [-1,1]){
        windowBay(s*7.34,56.6,.124,2.16,9.53,2,[1,s===1?2:0,s===1 ? .861:.84])
        windowBay(s*4.27,69.36,.094,1.71,6.12,1,[2,1,.94])
        wheel(s*6.27,71.4,.176,.78,16,0,.87)
      }
      block(0,68.4,-37,22.9,.53,75.2,slab)
      gable(0,69,0,23.4,16.66,75,ash,shale)
      for(let i=1;i<11;i++){
        pin(0,85.66,-i*6.86,.43,i%3?2.35:5.37)
      }
      for(const s of [-1,1]){
        local(s*11,0,s*PI*.5,()=>{
          for(let i=2;i<11;i++){
            const X=i*6.6*s
            windowBay(X,57,.03,4.5,10.5,2,[i%2?5:1,i%3===0?2:1,1.21])
            block(X,54,1.84,6.61,2.37,3.8,slab)
            block(X+3.3,56,.53,.83,13,1.29,slab)
            pin(X+3.3,69,.54,.79,6.57,1)
          }
        })
      }
    })
    // Open stone ribs support the nave from the walls of the lower ward.
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const z=-85-i*11
      block(28*s,28,z,3,24.7,4,stone)
      pin(28*s,52.7,z,2,13.5,1)
      for(let j=0;j<2;j++){
        const u=58.4+j*8.6,v=45.4+j*5.7
        rib(11*s,u,28*s,v,z-1,1.4,2,stone)
        rib(11*s,u+.85,28*s,v+.85,z-1.1,.42,2.2,slab)
        for(let q=1;q<5;q++)block(s*(11+q*3.4),u+(v-u)*q/5-2.24,z,.31,2.5,1.04,ash)
        rib(11*s,u-2.3,28*s,v-2.3,z-.72,.42,1.44,ash)
      }
    }
  }
  // Covered cloisters and crenellated outer curtain.
  function curtain(x,z,a,width,top,n,detail=false){
    local(x,z,a,()=>{
      const bay=width/n
      block(0,25,-2.9,width,top-25,5.8,ash)
      block(0,24,-2.8,width,10,6.36,stone)
      for(const y of [33.8,top-1.44,top-.78,top]){
        block(0,y,-2.88,width,.41,6.85,y===top?slab:stone)
      }
      for(let j=0;j<n;j++){
        const X=-width/2+bay*(j+.5)
        block(X-bay*.5,24,.45,1.31,top-24,1.97,stone)
        block(X-bay*.5,top-1.48,.52,1.74,.42,2.31,slab)
        if(detail&&j%3===1){
          wheel(X,39.64,.041,1.69,20,j%2?2:0,j%2?1.06:.79)
          for(let i=-1;i<=1;i++)windowBay(X+i*.978,35.34,.043,.739,2.58,0,[4,i===0?0:3,.77])
        }else{
          windowBay(X,35.3,.031,bay*.577,top-37,detail?2:0,
            detail?[j%3===0?0:5,j%4===2?3:j%4===0?0:1,j%4===2 ? .49:1.62]:null)
        }
        if(detail)pin(X-bay*.5,top,.48,.96,j%2?6.48:4.22)
        for(let k=0;k<3;k++){
          const x=X+(k-1)*bay/3
          block(x,top+.3,0,bay*.162,1.34,.82,stone)
          if(detail)block(x,top+1.57,0,bay*.189,.17,1.09,slab)
        }
      }
    })
  }
  function skywalk(x1,x2,z,y,arches){
    const w=x2-x1,dx=w/arches
    block(x1+w/2,y,z,w,2,3.9,stone)
    block(x1+w/2,y+.19,z,w+.16,.42,4.46,slab)
    for(let i=0;i<arches;i++){
      const x=x1+(i+.5)*dx
      block(x+dx*.5,y-dx*.88,z,1.52,dx*.96,3.93,ash)
      for(const s of [-1,1]){
        let a=x+s*dx*.5,b=y-dx*.88
        for(let j=1;j<=5;j++){
          const u=j/5,c=x+s*dx*.5*(1-u*u),d=y-dx*.88+dx*.82*(1.26*u-.26*u*u)
          rib(a,b,c,d,z-2.07,.93,4.14,slab)
          panel([a,b,z+1.94],[c,d,z+1.94],[c,y,z+1.94],[a,y,z+1.94],ash)
          a=c;b=d
        }
      }
      block(x+dx*.5,28,z,1.74,y-26,3.79,stone)
      pin(x+dx*.5,y+2,z,.91,5.2)
      for(let j=0;j<7;j++)block(x+dx*(j-3)/7,y+2,z+1.68,.5,1,.66,ash)
    }
  }
  basilica()
  // The high choir and lantern.
  tower(3,-116,10.13,94,43,12,2,55)
  for(const s of [-1,1]){
    tower(s*13.61,-77.52,4.81,75,17.92,8,2)
    tower(s*17.96,-90.74,4.52,65,19)
    tower(s*24,-132,5.52,73,18.77)
    tower(s*20,-151,8.01,68.13,25)
    tower(s*20,-78,3.52,53.84,9)
    curtain(s*38,-76,0,49,44.5,9,true)
    curtain(s*62,-127,s*PI*.5,92,43.8,14)
    tower(s*60,-82,5.21,52,14)
    tower(s*58,-171,6.33,56,15)
    tower(s*31.53,-79.7,4.36,48,11.78,8,0)
    skywalk(s*16,s*45,-100,61.5,3)
  }
  curtain(0,-175,PI,116,44,20)
  tower(-45,-103,5.76,84,30.23,8,2)
  tower(-48,-115,4.46,70,23.43)
  tower(-39,-91,3.87,57,17.55)
  tower(-59,-122,3.56,71,16.53)
  tower(-62,-131,3.15,53,13.76,6,0)
  tower(44,-105,6.22,62,20.73)
  tower(56,-121,4.41,68,20.63)
  tower(37,-118,4.76,53,14)
  tower(36,-128,5.06,85,29,8,2)
  tower(18,-132,3.94,87.31,21)
  tower(-10,-132,4.31,90.42,26)
  tower(-18,-167,7.67,74.36,25.79)
  tower(-35,-148,6.13,66.21,18.9)
  tower(-1,-164,7,77,19)
  skywalk(11.6,29,-129,72,2)
  skywalk(-39,-15,-122,63,2)
  tower(-28,-118,3.2,63,21.3)
  tower(-34,-94,2.6,68,18.3)
  tower(63,-133,3.39,61,18.2)
  tower(30,-106,2.57,78,18)
  tower(46,-137,3.32,73,19.43)
  tower(22,-88,2.64,62,16)
  tower(-53,-104,2.88,69,17.78)
  for(const s of [-1,1]){
    hangingSeal(13.61*s,58,-72.16,1.72)
    hangingSeal(31.53*s,48,-75.19,1.63)
    hangingSeal(60*s,51.38,-76.47,1.93)
    hangingSeal(9.37*s,44.71,-67.61,.83)
  }
  // Houses of the lower ward.
  for(const s of [-1,1])for(let j=0;j<7;j++)for(let i=0;i<3;i++){
    const x=s*(32+i*9)+rand()*3,z=-85-j*12.8,Y=40+rand()*12
    const w=6+rand()*3.3,d=10.8
    block(x,29,z,w,Y-29,d,rand()<.5?ash:stone)
    gable(x,Y,z+d*.5,w+.42,6+rand()*4,d+.22,stone,shale)
    for(const p of [-1,0,1])windowBay(x+p*w*.29,Y-5,z+d*.5+.05,1.12,3.53,0)
  }

  // The apse opens onto an elevated, colonnaded terrace on the far bluff.
  block(0,26,-183.56,118,5.26,17.25,ash)
  local(0,-191.76,PI,()=>{
    block(0,28,-7.64,22.78,26,15.31,stone)
    gable(0,54,.23,23.6,15.92,15.78,ash,shale)
    rose(0,47.52,.13,4.71)
    for(const s of [-1,1]){
      for(let i=0;i<3;i++){
        const x=s*(6.38+i*1.74)
        windowBay(x,43.2,.11,1.23,9.2,1)
        windowBay(x,33.52,.12,1.17,7.94,1)
        windowBay(s*(.89+i*1.83),55.6,.27,1.24,9.83-i*2.7,1)
      }
      for(let i=0;i<3;i++)windowBay(s*(.87+1.88*i),33.51,.12,1.35,7.97,1)
    }
    block(0,42,.14,23,.42,.8,slab)
    block(0,53.36,.16,23,.57,.84,slab)
  })
  for(const s of [-1,1]){
    tower(s*12.2,-189,3.36,55.88,12.96)
    tower(s*53,-188,4.18,48.19,12.52)
    block(s*34,31.3,-191.05,40,1.34,1.34,stone)
    block(s*34,32.64,-191.05,40,.21,1.53,slab)
    for(let i=0;i<8;i++){
      const x=s*(16+4.72*i)
      block(x,31.25,-191.06,1.21,7.56,1.35,stone)
      block(x,38.8,-191.06,1.53,.42,1.62,slab)
      pin(x,39.23,-191.06,.69,i%2===0?4.32:2.85)
      if(i<7){
        for(const t of [0,1]){
          const u=x+s*4.72*t
          rib(u,35.21,x+s*2.36,38.94,-191.69,.62,1.25,ash)
        }
        block(x+s*2.36,38.63,-191.11,4.76,.42,.78,stone)
      }
    }
    for(let j=0;j<4;j++){
      const x=s*(18+j*9.1)
      block(x,31.24,-181.25,7.96,4.46,8.59,stone)
      local(x,-185.51,PI,()=>{
        gable(0,35.7,.05,8.46,6.47,8.8,stone,shale)
        for(let i=-1;i<=1;i++)windowBay(i*2.31,31.97,.092,1.26,3.12)
      })
    }
  }

  function flush(label, parent=scene) {
   batch.forEach(({p,c},i)=>{
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
    geo.computeVertexNormals()
    const mat=i ? new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
                : new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    if(label==='The high choir'||parent!==scene)patina(mat,i,parent!==scene,response)
    const model=new T.Mesh(geo,mat)
    model.name=label + (i?' · glass':' · masonry')
    parent.add(model)
   })
   batch=fresh()
  }
  flush('The high choir')
  glazing.finish()
  // The palace remains reproducible independently of the lower ward.
  seed=386717785
  createPalace({local,panel,block,shaft,rib,rand,flush})
  decoratePortal(scene,{local,panel,block,shaft,rib,pin,gem,flush})
  return seconds=>{response.value=seconds}
}
