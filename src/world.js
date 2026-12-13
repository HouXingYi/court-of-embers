import {createFleet} from './fleet.js'
import {buildMarches} from './marches.js'
import {makeTides} from './tides.js'
import * as T from './three.module.js'
import {createOrrery} from './orrery.js'
import {buildRealm} from './realm.js'
import {createAir,flock} from './air.js'
import {makeLens} from './lens.js'
import {createCitadel} from './citadel.js'
import {createBridge} from './bridge.js'
import {createPilgrim} from './pilgrim.js'

import {frameCamera,pace,procession} from './cinema.js'
export {views} from './cinema.js'
const height=z=>32-(z+68)*.1
export async function makeWorld(canvas){
 const renderer=new T.WebGLRenderer({canvas,powerPreference:'high-performance',preserveDrawingBuffer:true})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.19,5400)
 const lens=makeLens(renderer)
 const air=await createAir(scene)
 buildRealm(scene)
 buildMarches(scene)
 const answer=createCitadel(scene)
 const bridge=createBridge(scene)
 const orrery=createOrrery(scene)
 const birds=flock(scene)
 scene.traverse(m=>{if(!m.userData.distant&&m.isMesh&&(m.material.isMeshStandardMaterial||m.material.isMeshLambertMaterial)){
    m.castShadow=m.geometry.attributes.position.count>1000
    m.receiveShadow=true
 }})
 const wakes=Array.from({length:4},()=>new T.Vector4())
 const reflect=makeTides(renderer,scene,air,wakes)
 air.weather(scene)
 const fleet=createFleet(scene,air,wakes)
 const hero=createPilgrim(scene)
 air.weather(hero.root,false)
 let journey=0,distance=0,contact=0,moon=0,quality=1
 function resize(q,level=null){
   quality=q
   let w=innerWidth,h=innerHeight
   const moving=level!==null
   const stillBudget=[720000,2370000,4608000][q]
   const playbackBudget=[720000,1320000,2020000][q]
   const limit=moving?Math.min(stillBudget,playbackBudget*1.23**level):stillBudget
   const scale=Math.min(devicePixelRatio*[1,1.12,1.42][q],Math.sqrt(limit/(w*h)))
   camera.aspect=w/h
   lens.resize(Math.round(w*scale),Math.round(h*scale),q,moving)
 }
 function pose(i,age,zoom=1,director=false){
   const z=118-distance
   frameCamera(camera,i,age,zoom,director,z,height(z))
   if(!director&&i===4){
     // Retain the harbour in the frame as the flagship circles the bay.
     camera.position.x+=(wakes[0].x-167)*.71
     camera.position.z+=(wakes[0].y-58)*.71
   }
 }
 function animate(dt,rate,night,instant=false,mark=null){
   if(instant)moon=night;else moon+=(night-moon)*(1-Math.exp(-dt*1.9))
   journey=mark==null?journey+dt*rate/pace:mark/pace
   const step=procession(journey)
   distance=step.distance;contact=step.contact
   const z=118-distance
   hero.root.position.set(0,height(z)+.025,z)
   hero.update(journey,distance,rate,step.arrival,step.salute)
   answer(journey);bridge(journey);fleet(journey);orrery(journey);birds(journey);air.update(journey,moon)
 }
 function render(){
   camera.updateProjectionMatrix()
   reflect(camera,quality)
   lens.render(scene,camera,air.sun,moon)
 }
 return {camera,pose,animate,render,resize,setExposure:lens.setExposure,get distance(){return distance},get journey(){return journey},get contact(){return contact}}
}
