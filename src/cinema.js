// One bar is four seconds. Coordinates for the travelling shots are relative
// to the knight's feet. Other shots are in world space, Y up, north at -Z.
// Keys: seconds, camera XYZ, point of interest XYZ, vertical FoV, bank, focus.
export const duration=192
export const pace=1.035
// Recover the last few metres while the camera is away from the causeway.
// The final two footfalls decelerate to rest, independent of the film loop.
const endDistance=183.502
const haltAt=169.4
const brakeTime=1.6
const startDistance=endDistance-pace*brakeTime*.5
const unit=x=>Math.max(0,Math.min(1,x))
export function procession(seconds){
  const u=unit((seconds-32)/80)
  const approach=pace*seconds+(startDistance-pace*haltAt)*u*u*(3-2*u)
  const a=unit((seconds-haltAt)/brakeTime)
  // Integral of velocity 1 - smoothstep(0,1,a).
  const distance=seconds<haltAt?approach:startDistance+pace*brakeTime*(a-a*a*a*(1-.5*a))
  // The closing step is shorter than a normal stride. Its heel lands
  // after 85 percent of the stop even though the torso is nearly still.
  const contact=seconds<haltAt?Math.floor(distance/.745):245+Number(a>=.38)+Number(a>=.85)
  return {distance,arrival:a,salute:unit((seconds-171.12)/2.13),contact}
}
export const views=[
 ['灰烬长桥','The Ashen Causeway'],
 ['黑甲骑士','The Black Knight'],
 ['悬锁孤城','A City in Chains'],
 ['无底裂谷','The Sundering'],
 ['雾海孤帆','The Crossing'],
 ['失落星仪','The Astrarium'],
 ['远钟水道','The High Aqueduct'],
 ['诸王尖塔','Spires of the Fallen'],
 ['暮鸦之庭','The Raven Court'],
 ['守夜之誓','The Vigil'],
 ['日蚀圣堂','Cathedral of the Eclipse'],
 ['终焉之门','The Last Threshold'],
 ['群山之上','Beyond the Crown']
]
export const starts=[0,8,16,32,48,64,80,96,112,128,144,160,176]
export function chapterAt(time){
 for(let i=starts.length-1;i>0;i--)if(time>=starts[i])return i
 return 0
}
// A continuously differentiable monotone spline. Zero tangent at each
// turning point prevents the rig from overshooting a narrow arch or railing.
function rail(...points){
 const slopes=points.map((p,i)=>p.map((v,j)=>{
    const a=points[i-1],b=points[i+1]
    const l=a&&(v-a[j])/(p[0]-a[0]),r=b&&(b[j]-v)/(b[0]-p[0])
    if(!a)return r
    if(!b)return l
    return l*r>0?2*l*r/(l+r):0
 }))
 const out=[]
 return t=>{
   let i=0
   while(i<points.length-2&&t>points[i+1][0])i++
   const a=points[i],b=points[i+1],dt=b[0]-a[0]
   const u=Math.min(1,Math.max(0,(t-a[0])/dt)),smooth=u*u*(3-2*u)
   for(let j=1;j<a.length;j++){
      out[j-1]=a[j]+(b[j]-a[j])*smooth+u*(1-u)*dt*((1-u)*slopes[i][j]-u*slopes[i+1][j])
   }
   return out
 }
}
const rails=[
 // Back-lit silhouette. The actor keeps walking as the camera falls behind.
 rail([0, 1.46,1.05,4.59, -.35,4.16,-12, 62,0,0],
      [3.4, 1.54,1.35,6.04, -.29,5.64,-12, 66,0,0],
      [8, 1.23,1.98,9.44, .41,7.82,-12, 69,0,0]),
 // Reverse tracking portrait. Full figure to eye slit.
 rail([0, 2.29,1.01,-3.3, .07,1.17,.02, 46,0, .4],
      [3.6, 1.16,1.3,-2.75, .14,1.4,.0, 43,0,.67],
      [6.6, .13,1.67,-1.92, .14,1.83,0, 34,0,.85],
      [8, -.31,1.77,-1.53, .10,1.93,0, 32,0,.95]),
 // On the downbeat, step over the parapet and crane into the western sky.
 rail([0, -1.08,3.25,12, 0,29,-82, 70,0,0],
      [2.5, -1.92,8.8,21, 0,42,-91, 70,0,0],
      [5, -14,29,39, 0,63,-107, 69,.6,0],
      [9, -69,91,87, -4,105,-147, 67,1.2,0],
      [13, -152,157,153, -11,140,-196, 65,.55,0],
      [16, -213,197,180, -14,147,-236, 63,0,0]),
 // Descend below the viaduct, skimming the cliff.
 rail([0, 49,43,173, -9,64,-81, 66,.4,0],
      [3.2, 63,12,124, -7,39,-72, 67,1.6,0],
      [6, 96,-33,76, -12,39,-90, 70,.75,0],
      [8, 111,-62,52, -14,42,-98, 71,0,0]),
 // Waterline tracking move, then tilt from the ship to the falls.
 rail([0, 222,-101,82, 163,-98,55, 50,-.35,0],
      [6, 203,-101,104, 158,-95,33, 52,.25,0],
      [11, 177,-97,116, 137,-78,-5, 57,.8,0],
      [16, 147,-86,123, 96,-13,-77, 61,0,0]),
 // The eclipse and the orrery line up as the camera sweeps past.
 rail([0, -203,129,-9, -291,104,-36, 54,-1.2,0],
      [6, -224,98,36, -291,102,-36, 56,-.3,0],
      [10, -245,81,55, -291,106,-36, 58,.3,0],
      [16, -304,68,83, -271,123,-53, 64,0,0]),
 // Approach the copper belfry obliquely, rising above the roof.
 rail([0, 287,104,-75, 475,121,-289, 51,0,0],
      [6, 384,142,-114, 521,140,-286, 55,-1,0],
      [11, 478,192,-119, 552,169,-266, 60,-1.5,0],
      [16, 591,259,-154, 529,168,-282, 65,-.25,0]),
 // Long lateral pass of the upper city, crossing the sun.
 rail([0, 337,215,28, -21,240,-301, 62,.4,0],
      [5, 345,251,-86, 0,246,-315, 61,1,0],
      [10, 330,304,-214, 22,273,-329, 57,.6,0],
      [16, 259,374,-375, 24,318,-357, 54,0,0]),
 // Drop towards the ravens. Keep the camera off vertical to avoid gimbal flips.
 rail([0, 181,324,37, -34,-12,-97, 58,-1.2,0],
      [5, 109,236,61, -23,-5,-77, 59,-2,0],
      [9.5, 45,142,69, -4,18,-58, 61,-.6,0],
      [12.5, 12,64,22, 0,24,-24, 60,0,0],
      [14.3, 3.9,39,1, .12,28,-20, 53,0,0],
      [15.55, 1.82,32.4,-12.29, .22,28.73,-21.42, 46.3,0,0],
      [16, 1.58,31.1,-14.6, .21,28.69,-21.82, 45,0,0]),
 // Cross the shoulder behind the actor, approaching the axis before the cut.
 rail([0, -1.37,1.54,-2.53, .08,1.39,-.04, 40,0,.86],
      [3.5, -2.52,1.37,-.46, .07,1.42,-.23, 43,0,.68],
      [6, -2.13,1.31,1.76, .03,1.40,-.4, 45,0,.52],
      [8, -.22,1.16,3.04, .08,1.32,-.58, 47,0,.43]),
 // Buttresses slide across the frame before the rose window comes into view.
 rail([0, -69,80,2, -7,78,-94, 61,-1,0],
      [5, -49,62,-7, -3,76,-90, 65,-1.2,0],
      [11, -24,42,-23, -8,72,-86, 72,-.35,0],
      [16, -2,35,-33, 0,64,-82, 75,0,0]),
 // Ground-level push to the gate, finishing on the tracery high above.
 rail([0, 1.48,1.29,6.71, -.25,3.7,-9, 54,0,0],
      [5, 1.14,1.32,5.31, -.12,2.52,-5, 52,0,0],
      [9.4, 1.9,1.19,3.8, .05,1.19,-.3, 45,0,0],
      [11.25, 2.08,1.19,3.1, .14,1.25,-.2, 42,0,0],
      [13.15, 1.86,1.3,3.42, .07,1.38,-.32, 43,0,0],
      [14.01, 1.60,1.41,3.74, .035,2.69,-1.82, 47,0,0],
      [14.8, .88,1.85,4.41, 0,5.98,-4.25, 55,0,0],
      [15.63, .09,2.56,5.04, 0,10.23,-5.32, 58.8,0,0],
      [16, 0,2.7,5.15, 0,10.68,-5.35, 59,0,0]),
 // Finale. Preserve the solar axis as the entire kingdom recedes.
 rail([0, 232,136,218, -19,151,-178, 62,.45,0],
      [6, 321,192,377, -25,196,-185, 65,.2,0],
      [12, 366,254,552, -25,243,-207, 67,0,0],
      [16, 381,304,647, -25,282,-221, 68,0,0])
]
// Cross the spillway, linger for a beat, then follow the stream to the sea.
const cascade=rail(
 [0, 68,13,-21, 39,7,-54, 63,-.8,0],
 [1.7, 60,7,-18, 41,0,-50, 61,-.4,0],
 [3.2, 53,-13,-9, 41,-25,-43, 61,.55,0],
 [4.9, 44,-63,6, 40,-77,-27, 64,1.2,0],
 [6.55, 35,-97,19, 40,-97,-24, 65,.6,0],
 [8, 29,-103,28, 40,-85,-28, 68,0,0])
