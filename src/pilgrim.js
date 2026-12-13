import {forgedSteel} from './forging.js'
import * as T from './three.module.js'
import {createHelm} from './helm.js'

// The eclipse calendar is painted on linen before it is draped over the shoulders.
function mantleMap() {
  const c=document.createElement('canvas')
  c.width=768;c.height=1024
  const ctx=c.getContext('2d')
  let seed=6056
  const rng=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  const g=ctx.createLinearGradient(0,0,0,1024)
  g.addColorStop(0,'#210e14');g.addColorStop(.18,'#67212b')
  g.addColorStop(.58,'#531a22');g.addColorStop(.9,'#34131b');g.addColorStop(1,'#1b1519')
  ctx.fillStyle=g;ctx.fillRect(0,0,768,1024)
  function path(points,width=2,fill=false){
    ctx.beginPath()
    for (let i=0;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1])
    ctx.lineWidth=width
    if(fill)ctx.fill()
    else ctx.stroke()
  }
  function circle(radius,width=2){
    ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2)
    ctx.lineWidth=width;ctx.stroke()
  }
  ctx.save()
  ctx.strokeStyle='#98826e';ctx.fillStyle='#94846c'
  ctx.translate(384,328)
  for(const s of [-1,1]){
    ctx.save();ctx.scale(s,1)
    path([354,-345,353,730],4)
    path([340,-345,340,730],1)
    path([2,-199,28,-100,1,-157,0,-250],1,true)
    path([0,94,1,407,19,135,5,203],1,true)
    path([1,228,26,105,68,62,24,123,0,314],1.7)
    path([0,-206,14,-145,1,-18,8,16,1,159],3)
    for(let i=0;i<4;i++) {
      const x=124-i*14,y=100+i*31
      path([x,-y,64,-101+i*8,38,-119+i*18,50,-87+i*12,x,-y],1.4)
    }
    ctx.restore()
  }
  circle(93,3);circle(99,1.3)
  ctx.beginPath();ctx.arc(0,-11,80,.2,Math.PI-.2);ctx.lineWidth=7;ctx.stroke()
  ctx.globalAlpha=.43
  for(let i=0;i<64;i++){
    ctx.rotate(Math.PI/32)
    path([0,-101,0,i%8?-108:-136],i%8?1:2.4)
  }
  ctx.restore()
  // The hem alternates between a line of running stitches and a faded leaf braid.
  ctx.save();ctx.strokeStyle='#b8a993';ctx.setLineDash([4,4])
  for(const x of [16,56,712,752])path([x,0,x,1024],1.8)
  ctx.setLineDash([]);ctx.strokeStyle='#7b6450'
  for(let i=0;i<32;i++)for(const side of [0,1]){
    const x=side?730:38,y=i*32
    path([x,y,x+8,y+17,x,y+32,x-8,y+17,x,y],2.7)
    path([x,y+8,x,y+22],1.8)
  }
  ctx.translate(384,328);ctx.strokeStyle='#b5a38a';ctx.globalAlpha=.47
  circle(103,1.7)
  for(let i=0;i<12;i++){
    ctx.rotate(Math.PI/6);path([-8,-116,0,-132,8,-116,0,-121,-8,-116],1.8)
  }
  ctx.restore()
  const img=ctx.getImageData(0,0,768,1024),data=img.data
  for(let y=0;y<1024;y++)for(let x=0;x<768;x++){
    const k=(y*768+x)*4
    const weather=Math.min(1,(x/768-.5)**2+y*.0006)
    const twill=((x+2*y)%7<3?1:-1)*12+5*Math.sin(x*.028+y*.067)*Math.sin(y*.052)
    const wear=(Math.sin(x*.16+y*.03)+Math.sin(x*.19-y*.14)+Math.sin(y*.046))*weather*6
    const fade=(rng()-.48)*48+twill+wear+5*Math.sin(x*3)+6*Math.sin(y*3)+7*Math.sin(x*.12+.5*Math.sin(y*.022))
    for(let j=0;j<3;j++) data[k+j]=data[k+j]*(1-.13*weather)+fade
    if(rng()<.27*weather){data[k]*=.4;data[k+1]*=.4;data[k+2]*=.4}
  }
  ctx.putImageData(img,0,0)
  ctx.globalCompositeOperation='destination-out'
  for(let i=0;i<89;i++){
    const x=rng()*768,h=10+Math.pow(rng(),3)*339
    path([x,1030,x-3,1024-h*.32,x-11,1024-h*.62,x,1024-h,x-4,1024-h*.6,x+21*rng(),1030],1,true)
  }
  for(let i=0;i<160;i++){
    const x=rng()*768, y=1024-480*rng()**2
    path([x,y,x+2+rng()*4,y-10,x+1,y-12-rng()*22],1,true)
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  return tex
}

function fadeMap() {
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [p,a] of [[0,1],[.18,.65],[.44,.24],[.7,.07],[1,0]]) g.addColorStop(p,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  return new T.CanvasTexture(c)
}

// The stitched border follows the cut of the cloth, including its folds.
function weave() {
  const c=document.createElement('canvas');c.width=1536;c.height=384
  const ctx=c.getContext('2d'),img=ctx.createImageData(c.width,c.height)
  let seed=5953
  const rng=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){
    const k=4*(i+j*c.width)
    const x=i*.00409,y=j*.01636
    const stain=6*Math.sin(28*x+3*y)*Math.sin(14*x-3*y)+4*Math.sin(32*x+12*y)
    const thread=7*((i+j*2)%8<4?1:-1)+6*Math.sin(y*116)+5*Math.cos(x*411)
    const grain=21*(rng()-.51)+stain+thread
    img.data[k]=79+grain;img.data[k+1]=28+grain*.63;img.data[k+2]=32+grain*.69;img.data[k+3]=255
  }
  ctx.putImageData(img,0,0)
  for(const y of [28,350]){
    ctx.save();ctx.translate(0,y);ctx.lineWidth=1.8
    for(const [dy,color] of [[-14,'#472a24'],[-10,'#967b62'],[10,'#967b62'],[13,'#321a1c']]){
      ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(0,dy);ctx.lineTo(1536,dy);ctx.stroke()
    }
    ctx.strokeStyle='#b795786a'
    for(let j=0;j<64;j++){
      const x=j*24
      ctx.beginPath();ctx.moveTo(x,-8);ctx.lineTo(x+12,6);ctx.lineTo(x+24,-8)
      ctx.moveTo(x,8);ctx.lineTo(x+12,-6);ctx.lineTo(x+24,8);ctx.stroke()
    }
    ctx.restore()
  }
  const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=8;tex.colorSpace=T.SRGBColorSpace
  return tex
}
function hideFinish(material,grain) {
  material.customProgramCacheKey=()=> 'weathered-leather'
  material.onBeforeCompile=shader=>{
    shader.uniforms.uSkin={value:grain}
    shader.vertexShader='varying vec2 vGrain;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vGrain=vec2(position.x+.71*position.z,position.y-.42*position.z)*vec2(.52,2.);
    `)
    shader.fragmentShader='varying vec2 vGrain; uniform sampler2D uSkin;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 grain=texture2D(uSkin,vGrain).rgb;
        diffuseColor.rgb*=.49+7.*grain.r;
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        normal=normalize(normal+vec3(grain.r-.09,grain.g-.018,grain.b-.018)*.56);
      `)
      .replace('#include <opaque_fragment>',`
        float edge=1.-abs(dot(normal,normalize(vViewPosition)));
        outgoingLight+=vec3(.042,.035,.03)*pow(edge,3.)+diffuseColor.rgb*.08;
        #include <opaque_fragment>
      `)
  }
}


// Cyclic monotone Hermite interpolator. Handles speed changes and seeking without
// accumulating pose history. The first frame is a heel strike.
function cyclic(points) {
  const slopes=points.map(([t,v],i)=>{
    if(points[i][2]!==undefined)return points[i][2]
    const a=points.at(i-1),b=points[(i+1)%points.length]
    const d1=(v-a[1])/(t-a[0]+(i===0?1:0)),d2=(b[1]-v)/(b[0]-t+(i===points.length-1?1:0))
    return d1*d2<=0?0:2*d1*d2/(d1+d2)
  })
  return t=>{
    let k=0
    while(k+1<points.length&&points[k+1][0]<t)k++
    const n=(k+1)%points.length
    const a=points[k],b=points[n],width=(n===0?1:b[0])-a[0],q=(t-a[0])/width
    return a[1]+(b[1]-a[1])*q*q*(3-2*q)+width*q*(1-q)*((1-q)*slopes[k]-q*slopes[n])
  }
}

