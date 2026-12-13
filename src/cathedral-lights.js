import * as T from './three.module.js'

// A shared, mipmapped sheet keeps all the stained glass in one draw call.
// Insets prevent light from bleeding through the gutters on distant towers.
const tile=256, gutter=8, columns=8, rows=4
const ink='#17151c',lead='#2d292b',gilt='#876d4a'
const sun=['#421d20','#95422a','#e87c38','#ffb857','#ffe49c']
const ruby=['#441728','#8c2121','#bd4b25','#f89344','#ffd587']
const moon=['#172331','#273a55','#3e6378','#6997a1','#bad5cf']
const frost=['#192333','#2b414f','#4c708b','#7e9fac','#d1dde0']
const dusk=['#191720','#2f2630','#503835','#775240','#bf8862']
const tau=Math.PI*2

function leadedGlass(){
  // Headless geometry tests do not create a renderer or a canvas.
  if(typeof document==='undefined')return null
  const atlas=document.createElement('canvas')
  atlas.width=columns*tile
  atlas.height=rows*tile*2
  const c=atlas.getContext('2d')
  let seed=918703
  const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
  const fill=(colour,x,y,w,h)=>{
    c.fillStyle=colour;c.fillRect(x,y,w,h)
  }
  const stroke=(colour,width)=>{
    c.strokeStyle=colour;c.lineWidth=width;c.stroke()
  }
  const paint=(colour)=>{
    c.fillStyle=colour;c.fill()
  }
  const line=(x,y,X,Y,col,w)=>{
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);stroke(col,w)
  }
  const circle=(x,y,r,bg,col,w)=>{
    c.beginPath();c.arc(x,y,r,0,tau)
    if(bg)paint(bg)
    if(col)stroke(col,w)
  }
  function arch(x,y,w,h){
    c.beginPath()
    c.moveTo(x-w*.5,y+h);c.lineTo(x-w*.5,y+w*.76)
    c.quadraticCurveTo(x-w*.5,y+w*.315,x,y)
    c.quadraticCurveTo(x+w*.5,y+w*.315,x+w*.5,y+w*.76)
    c.lineTo(x+w*.5,y+h);c.closePath()
  }
  function rosette(x,y,r,n,p,alt,scale=1){
    c.save();c.translate(x,y);c.scale(1,scale)
    circle(0,0,r,ink,gilt,r*.056)
    circle(0,0,r*.912,null,p[2],r*.028)
    circle(0,0,r*.77,null,lead,r*.054)
    for(let j=0;j<n;j++){
      c.rotate(tau/n)
      const pal=(j%3===1||n===4&&j%2===1)?alt:p
      const w=.31*r*6/n
      c.beginPath();c.moveTo(0,-.086*r)
      c.bezierCurveTo(-w,-.37*r,-w,-.65*r,0,-.854*r)
      c.bezierCurveTo(w,-.65*r,w,-.37*r,0,-.086*r)
      paint(pal[j%3===2?2:3]);stroke(ink,.042*r)
      circle(0,-r*.57,w*.516,pal[4],lead,w*.137)
      line(0,-r*.18,0,-r*.39,pal[1],.04*r)
      c.save();c.rotate(tau/n*.5)
      circle(0,-r*.79,w*.292,pal[2])
      c.restore()
    }
    circle(0,0,r*.23,p[1],lead,.071*r)
    circle(0,0,r*.143,p[4],gilt,.036*r)
    c.restore()
  }
  // Glass is mixed pane by pane. A lit interior has warm pools at the sill
  // and shadow under its vault. Moonlit panes are brightest at the apex.
  function opening(x,y,w,h,p,peak,brightness=1,crown=true){
    c.save()
    arch(x,y,w,h);paint(p[0]);c.clip()
    const D=w*.36
    for(let j=-1;j<h/D+2;j++){
      for(let i=-2;i<=2;i++){
        const X=x+(i*2+(j&1))*D,Y=y+j*D
        const q=Math.abs((Y-y)/h-peak)
        const l=brightness*(.29+.71*Math.exp(-q*q*9))
        const a=Math.min(4,Math.max(0,Math.floor(4.6*l+rng()*1.32-.69)))
        c.beginPath();c.moveTo(X-D,Y);c.lineTo(X,Y+D);c.lineTo(X+D,Y);c.lineTo(X,Y-D);c.closePath()
        paint(p[a]);stroke('#201d24',Math.max(2,D*.116))
        if(rng()<.38)circle(X,Y,D*.147,p[4])
      }
    }
    const glow=c.createRadialGradient(x,y+peak*h,0,x,y+peak*h,.34*h)
    glow.addColorStop(0,p[4]+'91');glow.addColorStop(1,p[4]+'00')
    fill(glow,x-w,y,2*w,h)
    if(crown && w>35){
      const top=y+w*.73
      for(const s of [-1,1]){
        circle(x+s*w*.211,top,w*.184,null,lead,.059*w)
      }
      circle(x,top-w*.231,w*.2,p[2],ink,.046*w)
      circle(x,top-w*.231,w*.09,p[4])
    }
    const bars=Math.max(1,Math.round(h/(w*1.22)))
    for(let i=1;i<bars;i++){
      const Y=y+h*i/bars
      line(x-w*.5,Y,x+w*.5,Y,ink,Math.max(5,w*.079))
    }
    c.restore()
    arch(x,y,w,h);stroke(lead,8);stroke('#665144',2)
  }
  function shade(x,y,w,h){
    const gradient=c.createLinearGradient(x-w*.5,y,x+w*.5,y+h)
    gradient.addColorStop(0,'#00000eb5');gradient.addColorStop(.38,'#14122000');gradient.addColorStop(1,'#0a07036b')
    fill(gradient,x-w*.5,y,w,h)
  }
  function grille(x,y,w,h,n){
    for(let i=0;i<n;i++){
      fill('#18161b',x-w/2,y+i*h/n,w,h/n*.86)
      line(x-w/2,y+i*h/n,x+w/2,y+i*h/n,'#413533',3)
    }
  }
  function taper(x,y,h){
    fill('#7b5a38',x-2,y,4,h)
    circle(x,y,4,'#ffef91')
    c.beginPath();c.moveTo(x-5,y)
    c.quadraticCurveTo(x,y-h*.6,x+5,y)
    paint('#ffe39d')
    const g=c.createRadialGradient(x,y,1,x,y,h*.86)
    g.addColorStop(0,'#ffeb9188');g.addColorStop(.4,'#ef812b58');g.addColorStop(1,'#ca371300')
    fill(g,x-h,y-h,h*2,h*2)
  }
  fill(ink,0,0,atlas.width,atlas.height)
  for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const p=[sun,ruby,moon,dusk][j]
    const other=[ruby,sun,frost,ruby][j]
    const peak=(j===2 ? .21:.69)+.09*(rng()-.5)
    c.save()
    c.translate(i*tile+128,2*j*tile+gutter)
    c.beginPath();c.rect(-120,0,240,496);c.clip()
    fill('#100f16',-120,0,240,496)
    arch(0,4,229,480);paint('#1e1a20');stroke('#69564b',7)
    arch(0,13,216,464);paint('#0d0b0e');stroke('#3b3535',4)
    if(i===0){
      // Twinned lancets and a quatrefoil in the tympanum.
      for(const s of [-1,1])opening(s*50,196,84,263,p,peak,s===1 ? .82:1.06)
      rosette(0,133,62,4,p,other)
    }else if(i===1){
      // An unlit gallery and a luminous wheel.
      rosette(0,177,94,8,p,other)
      for(const s of [-1,0,1]){
        opening(s*59,291,48,157,j===2?moon:dusk,.86,s===0?1:.3,false)
      }
      line(-102,280,102,280,'#5a493b',10)
    }else if(i===2){
      // A high window half-obscured by the interior floor.
      opening(0,66,109,212,p,.38,.89)
      for(const s of [-1,1])opening(s*81,153,33,125,p,.64,.68,false)
      for(let k=0;k<4;k++){
        const X=(k-1.5)*46
        opening(X,317,39,126,k===j?other:p,peak,k%2 ? .31:.62,false)
      }
      grille(0,283,191,39,2)
    }else if(i===3){
      // Shuttered, with just the lower lamps showing through.
      opening(0,119,171,335,p,.9,.84,false)
      grille(0,151,197,198,7)
      rosette(0,115,54,5,dusk,p)
      for(const s of [-1,1])line(s*31,339,s*31,464,ink,9)
    }else if(i===4){
      // Distant candles against a dark rood screen.
      for(const s of [-1,1])opening(s*46,144,75,291,dusk,.7,.27)
      rosette(0,102,45,4,dusk,dusk)
      fill('#151218b8',-101,217,202,225)
      for(let k=0;k<8;k++){
        const h=36+rng()*76
        taper(k*21-76,440-h,h)
      }
      fill('#362623',-110,441,220,10)
    }else if(i===5){
      // The larger choir windows carry three cusped lights.
      for(const s of [-1,0,1]){
        const dy=Math.abs(s)*37
        opening(s*66,182+dy,55,267-dy,s===0?other:p,peak,s===0?1:.73)
      }
      rosette(0,117,56,6,p,other)
      for(const s of [-1,1])rosette(s*66,174,31,4,other,p)
    }else if(i===6){
      // A blind niche retaining only its round window.
      rosette(0,179,94,10,p,other)
      rosette(0,179,39,5,other,p)
      for(const s of [-1,0,1]){
        const Y=284+Math.abs(s)*39
        arch(s*60,Y,43,466-Y);paint('#0e0b13');stroke('#393039',6)
      }
    }else{
      // West front – a large stained-glass medallion over the high choir.
      rosette(0,196,94,12,p,other,.96)
      for(const s of [-1,1]){
        rosette(s*65,297,32,4,p,other)
        rosette(s*47,96,24,4,other,p)
      }
      for(const s of [-1,0,1]){
        const dy=Math.abs(s)*39
        opening(s*65,290+dy,57,164-dy,s===0?other:p,.61,.89)
      }
    }
    shade(0,0,240,495)
    c.restore()
  }
  const map=new T.CanvasTexture(atlas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}

