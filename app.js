import {makeWorld,views} from './src/world.js'
import {chapterAt,starts,pace,duration} from './src/cinema.js'
import {soundscape} from './src/sound.js'
import {Vector3,Euler,MathUtils} from './src/three.module.js'

const $=id=>document.getElementById(id)
const params=new URLSearchParams(location.search)

const icon=(button,name,label,shortcut)=>{
 const el=$(button)
 el.querySelector('use').setAttribute('href','#'+name)
 el.ariaLabel=label;el.title=label+' ('+shortcut+')'
}
let notice
function toast(message){
 clearTimeout(notice);$('toast').textContent=message;$('toast').hidden=false
 notice=setTimeout(()=>$('toast').hidden=true,2200)
}
const audio=soundscape($('score'),(on,blocked)=>{
   icon('sound',on?'loud':'muted',on?'关闭声音':'开启声音','M')
   $('unlock').hidden=!blocked
},toast)
const scene=$('scene')
const clamp=MathUtils.clamp
const digits=i=>String(i+1).padStart(2,'0')
async function start(){
 const world=await makeWorld(scene),camera=world.camera
 const coarse=matchMedia('(pointer:coarse)').matches
 let shot=clamp((Number(params.get('view'))||1)-1|0,0,views.length-1)
 let auto=!params.has('view'),night=params.get('night')==='1'
 let paused=params.get('still')==='1'||matchMedia('(prefers-reduced-motion: reduce)').matches
 let flying=false,age=0,zoom=1,yaw=0,pitch=0,baseFov=60,dirty=true
 let bookmark=null,scrubId=null
 let hideTimer,idleTimer,looped=false,playhead=starts[shot]
 // Start each chosen view on its own cue, including the fleet's heading.
 function positionAtCue(seconds=starts[shot]){
   world.animate(0,pace,Number(night),true,seconds*pace)
   audio.align(world.contact)
 }
 positionAtCue()
 const rate=()=>auto?+$('rate').value:1
 function syncAudio(){
    audio.transport(paused||scrubId!==null||document.hidden,rate())
 }
 function wake(){
   $('hud').classList.remove('idle')
   clearTimeout(idleTimer)
   if(!auto||paused||!$('places').hidden||!$('panel').hidden)return
   idleTimer=setTimeout(()=>{
      if(!audio.blocked&&!$('hud').matches(':focus-visible, :has(:focus-visible), :has(button:hover), :has(#timeline:hover)'))$('hud').classList.add('idle')
   },4300)
 }
 for(const t of starts.slice(1)){
   const tick=document.createElement('i')
   tick.style.left=100*t/duration+'%'
   $('ruler').appendChild(tick)
 }
 const elapsed=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 function progress(){
    $('seek').value=playhead
    $('ruler').style.setProperty('--position',100*playhead/duration+'%')
    const stamp=elapsed(playhead)+' / '+elapsed(duration)
    if(stamp!==$('stamp').textContent){
       $('stamp').textContent=stamp
       $('seek').setAttribute('aria-valuetext',stamp)
    }
 }
 const keys=new Set(),rotation=new Euler(0,0,0,'YXZ')
 const vector=new Vector3(),joystick={x:0,y:0,z:0}
 const options=views.map(([cn,en],i)=>{
   const b=document.createElement('button')
   b.innerHTML='<span>'+digits(i)+'</span>'+cn+'<small>'+en+'</small>'
   b.onclick=()=>choose(i)
   $('places').appendChild(b)
   return b
 })
 function ui(cut=false){
   $('timeline').hidden=!auto
   if(!auto)$('curtain').style.opacity=0
   if(!cut)wake()
   $('number').textContent=digits(shot)
   $('chapters').style.setProperty('--progress',shot*100/(views.length-1)+'%')
   $('title').textContent=views[shot][0]
   $('director').setAttribute('aria-pressed',auto)
   $('explore').setAttribute('aria-pressed',flying)
   $('explore').querySelector('span').textContent=flying?'返回旅程':'自由探索'
   $('flightHelp').hidden=!flying
   $('touchFly').hidden=!flying||!coarse
   options.forEach((o,i)=>o.setAttribute('aria-current',i===shot))
   icon('toggle',paused?'play':'pause',paused?'继续':'暂停','空格')
   icon('light',night?'sun':'moon',night?'切换日蚀':'切换月夜','T')
   dirty=true
 }
 function panel(name){
   for(let [id,b] of [['panel','settings'],['places','chapters']]){
      const open=id===name&&$(id).hidden
      $(id).hidden=!open
      $(b).setAttribute('aria-expanded',open)
   }
   wake()
 }
 function resetAngle(){
   zoom=1;yaw=pitch=0;world.pose(shot,age,1,auto)
   if(flying){rotation.setFromQuaternion(camera.quaternion,'YXZ');baseFov=camera.fov}
   dirty=true
 }
 function choose(index){
   auto=false;panel()
   shot=(index+views.length)%views.length
   if(!flying)positionAtCue()
   age=0;resetAngle();ui();syncAudio()
 }
 function seek(time){
   auto=true;flying=false;bookmark=null;looped=false;playhead=time
   shot=chapterAt(time)
   age=time-starts[shot]
   positionAtCue(time)
   if(scrubId===null)audio.seek(time)
   resetAngle();ui();syncAudio()
 }
 function fly(){
   panel()
   if(!flying){
     bookmark={auto,shot,playhead,paused,zoom,yaw,pitch,age,looped,
       seconds:world.journey,score:auto?playhead:audio.position}
     flying=true;auto=false
     rotation.setFromQuaternion(camera.quaternion,'YXZ')
     baseFov=camera.fov;zoom=1;camera.userData.focus=0
   }else{
     flying=false
     ;({auto,shot,playhead,paused,zoom,yaw,pitch,age,looped}=bookmark)
     positionAtCue(bookmark.seconds)
     audio.seek(bookmark.score)
     bookmark=null
     if(auto)progress()
   }
   ui();syncAudio()
 }
 function sky(){night=!night;ui()}
 function pause(){paused=!paused;ui();syncAudio()}
 function direct(){
    if(auto){auto=false;resetAngle();ui();syncAudio()}
    else{paused=false;seek(starts[shot])}
 }
 function visible(show){
    $('hud').hidden=!show
    $('restore').hidden=true
    panel()
 }
 function changeUi(){visible($('hud').hidden)}
 function sound(){
   audio.toggle();wake()
 }
 function gesture(e){
    wake()
    if(e.target.closest('#sound')||e.code==='KeyM')return
    audio.unlock()
 }
 addEventListener('pointerdown',gesture)
 addEventListener('keydown',gesture)
 addEventListener('pointermove',wake)
 addEventListener('visibilitychange',()=>{
   last=performance.now()
   syncAudio()
 })
 function save(){
   // Render the still at the selected quality, even during adaptive playback.
   setResolution(false)
   world.render()
   scene.toBlob(blob=>{
     if(!blob){toast('当前画面保存失败');return}
     const a=document.createElement('a')
     a.href=URL.createObjectURL(blob);a.download='余烬王庭-'+views[shot][0]+'-'+Date.now()+'.png'
     a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
     toast('画面已捕捉')
   })
 }
 // A slow feedback loop avoids reallocating render targets on short stalls.
 let lastSize='',level=0,elapsedFrames=0,frameCount=0,settle=6
 function setResolution(moving){
   const q=Number($('quality').value)
   const key=q+':'+(moving?level:'still')
   if(key===lastSize)return
   world.resize(q,moving?level:null)
   lastSize=key;settle=6;frameCount=elapsedFrames=0
   dirty=true
 }
 function adapt(moving,dt){
   if(!moving||dt<=0||settle>0){settle=Math.max(0,settle-1);return}
   elapsedFrames+=dt;frameCount++
   if(elapsedFrames<1.12||frameCount<10)return
   const fps=frameCount/elapsedFrames,q=Number($('quality').value)
   const goal=[45,32,26][q]
   if(fps<goal*.92)level=Math.max([-2,-3,-3][q],level-1)
   else if(fps>goal*1.42)level=Math.min([0,2,3][q],level+1)
   elapsedFrames=frameCount=0
 }
 function resize(){lastSize='';level=0;setResolution(!paused||flying)}
 $('quality').value=['0','1','2'].includes(params.get('q'))?params.get('q'):coarse?'0':'1'
 $('exposure').oninput=e=>{
   world.setExposure(+e.target.value/100)
   $('ev').textContent=Number(e.target.value)>0?'+'+e.target.value:e.target.value
   dirty=true
 }
 $('quality').onchange=resize;addEventListener('resize',resize)
 $('volume').oninput=e=>{audio.volume(+e.target.value/100);if(!audio.enabled)sound()}
 $('music').oninput=e=>{audio.music(+e.target.value/100);if(!audio.enabled)sound()}
 $('rate').onchange=syncAudio
 // An entire pointer drag is one transport operation. Preview the image
 // while scrubbing, then seek the music and align the next heel strike once.
 function endScrub(e){
    if(scrubId===null||(e?.pointerId!=null&&e.pointerId!==scrubId))return
    scrubId=null
    if(auto)audio.seek(playhead)
    audio.align(world.contact)
    syncAudio()
 }
 $('seek').onpointerdown=e=>{
    if(e.isPrimary&&e.button===0){scrubId=e.pointerId;syncAudio()}
 }
 for(const event of ['pointerup','pointercancel','blur'])addEventListener(event,endScrub)
 $('seek').onlostpointercapture=endScrub
 $('seek').oninput=e=>seek(+e.target.value)
 $('seek').onchange=e=>{if(e.target.matches(':focus:not(:focus-visible)'))e.target.blur()}
 $('settings').onclick=()=>panel('panel')
 $('chapters').onclick=()=>panel('places')
 for(let el of document.querySelectorAll('h2 button'))el.onclick=()=>panel()
 $('light').onclick=sky;$('toggle').onclick=pause;$('director').onclick=direct
 $('next').onclick=()=>choose(shot+1);$('prev').onclick=()=>choose(shot-1)
 $('explore').onclick=fly;$('sound').onclick=sound;$('photo').onclick=save
 $('hide').onclick=$('restore').onclick=changeUi
 $('replay').onclick=()=>{panel();paused=false;seek(starts[shot])}
 $('reset').onclick=()=>{panel();paused=false;seek(0)}
 if(!document.fullscreenEnabled)$('full').hidden=true
 $('full').onclick=async()=>{
    try{if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()}catch{toast('浏览器未允许全屏')}
 }
 let drag
 scene.onpointerdown=e=>{
    if(document.activeElement.matches("input,select"))document.activeElement.blur()
    panel()
    if($('hud').hidden){
      $('restore').hidden=false
      clearTimeout(hideTimer);hideTimer=setTimeout(()=>$('restore').hidden=true,2400)
    }
    drag={x:e.clientX,y:e.clientY,id:e.pointerId}
    scene.setPointerCapture(e.pointerId)
 }
 scene.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=(e.clientX-drag.x)*.004/zoom,dy=(e.clientY-drag.y)*.004/zoom
   drag.x=e.clientX;drag.y=e.clientY
   if(flying){
     rotation.y-=dx;rotation.x=clamp(rotation.x-dy,-1.55,1.55)
   }else{
     yaw-=dx;pitch=clamp(pitch-dy,-1.42,1.42)
   }
   dirty=true
 }
 scene.onpointerup=scene.onpointercancel=()=>drag=null
 scene.ondblclick=resetAngle
 scene.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.68,2.6);dirty=true}
 const stick=$('stick')
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
 stick.onpointermove=e=>{
   if(!stick.hasPointerCapture(e.pointerId))return
   const b=stick.getBoundingClientRect()
   let x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2
   const r=Math.max(32,Math.hypot(x,z))
   joystick.x=x/r;joystick.z=z/r
   stick.firstElementChild.style.transform='translate('+x*32/r+'px,'+z*32/r+'px)'
 }
 stick.onlostpointercapture=()=>{joystick.x=joystick.z=0;stick.firstElementChild.style.transform=''}
 for(let id of ['rise','sink']){
    $(id).onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);joystick.y=id==='rise'?1:-1}
    $(id).onlostpointercapture=()=>joystick.y=0
 }
 addEventListener('keydown',e=>{
   if(e.ctrlKey||e.altKey||e.metaKey)return
   if(e.code==='Escape'){panel();visible(true);if(flying)fly();return}
   if(e.target.matches("select,input")&&!e.target.closest("[hidden]")&&e.target.id!=='seek')return
   keys.add(e.code)
   if(e.repeat)return
   const actions={Space:pause,KeyT:sky,KeyM:sound,KeyP:save,KeyH:changeUi,KeyF:fly,BracketLeft:()=>choose(shot-1),BracketRight:()=>choose(shot+1)}
   if(!flying)actions.KeyA=direct
   if(actions[e.code]){e.preventDefault();actions[e.code]()}
   if(/^Digit[0-9]$/.test(e.code)) choose((+e.code.slice(-1)||10)-1)
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',()=>keys.clear())
 function move(dt){
   const k=key=>Number(keys.has('Key'+key))
   camera.rotation.copy(rotation)
   camera.fov=clamp(baseFov/zoom,22,98)
   vector.set(k('D')-k('A')+joystick.x,0,k('S')-k('W')+joystick.z).applyQuaternion(camera.quaternion)
   vector.y+=k('E')-k('Q')+joystick.y
   if(vector.lengthSq()===0)return false
   vector.clampLength(0,1)
   const speed=keys.has('ShiftLeft')||keys.has('ShiftRight')?112:17
   const p=camera.position.addScaledVector(vector,dt*speed)
   p.x=clamp(p.x,-910,960);p.y=clamp(p.y,-103,665);p.z=clamp(p.z,-894,697)
   return true
 }
 resize()
 if(params.get('clean')==='1')visible(false)
 ui()
 let last=performance.now(),startFrame=true
 function frame(now){
    const dt=clamp((now-last)*.001,0,.18)
    last=now
    const speed=rate()
    const advance=paused||scrubId!==null||document.hidden?0:dt*speed
    const moving=!!advance||scrubId!==null||flying
    if(!document.hidden){
       adapt(moving,dt)
       setResolution(moving)
    }
    if(auto){
      if(advance){
        const next=(playhead+advance)%duration
        // Follow the soundtrack without amplifying a coarse media clock.
        const drift=(audio.clock(next)-next+duration*1.5)%duration-duration*.5
        const correction=Math.abs(drift)>.28?drift:drift*Math.min(1,dt*4)
        playhead=(next+duration+correction)%duration
        const i=chapterAt(playhead)
        if(i!==shot){
           looped=shot===views.length-1&&i===0
           shot=i;yaw=pitch=0;zoom=1
           ui(true)
        }
      }
      age=playhead-starts[shot]
      // Only fade at the loop point. All other cuts land on the score.
      $('curtain').style.opacity=Math.max(0,1-(duration-playhead)/1.1,looped?1-playhead/.8:0)
      if(advance||dirty)progress()
    }else age+=advance
    if(advance||dirty)world.animate(advance,pace,Number(night),paused,auto?playhead*pace:null)
    if(flying){camera.userData.focus=0;dirty=move(dt)||dirty}
    else{
      world.pose(shot,age,zoom,auto)
      camera.rotateY(yaw);camera.rotateX(pitch)
    }
    if(advance||dirty){
      world.render()
      audio.current(camera.position,auto?playhead:null)
      if(advance)audio.walk(world.contact,flying?Infinity:camera.position.distanceTo(vector.set(0,13.4+.1*world.distance,118-world.distance)))
      dirty=false
    }
    if(startFrame){
      startFrame=false;last=performance.now();syncAudio()
      $('loading').style.opacity=0;$('loading').style.pointerEvents='none'
      setTimeout(()=>$('loading').hidden=true,740)
    }
    requestAnimationFrame(frame)
 }
 frame(last)
}
start().catch(error=>{
 console.error(error)
 $('loading').querySelector('p').textContent='未能载入王庭。请使用本地 HTTP 服务打开，并检查浏览器是否支持 WebGL 2。'
})
