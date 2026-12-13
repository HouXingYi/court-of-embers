// The bridge abuts a sloping basalt terrace. Its last arch springs from
// the same face as the gateway. The vestibule sits in front of the rock.
// Coordinates here are relative to the bridge deck, +Z facing the abbey.
export function eastGate({panel,rib,wheel}){
  const wall=0x716867,ash=0x514f56,trim=0xb2a18c,gold=0xc09352,iron=0x302b32
  const shadow=0x1e1a23,slate=0x41404f,glow=-0xffbc51
  const {sin,cos,PI}=Math
  // Use direct panels so that adding masonry here cannot perturb the
  // random window and stone colours used elsewhere in the high city.
  function mass(x,y,z,w,h,d,m){
    const l=x-w/2,r=x+w/2,t=y+h,f=z+d/2,b=z-d/2
    panel([l,y,f],[r,y,f],[r,t,f],[l,t,f],m)
    panel([r,y,f],[r,y,b],[r,t,b],[r,t,f],m,.82)
    panel([l,y,b],[l,y,f],[l,t,f],[l,t,b],m,.71)
    panel([l,y,b],[l,t,b],[r,t,b],[r,y,b],m,.74)
    panel([l,t,f],[r,t,f],[r,t,b],[l,t,b],m,1.05)
    panel([l,y,f],[l,y,b],[r,y,b],[r,y,f],m,.48)
  }
  function pier(x,y,z,r,h,R,m,n=8){
    const p=(i,Y,k)=>[x+sin(2*PI*(i-.5)/n)*k,Y,z+cos(2*PI*(i-.5)/n)*k]
    for(let i=0;i<n;i++){
      panel(p(i,y,r),p(i+1,y,r),p(i+1,y+h,R),R?p(i,y+h,R):null,m,.95+.16*sin(i*4))
      if(R&&R!==r)panel(p(i,y+h,R),p(i+1,y+h,R),[x,y+h,z],null,m)
    }
  }

  // Retaining wall keyed deep into the cliff. Below the springers it narrows
  // to twin descending buttresses, with the outer gallery resting on corbels.
  mass(0,-59,-10,19,58,19.6,ash)
  mass(0,-20.6,-8.4,17,2.1,19,wall)
  mass(0,-19.1,-8.4,17.5,.78,19.8,trim)
  mass(0,-5.5,-7.2,21,3.1,19.8,wall)
  mass(0,-2.4,-6.5,22.8,2.47,20.6,ash)
  mass(0,.08,-6.5,23.2,.44,20.8,trim)
  for(const s of [-1,1]){
    const x=s*8.81
    pier(x,-153,-1,5.43,131.4,3.24,ash)
    pier(x,-22,-1,3.24,3.7,4.34,wall)
    pier(x,-18.3,-1,4.38,1.18,4.28,trim)
    pier(x,-17.12,-1,3.56,14.92,3.74,wall)
    pier(x,-3.78,-1,3.85,2.67,5.12,wall)
    pier(x,-1.11,-1,5.05,1.42,5.31,trim)
    // A projecting angled wing at each side of the throat.
    mass(s*7.47,.49,-8.5,6.68,16.2,17,wall)
    mass(s*6.3,.49,-2.7,4.2,6.54,5.38,ash)
    mass(s*6.72,16.68,-8.5,7.86,1.6,17.42,ash)
    mass(s*7.66,.4,3.45,6.3,1.25,1.11,wall)
    mass(s*7.66,1.63,3.45,6.47,.41,1.29,trim)
    // Two flanking sentinels, visible above the bridge from both banks.
    pier(x,.32,-1.67,4,14.85,3.27,ash)
    for(const y of [2.22,8.4,14.85])pier(x,y,-1.67,3.98-y*.036,.66,4.13-y*.04,trim)
    pier(x,15.5,-1.67,3.66,1.6,3.93,wall)
    pier(x,17.1,-1.67,4.09,.77,4.17,gold)
    pier(x,17.87,-1.67,3.54,4.58,3.54,wall)
    pier(x,22.45,-1.67,3.95,.71,4.19,trim)
    pier(x,23.16,-1.67,4.24,3.16,2.23,slate)
    pier(x,26.32,-1.67,2.23,6.11,.37,slate)
    pier(x,32.43,-1.67,.56,2.56,0,gold,5)
    for(let i=0;i<8;i++){
      const a=i*PI/4
      const p=(u,v)=>[x+3.31*sin(a)+u*cos(a),v,-1.67+3.31*cos(a)-u*sin(a)]
      panel(p(-.89,18.3),p(.89,18.3),p(.89,20.91),p(-.89,20.91),iron)
      panel(p(-.89,20.91),p(.89,20.91),p(0,22),null,iron)
      const q=(u,v)=>{const [x,y,z]=p(u,v);return [x+.06*sin(a),y,z+.06*cos(a)]}
      if((i+s)%3)for(let j of [-1,1]){
        panel(q(j*.17,18.62),q(j*.62,18.62),q(j*.62,20.45),q(j*.17,21.05),i%2?glow:-0xf08132,.61)
      }
    }
    for(let i=0;i<2;i++){
      const X=x+i*s*1.96
      pier(X,.52,1.74-i*.62,.54,14.8,.38,wall,6)
      pier(X,14.83,1.74-i*.62,.66,2.13,0,gold,6)
    }
  }

  // Buttress at the skew join of the upper arcade and the rock face.
  // Its capital takes the spring of the existing gallery above the gate.
  pier(12.55,-69,-26.65,4.67,88,2.61,ash)
  pier(12.55,19,-26.65,2.61,4.71,3.25,wall)
  pier(12.55,23.71,-26.65,3.25,1.94,4.12,trim)
  pier(12.55,25.65,-26.65,4.12,1.45,4.35,wall)
  pier(12.55,27.1,-26.65,4.54,.61,4.21,gold)
  pier(12.55,27.71,-26.65,3.13,1.82,2.94,ash)
  for(const s of [-1,1]){
    // Deep embrasures in the flank visible on the descending crane shot.
    for(const i of [0,1]){
      const z=-7.44-4.53*i
      const face=(y,d,w,h,mat)=>{
        const x=s*(10.81+d)
        panel([x,y,z-w],[x,y,z+w],[x,y+h,z+w],[x,y+h,z-w],mat)
        panel([x,y+h,z-w],[x,y+h,z+w],[x,y+h+1.68,z],null,mat)
      }
      face(6.62,.03,1.31,5.86,trim)
      face(6.74,.17,1.11,5.32,iron)
      face(7.42,.24,.57,2.91,i?-0x974622:-0xd58347)
      mass(s*10.94,6.15,z,.72,.62,3.26,trim)
      mass(s*11.12,8.63,z,.24,.44,1.65,ash)
      mass(s*11.08,7.39,z,.23,4.12,.19,ash)
    }
    for(const z of [-5.24,-9.67,-14.22]){
      pier(s*10.86,.33,z,.96,14.39,.76,wall,6)
      pier(s*10.86,14.72,z,1,2.55,1.28,trim,6)
    }
    mass(s*10.41,16.82,-8.5,1.86,.48,17.3,wall)
    mass(s*10.41,17.3,-8.5,2.22,.38,17.62,trim)
  }
  // True splayed jambs and a vaulted ceiling create a visible recess,
  // including when seen obliquely from the ships below the side arch.
  const outer=4.18,inner=3.22,depth=5.84,foot=.52,top=7.04,crown=13.88
  mass(0,.32,-1,8.12,.2,8.45,ash)
  mass(0,.53,-3.02,7.08,.09,5.73,iron)
  mass(0,foot,-depth-.05,8.42,crown,.18,shadow)
  for(const s of [-1,1]){
    const x=s*outer
    panel([x,foot,.04],[s*inner,foot,-depth],[s*inner,top,-depth],[x,top,.04],iron)
    rib(x,foot,x,top,0,.64,.94,trim)
    rib(x*1.14,foot,x*1.14,top,.03,.53,.67,ash)
    mass(s*4.64,top-.65,.43,1.72,.8,1.64,gold)
    for(let j=0;j<7;j++){
      const A=(u,r,z)=>[s*r*(1-u*u),top+(crown-top)*u*(1.41-.41*u),z]
      const t=j/7,T=(j+1)/7
      const a=A(t,outer,0),b=A(T,outer,0)
      panel(a,b,A(T,inner,-depth),A(t,inner,-depth),iron,.65)
      panel(a,[a[0],16.72,0],[b[0],16.72,0],b,wall)
      rib(a[0],a[1],b[0],b[1],0,.71,1.12,j%3?trim:wall)
      rib(a[0]*1.14,a[1]+.41,b[0]*1.14,b[1]+.41,.04,.41,.82,gold)
    }
    for(let j=0;j<3;j++){
      const X=s*(.49+j*.96),h=9.85-j*1.38
      mass(X,.62,-depth+.1,.27,h,.24,ash)
      for(const y of [2.1,4.94])mass(X,y,-depth+.25,.32,h*.17,.09,j===1?glow:-0xcd6329)
    }
    // Warm lanterns set on stepped miniature plinths.
    const bx=s*5.35
    pier(bx,2.03,3.45,.82,1.2,.6,ash,6)
    pier(bx,3.23,3.45,.82,.51,1.11,gold,6)
    pier(bx,3.74,3.45,.72,1.85,.72,glow,6)
    pier(bx,5.58,3.45,.99,1.62,0,gold,6)
  }
  // Pitched slate covering, stone tympanum, and a wheel of amber glass.
  mass(0,16.68,-7.8,17.25,1.21,16.7,wall)
  mass(0,17.86,-7.8,17.89,.52,17.11,trim)
  panel([-8,18.34,0],[8,18.34,0],[0,27.77,0],null,wall)
  for(let s of [-1,1]){
    panel([s*8,18.34,.41],[s*8,18.34,-18],[0,27.77,-18],[0,27.77,.41],slate)
    rib(s*8,18.34,0,27.77,.21,.71,.88,trim)
  }
  pier(0,27.41,-.21,.91,4.86,0,gold,6)
  wheel(21.44,.04,2.55,-0xffbb67,.87,8)
}