// Times are fractions of one complete two-step cycle.
const heelSpeed=-.58,toeSpeed=-4.87
const step=.745, stride=2*step, release=.60
const rollFoot=cyclic([
  [0,.15,heelSpeed],[.108,0],[.314,0],[.42,-.056],[.492,-.15],[.533,-.243],
  [release,-.492,toeSpeed],[.664,-.66],[.79,-.125],[.93,.177]
])
const soleDepth=.121, heel=.083, toe=-.267
const rollingHeight=pitch=>soleDepth*Math.cos(pitch)+(pitch>0?heel:toe)*Math.sin(pitch)
// The ankle arcs between toe-off and heel strike. Match both height and
// velocity at each end, so the knee can absorb the load without a jolt.
function contactKey(u,pivot,velocity) {
  const angle=rollFoot(u)
  return [u,rollingHeight(angle),velocity*(pivot*Math.cos(angle)-soleDepth*Math.sin(angle))]
}
const swingHeight=cyclic([
  contactKey(0,heel,heelSpeed),contactKey(release,toe,toeSpeed),
  [.69,.304],[.755,.257,-1.06],[.836,.178,-.62],[.934,.144]
])

// At 182.674 m the right toe leaves the deck. Complete its stride, then
// make a shorter closing step with the left foot before the body settles.
// Track each sole in metres along the bridge, independently of the slowing
// centre of mass. This keeps the supporting boot planted even during a seek.
const entryRate=1.6*1.035/stride
const lastRight=.38,leftOff=.48,lastLeft=.85
function finishingStep(s,a) {
  const right=s>0
  const strike=right?lastRight:lastLeft
  const takeoff=right?0:leftOff
  const prior=right?182.201:182.946
  const next=right?183.620:183.400
  // Enter at walking cadence and match angular velocity at toe-off.
  const offRate=right?entryRate:1/leftOff-entryRate
  const span=strike-takeoff
  const k=Math.max(0,Math.min(1,(a-takeoff)/span))
  const progress=k+(offRate*span/(1-release)-1)*k*(1-k)
  let u=release+progress*(1-release)
  if(a<takeoff)u=.1+a*(entryRate+(.5/leftOff-entryRate)*a/leftOff)
  if(a>=strike)u=Math.min(.108,(a-strike)*(2*(1-release)/span-offRate))
  const amplitude=right?1:1-.43*T.MathUtils.smootherstep(a,.14,leftOff)
  return {u,prior,next,progress,amplitude}
}

