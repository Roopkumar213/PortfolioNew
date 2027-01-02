const fallback='./reference.webp'

import React,{useEffect,useRef,useState} from 'react'

import {useReducedMotion} from 'framer-motion'

export default function Intro(){
 const video=useRef<HTMLVideoElement>(null),canvas=useRef<HTMLCanvasElement>(null)
 const [mute,setMute]=useState(false),[playing,setPlaying]=useState(false),[done,end]=useState(false)
 const [blocked,setBlocked]=useState(false)
 useEffect(()=>{
   if(!blocked||!playing||done)return
   function unlock(e:Event){
     if(!e.isTrusted||(e.target as Element)?.closest?.('.player'))return
     video.current!.muted=false
     setMute(false)
     setBlocked(false)
   }
   document.addEventListener('click',unlock,true)
   document.addEventListener('keydown',unlock,true)
   return ()=>{
     document.removeEventListener('click',unlock,true)
     document.removeEventListener('keydown',unlock,true)
   }
 },[blocked,playing,done])
 const [ready,setReady]=useState(false),[failed,fail]=useState(false)

 const [native,useNative]=useState(()=>!!document.createElement('video').canPlayType('video/webm; codecs="vp9,opus"'))
 const still=useReducedMotion()
 const layer=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
   const el=layer.current!
   let cancelled=false,dispose
   const load=()=>import('./poses').then(({mountPoses})=>{
     if(!cancelled)dispose=mountPoses(el,el.parentElement!,!!still)
   }).catch(()=>el.parentElement?.style.setProperty('--intro','1'))
   const defer=innerWidth<=940 && !location.hash && scrollY===0
   const timer=defer?0:setTimeout(load,350)
   if(defer)window.addEventListener('scroll',load,{once:true,passive:true})
   return ()=>{cancelled=true;window.removeEventListener('scroll',load);clearTimeout(timer);dispose?.()}
 },[still])
 useEffect(()=>{

   const v=video.current,c=canvas.current
   let disposed=false
   async function autoplay(){
     if(still||location.hash.match(/^#(?!home)/)||!v.paused)return
     try{await v.play()}
     catch(error){
       if(disposed||error.name!=='NotAllowedError'||!v.paused)return
       v.muted=true
       setMute(true)
       setBlocked(true)
       try{await v.play()}catch{if(!disposed)setPlaying(false)}
     }
   }
   if(native){
     // Some decoders accept VP9 but ignore its alpha channel. Test the first
     // decoded frame before revealing it, keeping the photo up during startup.
     let attempts=0, timer=0
     const retry=()=>{
       if(++attempts>=15){setReady(false);useNative(false);return}
       timer=window.setTimeout(verify,50)
     }
     const verify=()=>{
       clearTimeout(timer)
       if(v.paused||v.ended)return
       const probe=document.createElement('canvas')
       probe.width=probe.height=16
       const ctx=probe.getContext('2d')!
       try{
         ctx.drawImage(v,0,0,16,16)
         const pixels=ctx.getImageData(0,0,16,16).data
         const face=(2*16+7)*4
         if(pixels[3]>24||pixels[face+3]<100||pixels[face]<25){retry();return}
         attempts=0
         setReady(true)
       }catch{retry()}
     }
     const observer=new IntersectionObserver(([e])=>{if(!e.isIntersecting)v.pause()})
     observer.observe(document.getElementById('home')!)
     v.addEventListener('playing',verify)
     autoplay()
     return ()=>{disposed=true;clearTimeout(timer);observer.disconnect();v.removeEventListener('playing',verify);v.pause()}
   }
   const lost=()=>setReady(false)
   c.addEventListener('webglcontextlost',lost)
   let stopped=false,handle=0,renderer
   function draw(time){
     if(v.readyState<2||stopped||!renderer)return
     try {setReady(renderer.paint(v,time))} catch {setReady(false)}
   }
   const next=(_,meta)=>{draw(meta?.mediaTime??v.currentTime);if(!stopped&&!v.paused)schedule()}
   function schedule(){
     handle=v.requestVideoFrameCallback?v.requestVideoFrameCallback(next):requestAnimationFrame(next)
   }
   function cancel(){if(v.cancelVideoFrameCallback)v.cancelVideoFrameCallback(handle);else cancelAnimationFrame(handle)}
   const start=()=>{cancel();schedule()}
   const seek=()=>{if(v.paused)setReady(false)}
   const observer=new IntersectionObserver(([e])=>{if(!e.isIntersecting)v.pause()})
   observer.observe(document.getElementById('home'))
   import("./portrait").then(m=>m.portrait(c)).then(r=>{
     if(stopped){r.dispose();return}
     renderer=r
     v.addEventListener('playing',start)
     v.addEventListener('seeked',seek)
     v.addEventListener('loadeddata',seek)
     seek()
     if(v.paused)autoplay()
     else start()
   }).catch(err=>{console.error(err);fail(true)})
   return ()=>{disposed=true;c.removeEventListener('webglcontextlost',lost);stopped=true;observer.disconnect();cancel();v.pause();renderer?.dispose();v.removeEventListener('playing',start);v.removeEventListener('loadeddata',seek);v.removeEventListener('seeked',seek)}
 },[native])
 function sound(){
   setBlocked(false)
   const v=video.current
   if(mute){v.muted=false;v.play().catch(()=>setPlaying(false))}
   setMute(!mute)
 }
 const visible=ready&&!failed&&!done
 return <>
 <div className="stage">
 <div id="journeyLayer" aria-hidden="true"/>
 <canvas className="poses" aria-hidden="true" ref={layer}/>
 <div className="actor">
 <video key={String(native)} className="smooth-intro" preload="none" hidden={!native} style={{opacity:native&&visible?1:0}} playsInline muted={mute} ref={video} src={native?((window as any).localSmooth||'./intro-smooth.webm?v=3'):((window as any).localIntro||'./intro.mp4')} onError={()=>{setReady(false);if(native)useNative(false);else fail(true)}} onSeeking={()=>{if(!native)setReady(false)}} onPlay={()=>{setPlaying(true);end(false)}} onPause={()=>setPlaying(false)} onEnded={()=>end(true)} />
 <img fetchPriority="high" src={fallback} alt="Roop Kumar" style={{opacity:visible?0:1}}/>
 <canvas ref={canvas} width="704" height="1024" style={{opacity:!native&&visible?1:0}}/>
 </div>

 </div>
 {!failed&&<div className="player">
 <button className="audio" onClick={sound} aria-label={mute?'Play intro with sound':'Mute intro'}><span className={playing&&!mute?'wave live':'wave'}>{[0,1,2,3,4,5,6].map(n=><i key={n} style={{animationDelay:-n*.17+'s'}}/>)}</span>Sound {mute?'off':'on'}</button>
 <button className="pause" aria-label={playing?'Pause intro':done?'Replay intro':'Play intro'} onClick={()=>playing?video.current.pause():video.current.play().catch(()=>setPlaying(false))}>{playing?'Ⅱ':done?'↻':'▶'}</button>
 </div>}
 </>
}


