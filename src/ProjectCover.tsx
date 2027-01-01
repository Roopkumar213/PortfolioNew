import React,{useEffect,useRef,useState} from 'react'
import {AnimatePresence,motion,useReducedMotion,useSpring} from 'framer-motion'
import {work,github} from './content'
import LaptopHologram3D from './LaptopHologram3D'
import dukaan from './projects/dukaan.png?inline'
import kec from './projects/kec.png?inline'
import nano from './projects/nano.png?inline'
import armek from './armek.svg?inline'

const systems=[
  {image:dukaan,url:'https://dukaansaathi-app-ld6m.netlify.app/',color:'#64efbd',
   tech:['Spring Boot','WebSocket','Spring AI','MySQL'],
   takeaway:'Confirm voice orders before writing to the ledger.',
   api:['GET /api/payments','POST /api/payments/webhook/upi'],
   design:'MySQL records the confirmed sale in a transaction. Duplicate payment events are ignored.',
   metrics:[['Pricing','Server'],['Confirm','Required'],['Events','Deduplicated']]},
  {image:kec,url:'https://kecbusconnect.netlify.app/',color:'#54d8ff',
   tech:['Java 21','WebSocket','STOMP','MongoDB'],
   takeaway:'One channel per bus replaces repeated location requests.',
   api:['POST /api/buses/{busId}/location','GET /api/buses/{busId}/location'],
   design:'MongoDB stores bus data. STOMP sends updates only to subscribers on the matching bus channel.',
   metrics:[['Channel','Per bus'],['GPS age','30 / 180 s'],['Stop radius','250 m']]},
  {image:armek,url:'https://armek-financial-services.netlify.app/',color:'#ff6487',
   tech:['Python','FastAPI','Generative AI'],
   takeaway:'Check eligibility before requesting a bureau report.',
   api:['POST /chat','GET /session/{session_id}'],
   design:'A coordinator saves session state across workers and stops downstream checks after an early rejection.',
   metrics:[['Run','Simulation'],['Applicants','1,000'],['Checks','47% fewer']]},
  {image:nano,url:'https://nanourl-wmko.onrender.com/',color:'#bc95ff',
   tech:['Java','Spring Security','MySQL','Docker'],
   takeaway:'Write analytics asynchronously to keep redirects fast.',
   api:['POST /api/v1/urls','GET /api/v1/urls/{id}'],
   design:'MySQL stores the alias mapping. A separate executor records visits, so counts can lag behind redirects.',
   metrics:[['ID test','10,000'],['Threads','20'],['Collisions','0 observed']]}
]
const viewport={once:true,amount:.2}

function Blueprint({index}){
  const {api,design}=systems[index],item=work[index]
  const [step,setStep]=useState(0),[playing,play]=useState(false)
  useEffect(()=>{
    if(!playing)return
    const timer=setTimeout(()=>step===item.flow.length-1?play(false):setStep(step+1),2300)
    return ()=>clearTimeout(timer)
  },[step,playing,item])
  return <div className="blueprint">
    <div className="requestPath">{item.flow.map((node,n)=>
      <button key={node} aria-pressed={step===n} onClick={()=>{play(false);setStep(n)}}>{node}</button>)}</div>
    <div className="traceLine">
      <button onClick={()=>{if(step===item.flow.length-1)setStep(0);play(!playing)}}>{playing?'Ⅱ Pause':'▶ Trace request'}</button>
      <span aria-live="polite">{item.notes[step]}</span>
    </div>
    <div className="designNotes">
      <div><b>API endpoints</b>{api.map(route=><code key={route}>{route}</code>)}</div>
      <div><b>State & concurrency</b>{design}</div>
    </div>
  </div>
}

