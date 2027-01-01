import React,{useRef,useState} from 'react'
import {motion,useInView,useReducedMotion,useSpring} from 'framer-motion'
import {skills,work,github} from './content'
import GyroCore3D from './GyroCore3D'


const project=work[0]
const categories=[3,0,2,1,0]
const viewport={once:true,amount:.2}
const icons=[
  'M4 4h16v6H4zM4 14h16v6H4zM8 7h1M8 17h1',
  'M4 6a8 3 0 1 0 16 0a8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  'M10 3Q10 12 2 13Q10 14 10 22Q11 14 19 13Q11 12 10 3ZM19 2v6M16 5h6',
  'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 5l9 5'
]
function Card({index,active,still,events}) {
  const [name,list]=skills[index]
  const rotateX=useSpring(0), rotateY=useSpring(0)
  return <motion.button {...events} className="pillar bg-zinc-950/60 backdrop-blur-md border border-white/10"
    data-active={active} style={{rotateX,rotateY,transformPerspective:800}}
    onPointerMove={e=>{
      if(e.pointerType==='touch'||still)return
      const el=e.currentTarget, r=el.getBoundingClientRect()
      const x=e.clientX-r.left,y=e.clientY-r.top
      el.style.setProperty('--spot',x+'px '+y+'px')
      rotateX.set((.5-y/r.height)*7)
      rotateY.set((x/r.width-.5)*8)
    }} onPointerLeave={()=>{rotateX.set(0);rotateY.set(0);events.onPointerLeave()}}>
    <strong><svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[index]}/></svg>{name}</strong>
    <span className="technologies">{list.split(', ').map(tech=><span key={tech}
      className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 hover:border-rose-500/50 hover:bg-rose-500/10 transition">{tech}</span>)}</span>
  </motion.button>
}

export default function Toolkit(){
  const [selected,select]=useState<number|null>(null)
  const [preview,show]=useState<number|null>(null)
  const current=preview??selected
  const activeCategory=current===null?null:current<4?current:categories[current-4]
  const still=!!useReducedMotion()
  const portrait=useRef(null)
  const visible=useInView(portrait)
  const cursor=useRef({x:0,y:0})
  const events=(id:number)=>({
    'aria-pressed':selected===id,
    onPointerEnter:e=>{if(e.pointerType!=='touch')show(id)},
    onPointerLeave:()=>show(null),
    onFocus:e=>{if(e.target.matches(':focus-visible'))show(id)},
    onBlur:()=>show(null),
    onClick:()=>select(selected===id?null:id)
  })
  const enter=(delay:number,from:{x?:number,y?:number}={y:20})=>({
    viewport,initial:still?false:{opacity:0,...from},
    whileInView:{opacity:1,x:0,y:0,scale:1},
    transition:{delay:still?0:delay,duration:still?0:.52}
  })
  return <section id="stack" onPointerMove={e=>{
    cursor.current={x:e.clientX/innerWidth*2-1,y:e.clientY/innerHeight*2-1}
  }}>
    <motion.div className="stacktitle" {...enter(0)}>
      <small>02　 /　 TOOLKIT</small><h2>The stack <em>behind the work.</em></h2>
    </motion.div>
    <div className="kitPortrait" ref={portrait}>
      <img src={(window as any).localPoses?.gesture||'./gesture.png'} alt="" />
      <motion.div className="gyro" aria-hidden="true" initial={still?false:{scale:0}}
        whileInView={{scale:1}} viewport={viewport} transition={{type:'spring',delay:.24,stiffness:115,damping:15}}>
        <GyroCore3D {...{activeCategory,still,cursor,visible}}/>
      </motion.div>
    </div>
    <div className="kit">
      {skills.map(([name],i)=><motion.div key={name} {...enter(.26+i*.08)}>
        <Card index={i} active={activeCategory===i} still={still} events={events(i)}/>
      </motion.div>)}
      <motion.div className="pipeline" {...enter(.58)}>
        <a href={github+'/'+project.repo} target="_blank" rel="noopener noreferrer">{project.name} ↗</a>
        <div className="kitFlow">
          <svg aria-hidden="true" width="80%" height="12">
            <line x2="100%" y1="6" y2="6" stroke="#853244"/>
            <circle className="packet" cy="6" r="3" fill="white"/>
          </svg>
          {project.flow.map((step,i)=><button key={step} {...events(i+4)}
            data-active={current===i+4} aria-label={step+' · '+skills[categories[i]][0]}>{step}</button>)}
        </div>
        <p>{project.decision}</p>
      </motion.div>
      <details><summary>180+ problems solved · 3 certifications · Quiz winner</summary>
        <p>180+ problems on LeetCode and GeeksforGeeks. My team won first place at the Data Storm national technical quiz.</p>
        <ul><li>Java (Basic) · HackerRank</li><li>Cyber Security · Cisco</li><li>AI: Search Methods for Problem Solving · NPTEL</li></ul>
      </details>
    </div>
  </section>
}
