import * as T from './three.module.js'

// The warm glass has leaded lights. Lines are band-limited before the sky
// pass, preserving the tiny, distant points of light on the skyline.
export function patina(mat,glass,carving,response){
  mat.customProgramCacheKey=()=> 'basilica-'+glass+'-'+carving
  mat.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 vAbbey;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vAbbey=position;
    `)
    sh.uniforms.uAnswer=response
    sh.fragmentShader='uniform float uAnswer; varying vec3 vAbbey;\n'+sh.fragmentShader
    if(glass)sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 pane=vec2(vAbbey.x+.65*vAbbey.z,vAbbey.y);
      float t=sin(dot(pane,vec2(17.,13.)))*.027+sin(dot(pane,vec2(9.,16.)))*.014;
      vec2 u=vec2(pane.x*2.15+pane.y*1.12,pane.x*2.15-pane.y*1.12)+t;
      vec2 cell=floor(u);
      float variation=fract(41.45*sin(dot(cell,vec2(4.36,19.3))));
      vec2 filterWidth=fwidth(u), lead=abs(fract(u)-.5);
      float joint=smoothstep(.429,.495,max(lead.x,lead.y));
      float visible=1.-smoothstep(.096,.52,max(filterWidth.x,filterWidth.y));
      float wash=sin(pane.y*11.2+t*5.)*.066+cos(pane.x*15.+pane.y*23.)*.056;
      diffuseColor.rgb*=.87*mix(vec3(1.),vec3(1.02+wash,.67+variation*.63+wash,.53+.81*variation)*(1.-.65*joint),visible);
    `)
    else sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 portalP=vAbbey-vec3(0.,32.,-71.23);
      if(portalP.z>-.08&&abs(portalP.x)<14.5&&portalP.y<52.){
        vec2 xy=portalP.xy;
        float r=length(xy-vec2(0.,11.2));
        float fire=exp(-1.4*abs(r-2.46))+.79*exp(-.98*abs(length(xy-vec2(0.,30.))-5.));
        float warm=exp(-abs(xy.x)*2.)*(1.-smoothstep(8.,11.,xy.y));
        vec3 gold=vec3(.98,.38,.068);
        outgoingLight+=gold*(.02+.69*diffuseColor.r)*(.421*fire+.52*warm);
        // Light travels from the seam to the engraved sun, then subsides.
        if(uAnswer>172.18&&uAnswer<179.&&portalP.z<1.9&&xy.y<16.5){
          float wave=uAnswer-172.18-.183*max(0.,xy.y);
          float pulse=smoothstep(0.,.84,wave)*(1.-smoothstep(1.2,3.84,wave));
          float centre=exp(-abs(xy.x)*5.6)*(1.-smoothstep(7.2,9.2,xy.y));
          float seal=exp(-4.*abs(r-2.46))+.38*exp(-.68*r);
          float flame=exp(-6.*abs(length(vec2(abs(xy.x)-2.19,mod(xy.y-1.005,3.05)-1.525))-.66));
          outgoingLight+=gold*pulse*(centre*.65+seal*1.21+flame*.81*(1.-smoothstep(8.,10.,xy.y)))*(.083+diffuseColor.r*2.5);
        }
        float skylight=exp(-.47*abs(xy.x)-.58*abs(xy.y-42.));
        outgoingLight+=vec3(.047,.107,.15)*skylight;
        if(portalP.z<.19&&abs(xy.x)<4.77&&xy.y<17.1){
          float grain=sin(xy.x*106.+1.7*sin(4.1*xy.x+.93*xy.y))*sin(xy.x*76.+xy.y*.91);
          outgoingLight*=vec3(1.3,.98,.76)*(.95+.5*grain);
        }
        ${carving?`
          vec3 toEye=normalize(cameraPosition-vAbbey);
          float glint=pow(clamp(dot(reflect(vec3(-.46,-.71,-.54),normal*mat3(viewMatrix)),toEye),0.,1.),12.);
          float fade=smoothstep(29.,112.,length(cameraPosition-vAbbey));
          outgoingLight+=diffuseColor.rgb*vec3(1.16,.973,.76)*(.177+glint*.62)*(1.-.54*fade);
          outgoingLight*=1.-.123*fade;
        `:''}
      }
      #include <opaque_fragment>
    `)
  }
}

export function decoratePortal(scene,{local,panel,block,shaft,rib,pin,gem,flush}){
  // All relief is baked separately. It vanishes once its silhouette and
  // thickness project to fractions of a pixel. No per-frame rebuilds.
  const lod=new T.LOD(),near=new T.Group()
  lod.position.set(0,48,-69)
  near.position.copy(lod.position).negate()
  lod.addLevel(near,0);lod.addLevel(new T.Group(),157,.08);scene.add(lod)
  const {sin,cos,PI}=Math,tau=PI*2
  const dark=0x201b20,iron=0x4a3730,shadow=0x362f30,bronze=0xad7442,
        gold=0xce9d60,gilt=0xe5c18a,rock=0x81796d,pale=0xb3a58a,stone=0x635e5c
  function ring(x,y,z,r,w,m,N=36){
    const p=(i,d)=>[x+sin(i*tau/N)*d,y+cos(i*tau/N)*d,z]
    for(let i=0;i<N;i++){
      const a=p(i,r),b=p(i+1,r)
      a[2]+=w*.62;b[2]+=w*.62
      panel(p(i,r-w*.6),a,b,p(i+1,r-w*.6),m,.74)
      panel(a,p(i,r+w*.6),p(i+1,r+w*.6),b,m,1.21)
    }
  }
  function lancet(x,y,z,w,h,m){
    panel([x-w,y,z],[x+w,y,z],[x+w,y+h*.71,z],[x-w,y+h*.71,z],m)
    panel([x-w,y+h*.71,z],[x+w,y+h*.71,z],[x,y+h,z],null,m)
  }
  // Radial stone mullions and a corona of ruby glass, set over the deeper
  // amber lights. The outer transoms are scalloped, not a painted circle.
  function rose(x,y,z,r,n){
    const p=(i,R,D)=>[x+r*R*sin(i*tau/n),y+r*R*cos(i*tau/n),z+r*D]
    for(const [R,w,h,m] of [[.16,.033,.113,bronze],[.24,.026,.086,iron],[.43,.013,.09,0x946738],
        [.814,.022,.112,dark],[.85,.03,.106,gold],[.949,.02,.13,pale],[1.083,.053,.168,bronze],[1.21,.033,.135,iron]]){
      ring(x,y,z+r*h,r*R,r*w,m,n*6)
    }
    for(let i=0;i<n;i++){
      for(let j=0;j<6;j++){
        const u=i+j/6,v=u+1/6
        panel(p(u,.133,.096),p(v,.133,.096),p(0,0,.096),null,dark)
        panel(p(u,.263,.068),p(v,.263,.068),p((u+v)/2,.347,.068),null,j%2?-0x9d2314:-0xffb02a)
        panel(p(u,1.076,.102),p(v,1.076,.102),p((u+v)/2,1.164,.103),null,j%2?iron:gold)
      }
      panel(p(i-.35,.16,.12),p(i,.082,.12),p(i+.35,.16,.12),p(i,.232,.12),i%2?-0xeb6121:-0xffb231)
      panel(p(i-.34,.04,.105),p(i,.128,.105),p(i+.34,.04,.105),null,gold)
      // A broad chamfer on the radiating stones catches the light.
      const a=i+.5
      for(const s of [-1,1]){
        panel(p(a,.194,.117),p(a+.058*s,.183,.078),p(a+.031*s,.934,.078),p(a,.96,.142),s<0?gilt:bronze)
        panel(p(a,.66,.082),p(a+.138*s,.91,.082),p(a+.029*s,.756,.112),null,iron)
        panel(p(i,.277,.079),p(i+s*.165,.51,.079),p(i,.415,.079),null,-0xb6451e)
      }
      const c=p(i,.684,.094)
      ring(...c,.149*r,.019*r,bronze,16)
      for(let j=0;j<4;j++){
        const a=j*PI*.5+i*tau/n
        ring(c[0]+sin(a)*r*.074,c[1]+cos(a)*r*.074,c[2],r*.066,r*.016,dark,10)
      }
      gem(...p(i,.684,.11),r*.047,r*.055,r*.026,-0xffedab)
      gem(...p(i+.5,.936,.124),r*.046,r*.063,r*.048,gold)
      gem(...p(i,1.124,.14),r*.044,r*.067,r*.066,pale)
    }
    // The occulted solar disc repeats the eclipse seen over the valley.
    for(let j=0;j<n*4;j++){
      const a=j*.25,b=a+.25
      panel(p(a,.142,.135),p(b,.142,.135),p(0,0,.132),null,iron)
      panel(p(a,.123,.149),p(a,.142,.149),p(b,.142,.149),p(b,.123,.149),-0xffce70)
      panel(p(a,.085,.158),p(b,.085,.158),p(0,0,.157),null,-0x30101a)
    }
    ring(x,y,z+r*.164,r*.097,r*.022,-0xffed9c,n*4)
    gem(x,y,z+r*.176,r*.02,r*.064,r*.023,-0xffc755)
  }
  // Wrought straps terminate in paired, deeply carved palmettes.
  function leaf(x,y,z,ang,r,m){
    const X=cos(ang)*r,Y=sin(ang)*r
    const p=(u,v,d)=>[x+X*u-Y*v,y+Y*u+X*v,z+r*d]
    const path=[[0,0],[.26,.109],[.49,.234],[.76,.146],[1,0]]
    for(const side of [-1,1]){
      for(let j=1;j<path.length;j++){
        const [a,b]=path[j-1],[u,v]=path[j]
        panel(p(a,0,.083),p(a,side*b,.01),p(u,side*v,.01),p(u,0,.083),m,side===1 ? .7:1.22)
      }
    }
  }
  function quatrefoil(x,y,z,r,ornate=false){
    ring(x,y,z,r,.144*r,bronze,20)
    for(let i=0;i<4;i++){
      const t=i*PI*.5
      ring(x+.45*r*cos(t),y+.45*r*sin(t),z+.048*r,r*.39,r*.126,gold,10)
      if(ornate)leaf(x,y,z+.059,t+PI*.25,r*.87,pale)
    }
    gem(x,y,z+.115*r,.22*r,.34*r,.23*r,ornate?-0xfbae43:gold)
  }
  function door(){
    for(const s of [-1,1]){
      // The sun's rays enter the tympanum as a series of curled tendrils.
      for(let j=0;j<9;j++){
        const a=.061+j*.131,r=Math.min(4.91,5.65-1.1*a+.26*sin(j*2))
        const endX=s*r*sin(a),endY=43.2+r*cos(a)
        rib(0,43.2,endX,endY,.216,j%3 ? .056:.123,.131,bronze)
        leaf(endX,endY,.284,PI*.5-s*a,.47,j%3?gold:pale)
      }
      for(const t of [0,1]){
        const x=s*(t?3.83:3.22)
        quatrefoil(x,42.94-1.38*t,.423,t ? .235:.38)
      }
      for(let j=0;j<3;j++){
        const x=s*2.19,b=33+j*3.05,y=b+1.53
        for(const f of [-1,1]){
          // Hammered bronze leaves around each jewel.
          for(const k of [-1,1]){
            const p=x+s*f*.52
            leaf(p,y+.12*k,.537,f===s?-.96*k:PI+.96*k,.53,bronze)
            rib(x,y+k*1.08,p,y,.49,.067,.092,bronze)
          }
          for(const q of [-1,1]){
            const X=x+f*1.54,Y=y+q*1.03
            const a=q<0 ? .47:-.47
            leaf(X,Y,.416,f===1?PI-a:a,.52,bronze)
            leaf(X,Y,.416,f===1?PI-a*2.39:a*2.39,.34,gold)
          }
          // Pierced bronze spandrels in the negative space between straps.
          const X=x+f*1.027
          for(const q of [-1,1]){
            quatrefoil(X,y+1.03*q,.382,.208)
            leaf(X,y+.831*q,.446,-q*PI*.5,.224,gold)
          }
        }
        for(let k=0;k<12;k++){
          const u=b-.132+k*.251
          gem(s*.346,u,.264,.083,.115,.072,bronze)
          gem(s*4.255,u,.264,.083,.115,.072,bronze)
        }
        ring(x,y,.566,.464,.04,gold,26)
        for(let k=0;k<8;k++){
          const a=k*PI/4
          gem(x+sin(a)*.465,y+cos(a)*.465,.597,.036,.055,.038,gilt)
        }
        // Bevel the three heavy wrought braces and set their square bosses.
        for(const q of [-1,1]){
          rib(.18*s,b+.028+q*.14,4.49*s,b+.028+q*.14,.39,.052,.071,bronze)
        }
        for(let k=0;k<7;k++){
          const X=s*(.665+.55*k)
          gem(X,b+.027,.422,.147,.128,.024,iron)
          gem(X,b+.027,.462,.057,.063,.058,gilt)
        }
      }
      for(let i=0;i<9;i++){
        const a=i/9,k=s*(.25+4*a)
        rib(k,32.09,k,32.88,.218,.031,.05,bronze)
      }
      // Extra knocker rings and strands of twisted wire.
      const x=s*1.11,y=35.16
      ring(x,y,.676,.446,.034,gilt,30)
      ring(x,y,.512,.323,.071,gold,19)
      for(let i=0;i<10;i++)leaf(x,y,.376,i*tau/10,.297,bronze)
      gem(x,y,.52,.09,.165,.08,-0xff7732)
      for(let i=0;i<17;i++){
        const a=i/17
        gem(.074*s,32.07+a*8.45,.366,.042,.147,.071,gilt)
      }
      for(let i=0;i<3;i++){
        const x=s*(.45+i*.32)
        ring(x,32.269,.417,.144,.048,bronze,10)
      }
    }
  }
  function arch(){
    for(let j=0;j<9;j++){
      const r=4.85+j*.425,z=.2+j*.29,w=j===3||j===7 ? .16:.35
      const base=z+w+.015
      const at=(u,s,h,d)=>{
        const X=r*(1-u*u),Y=42.9+r*1.55*(1.28*u-.28*u*u)
        const angle=Math.atan2(2*u,1.55*(1.28-.56*u))
        return [s*(X+h*cos(angle)),Y+h*sin(angle),base+d]
      }
      for(const s of [-1,1]){
        const step=1/28
        for(let i=0;i<28;i++){
          const a=(i+.043)*step,b=(i+.957)*step,u=(i+.5)*step
          const p=(t,v,d)=>at(t,s,w*v,d)
          if(j===1||j===4||j===6){
            // Individually cut voussoirs with dark joints and bevelled edges.
            const R=j===4?1.39:1.04
            const tile=i%3?stone:rock
            panel(p(a,-R,0),p(a,R,0),p(b,R,0),p(b,-R,0),shadow)
            const A=a+.002,B=b-.002
            const h=.059+.014*sin(i*3)
            panel(p(A,-.88*R,h),p(A,.88*R,h),p(B,.88*R,h),p(B,-.88*R,h),tile)
            for(const f of [-1,1]){
              panel(p(a,f*R,0),p(A,.88*f*R,h),p(B,.88*f*R,h),p(b,f*R,0),f===1?pale:stone)
              const t=f<0?a:b,T=f<0?A:B
              panel(p(t,-R,0),p(t,R,0),p(T,.88*R,h),p(T,-.88*R,h),iron)
            }
            const [X,Y,Z]=p(u,0,.072)
            if(j===4){
              const angle=Math.atan2(1.55*(1.28-.56*u),-2*u*s)
              for(const f of [-1,1]){
                leaf(X,Y,Z,angle+f*.71,.304,f>0?gold:bronze)
                leaf(X,Y,Z,angle+f*.71+PI,.231,rock)
              }
              gem(X,Y,Z+.037,.082,.104,.041,gilt)
            }else if(i%2===1){
              const [x,y,z]=p(u,0,.069)
              gem(x,y,z,.127,.159,.099,j===1?bronze:pale)
              gem(x,y,z+.102,.072,.093,.028,j===1?-0xe59638:gold)
            }
          }else if(j===3||j===7){
            const v=i*step,t=v+step
            panel(p(v,-.73,.032),p(t,-.73,.032),p(t,0,.115),p(v,0,.115),gold)
            panel(p(v,.73,.032),p(t,.73,.032),p(t,0,.115),p(v,0,.115),bronze)
            gem(...p(u,0,.123),.047,.085,.048,i%3?gilt:-0xffc951)
          }else if(j===8){
            // The outer halo frames the architectural silhouette.
            const a1=at(a,s,.48,-.17),b1=at(b,s,.48,-.17)
            panel(p(a,.85,-.13),p(b,.85,-.13),b1,a1,iron)
            const [X,Y,Z]=at(u,s,.44,-.14)
            if(i%2===1)quatrefoil(X,Y,Z,.189)
            else gem(X,Y,Z,.163,.21,.074,gilt)
          }
        }
        if(j===3||j===7){
          for(let i=0;i<2;i++){
            function thread(k,v){
              const h=k/108,a=h*tau*7.25+i*PI,d=v===0 ? .235:.192
              return [r*s+d*cos(a),33.29+h*9.3+v*.058,z+d*sin(a)]
            }
            for(let k=0;k<108;k++){
              panel(thread(k,-1),thread(k+1,-1),thread(k+1,0),thread(k,0),bronze)
              panel(thread(k,0),thread(k+1,0),thread(k+1,1),thread(k,1),gold)
            }
          }
        }
        if(j===1||j===6){
          for(let i=0;i<13;i++){
            const y=33.58+i*.667
            shaft(r*s,y,z,.362,.052,.361,i%3===0?gold:stone,9,false)
          }
        }
        for(const Y of [33.58,42.22]){
          shaft(r*s,Y,z,w*1.31,.107,w*1.33,bronze,9,false)
          for(let i=-2;i<=2;i++){
            const a=i*.5
            const X=s*r+.306*sin(a),Z=z+.306*cos(a)
            leaf(X,Y+.047,Z,PI*.5+(Y===42.22?-.23:.23),.372,i%2?gold:rock)
          }
        }
      }
    }
  }
  // The smaller canopies sit proud of the outer gate piers and belfries.
  function canopy(x,y,z,w,h){
    const sill=y-.22,H=y+h
    block(x,sill-.23,z,w*1.29,.36,.44,stone)
    block(x,sill+.13,z,w*1.39,.13,.68,pale)
    for(const s of [-1,1]){
      const X=x+s*w*.57
      shaft(X,y,z,.146,h,.125,rock,6,false)
      shaft(X,H-.23,z,.159,.28,.244,pale,6)
      rib(X,H,x,H+w*.69,z-.12,.203,.41,stone)
      rib(X,H+.121,x,H+w*.69+.138,z-.03,.135,.44,pale)
      rib(X,H-.122,x,H+w*.56,z-.06,.098,.42,bronze)
      gem(X,H+.15,z+.31,.11,.246,.081,gold)
    }
    for(let i=1;i<=4;i++)rib(x-w*.372,y+h*i*.192,x+w*.372,y+h*i*.192,z+.011,.051,.085,iron)
    ring(x,H+w*.19,z+.38,w*.189,.069,gold,14)
    gem(x,H+w*.19,z+.37,w*.094,w*.143,.16,-0xf4ab58)
  }
  function towerStonework(){
    for(const s of [-1,1]){
      const r=4.81,z=r*cos(PI/8)+.091,W=2*r*sin(PI/8)
      for(let i=-1;i<=1;i++)local(s*13.61,-77.52,i*PI*.25,()=>{
        for(let j=0;j<4;j++){
          const y=75-r*.62-(j+1)*9.36
          if(j===0)canopy(0,y+1.59,z,2.42,6.373)
          block(0,y+.45,z,W*.73,.22,.39,stone)
          for(let k=-2;k<=2;k++){
            const X=k*.48
            gem(X,y+.84,z+.088,.189,.231,.083,rock)
            if(k%2===0)gem(X,y+.84,z+.172,.078,.123,.038,gold)
          }
          for(const f of [-1,1]){
            block(f*W*.407,y,z,.196,9.36,.38,stone)
            for(let j=0;j<4;j++)block(f*W*.407,y+2.34*j,z,.285,.155,.48,pale)
          }
        }
        block(0,71.71,z+.42,W,.297,.57,pale)
        for(let u=0;u<5;u++){
          const x=(u-2)*W*.187
          rib(x,72.14,x,73.3,z+.37,.413,.48,rock)
          gem(x,72.68,z+.87,.18,.41,.18,gold)
        }
      })
    }
  }
  function facade(){
    // Raking cornices, miniature finials and a carved open screen over the rose.
    for(const s of [-1,1]){
      canopy(7.34*s,56.6,.194,2.06,9.04)
      canopy(4.27*s,69.36,.204,1.68,5.92)
      for(let j=0;j<4;j++){
        const x=s*(10.92-.17*j),y=69-.057*j
        rib(x,y,0,84.6-.26*j,.36,.127,.37+j*.099,j===1?gold:rock)
      }
      for(let k=0;k<12;k++){
        const t=(k+.5)/12
        const X=s*11.7*t
        gem(X,85.66-16.66*t,.483,.224,.361,.346,k%3===0?bronze:pale)
        gem(X,68.675,.671,.202,.167,.143,k%2?rock:gold)
      }
      for(let k=1;k<3;k++){
        const X=s*(6.3+1.28*k)
        lancet(X,69.4,.116,.49,4.86-k*1.88,dark)
        ring(X,69.96,.188,.361,.119,pale,16)
        leaf(X,70.4,.245,PI*.5,2.63-.914*k,rock)
      }
      quatrefoil(s*8.63,67.33,.28,.784,true)
      quatrefoil(s*5.17,67.34,.23,.822,true)
      quatrefoil(s*5.19,56.91,.26,.743,true)
      block(s*8.98,56,.329,.45,12.26,.667,rock)
      block(s*8.98,67.8,.329,.93,.417,.905,pale)
      pin(s*8.98,68.199,.32,.691,5.86,true)
      for(let i=0;i<6;i++){
        const X=s*(.87+i*1.53)
        gem(X,55.56,.837,.213,.326,.376,i%2?pale:gold)
        gem(X,68.32,.894,.182,.174,.22,bronze)
      }
      // Relief panels fill the spandrels on either side of the archivolts.
      for(let j=0;j<2;j++){
        const X=s*(5.52+j*1.43),H=54.17
        const h=1.84+j*2.03
        lancet(X,H-h,.28,.684,h,dark)
        for(const k of [-1,1]){
          rib(X+k*.6,H-h,X+k*.6,H-.84,.25,.111,.297,stone)
          rib(X+k*.6,H-.84,X,H,.22,.151,.37,pale)
        }
        quatrefoil(X,H-1.19,.383,.452)
        if(j===1)leaf(X,H-1.79,.377,-PI*.5,1.71,bronze)
      }
      // Engaged columns flanking the gabled entrance.
      const P=s*9.37
      for(let j=0;j<2;j++)canopy(P,35+j*9,2.94,1.2,7.39)
      for(const k of [-1,1]){
        const X=P+.839*k
        for(let j=0;j<12;j++){
          const y=32.59+j*1.88
          shaft(X,y,2.9,.321,.128,.354,j%3?pale:bronze,7,false)
          gem(X,y+.26,3.162,.132,.177,.11,gold)
        }
        for(let j=0;j<4;j++){
          const y=33.5+j*5.83
          leaf(X,y,3.19,PI*.5,1.38,gold)
          leaf(X,y,3.199,PI*.31,1.07,rock)
          leaf(X,y,3.199,PI*.69,1.07,rock)
        }
      }
      block(P,31.93,2.61,2.43,1.03,1.07,stone)
      block(P,32.96,2.61,2.59,.26,1.27,pale)
      for(let j=-1;j<2;j++)quatrefoil(P+j*.746,32.47,3.216,.323)
      for(let k=0;k<5;k++){
        const X=s*(1.19+k*.694)
        gem(X,42.727,.468,.094,.23,.098,bronze)
      }
    }
    quatrefoil(0,82.044,.378,1.18,true)
    pin(0,83.68,.31,.571,5.1,true)
  }
  towerStonework()
  local(0,-71.23,0,()=>{
    rose(0,62,.1,4.94,12)
    rose(0,43.2,.59,2.29,9)
    rose(0,53.43,3.18,1.19,8)
    facade()
    door()
    arch()
  })
  flush('Shrine carving',near)
}
