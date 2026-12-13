import * as T from './three.module.js'

const sun=new T.Vector3(-.557,.503,-1).normalize()
export async function createAir(scene){
 const response=await fetch(new URL('./strata.bin',import.meta.url))
 if(!response.ok)throw Error('strata.bin '+response.status)
 const field=new T.DataTexture(new Uint8Array(await response.arrayBuffer()),1024,1024,T.RGFormat)
 field.wrapS=field.wrapT=T.RepeatWrapping
 field.magFilter=T.LinearFilter;field.minFilter=T.LinearMipMapLinearFilter
 field.generateMipmaps=true;field.needsUpdate=true
 const raw=await fetch(new URL('./lithic.bin',import.meta.url))
 if(!raw.ok)throw Error('lithic.bin '+raw.status)
 const stoneMap=new T.DataTexture(new Uint8Array(await raw.arrayBuffer()),1024,1024,T.RGBAFormat)
 stoneMap.wrapS=stoneMap.wrapT=T.RepeatWrapping
 stoneMap.magFilter=T.LinearFilter;stoneMap.minFilter=T.LinearMipMapLinearFilter
 stoneMap.generateMipmaps=true;stoneMap.anisotropy=4;stoneMap.needsUpdate=true
 const u={uStone:{value:stoneMap},uField:{value:field},uSun:{value:sun},uAge:{value:0},uMoon:{value:0}}
 const head=`
 uniform sampler2D uField,uStone;
 uniform vec3 uSun;
 uniform float uAge,uMoon;
 `
 const sky=new T.Mesh(new T.SphereGeometry(1200,36,24),new T.ShaderMaterial({
 uniforms:u,depthWrite:false,side:T.BackSide,
 vertexShader:`varying vec3 ray;
 void main(){ray=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position.z=gl_Position.w;}`,
 fragmentShader:head+`
 varying vec3 ray;
 float cloud(vec2 p){
   float a=texture2D(uField,p).x;
   float b=texture2D(uField,p*2.13-.002*uAge).x;
   return a*.76+b*.24;
 }
 void main(){
    vec3 d=normalize(ray);
    float dist=length(d-uSun);
    float e=max(.0,d.y);
    float glow=exp(-dist*2.9);
    float horizon=exp(-e*4.5);
    vec2 uv=d.xz/(.21+e)*vec2(.32,.52)+vec2(.06+.0019*uAge,.183);
    float n=cloud(uv);
    float f=cloud(uv*.54+vec2(.11,.32)+n*.026);
    float density=(n*.65+f*.35)-.115*glow;
    float veil=smoothstep(.19,.68,density)*smoothstep(.04,.315,e);
    vec3 cool=vec3(.022,.049,.074), gold=vec3(1.,.48,.145);
    vec3 ambient=mix(cool,vec3(.23,.26,.26),horizon);
    vec3 fire=mix(vec3(.86,.30,.062),vec3(1.,.83,.54),glow);
    vec3 col=ambient+fire*(pow(glow,2.9)*1.35+horizon*.13);
    vec3 shadow=mix(vec3(.006,.01,.022),vec3(.05,.077,.1),horizon);
    float soft=cloud(uv+vec2(.018,-.006));
    float light=pow(1.-smoothstep(.16,.84,density),3.);
    light+=max(0.,soft-n)*glow*.31;
    col=mix(col,shadow+(fire*glow+.16)*light,veil);
    col+=gold*max(0.,.46-density)*glow*.88;
    // irregular corona, dark umbra and broken arcs of light
    vec3 tangent=normalize(cross(uSun,vec3(0.,1.,0.)));
    vec3 up=cross(tangent,uSun);
    float a=atan(dot(d,up),dot(d,tangent));
    // Keep the solar disc circular even at the edge of a wide lens.
    vec3 axis=mat3(viewMatrix)*uSun, eye=mat3(viewMatrix)*d;
    if(axis.z<-.28&&eye.z<-.05){
      float planar=length(eye.xy*(axis.z/eye.z)-axis.xy);
      dist=mix(dist,planar,(1.-smoothstep(.16,.43,dist))*smoothstep(.28,.58,-axis.z));
    }
    vec2 polar=vec2(a*.15915494+.003*uAge,dist*1.47);
    float k=texture2D(uField,polar).x;
    float rays=texture2D(uField,polar*vec2(8.,.45)).g;
    float radius=.099;
    float edge=dist-radius;
    vec3 corona=vec3(1.,.51,.12)*(.73+.55*k);
    col+=corona*exp(-abs(edge)*(16.-6.*k))*(.45+.22*rays);
    float rim=exp(-abs(edge-.001*k)*(260.+90.*rays));
    float lace=exp(-abs(edge-.003-.012*k*k)*320.);
    vec3 disk=vec3(.011,.007,.012)+vec3(.04,.01,.003)*pow(min(1.,dist/radius),4.)*.58+vec3(.03,.016,.012)*n;
    col=mix(disk,col,smoothstep(-.001,.002,edge));
    col+=vec3(1.,.67,.21)*(rim*(1.5+2.*rays)+.56*lace)*(.45+k);
    col+=corona*rays*.37*exp(-abs(edge)*82.);
    float thin=smoothstep(.54,.78,n)*smoothstep(.12,.3,e);
    col=mix(col,vec3(.044,.041,.047)*(.55+n),thin*.64);
    col=mix(mix(vec3(.161,.205,.223),vec3(.257,.304,.36),smoothstep(-.178,.011,d.y)),col,smoothstep(.01,.186,d.y));
    vec3 night=vec3(.41,.68,1.16)*dot(col,vec3(.33,.54,.13))*.67;
    float maria=texture2D(uField,d.xy*3.).r*.65+texture2D(uField,d.xy*1.8).g*.35;
    night+=vec3(.61,.79,1.)*(1.-smoothstep(-.002,0.,edge))*(.1+maria*.82+n*.12);
    gl_FragColor=vec4(mix(col,night,uMoon),1.);
 }`
 }))
 sky.renderOrder=5;sky.frustumCulled=false;scene.add(sky)
 const key=new T.DirectionalLight(0xffcb83,3.25)
 key.position.copy(sun).multiplyScalar(345)
 key.castShadow=true
 Object.assign(key.shadow.camera,{left:-172,right:172,top:180,bottom:-90,near:40,far:605})
 key.shadow.mapSize.set(3072,3072)
 key.shadow.bias=-.00015;key.shadow.normalBias=.105;key.shadow.radius=1.75
 const fill=new T.DirectionalLight(0xffebce,.66);fill.position.set(55,62,77)
 const hemi=new T.HemisphereLight(0xb2c8e6,0x92858a,1.35)
 scene.add(key,fill,hemi)
 const day=new T.Color(0xffcb83),night=new T.Color(0x9fc7ff),skyDay=hemi.color.clone(),skyNight=new T.Color(0x9dbfed)
 scene.fog=new T.FogExp2(0xb4a89b,.0024)
 // Keep geometry in the same atmospheric volume as the clouds. Derive world position after instancing.
 const patched=new Set()
 function weather(object,detail=true){
  object.traverse(mesh=>{
   if(!mesh.material || mesh===sky)return
   for(const m of [].concat(mesh.material)){
    if(patched.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshBasicMaterial||m.isMeshPhongMaterial)||!m.fog)continue
    patched.add(m)
    const base=m.onBeforeCompile, cache=m.customProgramCacheKey()
    const stone=detail&&!m.isMeshBasicMaterial&&!m.transparent
    const rock=!!m.userData.rock
    const carved=mesh.name.includes('masonry')
    const crown=mesh.name.startsWith('Lantern of the heights')
    m.customProgramCacheKey=()=>cache+'storm'+[stone,rock,carved,crown].join('-')
    m.onBeforeCompile=(sh,r)=>{
      base.call(m,sh,r)
      Object.assign(sh.uniforms,u)
      sh.vertexShader='varying vec3 vWs;\n'+sh.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       vWs=cameraPosition+(mvPosition.xyz * mat3(viewMatrix));`)
      sh.fragmentShader='varying vec3 vWs;\n'+head+sh.fragmentShader.replace('#include <fog_fragment>',`
        vec3 delta=vWs-cameraPosition;
        float dst=length(delta);
        vec3 eye=delta/max(.001,dst);

        float plain=1.-smoothstep(-130.,46.,vWs.y);
        float high=smoothstep(32.,310.,vWs.y);
        float haze=pow(max(dot(eye,uSun),0.),6.);
        float layer=texture2D(uField,vWs.xz*.0015+vec2(uAge*.001,0.)).r;
        float density=.00058+plain*.00069-high*.00009;
        float dFog=density*dst+plain*plain*layer*.54*smoothstep(0.,230.,dst);
        float horizon=smoothstep(660.,2760.,dst);
        vec3 fog=mix(vec3(.087,.123,.164),vec3(.32,.211,.128),haze*.72);
        fog+=vec3(.125,.142,.139)*horizon;
        fog+=vec3(.115,.067,.029)*pow(haze,3.);
        fog=mix(fog,vec3(.093,.136,.164),plain*.32);
        fog=mix(fog,vec3(.039,.076,.147)*(.81+haze+.68*horizon),uMoon);
        ${crown?`
          // The suspended ember warms its cage. Let the light fall off before
          // it reaches the roofs, preserving a dark silhouette against the sky.
          vec3 heart=vWs-vec3(38.,325.,-370.);
          heart.y*=.84;
          float glow=exp(-dot(heart,heart)*.0065)*(.97+.038*sin(1.62*uAge));
          gl_FragColor.rgb+=vec3(1.,.418,.108)*glow*${stone?'.38':'2.66'};
        `:''}
        gl_FragColor.rgb=mix(gl_FragColor.rgb,fog,1.-exp(-dFog));
      `)
      if(stone)sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 st=vec2(vWs.x+.393*vWs.y,vWs.z+.815*vWs.y);
        vec2 noise0=texture2D(uField,st*.032).rg;
        vec2 noise1=texture2D(uField,st*.19).rg;
        vec2 noise2=texture2D(uField,st*.012).rg;
        vec3 face=normalize(cross(dFdx(vWs),dFdy(vWs)));
        vec3 weights=pow(abs(face),vec3(5.));
        weights/=max(.01,dot(weights,vec3(1.)));
        vec3 coords=vWs*${rock?'.016':'.119'};
        vec4 sampleX=texture2D(uStone,coords.zy);
        vec4 sampleY=texture2D(uStone,coords.xz);
        vec4 sampleZ=texture2D(uStone,coords.xy);
        vec4 rockData=sampleX*weights.x+sampleY*weights.y+sampleZ*weights.z;
        vec3 fault=vec3(0.,sampleX.b-.5,sampleX.g-.5)*weights.x+
          vec3(sampleY.g-.5,0.,sampleY.b-.5)*weights.y+
          vec3(sampleZ.g-.5,sampleZ.b-.5,0.)*weights.z;
        float cavity=rockData.a;
        float relief=rockData.r-.5;
        float marks=(noise0.g-.5)*1.1+(noise1.g-.5)*1.07+(noise2.r-.5)*.74;
        diffuseColor.rgb*=clamp(.96+marks*.79+relief*1.17-cavity*.75,.16,1.81);
        ${rock?`
           float veins=sin(vWs.y*.87+noise2.x*13.+rockData.r*2.);
           diffuseColor.rgb*=.89+veins*.13+.46*relief;
           diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.081,.104,.038),smoothstep(.58,.87,noise2.x+relief*.31)*max(0.,face.y));
        `:''}
        ${carved?`
           // Staggered courses on vertical stone surfaces. Fade below pixel size.
           vec2 stoneUV=vec2((abs(face.z)>.65?vWs.x:vWs.z)*.69,vWs.y*1.52);
           float footprint=length(fwidth(stoneUV));
           stoneUV+=.018*(noise1-.5);
           stoneUV.x+=.5*mod(floor(stoneUV.y),2.);
           vec2 edge=abs(fract(stoneUV)-.5);
           float joint=smoothstep(.456,.492,max(edge.x,edge.y));
           diffuseColor.rgb*=1.-joint*.47*(1.-smoothstep(.025,.32,footprint))*(1.-weights.y);
        `:''}
        diffuseColor.rgb+=vec3(.041,.027,.012)*max(0.,noise0.r-.66);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 grain=vec3(noise1.g,noise1.r,noise0.g)-.5;
        normal=normalize(normal+grain*.39-(mat3(viewMatrix)*fault)*.85);
      `)
    }
   }
  })
 }
 return {sun,uniforms:u,weather,update(t,moon){
    u.uAge.value=t;u.uMoon.value=moon
    key.color.lerpColors(day,night,moon);hemi.color.lerpColors(skyDay,skyNight,moon)
    hemi.intensity=1.25-.37*moon;key.intensity=2.94-.93*moon
 }}
}

