import * as T from './three.module.js'
// Linear HDR pipeline with a small separable bloom, contact occlusion and film response.
export function makeLens(renderer){
 const type=renderer.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType
 const frame=new T.WebGLRenderTarget(8,8,{type,depthTexture:new T.DepthTexture(8,8)})
 const small=()=>new T.WebGLRenderTarget(8,8,{type,depthBuffer:false})
 const ping=small(),pong=small()
 const full=new T.PlaneGeometry(2,2), ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={focus:{value:0},moving:{value:0},iris:{value:0},exposure:{value:1},sunUv:{value:new T.Vector2()},shine:{value:0},tex:{value:frame.texture},bloom:{value:ping.texture},depth:{value:frame.depthTexture},stepSize:{value:new T.Vector2()},res:{value:new T.Vector2()},clipPlanes:{value:new T.Vector2()},quality:{value:1}}
 function pass(frag){
   const mat=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 v; uniform sampler2D tex,bloom,depth; uniform vec2 stepSize,res,clipPlanes; uniform vec2 sunUv; uniform float quality,shine,exposure,focus,iris,moving;\n'+frag})
   let m=new T.Mesh(full,mat);m.frustumCulled=false;return m
 }
 const blur=pass(`
   void main(){
     vec3 sum=vec3(0.);
     for(int i=-5;i<=5;i++){
       vec3 c=texture2D(tex,v+float(i)*stepSize).rgb;
       if(stepSize.x>0.){
         // Ease into bloom in luminance space so dim amber and pale silver
         // panes retain their hue. Limit how far bright embers bleed.
         float y=dot(c,vec3(.32,.56,.12));
         float knee=max(0.,y-.29);
         c*=knee*knee/((.27+knee)*max(.001,y)*(1.+.061*knee));
       }
       sum+=c*exp(-float(i*i)*.09);
     }
     gl_FragColor=vec4(sum*.172,1.);
   }`)
 const grade=pass(`
    float z(vec2 p){float a=texture2D(depth,p).r;return clipPlanes.x/(1.-a*(1.-clipPlanes.x/clipPlanes.y));}
    vec3 sampleColor(vec2 p){return texture2D(tex,p).rgb;}
    void main(){
       vec3 col=sampleColor(v);
       vec2 px=1./res;
       float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
       float center=z(v);
       // Aperture samples on a golden-angle disk. Keep foreground armour
       // out of distant highlights to avoid dark fringes around the helm.
       if(quality>.5 && focus>0. && iris>0.){
          float r=iris*min(12.,res.y*.009)*smoothstep(.13,1.,abs(1.-focus/center));
          if(r>.35){
             vec2 dir=vec2(0.,1.);
             float weight=1.;
             int count=moving>.5?(quality>1.5?16:10):(quality>1.5?32:18);
             for(int j=0;j<count;j++){
                float radius=sqrt((float(j)+.75)/float(count));
                vec2 at=v+dir*px*radius*r;
                float d=z(at);
                float k=center>focus?smoothstep(focus*1.09,focus*1.43,d):1.-smoothstep(center,focus,d);
                col+=k*sampleColor(at);
                weight+=k;
                dir=mat2(-.737369,-.67549,.67549,-.737369)*dir;
             }
             col/=weight;
          }
       }
       // In motion avoid multisampled full HDR buffers. Soften only steep
       // subpixel edges, keeping relief on the armour and broad areas intact.
       if(moving>.5&&quality>.5&&focus==0.){
          vec3 h=.5*(sampleColor(v+vec2(px.x,0.))+sampleColor(v-vec2(px.x,0.)));
          vec3 k=.5*(sampleColor(v+vec2(0.,px.y))+sampleColor(v-vec2(0.,px.y)));
          vec3 l=vec3(.28,.58,.14);
          float dx=abs(dot(h-col,l)),dy=abs(dot(k-col,l));
          float amount=smoothstep(.19,.88,(dx+dy)/(.055+dot(l,col)));
          col=mix(col,mix(h,k,dx/(dx+dy+.0001)),amount*.39);
       }
       if(quality>.5&&center<110.){
         float ao=0.;
         float a=noise*6.283;
         vec2 dir=vec2(cos(a),sin(a));
         float radius=clamp(.045*res.y/(.4+center*.095),3.,36.);
         for(int i=0;i<6;i++){
            vec2 offset=dir*px*(1.2+radius*(float(i)+noise)/6.);
            float v1=center-z(v+offset),v2=center-z(v-offset);
            float inv=1./(.14+.024*center);
            ao+=clamp((v1+v2)*inv*2.-.06,0.,1.)/(1.+(abs(v1)+abs(v2))*inv*.44);
            dir=mat2(-.737,.676,-.676,-.737)*dir;
         }
         // Bright spray and mist are blended in front of the opaque depth
         // buffer. Suppress distant wall creases bleeding across them.
         float veil=smoothstep(18.,48.,center)*smoothstep(.076,.24,min(col.g,col.b));
         col*=max(.44,1.-.091*ao*(1.-veil));
       }
       col+=texture2D(bloom,v).rgb*.39;
       // Soft shafts from the corona, occluded by the towers and moving pennants.
       if(quality>.5&&shine>.0){
          vec2 along=sunUv-v;
          float sum=0.;
          for(int i=0;i<15;i++){
             float f=(float(i)+noise)/15.;
             vec2 p=v+along*f*.83;
             vec3 source=texture2D(bloom,p).rgb;
             sum+=clamp(dot(source,vec3(.56,.31,.13)),0.,.54)*(1.-.56*f);
          }
          col+=vec3(.97,.68,.37)*sum*shine*.017*smoothstep(.7,16.,center);
       }
       vec2 q=v-.5;
       col*=exposure*.865*(1.-.77*dot(q,q));
       col+=.006*exp(-col*17.);
       // Retain mid-tone relief on iron and masonry near the bright sky.
       float luma=dot(col,vec3(.26,.62,.12));
       col*=1.+.054*exp(-luma*4.)-.073*smoothstep(.55,2.1,luma);
       col=clamp((col*(2.51*col+.03))/(col*(2.43*col+.59)+.14),0.,1.);
       col=pow(col,vec3(.455));
       col=col*vec3(1.027,1.,.965)+vec3(.008,.014,.024);
       col+=.018*(noise-.5);
       gl_FragColor=vec4(col,1.);
    }`)
 function draw(obj,dst,src,x,y){
   u.tex.value=src.texture;u.stepSize.value.set(x,y)
   renderer.setRenderTarget(dst);renderer.render(obj,ortho)
 }
 return {setExposure(v){u.exposure.value=2**v},resize(w,h,q,moving){
   renderer.setSize(w,h,false)
   u.moving.value=+moving
   const samples=moving?0:q===2?4:q===1?2:0
   if(frame.samples!==samples){frame.dispose();frame.samples=samples}
   frame.setSize(w,h)
   const a=Math.ceil(w/4),b=Math.ceil(h/4)
   ping.setSize(a,b);pong.setSize(a,b);u.res.value.set(w,h);u.quality.value=q
 },render(scene,camera,sun,moon){
   camera.updateMatrixWorld()
   const screen=sun.clone().add(camera.position).project(camera)
   u.sunUv.value.set(.5+.5*screen.x,.5+.5*screen.y)
   u.shine.value=screen.z<1?(1.-moon)*(1.-T.MathUtils.smoothstep(Math.max(Math.abs(screen.x),Math.abs(screen.y)),.68,1.)):0
   u.focus.value=camera.userData.focus||0;u.iris.value=camera.userData.iris||0
   u.clipPlanes.value.set(camera.near,camera.far)
   renderer.setRenderTarget(frame);renderer.render(scene,camera)
   draw(blur,pong,frame,1/ping.width,0)
   draw(blur,ping,pong,0,1/ping.height)
   draw(grade,null,frame,0,0)
 }}
}