export function cathedralLights(scene){
  const positions=[],texcoords=[],intensity=[],indices=[]
  const atlas=leadedGlass()
  const m=new T.MeshBasicMaterial({map:atlas,side:T.DoubleSide})
  m.customProgramCacheKey=()=> 'cathedral-windows'
  m.onBeforeCompile=sh=>{
    // Follow the atmosphere pass when present. Offscreen modelling tools
    // and standalone previews can also display the glass with neutral light.
    sh.uniforms.basilicaAge={get value(){return sh.uniforms.uAge?.value||0}}
    sh.uniforms.basilicaMoon={get value(){return sh.uniforms.uMoon?.value||0}}
    sh.vertexShader='attribute vec3 windowLight;varying vec3 vLamp;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vLamp=windowLight;
    `)
    sh.fragmentShader='varying vec3 vLamp; uniform float basilicaAge,basilicaMoon;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float flame=basilicaAge*2.8+vLamp.y;
      float flicker=1.+.052*sin(flame)+.021*cos(flame*3.77);
      float moonwash=mix(.75,1.43,basilicaMoon);
      vec3 light=diffuseColor.rgb*vLamp.x*mix(flicker,moonwash,vLamp.z);
      vec3 glassTone=mix(vec3(.006,.004,.004),vec3(.004,.008,.017),basilicaMoon);
      diffuseColor.rgb=glassTone+light/(1.+light*.35);
    `)
  }
  function window(x,y,z,w,h,pattern,palette,energy,phase,point){
    const start=positions.length/3
    const peak=Math.min(w*.72,h*.56)
    const contour=[[0,h],[-.255*w,h-.321*peak],[-.423*w,h-.642*peak],
      [-.5*w,h-peak],[-.5*w,0],[.5*w,0],[.5*w,h-peak],
      [.423*w,h-.642*peak],[.255*w,h-.321*peak]]
    for(const [dx,dy] of contour){
      positions.push(...point(x+dx,y+dy,z))
      const U=(gutter+(.5+dx/w)*(tile-2*gutter))/tile
      const V=(gutter+(1-dy/h)*(2*tile-2*gutter))/(tile*2)
      texcoords.push((pattern+U)/columns,1-(palette+V)/rows)
      intensity.push(energy,phase,palette===2?1:0)
    }
    for(let i=1;i<contour.length-1;i++)indices.push(start,start+i,start+i+1)
  }
  // Crop the circular rose pattern from its own card for standalone oculi.
  function oculus(x,y,z,r,palette,energy,point){
    const start=positions.length/3,n=20
    for(let i=0;i<=n;i++){
      const a=i*tau/n,c=i===n?0:Math.cos(a),s=i===n?0:Math.sin(a)
      positions.push(...point(x+r*c,y+r*s,z))
      texcoords.push((6+(128+c*94)/256)/columns,1-(palette+(187-s*94)/512)/rows)
      intensity.push(energy,x+y*.03,palette===2?1:0)
      if(i<n)indices.push(start+n,start+i,start+(i+1)%n)
    }
  }
  function finish(){
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2))
    geo.setAttribute('windowLight',new T.Float32BufferAttribute(intensity,3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    const lights=new T.Mesh(geo,m)
    lights.name='Cathedral · stained glass and candlelight'
    scene.add(lights)
  }
  return {window,oculus,finish}
}
