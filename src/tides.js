import {addCataracts} from './cataracts.js'
import * as T from './three.module.js'
const shoreY=-109
// One static atlas, two different questions: depth sees everything above
// the sea for light and reflection, red sees only the actual waterline.
function heights(renderer,scene){
 const size=Math.min(renderer.capabilities.maxTextureSize,2048)
 const map=new T.WebGLRenderTarget(size,size,{
   format:T.RedFormat,minFilter:T.LinearMipMapLinearFilter,generateMipmaps:true,
   depthTexture:new T.DepthTexture(size,size)
 })
 const camera=new T.OrthographicCamera(-1024,1024,1024,-1024,1,640)
 camera.position.set(0,531,0);camera.up.set(0,0,-1);camera.lookAt(0,0,0)
 const hidden=[]
 scene.traverse(m=>{
   if(m.visible&&m.material&&(m.material.isShaderMaterial||m.material.transparent||m.isPoints)){
     m.visible=false;hidden.push(m)
   }
 })
 const material=new T.MeshBasicMaterial({side:T.DoubleSide,color:0,toneMapped:false})
 const clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
 const previous=renderer.getRenderTarget(),override=scene.overrideMaterial,auto=renderer.autoClear
 const pending=renderer.shadowMap.needsUpdate
 try{
   scene.overrideMaterial=material
   renderer.shadowMap.needsUpdate=false
   renderer.setClearColor(0)
   renderer.setRenderTarget(map)
   renderer.render(scene,camera)
   // Clip a narrow band at sea level. Vertical walls seen straight down
   // would be infinitely thin. Shear this slice in two perpendicular
   // directions so even a sheer pier leaves a soft, continuous rim.
   renderer.autoClear=false
   material.depthTest=false;material.depthWrite=false;material.color.set(0xffffff)
   const height=2,halfBand=.125,rim=1.25
   camera.position.y=shoreY+height
   camera.near=height-halfBand;camera.far=height+halfBand
   for(const axis of [0,1]){
     camera.updateProjectionMatrix()
     const m=camera.projectionMatrix.elements
     m[8+axis]=m[5*axis]*rim/halfBand
     m[12+axis]=height*m[8+axis] // shear is zero on the water plane
     camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
     renderer.render(scene,camera)
   }
 }finally{
   renderer.autoClear=auto;renderer.setClearColor(clear,alpha)
   renderer.setRenderTarget(previous)
   scene.overrideMaterial=override;material.dispose();hidden.forEach(o=>o.visible=true)
   renderer.shadowMap.needsUpdate=pending
 }
 return map
}

