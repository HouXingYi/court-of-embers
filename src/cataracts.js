import * as T from './three.module.js'

// Coordinates of each sluice, its width and the horizontal throw to sea level.
// The fall coordinate is elapsed flight time. Its square gives the vertical
// distance, so foam accelerates instead of sliding down a constant-speed UV.
export const outlets=[
 [-45,21,-62.8,8.65,39], [42,21,-62.3,8.36,39.6], [53,22,-69,2.6,35],
 [298,22,-230,13.1,66], [318,22,-231,5.4,55], [279,22,-233,4.2,51],
 [546,62,-177,15.7,71], [563,62,-181,8,65], [528,62,-182,5.4,58],
 [-454,44,-347,14.1,62], [-469,44,-350,6,53], [-286,34,3,5,45]
]

// Samples the same ballistic curve as the shader. Sound is strongest in
// the splash zone, with a quieter rushing sound at the lip.
export function distanceToFalls(p){
   let nearest=1e6
   for(const [x,y,z,,reach] of outlets){
      const f=Math.sqrt(T.MathUtils.clamp((y-p.y)/(y+109),0,1))
      const dx=p.x-x,dz=p.z-z-reach*f,dy=p.y-y+(y+109)*f*f
      nearest=Math.min(nearest,(dx*dx+dy*dy+dz*dz)*(1.4-.7*f))
   }
   return Math.sqrt(nearest)
}

const attributes=`
 attribute vec4 source,course;
 uniform float uAge;
 varying vec3 ws;
 vec3 flight(float f,float x,float random){
    float g=f*f, spread=1.+g*(.57+course.z);
    float dx=sin(3.*f+course.y)*g*1.7;
    float dz=course.x*f-(.3+.05*source.w)*x*x;
    return source.xyz+vec3(.5*source.w*x*spread+dx,-course.w*g,dz+random*(.35+g*2.9));
 }
`
const optics=`
 vec3 waterLight(vec3 c){
    vec3 eye=ws-cameraPosition;
    vec3 ray=normalize(eye);
    float d=length(eye);
    c*=mix(vec3(.97,.995,1.),vec3(.27,.46,.75),uMoon);
    return mix(c,vapor(ray),1.-exp(-.00156*d));
 }
`

