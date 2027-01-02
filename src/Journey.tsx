import React,{useState} from 'react'
import {career} from './content'

export default function Journey(){
 const [study,setStudy]=useState(false)
 return <section id="journey" aria-label="Experience and education">
  <div className="j-intro">
   <small>03　/　CAREER</small>
   <h2>{study?'Education':'Experience'}<em>.</em></h2>
   <div className="career-switch" role="group" aria-label="Career history">
    {['Work experience','Education'].map((name,i)=>
     <button key={name} aria-pressed={study===!!i} onClick={()=>setStudy(!!i)}>{name}</button>)}
   </div>
  </div>
  <div className="j-copy" aria-live="polite">
   {(study?[1,3]:[0,2]).map(index=>{
    const [dates,title,place,body]=career[index]
    return <article key={index}>
     <time>{dates}</time>
     <h3>{title}</h3>
     <strong>{place}</strong>
     <p>{body}</p>
    </article>
   })}
  </div>
  <div className="j-set" aria-hidden="true" onPointerMove={e=>{
   if(e.pointerType!=='mouse')return
   const el=e.currentTarget,r=el.getBoundingClientRect()
   el.style.setProperty('--lean',((e.clientX-r.left)/r.width-.5)*25+'deg')
   el.style.setProperty('--pitch',((e.clientY-r.top)/r.height-.5)*-16+'deg')
  }} onPointerLeave={e=>e.currentTarget.removeAttribute('style')}>
   <div className="lanyard">
    <div className="pass" key={String(study)}>
     <div className="clasp"/>
     <div className="pass-head">RK<span>✳</span></div>
     <div className="pass-photo"><img loading="lazy" src="./reference.webp" alt=""/></div>
     <div className="pass-name">Roop Kumar</div>
     <div className="pass-role">{study?'Computer Science · B.Tech':'Full Stack Developer Intern'}</div>
     <div className="pass-foot"><i/>{study?'2024 — 27':'2026 — NOW'}</div>
    </div>
   </div>
  </div>
 </section>
}