export default function Exhibition(){
  const [index,pick]=useState(0),[direction,aim]=useState(1),[hood,toggle]=useState(false)
  const item=work[index],system=systems[index]
  const still=useReducedMotion()
  const rotateX=useSpring(0),rotateY=useSpring(0)
  const section=useRef<HTMLElement>(null),drag=useRef([0,0])
  function change(delta:number){
    aim(Math.sign(delta))
    pick(n=>(n+delta+work.length)%work.length)
  }
  useEffect(()=>{
    function key(e:KeyboardEvent){
      if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
      const el=e.target as HTMLElement
      if(el.closest('input,textarea,select,[contenteditable],dialog')||!section.current)return
      const r=section.current.getBoundingClientRect()
      if(!section.current.contains(el)&&(r.top>innerHeight*.5||r.bottom<innerHeight*.5))return
      e.preventDefault()
      change(e.key==='ArrowLeft'?-1:1)
    }
    window.addEventListener('keydown',key)
    return ()=>window.removeEventListener('keydown',key)
  },[])
  const enter=(delay:number)=>({viewport,initial:still?false:{opacity:0,y:22},whileInView:{opacity:1,y:0},transition:{delay,duration:.55}})
  const slide=still?0:48
  return <section id="work" ref={section} style={{'--signal':system.color} as React.CSSProperties}>
    <motion.div className="systemsTitle" {...enter(0)}>
      <small>03　 /　 SELECTED SYSTEMS</small>
      <div className="workTitle"><h2>Selected <em>work.</em></h2>
        <div className="pages">
          <button aria-label="Previous project" onClick={()=>change(-1)}>←</button>
          <span aria-live="polite">0{index+1} / 04</span>
          <button aria-label="Next project" onClick={()=>change(1)}>→</button>
        </div>
      </div>
    </motion.div>
    <motion.div className="projectNav" {...enter(.08)}>
      {work.map((w,i)=><button key={w.name} aria-pressed={index===i} onClick={()=>change(i-index)}>
        {w.name}{i===index&&<motion.span layoutId="activeProjectUnderline" transition={still?{duration:0}:{type:'spring',stiffness:360,damping:32}}/>}
      </button>)}
    </motion.div>
    <motion.div className="browserStage" {...enter(.16)}
      onTouchStart={e=>{drag.current=[e.touches[0].clientX,e.touches[0].clientY]}}
      onTouchEnd={e=>{
        const t=e.changedTouches[0],dx=t.clientX-drag.current[0],dy=t.clientY-drag.current[1]
        if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy))change(dx<0?1:-1)
      }}>
      <motion.div className="workBrowser" style={{rotateX,rotateY,transformPerspective:1150}}
        onPointerMove={e=>{
          if(still||e.pointerType==='touch')return
          const r=e.currentTarget.getBoundingClientRect(),x=e.clientX-r.x,y=e.clientY-r.y
          e.currentTarget.style.setProperty('--spot',x+'px '+y+'px')
          rotateX.set((.5-y/r.height)*4);rotateY.set((x/r.width-.5)*5)
        }} onPointerLeave={()=>{rotateX.set(0);rotateY.set(0)}}>
        <div className="browserBar">
          <span title={system.url}>{new URL(system.url).hostname}</span>
          <div role="group" aria-label="Project view">
            <button aria-pressed={!hood} onClick={()=>toggle(false)}>UI Preview</button>
            <button aria-pressed={hood} onClick={()=>toggle(true)}>Under the Hood</button>
          </div>
          <a href={system.url} target="_blank" rel="noopener noreferrer">Live site ↗</a>
        </div>
        <div className="workScreen">
          <AnimatePresence initial={false} custom={direction} mode="popLayout">
            <motion.div className="viewLayer" key={index+'-'+hood} custom={direction}
              variants={{start:d=>({x:d*slide,opacity:0,filter:'blur(5px)'}),end:d=>({x:-d*slide,opacity:0,filter:'blur(5px)'})}}
              initial="start" animate={{opacity:1,x:0,filter:'blur(0px)'}} exit="end"
              transition={{duration:still?0:.32}}>
              {hood?<Blueprint index={index}/>:<a href={system.url} target="_blank" rel="noopener noreferrer">
                <img src={system.image} alt={item.name+' interface'}/></a>}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
      <aside className="specCard bg-zinc-950/80 backdrop-blur-xl border border-white/10">
        <motion.div key={index} initial={still?false:{opacity:0,y:7}} animate={{opacity:1,y:0}}>
          <div>{system.tech.map(name=><span key={name}>{name}</span>)}</div>
          {system.takeaway}
        </motion.div>
      </aside>
      <a className="sourceLink" href={github+'/'+item.repo} target="_blank" rel="noopener noreferrer">Repository ↗</a>
    </motion.div>
    <div className="studioColumn">
      <LaptopHologram3D color={system.color} metrics={system.metrics}/>
    </div>
  </section>
}
