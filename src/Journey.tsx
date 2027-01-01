import React,{useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {AnimatePresence,motion,useInView,useReducedMotion,useScroll,useSpring,useTransform} from 'framer-motion'
import {career} from './content'
import JourneyArtifact3D from './JourneyArtifact3D'

const details=[
  ['Build features for a bus booking platform.','Investigate reported defects and implement fixes.'],
  ['Build Java backends with Spring Boot and use WebSocket channels for live bus updates.','Connect AI intent recognition to server-side stock checks for voice-assisted checkout.'],
  ['Inspect products and record defects for root-cause analysis.','Provide inspection records for audits.'],
  ['Completed the electronics and communication diploma with a CGPA of 7.5 / 10.']
]

function Milestone({index}:{index:number}){
  const [date,job,place]=career[index]
  const [pinned,pin]=useState(false)
  const [preview,peek]=useState(false)
  const still=useReducedMotion()
  const open=preview||pinned
  const id='experience-'+index
  return <li className="milestone bg-zinc-950/60 backdrop-blur-md border border-white/10 hover:border-rose-500/40 transition"
    data-hardware={index>=2} data-open={open}
    onPointerEnter={e=>{if(e.pointerType==='mouse')peek(true)}}
    onPointerLeave={()=>peek(false)}
    onKeyDown={e=>{if(e.key==='Escape'){pin(false);peek(false)}}}>
    <button aria-expanded={open} aria-controls={id} onClick={()=>{pin(!pinned);peek(false)}}>
      <span className="careerDate">{date}</span>
      <strong>{job}</strong>
      <span className="employer">{place}</span>
      <span className="expandMark" aria-hidden="true">{open?'−':'+'}</span>
    </button>
    <AnimatePresence initial={false}>
      {open&&<motion.div key="details" className="careerDetails" id={id}
        initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}}
        exit={{height:0,opacity:0}} transition={{duration:still?0:.24}}>
        <ul>{details[index].map(line=><li key={line}>{line}</li>)}</ul>
      </motion.div>}
    </AnimatePresence>
    <p className="printNotes">{career[index][3]}</p>
  </li>
}

export default function Journey(){
  const section=useRef<HTMLElement>(null)
  const timeline=useRef<HTMLOListElement>(null)
  const cursor=useRef({x:0,y:0})
  const still=!!useReducedMotion()
  const visible=useInView(section)
  const [desktop,setDesktop]=useState<HTMLElement|null>(null)
  const [pads,setPads]=useState<number[]>([])
  const {scrollYProgress}=useScroll({target:timeline,offset:['start 82%','end 58%']})
  const progress=useSpring(scrollYProgress,{stiffness:135,damping:26,restDelta:.0005})
  const reveal=useTransform(progress,p=>'inset(0 0 '+(100-Math.min(1,Math.max(0,p))*100)+'% 0)')
  const tip=useTransform(progress,[0,1],['0%','100%'])
  const tipOpacity=useTransform(progress,[0,.02,.96,1],[0,1,1,0])
  const {scrollYProgress:travel}=useScroll({target:section,offset:['start end','end start']})
  const portraitY=useTransform(travel,[0,1],[16,-12])
  useEffect(()=>{
    const media=matchMedia('(min-width:941px)')
    const sync=()=>setDesktop(media.matches?document.getElementById('journeyLayer'):null)
    sync()
    media.addEventListener('change',sync)
    return ()=>media.removeEventListener('change',sync)
  },[])
  useEffect(()=>{
    const list=timeline.current!
    const cards=Array.from(list.querySelectorAll<HTMLElement>('.milestone'))
    const update=()=>setPads(cards.map(card=>card.offsetTop+32))
    const observer=new ResizeObserver(update)
    cards.forEach(card=>observer.observe(card))
    update()
    return ()=>observer.disconnect()
  },[])

  const trace=<svg width="65" height="100%" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d={'M10 0 V'+(pads.at(-1)??0)} />
    {pads.map((y,i)=><g key={i}>
      <path d={'M10 '+y+' h6 l12 12 h31'}/>
      <circle cx="10" cy={y} r="6" fill="#100d19"/>
      <circle cx="10" cy={y} r="2.6" fill="currentColor" stroke="none"/>
      <rect x="53" y={y+9} width="6" height="6" fill="currentColor" stroke="none"/>
    </g>)}
  </svg>
  const artifact=visible?<JourneyArtifact3D {...{progress,cursor,still}}/>:null
  return <section id="journey" ref={section} onPointerMove={e=>{
    cursor.current={x:e.clientX/innerWidth*2-1,y:e.clientY/innerHeight*2-1}
  }}>
    <div className="journeyCopy">
      <small>05　 /　 EXPERIENCE & EDUCATION</small>
      <h2>From circuits <em>to software.</em></h2>
      <p>I’m a final-year computer science student at Kuppam Engineering College. My electronics background taught me to trace a problem through a system, one connection at a time.</p>
      <div className="pcb">
        <div className="circuitRail" style={{height:pads.length?pads[pads.length-1]+16:0}} aria-hidden="true">
          {trace}
          <motion.div className="poweredTrace" style={{clipPath:still?'none':reveal}}>{trace}</motion.div>
          {!still&&<motion.span style={{top:tip,opacity:tipOpacity}}/>}
        </div>
        <ol ref={timeline}>
          {career.map(([date],i)=><Milestone key={date} index={i}/>)}
        </ol>
      </div>
      <button className="trace" onClick={()=>window.print()}>Print experience ↗</button>
    </div>
    {desktop?createPortal(artifact,desktop):<div className="journeyMobile" aria-hidden="true">
      <div>{artifact}</div>
      <motion.img src={(window as any).localPoses?.stand||'./stand.png'} alt="" style={{y:still?0:portraitY}}/>
    </div>}
  </section>
}
