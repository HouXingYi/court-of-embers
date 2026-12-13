import * as T from './three.module.js'

// A strip of pavement shares the viaduct's grade. Each of its five courses has
// its own masonry joints; stones turn into faceted, split blocks at close range.
export function layPavement(parent,grade,coals) {
  let seed=78292
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const range=(a,b)=>a+(b-a)*rand()
  const batch=()=>({pos:[],col:[]})
  let close,far
  function vertex(dst,p,c,v){
    const [x,h,z]=p
    dst.pos.push(x,grade(z)+h,z)
    dst.col.push(c.r*v,c.g*v,c.b*v)
  }
  function tri(dst,a,b,c,col,v=1){
    vertex(dst,a,col,v);vertex(dst,b,col,v);vertex(dst,c,col,v)
  }
  function toward(a,b,k){
    return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
  }
  function flagstone(rim,value,shift) {
    let cx=0,cz=0
    for(const [x,z] of rim){cx+=x;cz+=z}
    cx/=rim.length;cz/=rim.length
    const center=[cx,cz], outer=Math.abs(cx)>1.14
    const plinth=[0x6f6861,0x6a6259,0x6d655f,0x69625c,0x746d68,0x615e5b,0x676462]
    const color=new T.Color(plinth[Math.floor(rand()*plinth.length)])
    const height=range(-.012,.004)+shift-(outer?rand()**4*.023:0)
    const ax=range(-.015,.015),az=range(-.017,.017)
    const attenuation=1-.57*T.MathUtils.smoothstep(Math.abs(cx),3.7,5.5)
    color.multiplyScalar(value*attenuation)
    const lift=(x,z)=>height+ax*(x-cx)+az*(z-cz)
    // Corner losses, small angular gouges and a worn shoulder.
    const outline=[]
    for(let i=0;i<rim.length;i++){
      const a=rim[i],b=rim[(i+1)%rim.length],p=rim[(i+rim.length-1)%rim.length]
      if(rand()<.57){
        let n=.025+rand()**3*.18
        outline.push(toward(a,p,n*.79),toward(a,b,n*range(.39,1.12)))
      }else outline.push(a)
      if(Math.hypot(a[0]-b[0],a[1]-b[1])>.66){
        let d=range(.26,.74)
        if(rand()<.24){
          outline.push(toward(a,b,d-.10),toward(toward(a,b,d),center,range(.05,.19)),toward(a,b,d+.078))
        }else outline.push(toward(toward(a,b,d),center,range(0,.022)))
      }
    }
    const top=[],mid=[],low=[]
    for(let [x,z] of outline){
      const dx=cx-x,dz=cz-z,d=Math.hypot(dx,dz)||.01
      const bevel=range(.012,.033)+rand()**3*.032
      const recess=range(.004,.016)
      const profile=k=>[x+k*dx/d,z+k*dz/d]
      const [mx,mz]=profile(recess),[tx,tz]=profile(recess+bevel)
      top.push([tx,lift(tx,tz)-rand()**3*.015,tz])
      mid.push([mx,lift(mx,mz)-bevel*range(.57,1.08),mz])
      low.push([mx,-.13,mz])
    }
    const peak=[cx,height+.009,cz]
    for(let i=0;i<top.length;i++){
      const j=(i+1)%top.length
      tri(close,peak,top[i],top[j],color,range(.94,1.06))
      const v=range(.71,1.07)
      tri(close,top[j],top[i],mid[i],color,v)
      tri(close,top[j],mid[i],mid[j],color,v*.82)
      tri(close,mid[j],mid[i],low[i],color,.32)
      tri(close,mid[j],low[i],low[j],color,.21)
    }
    const cap=rim.map(p=>{
      const [x,z]=toward(p,center,.021)
      return [x,height,z]
    })
    for(let i=1;i<cap.length-1;i++)tri(far,cap[0],cap[i],cap[i+1],color)
  }
  function bed(x0,x1,z0,z1,main) {
    let z=z0
    while(z<z1-.001){
      const next=z+1.71>z1?z1:z+range(.67,1.20)
      const left=x0+.012,right=x1-.012
      const x=range(.33,.67)
      const cuts=rand()<(main?.69:.49)?[left,left+x*(right-left),right]:[left,right]
      const skew=range(-.078,.078)
      function point(x,t){
        const x1=x+(t-.5)*2*(x===left||x===right?0:skew)
        const p=z+t*(next-z)
        const flex=(p===z0||p===z1)?0:.052*Math.sin(x1*1.74+p*3.56)
        return [x1,p+flex]
      }
      for(let j=1;j<cuts.length;j++){
        const a=point(cuts[j-1],1),b=point(cuts[j],1),c=point(cuts[j],0),d=point(cuts[j-1],0)
        let shade=range(.76,1.25)
        if(rand()<.22){
          // Each side of a fracture descends independently into the joint.
          const l=toward(a,b,range(.26,.73)),r=toward(d,c,range(.27,.76))
          const split=[l]
          for(let i=1;i<5;i++){
            const p=toward(l,r,i/5)
            split.push([p[0]+range(-.086,.086),p[1]+range(-.041,.041)])
          }
          split.push(r)
          flagstone([a,...split,d],shade,-.007)
          flagstone([b,c,...split.reverse()],shade*.92,.002)
        }else flagstone([a,b,c,d],shade,0)
      }
      z=next
    }
  }
  function make(data,mat){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(data.pos,3))
    g.setAttribute('color',new T.Float32BufferAttribute(data.col,3))
    g.computeVertexNormals()
    const m=new T.Mesh(g,mat)
    m.receiveShadow=true
    m.userData.distant=true
    return m
  }
  const distant=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.7})
  for(let i=0;i<14;i++){
    close=batch();far=batch()
    const z0=-68+i*218/14,z1=z0+218/14,z=(z0+z1)/2
    bed(-1.145,1.145,z0,z1,true)
    for(let s of [-1,1]){
      const cuts=[1.572,range(3.46,3.88),5.945].map(x=>s*x).sort((a,b)=>a-b)
      for(let j=1;j<cuts.length;j++)bed(cuts[j-1],cuts[j],z0,z1,false)
    }
    const lod=new T.LOD()
    const closest=coals.slice().sort((a,b)=>Math.abs(z-a[2])-Math.abs(z-b[2])).slice(0,5)
    const high=make(close,slick(closest)), low=make(far,distant)
    lod.position.set(0,grade(z),z)
    high.position.copy(lod.position).negate();low.position.copy(high.position)
    lod.addLevel(high,0);lod.addLevel(low,31,.11)
    parent.add(lod)
  }
}


