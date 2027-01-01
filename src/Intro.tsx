import fallback from './reference.png?inline'
import {portrait} from './portrait'
import React,{useEffect,useRef,useState} from 'react'
import {mountPoses} from './poses'
import {useReducedMotion} from 'framer-motion'

export default function Intro(){
 const video=useRef<HTMLVideoElement>(null),canvas=useRef<HTMLCanvasElement>(null)
 const [mute,setMute]=useState(true),[playing,setPlaying]=useState(false),[done,end]=useState(false)
 const [ready,setReady]=useState(false),[failed,fail]=useState(false)

 const [native,useNative]=useState(()=>!!document.createElement('video').canPlayType('video/webm; codecs="vp9,opus"'))
 const still=useReducedMotion()
 const layer=useRef<HTMLCanvasElement>(null)
 useEffect(()=>{
   const el=layer.current!
   try{return mountPoses(el,el.parentElement!,!!still)}
   catch{el.parentElement!.style.setProperty('--intro','1')}
 },[still])
 useEffect(()=>{

   const v=video.current,c=canvas.current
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
       if(v.paused)return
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
     if(!still&&!location.hash.match(/^#(?!home)/))v.play().catch(()=>setPlaying(false))
     return ()=>{clearTimeout(timer);observer.disconnect();v.removeEventListener('playing',verify);v.pause()}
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
   portrait(c).then(r=>{
     if(stopped){r.dispose();return}
     renderer=r
     v.addEventListener('playing',start)
     v.addEventListener('seeked',seek)
     v.addEventListener('loadeddata',seek)
     seek()
     if(!still&&!location.hash.match(/^#(?!home)/))v.play().catch(()=>setPlaying(false))
     else if(!v.paused)start()
   }).catch(err=>{console.error(err);fail(true)})
   return ()=>{c.removeEventListener('webglcontextlost',lost);stopped=true;observer.disconnect();cancel();v.pause();renderer?.dispose();v.removeEventListener('playing',start);v.removeEventListener('loadeddata',seek);v.removeEventListener('seeked',seek)}
 },[native])
 function sound(){
   const v=video.current
   if(mute){v.muted=false;v.currentTime=0;v.play().catch(()=>setPlaying(false))}
   setMute(!mute)
 }
 const visible=ready&&!failed&&!done
 return <>
 <div className="stage">
 <div id="journeyLayer" aria-hidden="true"/>
 <canvas className="poses" aria-hidden="true" ref={layer}/>
 <div className="actor">
 <video key={String(native)} className="smooth-intro" hidden={!native} style={{opacity:native&&visible?1:0}} playsInline muted={mute} ref={video} src={native?((window as any).localSmooth||'./intro-smooth.webm?v=2'):((window as any).localIntro||'./intro.mp4')} onError={()=>{setReady(false);if(native)useNative(false);else fail(true)}} onSeeking={()=>{if(!native)setReady(false)}} onPlay={()=>{setPlaying(true);end(false)}} onPause={()=>setPlaying(false)} onEnded={()=>end(true)} />
 <img src={fallback} alt="Roop Kumar" style={{opacity:visible?0:1}}/>
 <canvas ref={canvas} width="704" height="1024" style={{opacity:!native&&visible?1:0}}/>
 </div>

 </div>
 {!failed&&<div className="player">
 <button className="audio" onClick={sound} aria-label={mute?'Play intro with sound':'Mute intro'}><span className={playing&&!mute?'wave live':'wave'}>{[0,1,2,3,4,5,6].map(n=><i key={n} style={{animationDelay:-n*.17+'s'}}/>)}</span>Sound {mute?'off':'on'}</button>
 <button className="pause" aria-label={playing?'Pause intro':done?'Replay intro':'Play intro'} onClick={()=>playing?video.current.pause():video.current.play().catch(()=>setPlaying(false))}>{playing?'Ⅱ':done?'↻':'▶'}</button>
 </div>}
 </>
}


