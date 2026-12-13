import * as T from './three.module.js'

// The broken observatory. Its three rings turn on independent, tilted axes.
export function createOrrery(scene){
 const tau=2*Math.PI,{cos,sin}=Math
 const summit=new T.Group()
 scene.add(summit)
 summit.position.set(-291,41,-36)
 summit.scale.setScalar(2.08)
 
 const base=new T.MeshStandardMaterial({color:0x56515a,roughness:.86,flatShading:true})
 const bronze=new T.MeshStandardMaterial({color:0x957044,roughness:.52,metalness:.36})
 const gilt=new T.MeshStandardMaterial({color:0xffbe5e,roughness:.38,metalness:.29,emissive:0x492501})
 const hot=new T.MeshBasicMaterial({color:new T.Color(3.5,1.38,.33)})
 const iron=new T.MeshStandardMaterial({color:0x302c32,metalness:.42,roughness:.55,flatShading:true})
 const marble=new T.MeshStandardMaterial({color:0xaba08a,roughness:.74})
 function mesh(parent,g,mat,x=0,y=0,z=0){
   let m=new T.Mesh(g,mat)
   parent.add(m);m.position.set(x,y,z);return m
 }
 function batch(parent,g,mat,n,layout){
    const m=new T.InstancedMesh(g,mat,n)
    for(let i=0;i<n;i++){
      const o=new T.Object3D()
      layout(o,i,tau*i/n)
      o.updateMatrix()
      m.setMatrixAt(i,o.matrix)
    }
    parent.add(m)
    return m
 }
 const cylinder=(y,r,b,h,n,mat)=>mesh(summit,new T.CylinderGeometry(r,b,h,n),mat,0,y,0)
 const ring=(parent,r,t,m)=>mesh(parent,new T.TorusGeometry(r,t,7,96),m)
 cylinder(-43,13,19,80,13,base)
 batch(summit,new T.DodecahedronGeometry(1,0),base,90,(o,i,a)=>{
    const r=14+cos(i*28)*2
    o.position.set(r*cos(a),-25+sin(i*751)*6,r*sin(a))
    o.scale.set(2+cos(i)*1.4,18+sin(i*5.1)*5.4,2.7)
    o.rotation.set(cos(i)*.1,i*3,sin(i)*.12)
 })
 for(const [y,r,b,h,m] of [[-4.8,17,13,3,iron],[-3,18.2,17,.8,bronze],[-2,18,18,1.2,base],[-1.1,19,18,.65,marble],[-.5,19,19,.68,base],[.1,15,16,.7,iron],[.6,14,14,.5,marble],[1.05,13,13,.4,base],[1.46,8,10,.6,bronze],[2.3,6,8,1.25,iron],[3,5,6,.45,gilt],[4,4,5,1.8,base]])cylinder(y,r,b,h,32,m)
 for(let r of [4.5,7.2,10.5,11,12.7,17.1]){
   const edge=ring(summit,r,.068,r===11?hot:gilt);edge.rotation.x=Math.PI/2
   edge.position.y=r<5?4.03:r<8?2.31:r<13?1.25:-.14
 }
 const columns=16
 function pillars(o,i,a,y){
    o.position.set(16.8*cos(a),y,16.8*sin(a))
    o.rotation.y=-a
 }
 function rise(i){return (i===3||i===4||i===2)?2.3:i%3===1?9:18}
 for(const [y,r,h,mat] of [[.35,2,.95,base],[1,1.78,.48,marble],[1.3,1.48,.3,bronze],[1.54,1.29,.19,gilt],[2.31,1.22,.24,iron]]){
   batch(summit,new T.CylinderGeometry(r*.94,r,h,10),mat,columns,(o,i,a)=>pillars(o,i,a,y))
 }
 batch(summit,new T.CylinderGeometry(.85,1.07,1,12),base,columns,(o,i,a)=>{
   pillars(o,i,a,1.55+rise(i)/2);o.scale.y=rise(i)
 })
 batch(summit,new T.CylinderGeometry(.12,.15,1,5),marble,columns*10,(o,i)=>{
   const j=Math.floor(i/10),a=tau*j/columns,k=tau*i/10
   pillars(o,j,a,1.55+rise(j)/2);o.scale.y=rise(j)
   o.position.x+=.925*cos(k);o.position.z+=.925*sin(k)
 })
 for(const [r,t,h,mat] of [[1.2,.32,1.6,gilt],[1.6,.84,2.13,base],[1.7,.21,2.65,marble],[1.43,1.11,3.29,iron]]){
   batch(summit,new T.CylinderGeometry(r,r*.87,t,10),mat,columns,(o,i,a)=>pillars(o,i,a,rise(i)+h))
 }
 // Segmented arcades deliberately stop where columns have fallen.
 for(let i=0;i<columns;i++){
   if(rise(i)<16||rise((i+1)%columns)<16)continue
   let a=(i+.5)*tau/columns
   const arch=mesh(summit,new T.TorusGeometry(3.29,.62,6,14,Math.PI),base,16.48*cos(a),18.8,16.48*sin(a))
   arch.rotation.y=-a+Math.PI/2
 }
 const instrument=new T.Group();summit.add(instrument);instrument.position.y=29
 const axes=[]
 for(let i=0;i<3;i++){
    const g=new T.Group();instrument.add(g);axes.push(g)
    const r=14-i*3.23
    ring(g,r,.34,iron)
    for(let d of [-.34,.34])ring(g,r+d,.09,gilt)
    ring(g,r-.58,.033,hot)
    batch(g,new T.BoxGeometry(.105,1,.18),bronze,144,(o,j,a)=>{
       o.position.set(r*cos(a),r*sin(a),.33)
       o.rotation.z=a-Math.PI/2
       o.scale.y=j%6?.42:1.52
    })
    batch(g,new T.OctahedronGeometry(.58),gilt,12,(o,j,a)=>{
       o.position.set((r+.53)*cos(a),(r+.53)*sin(a),0)
       o.rotation.z=a-Math.PI/2
       o.scale.y=j%3?2:4
    })
    batch(g,new T.OctahedronGeometry(.19),hot,24,(o,j,a)=>{
       o.position.set(r*cos(a),r*sin(a),.48)
    })
 }
 const core=mesh(instrument,new T.IcosahedronGeometry(3.55,1),iron)
 core.scale.y=1.59
 const cage=mesh(instrument,new T.OctahedronGeometry(4.03),new T.MeshBasicMaterial({wireframe:true,color:0xffcf6c}))
 cage.scale.y=1.81
 for(let i=0;i<2;i++){
   let hoop=ring(instrument,4.91,.103,i?hot:bronze)
   hoop.rotation.x=1.15+i*.92
 }
 const light=new T.Mesh(new T.PlaneGeometry(32,32),new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 v;void main(){v=uv-.5;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*2.08;p.z+=10.;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec2 v;void main(){
      float a=exp(-11.*length(v))+exp(-55.*abs(v.y)-7.*abs(v.x))*.4;
      gl_FragColor=vec4(vec3(1.,.41,.065),a*.89);
    }`
 }))
 instrument.add(light)
 const debris=batch(instrument,new T.DodecahedronGeometry(1,0),base,87,(o,i,a)=>{
    const r=20+sin(i*7.32)*4
    o.position.set(r*cos(a),sin(i*12.74)*14,r*sin(a))
    o.rotation.set(i*17,i*3,7*i)
    o.scale.setScalar(.1+Math.pow(.5+.5*sin(i*3.4),6)*1.1)
 })
 const pole=mesh(summit,new T.CylinderGeometry(.029,.145,52,8),hot,0,29,0)
 return time=>{
    axes.forEach((g,i)=>g.rotation.set(.28+i*.86+sin(time*.11)*.21,.56+i*.83+time*(i===1?-.15:.09),time*.127*(1+i)))
    core.rotation.y=cage.rotation.y=-time*.27
    instrument.position.y=29+sin(time*.54)*.7
    debris.rotation.y=time*.043
    pole.scale.y=.88+sin(time*.54)*.08
 }
}