export function flock(scene){
 const birds=new T.InstancedMesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0x191416,side:T.DoubleSide}),62)
 const attr=new T.Float32BufferAttribute(new Float32Array(13*3),3)
 birds.geometry.setAttribute('position',attr)
 birds.geometry.setIndex([0,1,2,0,2,3,1,4,2,1,5,4,5,6,4,3,2,7,3,7,8,7,9,8,2,10,11,2,11,12])
 birds.frustumCulled=false
 scene.add(birds)
 const obj=new T.Object3D()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:2400},()=>Math.random()),3))
 const embers=new T.Points(g,new T.ShaderMaterial({
  uniforms:{age:{value:0}},depthWrite:false,transparent:true,blending:T.AdditiveBlending,
  vertexShader:`uniform float age; varying float hot;
  void main(){
    vec3 p=position*vec3(56.,28.,75.)+vec3(-1.04*age,.42*age,age*.27)-cameraPosition;
    p=mod(p+vec3(28.,14.,37.5),vec3(56.,28.,75.))-vec3(28.,14.,37.5);
    p.y+=sin(p.x*.4+age+position.y*9.)*.64;
    hot=(.56+.44*sin(position.z*80.+age*2.))*(1.-smoothstep(14.,28.,length(p)))*1.33;
    gl_Position=projectionMatrix*viewMatrix*vec4(p+cameraPosition,1.);
    gl_PointSize=clamp(51.*position.x/max(.2,gl_Position.w),1.75,9.);
  }`,fragmentShader:`varying float hot;
  void main(){vec2 v=gl_PointCoord-.5;float a=max(0.,1.-2.*length(v));gl_FragColor=vec4(vec3(2.4,.72,.132),hot*a*a);}`
 }))
 embers.frustumCulled=false;scene.add(embers)
 return t=>{
   embers.material.uniforms.age.value=t
   const h=Math.sin(t*5.6)*.41
   ;[[0,0,-.41],[-.18,0,-.07],[0,0,.25],[.18,0,-.07],[-.56,h*.47,.16],[-.49,h*.6,-.13],[-1,h,.18],[.56,h*.47,.16],[.49,h*.6,-.13],[1,h,.18],[-.13,0,.52],[0,0,.5],[.13,0,.52]].forEach((p,i)=>attr.setXYZ(i,...p))
   attr.needsUpdate=true
   for(let i=0;i<birds.count;i++){
     const a=t*(.093+.012*Math.sin(i))+i*.57,r=33+16*Math.sin(i*54.1)
     obj.position.set(Math.cos(a)*r+(i<23?-39:50),35+Math.sin(i*32)*12+(i%3)*11+4*Math.sin(a*2),-23+Math.sin(a)*r-i%5*13)
     obj.rotation.set(.03,-a+Math.PI,.31*Math.sin(i+t*.46))
     obj.scale.setScalar(.59+(i%5)*.096);obj.updateMatrix();birds.setMatrixAt(i,obj.matrix)
   }
   birds.instanceMatrix.needsUpdate=true
 }
}
