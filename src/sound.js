import {distanceToFalls} from './cataracts.js'

// The score is a local stereo recording. A blob URL permits sample seeking
// even on a simple Python HTTP server without byte-range support.
export function soundscape(track,changed,fail){
 let ctx,out,noise,rush,surf,step=-1,ambience=.42,lastMix=-1
 let loaded=false,ready=false,enabled=true,blocked=false,paused=true,active=false
 let cue=0,request=0
 track.loop=true
 track.preload='auto'
 track.volume=.77
 track.preservesPitch=true
 function gain(v,dest=out){
   const g=ctx.createGain();g.gain.value=v;g.connect(dest);return g
 }
 function tone(hz,level,dest=out){
   const osc=ctx.createOscillator()
   osc.frequency.value=hz;osc.connect(gain(level,dest));osc.start();return osc
 }
 function air(freq,q,level,dest=out,offset=0){
   const filter=ctx.createBiquadFilter()
   filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q
   filter.connect(gain(level,dest))
   const s=ctx.createBufferSource();s.buffer=noise;s.loop=true;s.connect(filter);s.start(0,offset)
   tone(.082,freq*.31,filter.frequency)
 }
 // Precompute short, slightly different contacts. The attack is heel and
 // grit, then the sole rolls down. Only some steps catch a buckle.
 const boots=[]
 function boot(variant){
   const sr=ctx.sampleRate
   const b=ctx.createBuffer(1,Math.ceil(.39*sr),sr),a=b.getChannelData(0)
   const pitch=.93+.023*variant,delay=.071+.02*Math.sin(variant*3.7)
   const metal=.028+.017*Math.cos(variant*2.17)
   const accent=[.18,.04,.71,.09,.23,.06,.1,.96][variant]
   const ring=(t,f)=>Math.sin(Math.PI*2*t*f*pitch)
   const env=(t,attack,fall)=>t<=0?0:(1-Math.exp(-t/attack))*Math.exp(-t/fall)
   const alpha=f=>1-Math.exp(-Math.PI*2*f/sr)
   const A=alpha(185),B=alpha(790),C=alpha(2980)
   let lo=0,mid=0,hi=0
   for(let j=0;j<a.length;j++){
     const t=j/sr,n=Math.random()*2-1
     lo+=A*(n-lo);mid+=B*(n-mid);hi+=C*(n-hi)
     const hit=ring(t+.008*(1-Math.exp(-76*t)),62)
     const heel=(.167*hit+.79*lo+.272*(mid-lo))*env(t,.002,.062)
     const toe=(.35*mid+.086*(hi-mid))*env(t-delay,.003,.032)
     const mail=(ring(t,481)+.77*ring(t,1225)+.54*ring(t,2109)+hi)*env(t-metal,.0009,.031+.013*accent)
     const clasp=(ring(t,713)+.56*ring(t,1778))*env(t-delay-.013-metal,.001,.033+.031*accent)
     a[j]=(heel+toe+.029*accent*mail+.019*accent*accent*clasp)*Math.min(1,(a.length-j)/(.02*sr))
   }
   return b
 }
 function createWind(){
   if(ctx||!window.AudioContext)return
   ctx=new AudioContext()
   out=gain(0,ctx.destination)
   noise=ctx.createBuffer(1,ctx.sampleRate*7,ctx.sampleRate)
   const a=noise.getChannelData(0)
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   for(let i=0;i<8;i++)boots.push(boot(i))
   air(153,.87,.197);air(660,3.4,.048);air(1950,1,.009)
   // Differently timed swells on either ear, audible only near sea level.
   surf=gain(0)
   for(const side of [-1,1]){
     const pan=ctx.createStereoPanner();pan.pan.value=side*.63;pan.connect(surf)
     const bed=gain(.53,pan)
     tone(side===1?.23:.19,.31,bed.gain)
     tone(side===1?.63:.47,.14,bed.gain)
     air(236,.78,.16,bed,2.81+side*1.7)
     air(865,1.1,.083,bed,3.1-side*2.64)
     air(2580,1,.027,bed,2.3+side*.67)
   }
   rush=gain(0)
   air(126,.66,.41,rush,2.44)
   air(493,.72,.245,rush,1.11)
   air(1760,.57,.156,rush,3.86)
   air(4460,.86,.047,rush,5.43)
 }
 function current(p,seconds){
   if(!rush||!enabled||paused||ctx.currentTime-lastMix<.066)return
   lastMix=ctx.currentTime
   const d=distanceToFalls(p)
   const amount=1/(1+Math.pow(d/56,2.72))
   const dive=seconds>=40&&seconds<48?Math.sin(Math.PI*(seconds-40)/8):0
   rush.gain.setTargetAtTime(amount*(.71+.47*dive),ctx.currentTime,dive>0?.145:.28)
   const shore=1/(1+((p.y+109)/23)**2)
   surf.gain.setTargetAtTime(shore*(1-.46*amount),ctx.currentTime,.42)
 }
 function mix(){
   track.muted=!enabled
   if(ctx)out.gain.setTargetAtTime(enabled&&!paused&&!blocked?ambience:0,ctx.currentTime,.095)
   changed(enabled&&!blocked,blocked)
 }
 function error(){
   loaded=false;active=false;enabled=false;blocked=false
   mix()
   fail('未能读取背景配乐，请检查 media/requiem.mp3')
 }
 async function play(){
   if(!loaded||!ready||paused||blocked)return
   const id=++request
   if(!active&&Math.abs(track.currentTime-cue)>.05)track.currentTime=cue
   try{
      await track.play()
      if(id!==request)return
      active=true
      if(enabled)createWind()
      mix()
   }catch(e){
      if(id!==request||e.name==='AbortError')return
      if(e.name!=='NotAllowedError'){error();return}
      blocked=true;active=false;mix()
   }
 }
 function seek(seconds){
    cue=seconds
    if(loaded)track.currentTime=seconds
 }
 track.addEventListener('error',error)
 fetch(new URL('../media/requiem.mp3',import.meta.url))
   .then(r=>{if(!r.ok)throw Error(r.status);return r.blob()})
   .then(blob=>{
      track.src=URL.createObjectURL(blob)
      loaded=true
      play()
   }).catch(error)
 function unlock(){
    if(!enabled||(!blocked&&ctx?.state==='running'))return
    createWind()
    if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
    if(blocked){
       blocked=false
       play()
    }
    mix()
 }
 function toggle(){
    enabled=blocked||!enabled
    if(enabled)unlock()
    mix()
 }
 function transport(stop,speed){
    track.playbackRate=speed
    ready=true
    if(stop===paused){mix();return}
    paused=stop
    if(paused){
       request++
       track.pause()
       if(active)cue=track.currentTime
       active=false
    }else play()
    mix()
 }
 function walk(k,range){
   const previous=step
   step=k
   if(!ctx||!enabled||blocked||paused||range>=13||k!==previous+1)return
   const src=ctx.createBufferSource()
   src.buffer=boots[(k*3)%boots.length]
   src.playbackRate.value=.96+.02*((k*7)%5)
   const pan=ctx.createStereoPanner()
   pan.pan.value=(k%2?1:-1)*.22/(1+.12*range)
   const power=Math.min(1.07,3.51/Math.max(range,1))*Math.min(1,(13-range)/3)
   pan.connect(gain(power*(k===247?.69:k%2?.94:1.02)))
   src.connect(pan)
   src.start()
 }
 return {toggle,unlock,walk,seek,transport,current,
   align(contact){step=contact},
   get position(){return active?track.currentTime:cue},
   get blocked(){return blocked},get enabled(){return enabled&&!blocked},
   // Keep track of the cue even while waiting for a browser gesture.
   clock(expected){
     if(!active||track.seeking||track.readyState<2){cue=expected;return expected}
     return track.currentTime
   },
   volume(v){ambience=v;mix()},
   music(v){track.volume=v}
 }
}
