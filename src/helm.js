import * as T from './three.module.js'
import {forgedSteel} from './forging.js'

// Coordinates below are millimetres, with the chin at zero and the gaze on -Z.
export function createHelm(){
  const root=new T.Group()
  root.name='Vesper · closed helm'
  const V=(x,y,z)=>new T.Vector3(x,y,z)
  const {sin,cos,PI,abs,max,min,pow,round}=Math,F=2*PI
  const iron=0x39373e, smoke=0x2a2932, steel=0x4c4c54, silver=0x77797c,
        brass=0x907b57, shade=0x191820, black=0x030206,flute=0x5b5a61, lip=0x696b71
  const palette=new Map(),batches=[0,1].map(()=>({p:[],c:[],i:[],detail:[]}))
  const tint=(mat)=>{
    if(!palette.has(mat))palette.set(mat,new T.Color(mat))
    return palette.get(mat)
  }
  const ease=(x)=>x*x*(3-2*x)
  const mix=(a,b,t)=>a+(b-a)*t
  const sat=x=>max(0,min(1,x))
  const gauss=x=>Math.exp(-x*x)
  function grid(n,m,mat,fn,detailWeight=0){
    // Black lining and ember falloff share the unlit batch.
    const {p,c,i,detail}=batches[+(mat===black||typeof mat==='function')]
    const start=p.length/3
    for(let y=0;y<=m;y++)for(let x=0;x<=n;x++){
      const u=x/n,v=y/m,P=fn(u,v,x,y)
      const C=typeof mat==='function'?mat(u,v):tint(mat)
      detail.push(detailWeight)
      p.push(P.x*.000973,P.y*.000988,P.z*(P.z>0 ? .000906:.000952))
      c.push(C.r,C.g,C.b)
      if(y<m&&x<n){
        const k=start+y*(n+1)+x
        i.push(k,k+1,k+n+2,k,k+n+2,k+n+1)
      }
    }
  }
  // Raised beads use transported frames so a tight curve has no twisting seam.
  function wire(fn,r,mat,n=16,sides=5){
    let old
    n=max(3,round(n*.79));sides=min(4,sides)
    const frames=[]
    for(let i=0;i<=n;i++){
      const t=i/n,p=fn(t)
      const axis=fn(min(t+.0001,1)).sub(fn(max(t-.0001,0))).normalize()
      const a=old|| (abs(axis.y)<.86?V(0,1,0):V(1,0,0))
      const b=axis.clone().cross(a).normalize()
      old=b.clone().cross(axis).normalize()
      frames.push([p,old,b])
    }
    grid(sides,n,mat,(u,t,k,j)=>{
      const [p,a,b]=frames[j],w=(typeof r==='function'?r(t):r)*1.42
      return p.clone().addScaledVector(a,w*cos(F*u)).addScaledVector(b,w*sin(F*u))
    },1)
  }
  function boss(p,axis,r,d,mat,segments=8){
    const normal=axis.clone().normalize(),a=normal.clone().cross(V(0,1,0)).normalize(),b=normal.clone().cross(a)
    grid(segments,2,mat,(u,t)=>{
      const radius=r*(t===1 ? .094:cos(t*1.27))
      return p.clone().addScaledVector(normal,d*sin(t*1.47)).addScaledVector(a,radius*sin(u*F)).addScaledVector(b,radius*cos(u*F))
    },.78)
  }
  // Interior in shadow behind the eye slit.
  grid(30,2,black,(u,t)=>{
    const a=(u-.5)*PI
    return V(96*sin(a),118+t*58,2-116*cos(a))
  })
  // A shallow pointed skull with a recessed fluted crown. The back extends
  // beyond the poll to overlap the articulated nape lames.
  const bowl=(a,t)=>{
    const p=PI*.5*t,c=cos(p),s=sin(p)
    const h=142+142*s
    const sweep=9*s*s
    const ax=min(a,F-a)
    const groove=(gauss((ax-.39)*19)+gauss((ax-.77)*17)+gauss((ax-2.55)*15)+gauss((ax-2.22)*19))*c
    const R=1-.026*groove
    return V(109.5*sin(a)*c*R,h,5+sweep-(cos(a)>0?120:123)*cos(a)*c*R)
  }
  grid(80,17,iron,(u,t)=>bowl(u*F,t*.998))
  function back(a,t){
    const arch=sin(t*PI/2)
    const R=1-.091*(1-arch)
    return V(109.5*sin(a)*R,2+141*t,5-123*cos(a)*R)
  }
  grid(42,6,smoke,(u,t)=>back(PI*(u+.5),.223+t*.777))
  // A blackened armet skirt wraps under the cheek and chin.
  const skirt=(a,t)=>{
    const c=cos(a),s=sin(a)
    const r=1-.117*(1-t)*(1-t)
    return V(s*(106*r+6*t),31+115*t-29*pow(max(0,c),4)*(1-t),5-c*(107+6*t)*r - 28*pow(max(0,c),6)*(1-t))
  }
  grid(40,4,smoke,(u,t)=>skirt(u*PI*1.12-.06*PI,t))
  // Three articulated lames fan out over the nape.
  for(let j=0;j<3;j++){
    const edge=(u,t)=>{
      const a=PI+(u-.5)*(3.41-.07*t),c=cos(a),p=cos(PI*(u-.5)),y=29+j*32+51*t+(1-p)*(6-j*2)
      const P=back(a,min(1,y/142)),r=3.71+(1-t)*(8-j*2)
      P.x+=r*sin(a)
      P.z-=(.78*r+max(0,11-4.8*j-4.5*t))*c
      P.y=y+4*p-12*pow(p,7)+4.2*(1-t)*sin(PI*u*3)-(1-j*.42)*(2+7*p)
      return P
    }
    grid(36,5,j===0?smoke:iron,edge)
    grid(36,1,shade,(u,t)=>{
      const p=edge(u,0)
      p.z-=t*18
      p.y+=t*3
      return p
    })
    wire(u=>edge(u,0),1.83,lip,44)
    wire(u=>edge(u,.079),.68,shade,44,4)
    for(const u of [.18,.35,.65,.82]){
      const P=edge(u,.18)
      boss(P,V(P.x,0,P.z),2.45,1.42,brass)
    }
  }
  // Each faceplate is forged around a central arris. The view slit widens
  // behind the nose and closes before the laminated hinge at each temple.
  function face(s,u,t){
    const a=u*1.52,v=sin(a),f=cos(a),e=pow(v,.91)
    const jaw=pow(1-t,2), cheek=gauss((t-.84)*6.4)
    const width=112-27*jaw+.63*cheek
    const x=width*v
    const y0=-2+31*pow(e,1.7),y1=130+31*e-6*sin(PI*u)
    const depth=158-38*jaw+14*cheek
    const z=-4-depth*f*(1-.247*v)
    return V(s*x,mix(y0,y1,t),z)
  }
  function brow(s,u,t){
    const a=u*1.545,v=sin(a),f=cos(a),e=pow(v,.9)
    const l=140+24*e-2.2*sin(PI*u),h=226-42*u*u+5*pow(1-u,9)
    const z=-(158-47*t+4*sin(t*PI))*f*(1-.205*v)
    const x=v*(116-6*t)-2.58*sin(a*2)*sin(PI*t)
    return V(s*x,mix(l,h,t),z-5+9*pow(t,2))
  }
  function visor(s){
    const outside=(u,t)=>brow(s,u,t),over=(u,t)=>face(s,u,t)
    const radial=(u)=>V(s*sin(1.52*u),0,-cos(1.52*u))
    const wrap=(p,u,d)=>p.addScaledVector(radial(u),d)
    grid(34,14,iron,over)
    grid(32,8,steel,outside)
    // Rolled eye rims and their dark recess.
    const ember=(u,t)=>{
      const x=(u-.27)/.138,y=(t-.44+u*.08)/.35
      const glow=gauss(x)*gauss(y)
      const glint=gauss(x*2.48)*gauss(y*1.6)
      return new T.Color(.00082+.098*glow+.106*glint,.00041+.0036*glow+.011*glint,.0016+.0019*glow)
    }
    grid(40,7,ember,(u,t)=>wrap(over(u,1).lerp(outside(u,0),t),u,-4.8))
    grid(32,1,shade,(u,t)=>wrap(outside(u,0),u,-7*t))
    grid(32,1,shade,(u,t)=>wrap(over(u,1),u,-7*t))
    wire(u=>outside(u,0),1.26,silver,36)
    wire(u=>over(u,1),1.04,lip,36)
    // Recessed cheeks. The vents are bevelled to follow the outward flare.
    const slot=(u,b,t,w)=>{
      function at(v,a,d){
        const q=mix(b,t,v)
        const U=u+(q-.5)*.13+w*a*(.12+.88*pow(sin(v*PI),.26))
        return wrap(over(U,q),U,d)
      }
      grid(1,10,black,(a,v)=>at(v,2*a-1,.84))
      for(const k of [-1,1]){
        grid(1,9,k===1?flute:iron,(a,v)=>at(v,k*(1+a*.38),1.02+.73*sin(a*PI)),1)
        wire(v=>at(v,k,1.15),k===1?1.02:.49,k===1?flute:shade,10,4)
      }
    }
    for(let j=0;j<5;j++)slot(.126+j*.079,.41+.039*j,.808-.011*j,.0193-.00069*j)
    for(let j=0;j<3;j++)slot(.139+j*.083,.274+.066*j,.36+.055*j,.013)
    // Broken silver line under the ocular slit. It falls into a tapered
    // cluster of chased points just above the ventilation apertures.
    const cheekLine=(u,t,d)=>wrap(over(u,t),u,d)
    for(let j=0;j<2;j++){
      wire(t=>{
        const u=.025+.899*t
        return cheekLine(u,.949+j*.018-.049*sin(t*PI),1.008+j*.38)
      },j===0?1.21:.69,j===0?shade:lip,32)
    }
    for(let i=0;i<5;i++){
      const c=.163+i*.078
      for(const sign of [-1,1]){
        const curve=(t,d)=>{
          const q=.917-.037*sin(c*PI)-.011*i
          const u=c+sign*.033*pow(max(0,sin(PI*t)),.72)
          return cheekLine(u,q-t*.079+d*.005,1.34+d*.57)
        }
        wire(t=>curve(t,0),.97,shade,9)
        wire(t=>curve(t,1),.57,i%2?silver:flute,8)
      }
      if(i%2===0)boss(cheekLine(c,.865-i*.01,1.51),radial(c),1.53,1.16,lip,8)
    }
    // The chin and upper jaw are separate lapped plates.
    const jaw=(u,t)=>{
      const y=.222+.38*ease(u)+.045*sin(PI*u)
      return wrap(over(u,t*y),u,(1-t)*4+.86)
    }
    grid(34,6,smoke,jaw)
    wire(u=>jaw(u,1),1.09,lip,34)
    wire(u=>jaw(u,.89),.67,iron,32)
    wire(u=>jaw(u,0),2.26,lip,32)
    wire(u=>jaw(u,.127),.78,shade,30)
    wire(u=>jaw(u,.154),.51,silver,30)
    for(let j=0;j<4;j++){
      const u=.35+j*.14
      boss(jaw(u,.75),radial(u),2.76,1.74,j===2?brass:steel)
    }
    // A double-raised reinforcing band over the eyebrows.
    const band=(u,t)=>{
      const h=.087+.19*sin(PI*u)+.063*u
      return wrap(outside(u,h*t),u,1.25+3.3*pow(sin(t*PI),.71))
    }
    grid(34,5,iron,band)
    wire(u=>band(u,1),1.42,lip,34)
    wire(u=>band(u,.74),.71,brass,32)
    grid(32,1,smoke,(u,t)=>outside(u,1).lerp(V(s*78*sin(u*1.52),178+21*(1-u),-82*cos(u*1.52)),t))
    wire(u=>outside(u,1),1.73,silver,36)
    wire(u=>outside(u,.923),.82,shade,36)
    // Two long swept ribs are forged directly into the visor.
    for(const j of [0,1]){
      const p=(u,v)=>{
        const t=.33+u*.132+j*.208+.13*sin(u*PI*1.32)+(.137-j*.035)*v*sin(u*PI)
        return wrap(outside(u,t),u,.23+sin(PI*u)*sin(PI*v)*3.1)
      }
      grid(24,4,j?iron:flute,p)
      wire(u=>p(u,.14),u=>.888*pow(sin(PI*u),.57),lip,22,4)
    }
    for(let j=0;j<5;j++){
      const u=.235+.139*j
      boss(wrap(outside(u,.791),u,.83),radial(u),2.24,1.79,j===2?brass:lip)
    }
    // Riveted strip spanning the temples. Its shadow line is slightly
    // wider than the exposed bead to remain legible in the travelling shot.
    wire(t=>wrap(band(t,.455),t,.71),.85,shade,34)
    for(let j=0;j<9;j++){
      const u=.145+j*.091
      boss(wrap(band(u,.432),u,.94),radial(u),1.32,.97,j%3===0?brass:steel)
    }
    // A narrow fluted weld carries the hinge down to the jaw.
    const guard=(u,t)=>{
      const x=120.9-13.7*pow(1-t,2)+1.92*sin(u*PI)-3.1*pow(t,4)
      const z=-32+41*ease(t)*.49+(53+8*sin(t*PI))*u
      return V(s*(x-2.6*pow(z/42,2)),25+142*t-10*sin(PI*u),z)
    }
    grid(8,8,iron,guard)
    for(const U of [0,1]){
      grid(1,7,shade,(v,t)=>{
        const outer=guard(U,t)
        outer.x-=s*15*v
        outer.z+=(U===0?1:-1)*5.2*v
        return outer
      },.84)
    }
    wire(t=>guard(.172,t),.88,lip,16)
    wire(t=>guard(.9,t),1.26,flute,16)
    wire(u=>guard(u,0),1.74,lip,12)
    for(let i=0;i<3;i++)boss(guard(.54,.125+.289*i),V(s,0,0),2.87,2.42,i===1?lip:brass)
    // A long hooked cheek guard wraps below the visor hinge.
    const cheek=(u,v)=>{
      const U=mix(.372,.992,u),mid=.282+u*.678
      const t=mid+v*.117*sin(PI*u)
      return wrap(over(U,t),U,1.42+sin(PI*u)*(.65+sin(PI*v)*4.91))
    }
    grid(20,6,steel,cheek)
    wire(u=>cheek(u,.84),u=>1.39*pow(sin(u*PI),.34),lip,23)
    wire(u=>cheek(u,.07),u=>1.68*pow(sin(u*PI),.29),shade,23,4)
    for(let i=0;i<3;i++){
      const u=.487+i*.179
      boss(cheek(u,.48),radial(.372+.62*u),2.16,1.78,brass)
    }
  }
  for(const s of [-1,1])visor(s)
  // Profile of the angular reinforcing rib from chin to brow.
  const keel=(s,t,k)=>{
    const a=t<.58?t/.58:1,b=t>.635?(t-.635)/.365:0
    const r=t<.58?3.1+3.2*a:mix(7.4,2.6,b)+5.2*sin(b*PI)
    const u=k*r/163
    const p=face(s,u,a).lerp(brow(s,u,b),sat((t-.58)/.055))
    p.z-=1.31+(1-k)*(7+4*sin(t*PI))
    return p
  }
  for(const s of [-1,1]){
    grid(2,52,flute,(k,t)=>keel(s,t,k))
    wire(t=>keel(s,t,1),1.07,lip,52)
  }
  wire(t=>keel(1,t,0),1.11,silver,52)
  // Narrow wings – fluted steel vanes bound to the hinge, swept over
  // the rear of the bowl and turned slightly outward at the tips.
  function vanes(s){
    for(let j=0;j<2;j++){
      const flank=(u,t,inner=false)=>{
        const width=(j?22:30)*pow(1-t,.68)*(.69+.49*sin(t*PI))
        const x=110.5+2.1*j-19*t+17*t*t+5.7*sin(PI*t)
        const y=172-7*j+(j?97:162)*t+6*sin(PI*t)
        const z=2+22*j+(j?107:87)*t*t-(j?3:25)*sin(t*PI)
        const twist=(.37-1.03*t)
        const relief=inner?-.14:(u<.48?u/.48:(1-u)/.52)*.35+.074*sin(u*3*PI)
        const d=(u-.5)*2*width
        return V(s*(x+twist*d+width*relief),y-.47*d*t,z+d)
      }
      for(const inner of [false,true]){
        grid(inner?2:10,18,inner?smoke:iron,(u,v)=>flank(u,v,inner))
      }
      for(const u of [0,1]){
        grid(1,21,flute,(k,t)=>flank(u,t,!!k))
        wire(t=>flank(u,t),t=>1.58*(1-t*.71),lip,23)
      }
      for(const u of [.27,.455,.64,.78]){
        wire(t=>flank(u,t),t=>(u===.455?1.24:.86)*pow(1-t,.4),u===.455?silver:u===.78?brass:shade,22,4)
      }
    }
  }
  function joint(s){
    const p=(r,a,d)=>V(s*(111+d),165+r*sin(a),-5+r*cos(a))
    const ring=(r1,d1,r2,d2,m,n=24)=>{
      grid(n,1,m,(u,t)=>p(mix(r1,r2,t),F*u,mix(d1,d2,t)))
    }
    ring(26,-11,26,3,shade)
    ring(26,3,24,5,silver)
    ring(24,5,23,6,brass)
    ring(23,6,20,6,iron)
    ring(20,6,19,5,shade)
    ring(19,5,15,5,iron)
    ring(15,5,13,8,lip)
    ring(13,8,10,8,smoke)
    ring(10,8,9,10,brass)
    ring(9,10,0,11,flute,8)
    for(let k=0;k<12;k++){
      const a=k*F/12
      boss(p(21.3,a,6),V(s,0,0),1.12,1.08,k%3?smoke:brass,5)
      if(k%3===0)wire(t=>p(11+t*8,a,8-t*3),.77,brass,4,4)
    }
    boss(p(0,0,11),V(s,0,0),5.8,3.21,brass,8)
    wire(t=>V(s*125,165+5.9*(t-.5),-5+5.9*(t-.5)),.74,shade,4)
  }
  for(const s of [-1,1]){
    vanes(s)
    joint(s)
  }
  // A narrow armour band closes the upper nape below the flutes.
  const hingeBand=(u,t)=>{
    const a=(u-.5)*2.95+PI
    const p=back(a,1)
    const q=cos(F*u)
    p.x+=7*sin(a)
    p.z-=5*cos(a)
    p.y=134+19*t+6*q
    return p
  }
  grid(36,3,iron,hingeBand)
  wire(u=>hingeBand(u,.049),1.43,lip,41)
  wire(u=>hingeBand(u,.901),.94,brass,41)
  for(let j=1;j<7;j++){
    const p=hingeBand(j/7,.5)
    boss(p,V(p.x,0,p.z),2.1,2.18,lip)
  }
  // Forged crests follow the dome rather than sitting on a separate cap.
  function crown(u,t,s,j){
    const p=(t-.5)*PI
    const dx=(j===0?0:j===1 ? .343:.68)*(.87+.13*cos(t*PI*2))
    const l=j===0?sin(PI*u*.5):u*2-1
    const off=dx+l*(j===0 ? .115:.095)
    const h=(j===0?1-u:sin(PI*u))*pow(sin(PI*t),.5)
    const y=142+142*cos(p)*cos(off)
    return V(s*108*sin(off),y+h*(j===0?14:7),5+123*cos(off)*sin(p)+9*cos(p)*cos(p)+h*11*sin(p))
  }
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const surf=(u,t)=>crown(u,t,s,j)
      grid(5,33,j===0?steel:iron,surf)
      wire(t=>surf(j ? .53:0,t),j===0?1.49:1.13,j===0?silver:flute,39)
      wire(t=>surf(1,t),.77,shade,39,4)
    }
  }
  // The eclipse emblem on the brow repeats the motif on the mantle.
  // It is chased into both faces of the central rib, not a flat decal.
  for(const s of [-1,1]){
    function chased(u,t,d){
      const p=keel(s,.834+.128*t,u)
      p.z-=d
      return p
    }
    for(const v of [-1,1]){
      grid(5,4,smoke,(u,t)=>chased(.83*u*(1-t),v*t,1.04))
      wire(t=>chased(.83*(1-t),v*t,1.28),.64,brass,9)
      grid(4,3,v>0?brass:lip,(u,t)=>chased(.54*u*(1-t),v*t*.7,1.61+.45*(1-u)))
    }
    wire(t=>chased(.58*sin(PI*t),.218*cos(PI*t),2.31),.68,brass,18)
    wire(t=>chased(.46*sin(PI*t),.167*cos(PI*t),2.12),.44,shade,14)
    // Forked niello inlays are recessed between the ridges of the brow.
    function leaf(u,t,d){
      const p=brow(s,u,t)
      const a=u*1.54
      p.x+=s*d*sin(a)
      p.z-=d*cos(a)
      return p
    }
    for(const c of [0,1,2,3,4]){
      const x=.129+c*.113
      for(const v of [-1,1]){
        wire(t=>leaf(x+t*.127,.896-.067*sin(PI*t)+v*.031*sin(t*PI),.61),
          t=>.61*pow(max(0,sin(t*PI)),.41),c%2?flute:brass,9,3)
      }
    }
    const swept=(u,t,v)=>{
      const p=flankLine(u,t)
      p.x+=s*v*sin(u*1.52)
      p.z-=v*cos(u*1.52)
      return p
    }
    function flankLine(u,t){
      const f=.222+.38*ease(u)+.045*sin(PI*u)
      const p=face(s,u,f*t)
      return p.add(V(s*sin(1.52*u),0,-cos(1.52*u)).multiplyScalar(4*(1-t)+1.39))
    }
    for(let j=0;j<4;j++){
      // A nested leaf with a burnished centre emerges from a dark groove.
      for(const side of [-1,1]){
        const p=(t,d)=>swept(.126+.18*j+.157*t,.546+(.123*side-.071)*sin(PI*t)+.009*d,.72+d*.42)
        wire(t=>p(t,0),t=>1.53*pow(max(0,sin(PI*t)),.24),shade,13,4)
        wire(t=>p(t,1),t=>.86*pow(max(0,sin(PI*t)),.21),j%2?flute:lip,13,4)
      }
      wire(t=>swept(.143+.18*j+.111*t,.54-.061*sin(PI*t),1.23),.66,j%2?brass:steel,10,4)
    }
  }
  // Subtle scars run down one cheek, breaking the mirror symmetry.
  for(let j=0;j<4;j++){
    const path=t=>{
      const x=.66-.145*t+.023*j-.017*sin(t*PI)
      const p=face(-1,x,.975-(.18+.03*j)*t)
      p.z-=.61
      p.x-=.53
      return p
    }
    wire(path,t=>.41*pow(sin(PI*t),.6),j===2?lip:shade,9,3)
  }
  const finish=forgedSteel(true)
  for(let j=0;j<2;j++){
    const {p,c,i,detail}=batches[j]
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
    geo.setAttribute('relief',new T.Float32BufferAttribute(detail,1))
    geo.setIndex(i)
    geo.computeVertexNormals()
    const material=j?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):finish
    const node=new T.Mesh(geo,material)
    node.name=j?'Helmet interior':'Blackened armour'
    root.add(node)
  }
  return root
}

