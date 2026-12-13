import * as T from './three.module.js'
import {outlets} from './cataracts.js'

// All basins share one water surface. Its current attribute maps a quiet
// circular pool into curved channels, accelerating into the actual falls.
const tau=Math.PI*2,{sin,cos}=Math
const limestone=new T.Color(0xa79983),stone=new T.Color(0x686462),shade=new T.Color(0x3d393a)
const brass=new T.Color(0xbc9156),lamp=new T.Color(1.04,.51,.14)
export function millponds(scene){
 const position=[],current=[],index=[]
 function vertex(p,across,along,flow){
   position.push(...p)
   current.push(across,along,flow)
   return current.length/3-1
 }
 function pool(city,lights,x,y,z,r){
    const quad=(mat,...points)=>city.face(...points.map(p=>city.v(...p,mat)))
    const center=vertex([x,y+.86,z],0,0,0)
    for(let j=0;j<=48;j++){
      let a=tau*j/48,b=tau*(j+1)/48
      const pt=(ang,R,h)=>[x+R*cos(ang),y+h,z+R*sin(ang)]
      const k=vertex(pt(a,r+.1,.86),cos(a),sin(a),0)
      if(j)index.push(center,k,k-1)
      if(j===48||sin((a+b)*.5)>.54)continue
      for(const [t,H,d,D,c] of [[-3,1.42,1.3,1.3,stone],[.7,1.58,-.47,-.47,shade],
                                [1.42,1.76,1.3,1.48,limestone],[1.76,1.76,1.48,-.61,j%2?stone:limestone]]){
          quad(c,pt(a,r+d,t),pt(b,r+d,t),pt(b,r+D,H),pt(a,r+D,H))
      }
      if(j%5===0){
        const [X,,Z]=pt(a,r+.49,0)
        city.tower(X,y,Z,6,stone,[[-.5,1.25],[1.8,1.19],[2.05,1.35],[4,.48],[4.8,.05]])
        lights.tower(X,y,Z,6,lamp,[[2.19,1.08],[2.46,1]])
      }
    }
    for(const [X,Y,Z,width] of outlets){
       if(Math.abs(X-x)>23||Math.abs(Z-z)>34)continue
       const end=width*.5
       const depth=Z-z
       const curve=(s,t,extra,h)=>{
         const mid=X+(x-X)*.36*(1-t)*(1-t)
         const w=end*(1+.25*(1-t)*(1-t))
         return [mid+s*(w+extra),Y+h,z+7+(depth-7)*t]
       }
       for(let j=0;j<=8;j++){
         const t=j/8
         const H=-.09+.08*t
         for(const s of [-1,1]){
           const k=vertex(curve(s,t,.15,H),s,t,t)
           if(j&&s===1)index.push(k-3,k-1,k-2,k-2,k-1,k)
           if(j<2)continue
           const p=(d,h)=>curve(s,t,d,h),q=(d,h)=>curve(s,t-.125,d,h)
           const lift=.85*t
           quad(shade,p(.06,-4),q(.06,-4),q(.06,lift-.10625),p(.06,lift))
           quad(stone,p(1.39,-6),q(1.39,-6),q(1.39,lift-.10625),p(1.39,lift))
           quad(j%2?stone:limestone,p(1.44,lift),q(1.44,lift-.10625),q(0,lift-.10625),p(0,lift))
         }
       }
       // A true open barrel vault, with inset soffit and individual voussoirs.
       const rise=1.3+end*.73
       const point=(j,d,v)=>{
         const a=Math.PI*j/14
         return [X+(end+.16+d)*cos(a),Y+1.03+(rise+d)*sin(a),Z+v]
       }
       for(let j=0;j<14;j++){
         for(const [v,V,d,D,c] of [[-3.8,.23,0,0,shade],[-3.8,-2.07,1.18,1.18,j%2?stone:shade],[-2.07,-1.69,1.18,1.18,brass],[-1.69,.23,1.18,1.18,j%2?limestone:stone],
            [-3.8,-3.8,0,1.18,j%2?stone:limestone],[.23,.23,0,1.18,j%3?limestone:stone],[.28,.28,.17,.36,brass]]){
           quad(c,point(j,d,v),point(j+1,d,v),point(j+1,D,V),point(j,D,V))
         }
       }
       for(const s of [-1,1]){
         const foot=X+s*(end+1.04)
         city.box(foot,Y-8,Z-1.7,1.82,9.22,4.84,stone)
         city.box(foot,Y+.71,Z-1.7,2.38,.54,5.23,limestone)
         city.tower(foot,Y,Z-.37,6,stone,[[-7,1.48],[1.4,1.12],[2.1,1.28],[rise+.91,.74],[rise+2.96,.06]])
         lights.tower(foot,Y,Z-.37,6,lamp,[[1.59,1.19],[1.87,1.29]])
       }
       city.box(X,Y+rise+.93,Z+.06,1.26,1.71,1.16,brass)
    }
 }
 function finish(){
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute(position,3))
   geometry.setAttribute('current',new T.Float32BufferAttribute(current,3))
   geometry.setIndex(index)
   const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
   mat.customProgramCacheKey=()=>'spillway'
   // The common atmospheric pass supplies world position, time and sky.
   mat.onBeforeCompile=shader=>{
      shader.vertexShader='attribute vec3 current; varying vec3 vFlow;\n'+
        shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFlow=current;')
      shader.fragmentShader='varying vec3 vFlow;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        float drift=vFlow.z;
        vec2 p=vWs.xz;
        vec2 n=texture2D(uField,p*vec2(.009,.015)+uAge*vec2(.003,-.014)).rg;
        vec2 e=texture2D(uField,p*vec2(.029,.052)+vec2(.012*n.x,-uAge*(.041+drift*.026))).gr;
        float wave=sin(length(vFlow.xy)*34.-uAge*1.93+n.y*8.);
        vec3 normal=normalize(vec3((n.x+e.y-1.)*.56,1.,(n.y+e.x-1.)*.73+.058*wave));
        vec3 ray=reflect(normalize(vWs-cameraPosition),normal);
        vec3 sky=mix(vec3(.028,.071,.087),vec3(.14,.24,.29),smoothstep(-.03,.68,ray.y));
        sky+=vec3(.73,.39,.15)*pow(max(0.,dot(ray,uSun)),12.);
        float sparkle=smoothstep(.66,.8,.49*n.g+.51*e.g+.101*wave);
        sky+=vec3(.47,.4,.31)*sparkle;
        float foam=smoothstep(.18,1.,drift)*smoothstep(.31,.76,n.r*.56+e.g*.44+.18*abs(vFlow.x));
        foam*=.53+.44*smoothstep(.31,.68,e.r)+.13*wave;
        sky=mix(sky,vec3(.38,.53,.61),foam*.9);
        diffuseColor.rgb=sky*mix(vec3(1.),vec3(.24,.41,.63),uMoon);
      `)
   }
   const water=new T.Mesh(geometry,mat)
   water.userData.distant=true
   water.name='Millponds and sluices'
   scene.add(water)
 }
 return {pool,finish}
}
