import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {MotionConfig} from 'framer-motion'
import Contact from './Contact'
import Intro from './Intro'
import Journey from './Journey'
import About from './About'
import Toolkit from './Toolkit'
import Exhibition from './ProjectCover'
import './style.css'
import './studio.css'
import './cinema.css'
import './stage.css'
import './toolkit.css'
import './covers.css'
import './journey.css'
import './recruit.css'
import './scroll.css'

const links=[['home','Home'],['work','Projects'],['journey','Experience'],['stack','Skills'],['about','About']]
const resume='./Roop_Bluebex_Resume.pdf'
function App(){
 const [open,menu]=useState(false)
 const [active,setActive]=useState('home')
 useEffect(()=>{
  const sections=Array.from(document.querySelectorAll('main section')).reverse()
  const track=()=>setActive(sections.find(el=>el.getBoundingClientRect().top<innerHeight*.45)?.id||'home')
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')menu(false)}
  track()
  window.addEventListener('scroll',track,{passive:true})
  window.addEventListener('keydown',escape)
  return ()=>{window.removeEventListener('scroll',track);window.removeEventListener('keydown',escape)}
 },[])
 return <MotionConfig reducedMotion="user">
 <header className={active==='home'?'':'solid'} onClick={e=>{if((e.target as Element).closest('a'))menu(false)}}>
  <a className="logo" href="#home">Roop Kumar<span>.</span></a>
  <nav id="sections" className={open?'open':''}>{links.map(([id,name])=><a key={id} href={'#'+id} aria-current={active===id?'location':undefined}>{name}</a>)}</nav>
  <a className="talk" href="#contact">Contact ↗</a>
  <button className="menu" aria-expanded={open} aria-controls="sections" onClick={()=>menu(!open)}>{open?'Close':'Menu'}</button>
 </header>
 <main>
 <section id="home">
  <div className="pitch">
   <div className="available"><i/>Open to Java backend/Software Engineer roles · Graduating 2027</div>
   <h1>Java Backend<br/><em>Engineer</em></h1>
   <p>I build real-time systems for bus tracking and voice billing with Java and Spring Boot.</p>
   <div className="calls"><a href="#work">View projects ↘</a><a href={resume}>Résumé ↗</a></div>
  </div>
  <div className="base"><a href="#work">Scroll to explore ↓</a><span>Kuppam, India</span></div>
 </section>
 <Intro/>
 <Exhibition/><Journey/><Toolkit/>
 <About/>
 <Contact resume={resume}/>
 </main></MotionConfig>
}
createRoot(document.getElementById('root')!).render(<App/>)
