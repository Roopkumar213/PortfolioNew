import React,{useEffect,useRef,useState} from 'react'
import {github} from './content'
import './contact.css'

const email='roopkumar21003@gmail.com'

function magnet(e:React.PointerEvent<HTMLAnchorElement>){
 if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion:reduce)').matches)return
 const link=e.currentTarget,r=link.getBoundingClientRect()
 link.style.translate=`${(e.clientX-r.left-r.width/2)*.16}px ${(e.clientY-r.top-r.height/2)*.24}px`
}

export default function Contact({resume}:{resume:string}){
 const [status,setStatus]=useState('')
 const address=useRef<HTMLAnchorElement>(null)
 const timer=useRef<number|undefined>(undefined)
 useEffect(()=>()=>clearTimeout(timer.current),[])
 async function copy(){
  clearTimeout(timer.current)
  try{
   await navigator.clipboard.writeText(email)
   setStatus('Email copied')
  }catch{
   const range=document.createRange()
   range.selectNodeContents(address.current!)
   const selection=window.getSelection()
   selection?.removeAllRanges()
   selection?.addRange(range)
   setStatus('Address selected. Use Copy to save it.')
  }
  timer.current=window.setTimeout(()=>setStatus(''),3000)
 }
 return <section id="contact" aria-labelledby="closing-title">
  <div className="embers" aria-hidden="true">
   {Array.from({length:26},(_,i)=><i key={i} style={{left:(i*37%99)+'%',top:(i*23%98)+'%',animationDelay:-i*.83+'s',animationDuration:7+i%6+'s'}}/>)}
  </div>
  <small>06　/　CONTACT</small>
  <h2 id="closing-title"><span><b>Let’s build</b></span><span><em>something.</em></span></h2>
  <div className="mail-row">
   <a href={'mailto:'+email} ref={address}>{email}</a>
   <button type="button" aria-label="Copy email address" title="Copy email address" onClick={copy}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
     {status==='Email copied'?<path d="m4 12 5 5L20 6"/>:<><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1"/></>}
    </svg>
   </button>
   <span role="status">{status}</span>
  </div>
  <footer>
   {[[resume,'Résumé'],[github,'GitHub'],['https://www.linkedin.com/in/a-roop-kumar-01287b457/','LinkedIn'],['#home','Top']].map(([url,name])=>
    <a key={name} href={url} onPointerMove={magnet} onPointerLeave={e=>e.currentTarget.style.translate=''}>{name} <span>{name==='Top'?'↑':'↗'}</span></a>)}
  </footer>
 </section>
}