const reverse=rail([0, 2.19,1.05,2.73, .05,1.27,-.51, 46,0,.5],
                   [4, 2.07,1.21,3.42, .05,1.62,-1.02, 48,0,.2],
                   [8, .74,1.77,5.06, .01,2.84,-2.17, 57,0,0])
const gorge=[112,-31,116,11,-22,-57,66,0,0]
const fixed=[7.7,.7,14.9,5.5,7,9.5,5,6,9,2,11,9,10]
export const follows=i=>i===0||i===1||i===2||i===9||i===11

export function frameCamera(camera,i,t,zoom,auto,z,y){
 let p
 if(!auto)p=i===3?gorge:rails[i](fixed[i])
 else if(i===3&&t>=8)p=cascade(t-8)
 else if(i===9&&t>=8)p=reverse(t-8)
 else if(i===12&&t>10){
   // The final crane decelerates to rest beneath the fade.
   const u=unit((t-10)/6)
   p=rails[i](10+6*(u+u*u-u*u*u))
 }else p=rails[i](t)
 if(!follows(i)){y=0;z=0}
 camera.position.set(p[0],y+p[1],z+p[2])
 camera.lookAt(p[3],y+p[4],z+p[5])
 camera.rotateZ(p[7]*Math.PI/180)
 const portrait=Math.max(0,1.15-camera.aspect)
 camera.fov=Math.min(105,p[6]/zoom+portrait*(p[8]?23:34))
 if(i===0&&camera.aspect<.69)camera.rotateY((.69-camera.aspect)*.42)
 // Focus on the moving breastplate, independent of the composition offset.
 camera.userData.focus=p[8]?Math.hypot(p[0],p[1]-p[4],p[2])-.1:0
 camera.userData.iris=p[8]
}