// Static instancing data, no per-frame JS particle updates.
export function addCataracts(scene,uniforms,header,seaY){
 let seed=1709
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function layer(name,grid,n,order,vertexShader,fragmentShader){
    const geo=new T.InstancedBufferGeometry().copy(grid)
    const source=[],course=[],grain=[]
    for(const [x,y,z,w,length] of outlets){
      const phase=rand()*23
      for(let i=0;i<n;i++){
        source.push(x,y,z,w)
        course.push(length,phase,.28,y-seaY)
        grain.push(i,rand(),rand(),rand())
      }
    }
    for(const [key,data] of Object.entries({source,course,grain})){
      geo.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(data),4))
    }
    geo.instanceCount=source.length/4
    const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
      forceSinglePass:true,
      vertexShader:attributes+'attribute vec4 grain;\n'+vertexShader,
      fragmentShader:header+optics+fragmentShader})
    const mesh=new T.Mesh(geo,mat)
    mesh.name=name;mesh.frustumCulled=false;mesh.renderOrder=order
    scene.add(mesh)
    return mesh
 }

 // Two corrugated curtains of different depths and a detached ribbon at
 // either edge. Water breaks into separate ropes away from the lip.
 layer('Cataracts · falling water',new T.PlaneGeometry(1,1,22,58),4,1,`
    varying vec4 flow;varying vec3 shape;
    void main(){
       float id=grain.x;
       float f=uv.y;
       float x=2.*uv.x-1.;
       float side=step(1.5,id);
       float bank=id<2.5?-1.:1.;
       float t=f*sqrt(course.w/4.905);
       float lag=t-uAge;
       float lane=mix(x,x*.24+bank*(.73+.28*f),side);
       float phase=course.y+id*1.75;
       float pulse=sin(lag*6.4+lane*4.+phase)*.59+sin(lag*12.7+lane*13.+phase)*.32;
       float fold=sin(lane*11.+phase)*.6+sin(lane*23.+lag*3.7)*.32;
       float relief=.63*fold+id*.64-.71+pulse*.69;
       ws=flight(f,lane,relief);
       ws.x+=f*(.4+.035*source.w)*(.58*pulse+sin(lag*3.5+phase)*.67);
       ws.y+=pulse*.135*(1.-f);
       ws.z+=f*(.25+.045*source.w)*sin(lag*7.3+lane*3.+phase);
       flow=vec4(lane*source.w*.5,lag,phase,f);
       shape=vec3(x,id,fold);
       gl_Position=projectionMatrix*viewMatrix*vec4(ws,1.);
    }`,`
    varying vec4 flow;varying vec3 shape;
    void main(){
       float f=flow.w,lag=flow.y,seed=flow.z;
       float x=flow.x;
       // Large bright rolls, their foam and fine entrained streaks share a
       // launch time. The smaller patterns shear apart progressively.
       vec2 q=vec2(x*.008+seed,lag*.049+seed*.71);
       float rolls=texture2D(uField,q).r;
       float eddy=texture2D(uField,q*vec2(2.3,1.73)+vec2(.07,-.11)).g;
       float dx=(rolls-.5)*.017+(eddy-.5)*.007;
       vec2 w=vec2(x*.047+seed+dx,lag*.108+(eddy-.5)*.017);
       vec2 threads=texture2D(uField,w).rg;
       float lace=texture2D(uField,w*vec2(2.57,2.03)+vec2(.134,dx)).g;
       float surge=texture2D(uField,vec2(x*.004+.047*shape.y+seed,lag*.032+seed*.38)).g;
       float wet=rolls*.81+eddy*.43+threads.x*.42+lace*.22+surge*.67-.835;
       float froth=smoothstep(.34,.81,wet+shape.z*.067);
       float strand=smoothstep(.46,.84,threads.g*.56+lace*.44);
       float effervescence=smoothstep(.0,.47,f);
       float edge=1.-smoothstep(.52,1.02,abs(shape.x)+(eddy-.49)*.45);
       float breakup=smoothstep(.04,.6,wet+.06+(.45-f)*.24);
       float mask=edge*mix(.99,breakup,.42+.54*effervescence);
       float shell=step(.5,shape.y);
       mask*=mix(.92,.49,shell);
       if(shape.y>1.5)mask*=smoothstep(.25,.61,wet)*.87;
       vec3 deep=vec3(.031,.092,.124);
       vec3 water=mix(deep,vec3(.109,.213,.263),.5+.42*shape.z);
       vec3 foam=mix(vec3(.23,.33,.39),vec3(.76,.81,.795),froth);
       vec3 c=mix(water,foam,froth*(.64+.31*effervescence));
       c+=vec3(.205,.232,.25)*strand*(.73+froth);
       c+=vec3(.146,.095,.038)*pow(threads.g,4.)*(1.-f);
       c*=(.58+.42*smoothstep(.0,.18,f))*(.82+.25*rolls+.12*(lace-.5));
       gl_FragColor=vec4(waterLight(c),mask);
    }`)

 // Individual plumes of whitewater peel off and carry their momentum down
 // the face. Short streaks follow the projected velocity, even when seen
 // from the aqueduct or in the sea reflection.
 layer('Cataracts · streamers',new T.PlaneGeometry(1,1),270,2,`
    varying vec3 spray;
    void main(){
       float life=sqrt(course.w/4.905)*(.967+.128*grain.z);
       float f=fract(uAge/life+grain.w);
       float x=2.*grain.y-1.;
       float coarse=step(.77,grain.z);
       float k=sin(grain.x*49.57+course.y);
       ws=flight(f,x,k*.78+.85);
       ws.x+=f*f*x*(1.8+3.2*grain.z)+f*sin(grain.x+f*5.)*.82;
       ws.z+=f*f*(1.4+3.5*k);
       vec4 p=viewMatrix*vec4(ws,1.);
       vec2 vel=(mat3(viewMatrix)*vec3(.7*x,-2.*course.w*f,course.x)).xy;
       vec2 axis=normalize(vel+vec2(0.,.0001));
       float size=.045+.104*grain.w+.23*coarse;
       float far=smoothstep(32.,300.,-p.z);
       size+=far*.21;
       p.xy+=vec2(axis.y,-axis.x)*position.x*size+axis*position.y*size*(2.5+f*5.6);
       spray=vec3(uv,smoothstep(.04,.27,f)*(1.-far*.73)*(.62-.19*coarse));
       gl_Position=projectionMatrix*p;
    }`,`
    varying vec3 spray;
    void main(){
       float a=1.-smoothstep(.02,.5,length(spray.xy-.5));
       gl_FragColor=vec4(waterLight(vec3(.69,.78,.81)),spray.z*a);
    }`)

 // A radial travelling foam field follows each impact. The skirt extends
 // over the water plane but is depth-tested against the shoreline.
 layer('Cataracts · breakers',new T.PlaneGeometry(1,1,36,32),1,1,`
    varying vec3 foamUv;
    void main(){
       float width=source.w;
       ws=flight(1.,0.,0.);
       ws.xz+=position.xy*vec2(36.+width*2.17,32.+width);
       float r=length(position.xy)*2.;
       float bumps=sin(2.67*ws.x+uAge*.89)*cos(3.4*ws.z+uAge*2.15);
       float wave=sin(30.*r-3.7*uAge+bumps*.8);
       ws.y+=.055+(1.-smoothstep(.04,.94,r))*(.67+.31*wave+.26*bumps);
       foamUv=vec3(uv*2.-1.,course.y);
       gl_Position=projectionMatrix*viewMatrix*vec4(ws,1.);
    }`,`
    varying vec3 foamUv;
    void main(){
       vec2 p=foamUv.xy;
       float d=length(p);
       vec2 drift=p/max(d,.05);
       // Two flow maps reset half a cycle apart so the distortion stays
       // bounded when the tour has been running for hours.
       float t=fract(uAge*.34+foamUv.z);
       float t2=fract(t+.5);
       vec2 v=ws.xz*.017;
       float grain=texture2D(uField,v*.37-vec2(uAge*.003,.021)).r;
       float curls=mix(texture2D(uField,v-drift*(t-.5)*.16).r,
                       texture2D(uField,v-drift*(t2-.5)*.16).g,abs(t*2.-1.));
       float lace=texture2D(uField,ws.xz*.115+vec2(uAge*.031,.034)).g;
       float r=d+.29*(curls-.5)+.51*(grain-.5)+.135*(lace-.5);
       float crest=pow(.5+.5*cos(28.*r-uAge*3.7+foamUv.z),3.);
       float boil=1.-smoothstep(.0,.62,r);
       float foam=smoothstep(.44,.81,.46*curls+.44*lace+.28*boil+.22*crest);
       vec3 c=mix(vec3(.019,.105,.123),vec3(.55,.711,.732),foam);
       gl_FragColor=vec4(waterLight(c),(1.-smoothstep(.21,.99,r))*(.38*boil+.77*foam));
    }`)

 layer('Cataracts · rebound',new T.PlaneGeometry(1,1),196,3,`
    varying vec3 jet;varying vec2 jetNoise;
    void main(){
       float age=fract(uAge/(.84+1.06*grain.w)+grain.z);
       float theta=grain.y*6.283185;
       float range=(2.+age*(6.+10.*grain.w));
       ws=flight(1.,sin(grain.x*13.)*.73,0.);
       ws.xz+=vec2(sin(theta),cos(theta))*range;
       ws.y+=.5+4.*age*(1.-age)*(1.+grain.w*5.7);
       vec4 p=viewMatrix*vec4(ws,1.);
       float s=.08+grain.z*1.68;
       p.xy+=position.xy*vec2(s,s*1.9);
       jet=vec3(uv,.97*pow(1.-age,.94));
       jetNoise=vec2(grain.w,grain.y+age*.023);
       gl_Position=projectionMatrix*p;
    }`,`
    varying vec3 jet;varying vec2 jetNoise;
    void main(){
       float spray=texture2D(uField,jetNoise+jet.xy*.046).g;
       float grain=smoothstep(.23,.73,spray);
       gl_FragColor=vec4(waterLight(vec3(.62,.75,.78)),jet.z*grain*(1.-smoothstep(.12,.49,length(jet.xy-.5)+.28*(spray-.48))));
    }`)

 layer('Cataracts · drifting spindrift',new T.PlaneGeometry(1,1),21,4,`
    varying vec4 steam;
    void main(){
       float phase=fract(grain.y+uAge/(2.4+5.2*grain.z));
       float direction=6.283185*grain.w;
       float radius=(.13+phase)*(.42+grain.w)*13.;
       ws=flight(1.,sin(grain.x*31.3)*.61,0.);
       ws.xz+=vec2(sin(direction),cos(direction))*radius;
       ws.x-=phase*phase*7.;
       ws.y+=phase*(10.+grain.z*22.);
       vec4 p=viewMatrix*vec4(ws,1.);
       p.xy+=position.xy*(10.+phase*24.+grain.z*5.);
       steam=vec4(uv,course.y+grain.w,phase);
       gl_Position=projectionMatrix*p;
    }`,`
    varying vec4 steam;
    void main(){
       vec2 p=steam.xy-.5;
       float a=sin(steam.w*3.14159);
       vec2 q=p*.213+steam.z-vec2(-.017,.029)*steam.w;
       float n=texture2D(uField,q).r;
       float w=texture2D(uField,q*3.9).g;
       float density=smoothstep(.21,.81,n*.62+w*.38);
       float edge=1.-smoothstep(.05,.5,length(p)+.21*(n-.5));
       gl_FragColor=vec4(waterLight(vec3(.44,.556,.587)),density*edge*a*.39*smoothstep(2.,19.,distance(ws,cameraPosition)));
    }`)
}