export function makeTides(renderer,scene,air,wakes){
 const atlas=heights(renderer,scene)
 const u={...air.uniforms,uFleet:{value:wakes},uDepth:{value:atlas.depthTexture},uWaterline:{value:atlas.texture}}
 const reflection=new T.WebGLRenderTarget(640,360)
 const mirrored=new T.PerspectiveCamera()
 const clip=new T.Plane(new T.Vector3(0,1,0),-shoreY)
 const plane=new T.Vector4(),q=new T.Vector4(),dir=new T.Vector3()
 const proj=new T.Matrix4()
 u.proj={value:proj}
 u.skyline={value:reflection.texture}
 u.mirrorMix={value:0}
 const header=`
 uniform sampler2D uField,uDepth;uniform float uMoon,uAge;uniform vec3 uSun;
 varying vec3 ws;
 float haze(vec3 ray,float d){return 1.-exp(-d*(.00115+.00024*max(0.,ray.y)));}
 vec3 vapor(vec3 ray){
    float gold=pow(max(0.,dot(ray,uSun)),4.);
    return mix(mix(vec3(.122,.178,.212),vec3(.49,.346,.19),gold),vec3(.055,.099,.178),uMoon);
 }
 `
 const sea=new T.Mesh(new T.PlaneGeometry(11200,11200),new T.ShaderMaterial({
   uniforms:u,
   vertexShader:`varying vec3 ws;void main(){
      ws=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(ws,1.);
   }`,
   fragmentShader:header+`
    uniform mat4 proj;
    uniform sampler2D skyline,uWaterline;
    uniform float mirrorMix;
    uniform vec4 uFleet[4];
    float top(vec2 pt){vec2 uv=.5+pt*vec2(1.,-1.)/2048.;
      return (1.-texture2D(uDepth,uv).r)*639.*(1.-step(.5,max(abs(uv.x-.5),abs(uv.y-.5))));}
    void main(){
       vec3 ray=normalize(ws-cameraPosition);
       float d=distance(ws,cameraPosition);
       vec2 p=ws.xz;
       float t=uAge*.008;
       vec2 n1=texture2D(uField,p*vec2(.004,.011)+vec2(-t,t)).gr-.5;
       vec2 n2=texture2D(uField,p*vec2(.022,.051)-vec2(t*1.6,t)).rg-.5;
       vec2 n3=texture2D(uField,p*vec2(.131,.206)+vec2(t,t*3.)).gg-.5;
       vec2 ripples=n1*.251+n2*.179+n3*.094;
       // Displace the reflected image as the two nearest circular wakes
       // cross the quieter wind-driven ripples.
       if(d<250.&&abs(p.x)<150.){
         vec2 delta=p-vec2(p.x>0.?42.:-45.,-23.);
         float radial=length(delta);
         float pulse=sin(radial*1.29-4.1*uAge+n2.y*2.6);
         float wave=cos(radial*2.17-6.5*uAge+n1.x*1.5);
         float shore=1.-smoothstep(8.,56.,radial);
         ripples+=delta/max(radial,1.)*shore*(.065*pulse+.038*wave);
       }
       // Express the crests in each hull's frame, then perturb them with the
       // sea's world-space field. This breaks foam apart as the ship passes.
       float lace=0., hullShade=0.;
       if(d<360. && p.x>32. && p.x<360. && abs(p.y)<210.){
         for(int i=0;i<4;i++){
           vec4 ship=uFleet[i];
           vec2 delta=p-ship.xy;
           vec2 aft=-ship.zw,side=vec2(-aft.y,aft.x);
           float s=dot(aft,delta)+13.4;
           float across=dot(side,delta), r=abs(across);
           if(s<0. || s>55. || r>19.)continue;
           float fade=(1.-smoothstep(19.,54.,s))*smoothstep(0.,2.,s);
           float offset=r-(min(3.94,.62*s)+.21*max(0.,s-6.));
           float edge=offset+n1.x*.85+n2.y*.68+n3.y*.41;
           float crest=exp(-abs(edge)*1.73)+.38*exp(-abs(edge-1.84)*2.);
           float hull=max(.0,3.62-.018*(s-13.)*(s-13.));
           float seam=exp(-abs(r-hull+n2.x*.34)*3.)*(1.-smoothstep(18.,27.,s));
           hullShade=max(hullShade,fade*seam);
           float churn=exp(-r*.29)*smoothstep(22.,29.,s);
           float spume=smoothstep(-.19,.39,n3.x*1.4+n2.x+n1.y+.12*sin(2.4*s-3.7*uAge));
           lace+=fade*spume*(.88*crest+.97*seam+.53*churn);
           float wash=sin(edge*3.45+n1.y*3.-uAge*2.2);
           ripples+=normalize(side)*sign(across)*fade*(wash*.16*exp(-abs(edge-1.2)*.41)+.06*seam);
         }
       }
       float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
       vec3 norm=normalize(vec3(ripples.x,1.,ripples.y));
       vec3 refl=reflect(ray,norm);
       vec3 baseRay=reflect(ray,vec3(0.,1.,0.));
       vec3 reflectedRay=mix(baseRay,refl,.32);
       float mask=0.,occlude=0.;
       if(d<1700.){
         for(int i=0;i<16;i++){
           float s=float(i)+(noise-.5)*.62;float l=1.52+s*s*1.16;
           float h=top(p+l*reflectedRay.xz);
           mask=max(mask, smoothstep(0.,6.,h-l*reflectedRay.y)*exp(-l*.0028));
           if(i<9)occlude=max(occlude,smoothstep(0.,15.,top(p+uSun.xz*l*2.)-uSun.y*l*2.)*.72);
         }
       }
       float sun=pow(max(0.,dot(uSun,baseRay)),14.);
       float glitter=pow(max(0.,dot(uSun,refl)),153.);
       float blue=clamp(.87+dot(ray,norm),.01,1.);
       vec3 light=mix(vec3(1.,.563,.178),vec3(.44,.651,.99),uMoon);
       vec3 c=mix(vec3(.019,.055,.063),vec3(.12,.185,.229),blue);
       c+=light*(.15*sun+.96*glitter)*(1.-occlude);
       c*=1.-.34*mask-.16*occlude;
       if(mirrorMix>.001){
         vec4 mp=proj*vec4(ws,1.);
         vec2 uv=mp.xy/mp.w*.5+.5;
         vec2 ripple=ripples.xy*vec2(.152,.264)*smoothstep(.004,.36,-ray.y);
         vec3 silhouette=texture2D(skyline,clamp(uv+ripple,vec2(.002),vec2(.998))).rgb;
         float fr=1.-smoothstep(.02,.72,-ray.y);
         c=mix(c,(c*.22+silhouette*vec3(.66,.72,.78)) ,mirrorMix*(.33+.67*fr));
         c+=mirrorMix*light*.18*glitter;
       }
       // Follow the shore in world space, independent of the view ray.
       // Filter distant foam and break the edge into small moving tongues.
       vec2 wash=n1*.94+n2.yx*.72+n3*.29;
       vec2 coast=(p+wash)*vec2(1.,-1.)/2048.;
       float contact=texture2D(uWaterline,.5+coast,.42).r;
       contact*=1.-smoothstep(.478,.499,max(abs(coast.x),abs(coast.y)));
       float froth=smoothstep(-.23,.36,n3.x+n2.y+n1.x*.66+.085*sin(n1.y*12.-uAge*1.13));
       float foam=contact*froth;
       // Backwash around the western skerries. A coarser sample of the
       // existing waterline supplies a distance falloff around the rocks.
       if(p.x<70.&&abs(p.y)<490.&&d<1450.){
         float shelf=textureLod(uWaterline,.5+coast,3.52).r;
         float strength=(1.-smoothstep(25.,70.,p.x))*(1.-smoothstep(380.,490.,abs(p.y)));
         float wet=smoothstep(.023,.31,shelf)*strength;
         float wave=sin(31.*shelf+2.17*uAge+n1.y*5.1+n2.x*2.7);
         float returnFlow=smoothstep(.26,1.,wave)*smoothstep(-.38,.12,n2.x+n3.y*.76);
         c*=1.-.27*wet;
         foam+=wet*(.36+returnFlow*.93)*(1.-contact*.7);
       }
       c*=1.-.48*hullShade;
       c=mix(c,vec3(.46,.56,.6),.34*foam);
       c=mix(c,vec3(.52,.64,.68),min(.92,lace));
       c*=mix(vec3(1.),vec3(.49,.66,.86),uMoon);
       gl_FragColor=vec4(mix(c,vapor(ray),haze(ray,d)),1.);
    }`
 }))
 sea.rotation.x=-Math.PI/2;sea.position.y=shoreY;scene.add(sea)
 addCataracts(scene,u,header,shoreY)
 const plumes=[]
 // Low cloud streamers in the valley, separate from the local spray.
 for(let i=0;i<48;i++){
   const a=2.4*i,r=64+286*(.5+.5*Math.cos(i*7.1))
   plumes.push([Math.sin(a)*r,-55+25*Math.sin(i*33),Math.cos(a)*r,132+50*Math.sin(i)])
 }
 const billows=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 v;varying vec3 ws;varying float phase;
      void main(){
        v=uv;ws=instanceMatrix[3].xyz;phase=ws.x*.36;
        vec4 p=viewMatrix*vec4(ws,1.);
        p.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
        gl_Position=projectionMatrix*p;
      }`,fragmentShader:header+`
      varying vec2 v;varying float phase;
      void main(){
         vec3 eye=ws-cameraPosition;
         float fog=texture2D(uField,vec2(v.x*.34+phase+uAge*.004,v.y*.341-uAge*.007)).r;
         float mask=1.-smoothstep(.04,.49,length(v-.5));
         gl_FragColor=vec4(vapor(normalize(eye))*1.49,mask*smoothstep(.03,.94,fog)*.42*smoothstep(10.,104.,length(eye)));
      }`
 }),plumes.length)
 plumes.forEach(([x,y,z,w],i)=>{
   const m=new T.Matrix4().makeScale(w,w>80?w*.22:w*.81,1)
   m.setPosition(x,y,z);billows.setMatrixAt(i,m)
 })
 billows.renderOrder=5;scene.add(billows)
 // Render a reflected view near the waterline, clipping the submerged geometry
 // at an oblique near plane. From the high viewpoints the height field suffices.
 return function reflect(camera,quality){
    const y=camera.position.y
    const amount=quality>0?1-T.MathUtils.smoothstep(y,-93,-48):0
    u.mirrorMix.value=amount
    if(!amount)return
    camera.updateMatrixWorld()
    mirrored.copy(camera,false)
    mirrored.position.y=2*shoreY-y
    camera.getWorldDirection(dir);dir.y*=-1
    mirrored.up.set(0,1,0).applyQuaternion(camera.quaternion);mirrored.up.y*=-1
    mirrored.lookAt(dir.add(mirrored.position))
    mirrored.updateMatrixWorld()
    clip.normal.set(0,1,0);clip.constant=-shoreY
    clip.applyMatrix4(mirrored.matrixWorldInverse)
    plane.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant)
    const m=mirrored.projectionMatrix.elements
    q.set((Math.sign(plane.x)+m[8])/m[0],(Math.sign(plane.y)+m[9])/m[5],-1,(1+m[10])/m[14])
    if(plane.dot(q)<.001){u.mirrorMix.value=0;return}
    plane.multiplyScalar(2/plane.dot(q))
    m[2]=plane.x;m[6]=plane.y;m[10]=plane.z+1;m[14]=plane.w
    proj.multiplyMatrices(mirrored.projectionMatrix,mirrored.matrixWorldInverse)
    sea.visible=false
    renderer.setRenderTarget(reflection);renderer.render(scene,mirrored)
    renderer.setRenderTarget(null)
    sea.visible=true
 }
}