export function createPilgrim(scene) {
  const {PI,sin,cos,sqrt}=Math, TAU=2*PI
  function group(parent,x=0,y=0,z=0){
    const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
  }
  const root=group(scene), body=group(root,0,1.1,0), head=group(body,0,.825,-.049)
  const pelvis=group(root)
  root.name='守灯人'
  const gold=0x988066,bronze=0x615046,iron=0x34343b,steel=0x69696f,leather=0x372825,
        black=0x131214,cloth=0x481320,shadow=0x241a20,blue=0x272731,edge=0x929096
  const plate=forgedSteel()
  const linen=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide})
  const grain=weave()
  hideFinish(linen,grain)
  const batches=new Map()
  const v=new T.Vector3(), c=new T.Color()
  // Combine the plates/rivets by articulated joint and finish.
  function add(parent,geo,color,x=0,y=0,z=0,rot=null,mat=plate){
    if(!batches.has(parent))batches.set(parent,new Map())
    const parts=batches.get(parent)
    if(!parts.has(mat))parts.set(mat,{p:[],n:[],col:[],idx:[],relief:[],mail:[]})
    const {p,n,col,idx,relief,mail}=parts.get(mat)
    const filigree=(geo.parameters?.radius??1)<.009||geo.isTorusGeometry||geo.type==='TorusGeometry'
    const start=p.length/3
    if(rot)geo.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(...rot)))
    if(!geo.attributes.normal)geo.computeVertexNormals()
    c.set(color)
    const {position,normal,color:tint,mailU}=geo.attributes
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i)
      if(tint)c.fromBufferAttribute(tint,i)
      p.push(v.x+x,v.y+y,v.z+z)
      relief.push(filigree?1:0)
      if(mailU)mail.push(mailU.getX(i))
      const d=(.96+.06*sin(v.y*142+v.x*92+v.z*51))*(.84+.16*normal.getY(i))*((parent===body||parent===pelvis)&&v.y+y<.26?.82:1)
      col.push(c.r*d,c.g*d,c.b*d)
      n.push(normal.getX(i),normal.getY(i),normal.getZ(i))
    }
    if(geo.index)for(const i of geo.index.array)idx.push(start+i)
    else for(let i=0;i<position.count;i++)idx.push(start+i)
    geo.dispose()
  }
  function grid(cols,rows,fn,flip=false){
    const pos=[],ids=[],uv=[]
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,t=j/rows
      pos.push(...fn(u,t,i,j));uv.push(u,1-t)
      if(i<cols&&j<rows){
        const a=j*(cols+1)+i,b=a+cols+1
        if(flip)ids.push(a,b,a+1,a+1,b,b+1)
        else ids.push(a,a+1,b,a+1,b+1,b)
      }
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(ids);return g
  }
  // Cross sections are listed from bottom to top.
  function loft(o,color,profiles,mat=plate,ripple=0,segments=16,links=0){
    const g=grid(segments,profiles.length-1,(u,t,i,j)=>{
      const [y,w,d=w,z=0,x=0,dip=0]=profiles[j],a=u*TAU
      const f=1+ripple*(sin(7*a+t)+.45*sin(13*a-t*3))
      return [x+sin(a)*w*f,y+dip*cos(a*2),z+cos(a)*d*f]
    })
    if(links){
      // Integer link counts keep the seam closed at the back. Use the actual
      // circumference, including the elliptical section and its folds.
      const pos=g.attributes.position,row=new Float32Array(pos.count)
      const a=new T.Vector3(),b=new T.Vector3()
      for(let i=0;i<pos.count;i+=segments+1){
        a.fromBufferAttribute(pos,i)
        let length=0
        for(let j=i+1;j<=i+segments;j++){
          b.fromBufferAttribute(pos,j)
          length+=a.distanceTo(b);row[j]=length
          a.copy(b)
        }
        for(let j=i+1;j<=i+segments;j++)row[j]*=links/length
      }
      g.setAttribute('mailU',new T.BufferAttribute(row,1))
    }
    add(o,g,color,0,0,0,null,mat)
  }
  function orb(o,col,x,y,z,w,h=w,d=w,mat=plate,rot=null) {
    add(o,new T.SphereGeometry(1,w<.022?6:12,w<.022?4:8).scale(w,h,d),col,x,y,z,rot,mat)
  }
  function tube(o,col,pts,r,mat=plate,segments=6){
    const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
    add(o,new T.TubeGeometry(curve,Math.max(2,pts.length*2),r,segments),col,0,0,0,null,mat)
  }
  function ring(o,col,x,y,z,r,t,rot=null) {
    add(o,new T.TorusGeometry(r,t,5,20),col,x,y,z,rot)
  }
  function band(o,col,y,w,d,h,z=0,mat=plate) {
    loft(o,col,[[y-h*.5,w,d,z],[y+h*.5,w,d,z]],mat)
  }

  const abs=Math.abs, pow=Math.pow, mix=(a,b,t)=>a+(b-a)*t
  const helm=createHelm();head.add(helm)
  // Open panels are laid over a darker lining. Turned edges catch light at a distance.
  function panel(o,f,col,cols=24,rows=4,mat=plate){
    const g=grid(cols,rows,f)
    const p=g.attributes.position
    const rgb=[],tint=new T.Color(col)
    for(let i=0;i<p.count;i++){
      const v=Math.floor(i/(cols+1))/rows,u=i%(cols+1)/cols
      const scale=.56+.33*(1-v)+.12*sin(u*14+v*.6)+.15*Math.pow(sin(v*PI),2)
      rgb.push(tint.r*scale,tint.g*scale,tint.b*scale)
    }
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    add(o,g,col,0,0,0,null,mat)
  }
  function arc(o,f,t,col=steel,r=.002,n=20,mat=plate){
    const pts=Array.from({length:n+1},(_,i)=>f(i/n,t))
    tube(o,col,pts,r,mat,4)
  }
  function rib(o,f,u0,u1,t0,t1,col=steel,r=.002,n=6) {
    const path=Array.from({length:n+1},(_,i)=>{
      const q=i/n
      return f(mix(u0,u1,q),mix(t0,t1,q))
    })
    tube(o,col,path,r,plate,4)
  }
  function stud(o,pt,r=.006,col=steel){orb(o,col,...pt,r)}
  const meshMail=new T.MeshStandardMaterial({vertexColors:true,roughness:.54,metalness:.39,side:T.DoubleSide})
  meshMail.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float mailU; varying vec2 mailCell;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      mailCell=vec2(mailU,position.y*146.);
    `)
    // Interleave two rows at each pixel. The wire has a dark inner rim,
    // a rounded face and a narrow glint that fades below pixel resolution.
    shader.fragmentShader=`
      varying vec2 mailCell;
      vec3 linkWire(float row,float aa) {
        float parity=mod(row,2.);
        vec2 p=vec2(fract(mailCell.x+.5*parity+.5)-.5,(mailCell.y-row)*.685);
        p.x+=p.y*(.115-.23*parity);
        float radius=length(p),d=radius-.438;
        float wire=1.-smoothstep(.066-aa,.081+aa,abs(d));
        float rim=clamp(d*13.,-1.,1.);
        float crown=sqrt(max(0.,1.-rim*rim));
        float light=crown*.62+rim*dot(p,vec2(-.47,1.28));
        float shade=.43+1.82*max(0.,light)+1.97*pow(max(0.,light),8.);
        return vec3(shade,wire,p.x);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float dq=length(fwidth(mailCell)),aa=clamp(.23*dq,.006,.139);
      vec3 lower=linkWire(floor(mailCell.y),aa);
      vec3 upper=linkWire(floor(mailCell.y)+1.,aa);
      float a=mix(mix(.19,upper.x,upper.y),lower.x,lower.y);
      float b=mix(mix(.19,lower.x,lower.y),upper.x,upper.y);
      float steel=mix(a,b,smoothstep(-.09,.09,lower.z));
      diffuseColor.rgb*=mix(.89,steel,1.-smoothstep(.18,.72,dq));
    `)
  }
  // Waist, hauberk and deep, corrugated breastplate.
  loft(body,black,[[-.13,.19,.136],[.03,.209,.139],[.19,.172,.126],[.48,.217,.168],[.65,.231,.135],[.72,.132,.112]],linen)
  loft(body,0x48464a,[[-.166,.224,.148],[-.037,.211,.151],[.16,.182,.133],[.48,.228,.159],[.67,.224,.125],[.77,.108,.108]],meshMail,.024,28,105)
  loft(body,blue,[[.176,.17,.126],[.29,.176,.138],[.43,.224,.167],[.568,.264,.18],[.675,.227,.138],[.736,.138,.112]],plate,0,28)
  const breast=(u,t)=>{
    const a=2*u-1,h=abs(a),b=Math.sin(PI*t)
    const w=.171+.057*t+.044*b
    const z=.148+.071*b+.011*t
    const flute=.011*pow(.5+.5*cos(a*28*(1.55-.55*t)),5)*sin(t*PI)*sin(h*PI)
    return [w*sin(a*1.72),.228+.455*t+.107*h*(1-t)-.051*h*t,
      -.018-(z+.027*pow(1-h,13)+flute)*cos(a*1.72)]
  }
  panel(body,breast,iron,72,13)
  arc(body,breast,.998,iron,.004,28)
  rib(body,breast,.5,.5,0,.99,steel,.003)
  // A chased seam consists of a cut in the dark finish and a polished lip.
  function chase(o,surface,curve,width=.003,lip=steel,steps=12){
    const pts=[],bright=[]
    for(let j=0;j<=steps;j++){
      const t=j/steps,[u,v]=curve(t)
      pts.push(surface(u,v))
      bright.push(surface(u,v+.009))
    }
    tube(o,0x191719,pts,width,plate,4)
    tube(o,lip,bright,width*.62,plate,4)
  }
  // Long folded ribs rise out of the steel, interrupted by twin pierced leaves.
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const u=.5+s*(.056+.049*i),base=.5+s*(.027+.021*i)
      const flute=(x,t)=>{
        const q=sin(PI*t),v=.065+.765*t+i*.022
        const p=breast(mix(base,u,t)+s*(x-.5)*.026*q,v)
        const ridge=.013*(1-abs(2*x-1))*q
        p[2]-=ridge;p[0]+=s*ridge*.55;return p
      }
      panel(body,flute,i%2?0x49494d:0x525359,4,12)
      rib(body,flute,.5,.5,.016,.99,0x68676a,.0015)
    }
    for(let j=0;j<3;j++){
      const u=.5+s*(.149+.042*j)
      const branch=(t,q)=>[u+s*(.063*t+q*.014*sin(t*PI)),.339+.041*j+.207*t]
      for(const q of [-1,1])chase(body,breast,t=>branch(t,q),.0029,0x6a6560,9)
    }
    tube(body,iron,[[s*.17,.235,-.066],[s*.225,.4,-.07],[s*.263,.526,-.06],[s*.217,.669,-.071]],.016)
    for(let i=0;i<3;i++)stud(body,breast(.5+s*(.24+.037*i),.73-.038*i),.0052)
  }
  for(let i=0;i<3;i++){
    const f=(u,t)=>{
      const a=u*TAU
      const tip=pow(Math.max(0,-cos(a)),9)
      const w=.174+.008*i+.019*t,d=.138+.016*i+.022*t
      const y=.161+i*.058+.082*t+tip*(.052*t-.045+i*.009)
      return [sin(a)*w,y,d*cos(a)-.012]
    }
    panel(body,f,i===1?blue:iron,32)
    arc(body,f,.06,i===0?bronze:steel,.003,32)
  }
  // Sloped articulated fauld around the hips and a pair of narrow, worn belts.
  for(let i=0;i<3;i++){
    const skirt=(u,t)=>{
      const a=(u-.5)*TAU
      const w=.237-i*.015-.021*t,d=.183-i*.013-.016*t
      const y=-.051+.069*i+.096*t-.027*cos(2*a)+.061*abs(sin(2*a))*(1-t)/(1+i)
      return [sin(a)*w,y,-d*cos(a)]
    }
    panel(pelvis,skirt,iron,32,5)
    arc(pelvis,skirt,.032,steel,.0033,32)
  }
  function beltPoint(i,u,t){
    const a=u*TAU
    return [sin(a)*(.22-i*.019),.077+.076*i+t*(i?.031:.054)+(.039-.055*i)*sin(a),cos(a)*(.171-.015*i)-.005]
  }
  for(let i=0;i<2;i++){
    const strap=(u,t)=>beltPoint(i,u,t)
    panel(pelvis,strap,i?black:leather,36,2,linen)
    arc(pelvis,strap,.04,bronze,.002,36,linen)
    for(let j=0;j<60;j++){
      const u=.25+j/120
      const th=(x,t)=>{
        const p=strap(x,t);p[2]-=.0018;return p
      }
      tube(pelvis,0x947767,[th(u,.778),th(u+.002,.828),th(u+.0049,.762)],.0013,linen,4)
    }
    for(let j=0;j<18;j++)stud(pelvis,strap(j/18,.48),.004,i?steel:gold)
  }
  for(const q of [-1,1])tube(pelvis,bronze,[[0,.144,-.182],[q*.043,.149,-.178],[q*.05,.111,-.174],[q*.039,.079,-.179],[0,.073,-.183]],.006)
  tube(pelvis,steel,[[0,.08,-.182],[0,.118,-.197],[0,.14,-.184]],.007)
  // Rivet each end to the belt's actual surface. Space the alternating
  // links by arc length so none drift apart where the chain hangs steeply.
  const drape=[]
  for(let i=0;i<=16;i++){
    const u=i/16,t=.454-.179*u,a=t*TAU
    const normal=new T.Vector3(sin(a)/.22,0,cos(a)/.171).normalize()
    const anchor=new T.Vector3(...beltPoint(0,t,.52))
    if(i===0||i===16){
      const studPos=anchor.clone().addScaledVector(normal,.004)
      stud(pelvis,studPos.toArray(),.0095,bronze)
      ring(pelvis,steel,studPos.x,studPos.y-.008,studPos.z,.008,.0026,[0,a,0])
    }
    const slack=sin(PI*u)
    anchor.addScaledVector(normal,.007+.027*slack)
    anchor.y-=.016+.097*slack
    drape.push(anchor)
  }
  const chain=new T.CatmullRomCurve3(drape)
  const count=Math.round(chain.getLength()/.0174)
  const pitch=chain.getLength()/count
  chain.getSpacedPoints(count).forEach((p,i)=>{
    const axis=chain.getTangentAt(i/count)
    const radial=new T.Vector3(p.x/.22**2,0,(p.z+.005)/.171**2)
    const minor=radial.cross(axis).normalize()
    const basis=new T.Matrix4().makeBasis(axis,minor,new T.Vector3().crossVectors(axis,minor))
    const link=new T.TorusGeometry(.009,.00195,6,16)
    link.scale(pitch*.679/.009,.86,1).rotateX(i%2?.71:-.71).applyMatrix4(basis)
    add(pelvis,link,i%3?bronze:steel,p.x,p.y,p.z)
  })
  // Keep the steel gorget behind one continuous length of gathered silk.
  loft(body,0x373438,[[.635,.128,.117],[.73,.103,.109,-.027],[.922,.088,.099,-.041]],meshMail,.018,48,62)
  loft(body,blue,[[.654,.174,.136,-.019],[.698,.149,.128,-.021],[.762,.104,.113,-.031],[.787,.1,.112,-.032]],plate,0,32)
  const scarf=(u,v)=>{
    const a=(u-.5)*TAU
    const front=pow(Math.max(0,cos(a)),3),side=sin(a)
    const wave=.39*sin(a*2+.26)+.39*cos(3*a+v*2.1)+.04*sin(8*a-4*v)
    const seam=v*3.6+wave
    const fold=.013*sin(TAU*seam)+.006*sin(TAU*seam*2+.6)+.003*sin(12*a+v*7)+.0018*cos(TAU*seam*4.01+2*a)
    const w=.246-.103*v+.008*sin(v*PI),d=.215+.054*front-.087*v
    const bottom=.634-.085*front+.022*side+.021*sin(3*a)
    const y=mix(bottom,.825+.014*side-.023*cos(2*a),v)
    const roll=pow(Math.max(0,(v-.91)/.09),2)*.048
    return [sin(a)*(w+fold-roll),y+.004*sin(5*a+v*1.2)-.14*roll, -.021+cos(a)*(-d-fold+roll)]
  }
  const collar=grid(148,64,scarf,true)
  collar.computeVertexNormals()
  const collarMat=new T.MeshStandardMaterial({color:0xc6bbbb,map:grain,bumpMap:grain,bumpScale:.0024,roughness:.86,side:T.DoubleSide})
  collarMat.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
      float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
      outgoingLight+=diffuseColor.rgb*.14+vec3(.146,.054,.039)*pow(grazing,2.7);
      #include <opaque_fragment>
    `)
  }
  const scarfMesh=new T.Mesh(collar,collarMat);scarfMesh.receiveShadow=true;body.add(scarfMesh)
  arc(body,scarf,.001,0x32171c,.0047,114,linen)
  arc(body,scarf,.014,0x845c44,.0019,114,linen)
  for(let i=0;i<63;i++){
    const u=.264+i*.0074
    const stitch=(u,t)=>{const p=scarf(u,t);p[2]-=.0027;return p}
    tube(body,0xad8562,[stitch(u,.035),stitch(u+.0019,.057),stitch(u+.0037,.035)],.00136,linen,4)
  }
  // A court seal in oxidised silver, matching the crescent on the mantle.
  function brooch(x,y,z,r,large){
    const p=(u,v,h=0)=>[x+u*r,y+v*r,z+u*r*(large?.591:-.591)-h*r]
    for(const [a,b,c] of [[1,.086,steel],[.864,.059,bronze],[.748,.042,edge]]){
      add(body,new T.TorusGeometry(a*r,b*r,8,48),c,...p(0,0,.013),[0,large?-.534:.534,0])
    }
    orb(body,blue,...p(0,0,-.04),r*.98,r*.98,r*.117,plate,[0,large?-.534:.534,0])
    if(large){
      for(let i=0;i<16;i++){
        const a=i*TAU/16
        stud(body,p(cos(a)*.867,sin(a)*.867,.081),.0032,i%2?edge:gold)
      }
      const crescent=Array.from({length:14},(_,i)=>{
        const a=.1+i*(PI-.2)/13
        return p(.621*cos(a),.153-.619*sin(a),.091)
      })
      tube(body,edge,crescent,.0037,plate,5)
      for(const side of [-1,1]){
        tube(body,steel,[p(0,-.664,.096),p(.143*side,.17,.13),p(.04*side,.531,.142),p(0,.681,.143)],.0028)
        tube(body,edge,[p(0,.138,.11),p(.302*side,.283,.11),p(.476*side,.514,.12)],.0021)
      }
      orb(body,gold,...p(0,.06,.175),.006,.009,.005)
    }else stud(body,p(0,0,.069),r*.331,steel)
  }
  brooch(.136,.616,-.251,.058,true)
  brooch(-.129,.593,-.255,.031,false)
  for(let j=0;j<2;j++){
    const len=j?29:25
    for(let i=0;i<len;i++){
      const u=i/(len-1),s=sin(PI*u)
      const p=[mix(-.129,.131,u),mix(.568,.567,u)-s*(j?.117:.074),-.258-s*(j?.032:.039)]
      const rot=[.51*(i%2),-.63*(u-.5)+(i%2?1.01:0),-(j?.966:.712)*cos(u*PI)]
      add(body,new T.TorusGeometry(.0059,.00167,6,14).scale(1.49,.79,1),i%3===0?0x8c8882:0x716d68,...p,rot)
    }
  }
  const limbs=[]

  const thighLength=.514,shinLength=.51
  for(const s of [-1,1]){
    const hip=group(root,.112*s,1.09,0),knee=group(hip,0,-thighLength,0),foot=group(knee,0,-shinLength,0)
    hip.rotation.order='YZX'
    // A fitted, muscular thigh and a narrowing basket of lames over its front.
    loft(hip,black,[[-.531,.073,.08],[-.43,.083,.089],[-.322,.093,.112],[-.206,.105,.137],[-.087,.111,.135],[.035,.109,.099]],linen)
    loft(hip,0x383439,[[-.474,.076,.092],[-.361,.09,.114],[-.2,.109,.137],[-.042,.114,.139]],meshMail,.014,24,60)
    const cuisse=(u,t)=>{
      const a=(u-.5)*4.94
      return [sin(a)*(.079+.035*t),-.47+.36*t-.024*cos(a)*(1-t),
        -.012-cos(a)*(.099+.034*t+.011*pow(Math.max(0,cos(a)),9))]
    }
    panel(hip,cuisse,iron,32,5)
    for(const q of [-1,1])rib(hip,cuisse,.5+.071*q,.5+.121*q,.19,.61,steel,.002)
    for(let i=0;i<4;i++){
      const f=(u,t)=>{
        const a=(u-.5)*3.95+s*.42
        const w=.096+.009*i+t*.004,d=.122+.012*i+.006*t
        return [sin(a)*w+.014*s,-.299+.058*i+.092*t-.026*cos(2*a-s*.21)-.018*sin(a)*s,
          -.012-d*cos(a)-.014*pow(Math.max(0,cos(a)),17)]
      }
      panel(hip,f,i%2?blue:iron,24,4)
      arc(hip,f,.01,i===0?steel:0x55535b,.003,24)
      for(const q of [-1,1])stud(hip,f(.5+q*.429,.25),.005,i===0?bronze:steel)
    }
    // Straps behind the knee and four overlapping leaves across the joint.
    loft(knee,black,[[-.5,.066,.063],[-.372,.055,.066],[-.244,.075,.093,.02],[-.138,.079,.106,.022],[-.059,.07,.08,.006],[.065,.074,.086]],linen)
    band(knee,leather,-.044,.078,.087,.038,.006,linen)
    for(let j=0;j<4;j++){
      const k=j-1.5
      const f=(u,t)=>{
        const a=(u-.5)*4.21
        return [sin(a)*(.091-.006*abs(k)),k*.048+(.057*t-.029)-.034*cos(a)*(1-.5*abs(k)),
          -.008-cos(a)*(.113-.01*abs(k))]
      }
      panel(knee,f,blue,20,2)
      arc(knee,f,0,steel,.003,20)
    }
    const poleyn=(u,t)=>{
      const q=2*u-1,a=q*1.76,b=1-abs(q)
      return [.099*sin(a)*(.96+.05*sin(t*PI)),.014+(t-.5)*(.106+.091*b*b),
        -.018-cos(a)*(.108+.015*(1-abs(t*2-1))+.012*b*b)]
    }
    panel(knee,poleyn,iron,20,6)
    arc(knee,poleyn,0,steel,.003)
    arc(knee,poleyn,1,steel,.003)
    rib(knee,poleyn,.5,.5,0,1,0x706e71,.004)
    const wing=(u,t)=>[s*(.089+.029*sin(PI*u)+.024*t),-.036+.082*t+.107*u*t-.034*u*(1-t),-.063+.129*u+.024*t*t]
    panel(knee,wing,blue,12,4)
    arc(knee,wing,.97,steel,.003,12)
    stud(knee,wing(.39,.55),.009,bronze)
    // Greave with a sharp tibial ridge, pronounced calf and leather ankle articulation.
    loft(knee,blue,[[-.443,.06,.067],[-.359,.062,.078,.01],[-.243,.076,.105,.021],[-.165,.089,.115,.022],[-.098,.084,.096,.015]],plate,0,24)
    for(const y of [-.367,-.178]){
      const w=y<-.3?.064:.092
      band(knee,leather,y,w,w*1.3,.024,y<-.3?.012:.023,linen)
      stud(knee,[w*s,y,.033],.009,bronze)
    }
    const greave=(u,t)=>{
      const a=(u-.5)*3.75,b=abs(1-2*u),w=.059+.031*t+.006*sin(PI*t)
      return [w*sin(a),-.471+.37*t-.019*cos(2*a),-.006-cos(a)*(.064+.035*t+.023*pow(1-b,4))]
    }
    panel(knee,greave,iron,28,9)
    arc(knee,greave,.035,steel,.003)
    rib(knee,greave,.5,.5,.06,.91,steel,.0025)
    for(const q of [-1,1])rib(knee,greave,.5+.086*q,.5+.213*q,.08,.97,0x4c4c54,.0026)
    loft(foot,black,[[-.12,.066,.156,-.073],[-.087,.076,.169,-.072],[-.04,.077,.154,-.066],[.004,.066,.117,-.014],[.058,.065,.073,.008]],linen)
    // Pointed sabatons built from sliding transverse plates.
    for(let i=0;i<6;i++){
      const f=(u,t)=>{
        const a=PI*(u-.5),q=(i+t*1.3)/6
        return [sin(a)*(.069+.015*sin(PI*q)-.042*pow(q,5)),
        -.094+cos(a)*(.039+.082*pow(1-q,2)+.02*pow(1-abs(u*2-1),3)),
        -.02-q*.256-.014*cos(a)]
      }
      panel(foot,f,i%2?blue:iron,18,2)
      arc(foot,f,.99,0x68676c,.0026,16)
    }
    loft(foot,blue,[[-.096,.074,.079,.012],[-.045,.079,.097,.006],[.03,.069,.083,.008],[.051,.059,.072]],plate,0,18)
    loft(foot,black,[[-.121,.061,.164,-.103],[-.108,.071,.181,-.108],[-.093,.068,.177,-.115],[-.072,.043,.108,-.184]],linen,0,24)
    band(foot,steel,.023,.071,.084,.007,.008)

    const arm=group(body,.248*s,.649,-.006),elbow=group(arm,0,-.381,0),hand=group(elbow,0,-.314,0)
    loft(arm,0x342f35,[[-.401,.061,.069],[-.31,.067,.076],[-.197,.071,.081],[-.105,.084,.086],[.014,.081,.094],[.045,.061,.067],[.071,.026,.027]],meshMail,.027,24,42)
    const rerebrace=(u,t)=>{
      const a=(u-.5)*TAU
      return [sin(a)*(.074+.019*t),-.325+.174*t+.019*cos(2*a),cos(a)*(.081+.026*t)]
    }
    panel(arm,rerebrace,iron,24,5)
    arc(arm,rerebrace,0,steel,.003)
    band(arm,leather,-.252,.085,.098,.022,0,linen)
    // Nested, asymmetric spaulders. Each lame has a raised centre,
    // overlapping sides and a turned lip at the point nearest the elbow.
    const mantle=s<0?1.09:1
    for(let j=0;j<4;j++){
      const lame=(u,t)=>{
        const a=(u-.5)*4.61,q=cos(a),peak=pow(Math.max(q,0),5)
        const taper=.011*t+.043*t*t*(j===3?1:.24)
        const w=.102+.014*j-taper,d=.114+.017*j-taper
        const fold=.011*pow(.5+.5*cos(9*a),3)*peak+.005*abs(sin(a*3))
        return [s*(.007+q*w*mantle+.011*peak+fold),
          -.226+.05*j+.102*t-.039*peak-.013*sin(a*3)+.039*abs(sin(a))+.009*abs(sin(a*4)),
          .004+sin(a)*(d+.005*abs(sin(a*3)))]
      }
      panel(arm,lame,j%2?iron:blue,42,4)
      arc(arm,lame,.025,0x605f61,.0035,42)
      arc(arm,lame,.112,0x17171b,.0021,42)
      for(const q of [-1,1]){
        const p=lame(.5+q*.205,.275)
        stud(arm,p,.008,black)
        stud(arm,[p[0]+s*.004,p[1],p[2]+q*.004],.0066,j===0?bronze:edge)
      }
    }
    // The outer shell can slide over the lames when the arm lifts.
    const cap=s>0?group(arm):arm
    const shoulder=(u,t)=>{
      const a=(u-.5)*TAU,q=cos(a),side=abs(sin(a))
      const h=pow(Math.max(q,0),4),r=1-pow(t,1.38)
      const flute=.022*pow(.5+.5*cos(10*a),4)*sin(PI*t)
      const corner=.026*pow(abs(sin(2*a)),3)*(1-t)
      const tip=(.041*h+corner)*r
      return [s*(-.042*t+q*(.177*r*mantle+flute)+tip),
        -.051+.194*t-.024*q*t*(1-t)-.042*h*(1-t)+.049*side*(1-t)+.73*flute,
        sin(a)*(.182*r+flute+corner)+.008+.012*t]
    }
    panel(cap,shoulder,iron,90,15)
    // Thick return under the pointed rim.
    panel(cap,(u,t)=>{
      const [x,y,z]=shoulder(u,0)
      return [x*(1-t*.096),y+t*.007,z*(1-t*.094)]
    },blue,64,2)
    arc(cap,shoulder,0,0x29252a,.0065,64)
    arc(cap,shoulder,.025,edge,.0034,64)
    arc(cap,shoulder,.109,0x141317,.0031,64)
    arc(cap,shoulder,.137,0x786e60,.0019,64)
    for(let j=-2;j<=2;j++){
      const u=.5+j*.1
      rib(cap,shoulder,u,u,.025,.896,0x8c8881,.0023)
      const p=shoulder(u,.071)
      stud(cap,p,.008,black)
      stud(cap,[p[0],p[1]+.004,p[2]],.0068,0xa19985)
    }
    // Small lancets chased between the flutes.
    for(let k=-3;k<=2;k++){
      const m=.55+.1*k
      for(const q of [-1,1]){
        chase(cap,shoulder,t=>[m+q*.027*sin(PI*t),.17+.448*t],.0025,0x968c80,9)
        chase(cap,shoulder,t=>[m+q*.009*sin(PI*t),.183+.203*t],.0017,0x827566,6)
      }
    }
    // Tapered articulated crest with a black recessed band, swept backwards.
    for(let j=0;j<(s<0?3:2);j++){
      const flange=(u,t)=>{
        const z=(u-.5)*2
        const rise=(1-z*z)*(.092+j*.013)+.012
        const crest=pow(1-abs(z),1.8)*.046
        return [s*(.024+.042*j+.033*t-.028*z*z+.009*sin(PI*t)),
          .041-j*.039-.048*z*z+t*(rise+crest)+.013*z,
          z*.107+.001+.049*t+.023*t*crest]
      }
      panel(cap,flange,j%2?blue:iron,24,6)
      arc(cap,flange,1,steel,.0038,24)
      arc(cap,flange,.867,0x19171b,.003,24)
      rib(cap,flange,.5,.5,.214,1,steel,.003)
    }
    loft(elbow,0x383640,[[-.326,.046,.052],[-.238,.05,.059],[-.128,.069,.085],[-.048,.068,.076],[.038,.062,.073]],meshMail,0,20,37)
    for(let j=0;j<3;j++){
      const f=(u,t)=>{
        const a=(u-.5)*4.13,q=-.087+.056*j+.069*t
        return [.076*sin(a),q-.021*cos(a*2),.023+cos(a)*(.076+.009*(j===1?1:0))]
      }
      panel(elbow,f,blue,18,3)
      arc(elbow,f,.03,steel,.002,16)
    }
    const couter=(u,t)=>{
      const a=(u-.5)*4.34,h=pow(Math.max(0,cos(a)),3)
      return [s*(.016+cos(a)*(.081+.016*h)),.003+(t-.5)*(.098+.066*h),.017+.092*sin(a)+.031*h]
    }
    panel(elbow,couter,iron,18,4);arc(elbow,couter,.97,steel,.003);arc(elbow,couter,.024,steel,.0025)
    stud(elbow,couter(.5,.47),.01,steel)
    const vambrace=(u,t)=>{
      const a=(u-.5)*TAU,w=.05+.029*t+.009*sin(t*PI)
      return [s*cos(a)*(w+.009*pow(Math.max(0,cos(a)),9)),
        -.292+.222*t-.022*cos(a)*t,.006+sin(a)*(w+.009)]
    }
    panel(elbow,vambrace,iron,32,6)
    arc(elbow,vambrace,1,steel,.004)
    for(let i=-2;i<=2;i++)rib(elbow,vambrace,.5+i*.047,.5+i*.098,.15,.967,i===0?steel:blue,.003)
    // Narrowing gauntlet cuff, knuckles, and separately positioned phalanges.
    for(let j=0;j<3;j++){
      const f=(u,t)=>{
        const a=(u-.5)*TAU,w=.046+(.003*t+j*.004)
        return [s*w*cos(a),-.316+.026*j+.041*t-.021*cos(a)*(1-.38*j),(.01+w)*sin(a)]
      }
      panel(elbow,f,blue,18,3);arc(elbow,f,.983,steel,.0024,16)
    }
    loft(hand,leather,[[-.111,.028,.052],[-.069,.038,.055],[-.024,.044,.054],[.012,.043,.049]],linen)
    const back=(u,t)=>{
      const a=(u-.5)*3.5
      return [s*( .006+.036*cos(a)),-.092+.11*t+.011*sin(a),.06*sin(a)]
    }
    panel(hand,back,iron,18,3);arc(hand,back,.01,steel,.002)
    for(let j=0;j<4;j++){
      const z=(j-1.5)*.026,dy=j===3?.015:j===2?.006:0
      const grip=s>0?.032:0
      const p0=[s*.026,-.082+dy,z],p1=[s*.02,-.137+dy,z],p2=[s*(-.01-grip*.6),-.157+dy+grip*.33,z]
      const p3=[s*(-.023-grip*.43),-.174+dy+grip*2.16,z]
      const finger=[p0,p1,p2,p3]
      tube(hand,black,finger,.013,linen)
      for(let k=0;k<3;k++){
        const start=finger[k],end=finger[k+1]
        const q=start.map((v,i)=>mix(v,end[i],.87))
        tube(hand,k===1?blue:iron,[start,q],.014,plate,6)
        stud(hand,start,.014,0x515158)
      }
      tube(hand,steel,[[s*.044,-.014,z*.73],[s*(.043-.003*abs(j-1)),-.061,z],p0],.0028,plate,4)
    }
    const thumb=[[-.019*s,-.047,-.031],[-.035*s,-.064,-.048],[-.043*s,-.093,-.056],[-.024*s,-.118,-.059]]
    tube(hand,iron,thumb,.018);stud(hand,thumb[2],.018,steel);stud(hand,thumb[3],.016,iron)
    limbs.push({s,hip,knee,foot,arm,cap,elbow,hand})
  }
  // The lantern pivots independently of the arm to stay plumb.
  const lantern=group(limbs[1].hand,-.012,-.119,.006)
  lantern.scale.setScalar(.78)
  ring(lantern,bronze,0,-.073,0,.082,.009)
  ring(lantern,gold,0,-.157,0,.025,.007,[0,PI/2,0])
  loft(lantern,bronze,[[-.257,.103],[-.239,.112],[-.219,.071],[-.2,.045],[-.174,.029]],plate,0,8)
  loft(lantern,gold,[[-.234,.106],[-.224,.088]],plate,0,8)
  loft(lantern,bronze,[[-.535,0],[-.507,.029],[-.472,.102],[-.45,.102],[-.432,.092]],plate,0,8)
  band(lantern,gold,-.458,.108,.108,.011)
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    const pt=(y,k,r)=>[sin(a+k)*r,y,cos(a+k)*r]
    tube(lantern,bronze,[pt(-.452,0,.084),pt(-.341,0,.095),pt(-.244,0,.099)],.008)
    tube(lantern,bronze,[pt(-.319,0,.091),pt(-.277,PI/6,.093),pt(-.319,PI/3,.091)],.004)
  }
  for(let i=0;i<8;i++){
    const a=(i+.5)*TAU/8
    const pt=(y,r)=>[sin(a)*r,y,cos(a)*r]
    tube(lantern,gold,[pt(-.238,.105),pt(-.217,.069),pt(-.208,.052),pt(-.181,.031)],.003)
    orb(lantern,black,...pt(-.233,.095),.006,.009,.006)
    orb(lantern,gold,...pt(-.463,.098),.007)
    tube(lantern,bronze,[pt(-.47,.097),pt(-.482,.077),pt(-.503,.035)],.004)
  }
  for(let i=0;i<6;i++){
    const a=(i+.5)*TAU/6
    const pt=(y,k,r)=>[sin(a+k)*r,y,cos(a+k)*r]
    tube(lantern,bronze,[pt(-.43,-.52,.09),pt(-.4,0,.084),pt(-.43,.52,.09)],.004)
    orb(lantern,gold,...pt(-.403,0,.084),.007)
  }
  loft(lantern,iron,[[-.438,.074],[-.423,.06],[-.414,.041],[-.395,.018]],plate,0,12)
  orb(lantern,gold,0,-.523,0,.015,.022,.015)
  band(lantern,bronze,-.431,.092,.092,.01)
  // Six thin amber panes with gilded bevels. The wick burns independently of the frame.
  const pane=document.createElement('canvas');pane.width=128;pane.height=256
  const glassCtx=pane.getContext('2d')
  const amber=glassCtx.createLinearGradient(0,0,0,256)
  for(const [v,c] of [[0,'#e8832dcc'],[.3,'#ffbb4b73'],[.7,'#ffc04850'],[1,'#d16014cc']])amber.addColorStop(v,c)
  glassCtx.fillStyle=amber;glassCtx.fillRect(0,0,128,256)
  glassCtx.fillStyle='#fff1b07d';glassCtx.fillRect(8,0,3,256);glassCtx.fillRect(118,0,2,256)
  glassCtx.fillStyle='#fff4ceaa';glassCtx.beginPath();glassCtx.moveTo(29,78);glassCtx.lineTo(13,21)
  glassCtx.lineTo(17,182);glassCtx.fill()
  const panes=new T.CanvasTexture(pane);panes.colorSpace=T.SRGBColorSpace;panes.wrapS=T.RepeatWrapping;panes.repeat.x=6
  const glass=new T.Mesh(new T.CylinderGeometry(.088,.081,.19,6,1,true),new T.MeshBasicMaterial({map:panes,transparent:true,depthWrite:false,color:new T.Color(1.35,1.2,1.07)}))
  glass.position.y=-.345;lantern.add(glass)
  const fire=group(lantern,0,-.404,0)
  const flameMat=new T.MeshBasicMaterial({color:new T.Color(5.8,2.7,.52)})
  const flameGeom=grid(12,8,(u,t)=>{
    const r=.026*Math.pow(Math.sin(t*PI),.73)*(1.55-t)
    return [r*sin(u*TAU)+.017*t*t,.122*t,r*cos(u*TAU)]
  })
  const flame=new T.Mesh(flameGeom,flameMat);fire.add(flame)
  const ember=new T.Mesh(new T.SphereGeometry(.019,12,8),new T.MeshBasicMaterial({color:new T.Color(8,7,3)}))
  ember.scale.set(.9,2.2,.85);ember.position.set(0,.049,-.014);fire.add(ember)
  const fade=fadeMap()
  const halo=new T.Sprite(new T.SpriteMaterial({map:fade,color:0xff7d1c,blending:T.AdditiveBlending,depthWrite:false,opacity:.8}))
  halo.scale.setScalar(1.13);halo.position.y=-.347;lantern.add(halo)
  const light=new T.PointLight(0xff9946,.85,2.9,2);light.position.y=-.347;lantern.add(light)
  // The castle's shadows are static. Project a soft articulated shadow independently
  // on the inclined deck so the walker never leaves a ghost behind at the start.
  const shadowUniforms={feet:{value:new T.Vector4()},drift:{value:new T.Vector3()}}
  const slope=Math.atan(.1)
  const trail=new T.Mesh(new T.PlaneGeometry(5.6,8.4),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:shadowUniforms,
    vertexShader:`varying vec2 v;
      void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 v;uniform vec4 feet;uniform vec3 drift;
      float capsule(vec2 p,vec2 a,vec2 b,float r,float s) {
        vec2 u=b-a;
        float t=clamp(dot(p-a,u)/max(.0001,dot(u,u)),0.,1.);
        return 1.-smoothstep(r*.4,r+s,length(p-a-t*u));
      }
      void main(){
        vec2 p=vec2((v.x-.5)*5.6+1.35,(.5-v.y)*8.358+3.);
        vec2 sun=vec2(.464,1.)/.35;
        vec2 h=sun*drift.x+vec2(drift.y,0.);
        float d=capsule(p,feet.xy,h-vec2(.14,0.),.16,.19);
        d=max(d,capsule(p,feet.zw,h+vec2(.14,0.),.16,.19));
        d=max(d,capsule(p,h-sun*.37,h+sun*.64,.53,.41));
        d=max(d,capsule(p,h+sun*.46,h+sun*1.16,.29,.42));
        d=max(d,capsule(p,h-vec2(.3+drift.z,.42),h+sun*.41,.33,.44));
        gl_FragColor=vec4(.004,.004,.009,d*.39);
      }`
  }))
  trail.rotation.x=-PI*.5+slope;trail.position.set(1.35,-.31,3);root.add(trail)
  const shade=new T.Mesh(new T.PlaneGeometry(1.46,1.4),new T.MeshBasicMaterial({map:fade,transparent:true,color:0x09030a,opacity:.72,depthWrite:false}))
  shade.rotation.x=-PI*.5+slope;shade.position.y=-.01;root.add(shade)
  for(const limb of limbs){
    const contact=new T.Mesh(new T.PlaneGeometry(.59,.93),shade.material.clone())
    contact.rotation.x=-PI*.5+slope;root.add(contact);limb.contact=contact
  }
  for(const [o,parts] of batches)for(const [mat,{p,n,col,idx,relief,mail}] of parts){
    const geo=new T.BufferGeometry()
    for(const [key,value] of [['position',p],['normal',n],['color',col]])geo.setAttribute(key,new T.Float32BufferAttribute(value,3))
    geo.setAttribute('relief',new T.Float32BufferAttribute(relief,1));geo.setIndex(idx)
    if(mail.length)geo.setAttribute('mailU',new T.Float32BufferAttribute(mail,1))
    const mesh=new T.Mesh(geo,mat)
    mesh.receiveShadow=true
    o.add(mesh)
  }
  batches.clear()

  // Sew the top of the cape to the collar, letting the torn hem trail freely.
  const sheet=grid(68,43,()=>[0,0,0],true)
  const tapestry=mantleMap()
  const cape=new T.Mesh(sheet,new T.MeshStandardMaterial({map:tapestry,bumpMap:tapestry,bumpScale:.0028,roughness:.89,side:T.DoubleSide,alphaTest:.46}))
  cape.material.onBeforeCompile=sh=>{
    sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
      float angle=abs(dot(normal,normalize(vViewPosition)));
      float thread=smoothstep(.025,.21,diffuseColor.g);
      outgoingLight+=diffuseColor.rgb*(.073+thread*.26);
      outgoingLight+=vec3(.097,.039,.024)*pow(1.-angle,3.);
      #include <opaque_fragment>
    `)
  }
  cape.receiveShadow=true
  cape.frustumCulled=false
  body.add(cape)
  const data=[]
  for(let j=0;j<=43;j++)for(let i=0;i<=68;i++){
    const q=i/34-1,t=j/43
    const cut=.135*abs(q)**2+.033*sin(27*q)+.027*sin(83*q)+.063*sin(14*q)
    data.push([q,t,t*t,
      q*(.244+.264*t+.064*sin(PI*t)),
      .725-1.664*t+t**4*cut-.095*q*q*(1-t),
      .195-.126*q*q*(1-t)**3+.46*t+.058*sin(PI*Math.min(1,6*t))+.038*sin(PI*t)])
  }
  const inv=new T.Quaternion(),target=new T.Quaternion(),angles=new T.Euler()
  const down=sin(slope),along=cos(slope)
  function update(time,distance,speed,arrival=0,salute=0) {
    // At the threshold the eyes find the rose window first. Bend the elbow
    // before reaching with the shoulder, then let the weight return to it.
    const ease=T.MathUtils.smootherstep
    const fall=ease(salute,.709,.99)
    const gaze=ease(salute,0,.41)-.112*fall
    const reach=ease(salute,.177,.708)-.098*fall
    const bendArm=ease(salute,.102,.625)-.062*fall
    const brace=ease(salute,.092,.629)-.077*fall
    const settle=T.MathUtils.smootherstep(arrival,.315,.975)
    const walk=arrival>0?1-settle:Math.min(1,abs(speed)*1.26)
    const cycle=arrival>0 ? .6+arrival*(entryRate-.142*arrival):T.MathUtils.euclideanModulo(distance/stride,1)
    const phase=TAU*cycle,beat=phase*2
    // Hip translation leads the breastplate into the supporting leg. Roll and
    // yaw absorb the load through a separate pelvis instead of rocking the helm.
    const breath=sin(time*1.64)
    const sway=.034*sin(phase-.08)*walk-.006*settle-.005*brace
    const pelvisYaw=.099*cos(phase-.16)*walk+.051*settle
    const pelvisTilt=.048*sin(phase-.14)*walk+.014*settle
    const bob=1.083-.016*cos(beat-.288)*walk+.013*settle
    pelvis.position.set(sway,bob,.009*cos(beat+.163)*walk)
    pelvis.rotation.set(0,pelvisYaw,pelvisTilt,'YZX')
    const twist=-.094*cos(phase-.19)*walk-.019*settle+.071*brace
    const lean=-.052-walk*(.034+.009*sin(beat-.32))+.006*breath+.029*gaze
    const rock=-.016*sin(phase-.35)*walk+.015*brace
    body.position.set(sway*.86,1.084-.013*cos(beat-.48)*walk+.0038*breath+.013*settle,pelvis.position.z*.68)
    body.rotation.set(lean,twist,rock,'YXZ')
    head.position.y=.825+.0041*cos(beat-.42)*walk+.005*gaze
    head.rotation.set(-.52*lean+.008*cos(beat-.87)*walk+.014*sin(time*1.34)+.183*gaze,
      -.83*twist+.059*sin(time*.44),-.81*rock+.007*sin(time*.72),'YXZ')
    for(const {s,hip,knee,foot,arm,cap,elbow,hand,contact} of limbs){
      // The first 60% of the cycle is stance, giving 10% double support.
      // In the deck frame, the planted heel or toe is an exact moving pivot.
      // The sole travels one stride between successive contacts of this foot.
      const stop=arrival>0?finishingStep(s,arrival):null
      const u=stop?stop.u:(cycle+(s===1?0:.5))%1
      const k=stop?stop.progress:Math.max(0,(u-release)/(1-release))
      const air=sin(PI*k)**2
      const transfer=k*k*(3-2*k)+.084*k*k*(1-k)*(1-k)
      const mark=stop?distance-mix(stop.prior,stop.next,transfer):(stride*(u-transfer)-.421)*walk
      const drive=stop?stop.amplitude:walk
      const fullPitch=rollFoot(u),pitch=fullPitch*drive
      const lift=u>release?drive*Math.max(0,swingHeight(u)-rollingHeight(fullPitch)):0
      // Hold the knee through mid-swing on the short step. The trailing
      // boot is still uphill-bound while the pelvis rises into the stop.
      const clearance=stop&&s<0 ? .022*sin(PI*T.MathUtils.clamp((arrival-.565)/.218,0,1))**2:0
      const normalOffset=rollingHeight(pitch)+lift+clearance
      const tangentOffset=soleDepth*sin(pitch)+(pitch>0?heel:toe)*(1-cos(pitch))
      const yaw=-s*(.078+.023*air)
      const spread=stop ? .032*transfer:0
      const ankleX=s*(.111+spread+.021*air*drive)+sin(yaw)*tangentOffset
      const ankleY=normalOffset*along-tangentOffset*cos(yaw)*down-.1*mark-.025
      const ankleZ=mark+normalOffset*down+tangentOffset*cos(yaw)*along
      // Solve the ankle exactly in a leg plane rotated toward the toe.
      // Keeping 8 mm of reach in reserve prevents snapping through a straight knee.
      hip.position.set(.112*s,0,0).applyQuaternion(pelvis.quaternion).add(pelvis.position)
      const plane=-.073*s+.18*pelvisYaw
      const x=ankleX-hip.position.x,drop=hip.position.y-ankleY,z=ankleZ-hip.position.z
      const dx=x*cos(plane)-z*sin(plane),dz=z*cos(plane)+x*sin(plane)
      const radial=Math.hypot(dx,drop)
      const a=thighLength,b=shinLength,r=Math.min(a+b-.001,Math.hypot(radial,dz))
      const bend=Math.acos((a*a+r*r-b*b)/(2*a*r))
      hip.rotation.set(Math.atan2(-dz,radial)+bend,plane,Math.atan2(dx,drop),'YZX')
      knee.rotation.x=-(bend+Math.acos((b*b+r*r-a*a)/(2*b*r)))
      target.setFromEuler(angles.set(slope,yaw,0,'XYZ'))
      target.multiply(inv.setFromEuler(angles.set(pitch,0,0,'XYZ')))
      foot.quaternion.copy(hip.quaternion).multiply(knee.quaternion).invert().multiply(target)
      const footZ=mark-.068+.095*Math.max(-1,Math.min(1,pitch*3.8))
      contact.position.set(ankleX,-.01-.1*footZ,footZ)
      contact.material.opacity=.93-5.4*(lift+clearance)-.19*abs(pitch)
      contact.scale.y=1-.4*abs(pitch)
      if(s===-1)shadowUniforms.feet.value.set(ankleX,footZ,0,0)
      else{shadowUniforms.feet.value.z=ankleX;shadowUniforms.feet.value.w=footZ}

      // Counter-swing. The lantern hand stays slightly away from the thigh,
      // while the free arm reaches forward and then unfolds behind the hip.
      const loaded=s>0
      const arc=s*walk*cos(phase-.23),drag=s*walk*cos(phase-.53)
      arm.rotation.z=s*(loaded?.254:.206)+.008*sin(time*1.31)-.026*walk*sin(phase-.22)
      arm.rotation.x=(loaded?.013:-.087)-(loaded?.171:.258)*arc
      arm.rotation.y=-.065*s+.021*drag
      elbow.rotation.x=(loaded?.393:.288)-(loaded?.048:.088)*drag+.026*walk*sin(beat-.52)
      elbow.rotation.z=loaded?.043:.065
      hand.rotation.x=(loaded?-.171:-.034)+.043*s*walk*cos(phase-.81)
      hand.rotation.y=-.11*s+.038*drag
      if(loaded){
        cap.rotation.set(-.539*reach,.19*reach,-.162*brace,'ZYX')
        arm.rotation.x+=.958*reach
        arm.rotation.y-=.319*reach
        arm.rotation.z+=.309*brace
        elbow.rotation.x+=.926*bendArm
        elbow.rotation.z+=.164*reach
        hand.rotation.x-=.154*bendArm
        hand.rotation.y+=1.155*ease(salute,.01,.457)+.574*reach
      }else{
        arm.rotation.x-=.082*brace
        elbow.rotation.x+=.053*reach
      }
    }
    inv.copy(body.quaternion).multiply(limbs[1].arm.quaternion).multiply(limbs[1].elbow.quaternion).multiply(limbs[1].hand.quaternion).invert()
    // A phase-lagged pendulum stays deterministic during seeks and rate changes.
    const lag=phase-1.06
    const follow=sin(salute*PI)**2
    const lampPitch=follow*.166*sin(4.06*PI*(salute-.421))+walk*(-.163*cos(lag)+.021*sin(2*lag))+.017*sin(time*2.16)
    const lampRoll=follow*.069*sin(3.42*PI*(salute-.442))+walk*(.046*sin(lag)+.017*sin(2*lag+.48))+.014*sin(time*1.69)
    lantern.rotation.set(lampPitch,1.36+.093*sin(time*1.05)+.806*ease(salute,.03,.421)+.203*reach+.063*walk*sin(lag),lampRoll,'XZY')
    lantern.quaternion.premultiply(inv)
    const pulse=1+.069*sin(13.75*time)+.047*sin(19.1*time+.35)
    const kindle=reach*(.152+.045*sin(time*2.61))+.092*follow
    light.intensity=.87*pulse*(1+kindle)
    halo.material.opacity=.82*pulse*(1+.29*kindle)
    halo.scale.setScalar(1.13+.36*kindle)
    fire.scale.y=1+(pulse-1)*1.5+.33*kindle;fire.rotation.z=.12*sin(11*time)+.09*sin(15*time)
    fire.rotation.x=.1*sin(8.14*time)
    const pos=sheet.attributes.position
    const slipstream=speed*(1-settle)
    const wind=.331+.124*sin(time*1.04)+.074*sin(time*2.2+.31)
    shadowUniforms.drift.value.set(bob,sway,wind*.61)
    for(let i=0;i<data.length;i++){
      const [q,t,tt,x,y,z]=data[i]
      const a=sin(16*q+t*1.83),b=sin(q*28-2*t+sin(time*1.16-4*t)),wave=sin(5*q+time*2.92-t*8)
      const flutter=t*(.044*wave+.028*sin(8*q-6*t+time*2))+.009*sin(12*q+3*t+wave)*t
      // A wave reaches the hem after the shoulder changes direction. Counter
      // the parent's turn below the collar so the fabric trails in world space.
      const delay=phase-2.71*t
      const trailing=walk*t*(.046*sin(delay-.34)-.029*sin(phase-.08))
      const drag=walk*tt*(.054*sin(delay+q*1.6)+.031*sin(2*delay+.3))
      pos.setXYZ(i,x-wind*tt+.046*sin(time*2-t*6)*t+trailing-z*twist*t,
        y+.23*wind*tt+flutter+.016*t*walk*(cos(beat-.48)-cos(2*delay-.52)),
        z+(.051*a+.031*b+.006*sin(51*q+5*t+wave))*(.6+t)+flutter+drag+x*twist*t+.04*tt*slipstream)
    }
    pos.needsUpdate=true;sheet.computeVertexNormals()
  }
  update(0,0,0)
  return {root,update}
}