// The atmospheric pass supplies world position and both tileable rock fields.
// Only paving uses this surface response. Bronze and upright walls remain dry.
function slick(coals){
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.7})
  mat.customProgramCacheKey=()=>'rain-stone-v2'
  mat.onBeforeCompile=sh=>{
    if(!mat.customProgramCacheKey().includes('storm'))return
    sh.uniforms.lamps={value:coals.map(([x,y,z])=>new T.Vector3(x,y+.38,z))}
    sh.fragmentShader='uniform vec3 lamps[5];\n'+sh.fragmentShader
      .replace('#include <color_fragment>',`
        diffuseColor.rgb*=vColor.rgb;
        vec2 path=vWs.xz;
        vec2 uv=path*vec2(.022,.017);
        vec4 plate=texture2D(uStone,path*.184);
        vec4 grit=texture2D(uStone,mat2(.81,.58,-.58,.81)*path*.71);
        vec2 veil=texture2D(uField,uv).rg;
        vec2 dust=texture2D(uField,path*.127).rg;
        vec3 faceN=normalize(cross(dFdx(vWs),dFdy(vWs)));
        float pitting=smoothstep(.45,.86,grit.a*.91+plate.a*.34);
        float reflectance=.68*veil.r+.35*veil.g+.17*(dust.r-.5)-.21*(plate.r-.5);
        float wetness=smoothstep(.428,.59,reflectance)*smoothstep(.68,.97,faceN.y);
        float rain=smoothstep(.595,.725,reflectance);
        vec3 discoloration=mix(vec3(.73,.78,.81),vec3(1.28,1.19,1.08),veil.g);
        float stain=.88+.55*(plate.r-.5)+.54*(grit.r-.5)+.68*(dust.y-.5)-.72*plate.a-.42*pitting;
        diffuseColor.rgb*=discoloration*clamp(stain,.18,1.44)*(1.-wetness*.42);
        diffuseColor.rgb+=vec3(.085,.073,.061)*smoothstep(.87,1.,grit.r);
      `)
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=mix(.78,.311,wetness)+.111*(grit.r-.42);
      `)
      .replace('#include <normal_fragment_maps>',`
        vec2 slope=(plate.gb-.5)*.59+(grit.gb-.5)*.33;
        slope*=1.-.75*wetness;
        normal=normalize(normal-mat3(viewMatrix)*vec3(slope.x,0.,slope.y));
      `)
      .replace('#include <opaque_fragment>',`
        vec3 observer=normalize(cameraPosition-vWs);
        vec3 nWet=normalize(mix(normal*mat3(viewMatrix),vec3(0.,.995,.10),.39*rain));
        vec3 reflected=reflect(-observer,nWet);
        float grazing=pow(1.-max(.0,dot(observer,nWet)),3.);
        float skyMask=smoothstep(.03,.46,reflected.y);
        vec3 clouds=mix(vec3(.068,.093,.121),vec3(.31,.36,.43),skyMask);
        clouds+=vec3(1.21,.652,.28)*pow(max(.0,dot(reflected,uSun)),18.);
        clouds*=.93-.17*smoothstep(-29.,-5.,-vWs.z+2.);
        float local=1.-smoothstep(12.,28.,distance(cameraPosition,vWs));
        float visibility=.78-.48*smoothstep(29.,51.,-vWs.z);
        outgoingLight-=reflectedLight.directSpecular*(.37*wetness);
        outgoingLight+=clouds*visibility*local*wetness*(.137+.56*grazing)*mix(vec3(1.),vec3(.38,.47,.57),uMoon);
        vec3 amber=vec3(.0);
        for(int i=0;i<5;i++){
          vec3 delta=lamps[i]-vWs;
          float inv=1./(1.+.34*dot(delta,delta));
          vec3 dir=normalize(delta);
          float shine=max(0.,dot(normalize(dir+observer),nWet));
          float flicker=.89+.11*sin(uAge*11.+lamps[i].z);
          float warm=pow(shine,158.)*10.+pow(shine,25.)*1.54;
          amber+=vec3(.9,.302,.052)*warm*inv*flicker;
        }
        outgoingLight+=amber*local*(.08+.75*wetness);
        #include <opaque_fragment>
      `)
  }
  return mat
}
