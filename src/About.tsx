import React,{useEffect,useRef,useState} from 'react'
import {seatedPortrait} from './poses'
import './about.css'

export default function About(){
 const canvas=useRef<HTMLCanvasElement>(null)
 const [ready,setReady]=useState(false)
 useEffect(()=>{
   const img=new Image()
   img.onload=()=>{
     const ctx=canvas.current?.getContext('2d')
     if(!ctx)return
     ctx.drawImage(seatedPortrait(img),708,0,880,941,0,0,880,941)
     setReady(true)
   }
   img.fetchPriority='low'
   img.src=(window as any).localPoses?.profile||'./profile.png'
   return ()=>{img.onload=null}
 },[])
 return <section id="about">
  <div className="bio-shot">
  <div className="bio">
   <small>05　/　ABOUT ME</small>
   <h2>Behind<br/><em>the code.</em></h2>
   <p>I’m Roop Kumar, a final-year computer science student at Kuppam Engineering College. I build backend systems in Java.</p>
   <p>Electronics inspection taught me to trace a fault back to its source. Now, when I see two payment requests, I follow both to the ledger to find out whether the customer was charged twice.</p>
  </div>
  <div className="credits" aria-hidden="true">Roop <em>Kumar</em></div>
  <div className="portrait">
   <canvas ref={canvas} width="880" height="941" role="img" aria-label="Roop Kumar seated" hidden={!ready}/>
   {!ready&&<img src="./reference.webp" alt="Roop Kumar"/>}
  </div>
  <div className="byline" aria-hidden="true">Roop Kumar <i/> Kuppam, India</div>
  </div>
 </section>
}
