import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {motion,useScroll} from 'framer-motion'
import {career,skills,github} from './content'
import {Exhibition,Lab} from './Exhibits'
import Intro from './Intro'
import './style.css'

function App(){
 const [open,menu]=useState(false)
 const {scrollYProgress}=useScroll()
 useScenes()

 const [active,setActive]=useState('home')
 React.useEffect(()=>{
   const track=()=>setActive([...document.querySelectorAll('main section')].reverse().find(el=>el.getBoundingClientRect().top<innerHeight*.38)?.id||'home')
   track()
   window.addEventListener('scroll',track)
   return ()=>window.removeEventListener('scroll',track)
 },[])
 return <>
 <header className={active==='home'?'':'solid'}><a className="logo" href="#home" onClick={()=>menu(false)}>Roop Kumar<span>.</span></a>
 <nav className={open?'open':''}>{['Home','About','Stack','Work','Lab','Journey'].map(n=><a aria-current={active===n.toLowerCase()?'location':undefined} key={n} href={'#'+n.toLowerCase()} onClick={()=>menu(false)}>{n}</a>)}</nav>
 <a className="talk" href="#contact" onClick={()=>menu(false)}>Let's talk <span>↗</span></a><button className="menu" aria-expanded={open} onClick={()=>menu(!open)}>{open?'Close':'Menu'}</button></header>

 <motion.div className="progress" style={{scaleX:scrollYProgress}}/>
 <main><Intro/><div className="opening">
 <section id="home">
 <div className="word" aria-hidden="true"><div><span>ROOP</span><span>KUMAR</span></div></div><div className="title"><h1>Software<br/><em>Engineer.</em></h1>
 <a className="explore" href="#work">Explore work <span>↗</span></a></div>
 <div className="base"><div className="social"><a href={github} aria-label="GitHub"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .8a11.5 11.5 0 0 0-3.64 22.4c.58.1.79-.25.79-.56v-2.23c-3.22.7-3.9-1.37-3.9-1.37-.52-1.34-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.04 1.77 2.72 1.26 3.38.96.1-.75.4-1.26.74-1.55-2.57-.3-5.27-1.29-5.27-5.73 0-1.26.45-2.3 1.19-3.11-.12-.3-.52-1.47.11-3.06 0 0 .97-.31 3.18 1.19a11 11 0 0 1 5.8 0c2.2-1.5 3.17-1.19 3.17-1.19.64 1.59.24 2.76.12 3.06.74.81 1.18 1.85 1.18 3.11 0 4.45-2.7 5.43-5.28 5.72.42.36.79 1.06.79 2.15v3.25c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .8"/></svg></a>
 <a href="https://www.linkedin.com/in/a-roop-kumar-01287b457/" aria-label="LinkedIn" className="linkedin">in</a>
 <a href="mailto:roopkumar21003@gmail.com" aria-label="Email"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M3 6l9 7 9-7"/></svg></a></div>
 <a className="scroll" href="#about">Scroll to explore <span>↓</span></a>
 <span className="location">Kuppam, India</span></div></section>
 
 <section id="about"><small>01　/　About me</small>
 <h2>I build <em>Java backends</em> that track buses in real time and help shopkeepers <em>record sales by voice.</em></h2>
 <div className="facts glass"><p>My first systems were electronic circuits. Now I trace what happens when a GPS signal drops or a payment arrives twice.</p>
 <div>180+<small>Problems solved</small></div><div>04<small>Featured projects</small></div><div>2027<small>Expected graduation</small></div></div>
 </section></div>
 <section id="stack"><div className="stacktitle"><small>02　 /　 TOOLKIT</small><h2>The stack <em>behind the work.</em></h2></div><div className="glass toolkit">
 {skills.map(([s,d])=><div className="row skills" key={s}><h4>{s}</h4><p>{d}</p></div>)}
 <div className="row skills"><h4>Certifications</h4><p>Java (Basic) · HackerRank<br/>Cyber Security · Cisco<br/>AI: Search Methods for Problem Solving · NPTEL</p></div>
 <p>180+ algorithm problems solved across LeetCode and GeeksforGeeks. First place with my team at the Data Storm national technical quiz.</p></div></section>
 
 <Exhibition/><Lab/>
 <section id="journey"><small>05　 /　 EXPERIENCE & EDUCATION</small><h2>From circuits <em>to software.</em></h2>
 <p>I’m a final-year computer science student at Kuppam Engineering College. My electronics background taught me to trace a problem through a system, one connection at a time.</p>
 {career.map(([date,job,place,notes])=><div className="row" key={date}><time>{date}</time><div><h4>{job}</h4>{place}</div><p>{notes}</p></div>)}
 <button className="trace" onClick={()=>window.print()}>Print experience ↗</button></section>
 <section id="contact"><small>06　 /　 CONTACT</small><h2>Let’s build<br/><em>what’s next.</em></h2>
 <a href="mailto:roopkumar21003@gmail.com">roopkumar21003@gmail.com ↗</a>
 <footer><a href={github}>GitHub ↗</a><a href="https://www.linkedin.com/in/a-roop-kumar-01287b457/">LinkedIn ↗</a><a href="#home">Back to top ↑</a></footer></section>
 </main></>
}
createRoot(document.getElementById('root')!).render(<App/>)
import './studio.css'
import './cinema.css'
import './stage.css'
import {useScenes} from './scenes'
