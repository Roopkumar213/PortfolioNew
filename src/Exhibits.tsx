import React,{useEffect,useRef,useState} from 'react'
import {motion,useInView,useMotionValueEvent,useReducedMotion,useSpring} from 'framer-motion'
import {compare,controls,notes,topics} from './labModel'
import LabSimulation3D from './LabSimulation3D'
export {default as Exhibition} from './ProjectCover'

const legends=[
  [['Polling','#ff4968'],['Push','#fff3ef']],
  [['Gateway','#fff3ef'],['Workers','#ff8498']],
  [['Hit','#63ffd1'],['Miss','#ffb958']],
  [['Scan','#ff4968'],['Tree','#63ffd1']],
  [['Conflict','#ff4968'],['Safe','#63ffd1']]
]
const viewport={once:true,amount:.2}
const format=new Intl.NumberFormat('en-US')
function Counter({value}:{value:number}){
  const ref=useRef<HTMLSpanElement>(null)
  const spring=useSpring(value,{stiffness:215,damping:27})
  const still=useReducedMotion()
  useEffect(()=>{if(still)spring.jump(value);else spring.set(value)},[value,spring,still])
  useMotionValueEvent(spring,'change',n=>{
    if(ref.current)ref.current.textContent=format.format(Math.round(n))
  })
  return <span className="tabular-nums" ref={ref}>{format.format(value)}</span>
}

function Dial({label,value,min,max,unit='',disabled,update}){
  return <label className="labDial">
    <span>{label}<strong><Counter value={value}/>{unit}</strong></span>
    <input type="range" min={min} max={max} value={value} disabled={disabled}
      aria-label={label} aria-valuetext={value+unit}
      style={{'--fill':100*(value-min)/(max-min)+'%'} as React.CSSProperties}
      onChange={e=>update(e.currentTarget.valueAsNumber)}/>
  </label>
}

export function Lab(){
  const [mode,change]=useState(0)
  const [settings,set]=useState(()=>[4,1,75,1,4].map((rate,i)=>({size:i===3?256:120,rate,enabled:i===1})))
  const [spike,surge]=useState(false)
  const still=!!useReducedMotion()
  const cursor=useRef({x:0,y:0})
  const palm=useRef<HTMLDivElement>(null)
  const visible=useInView(palm)
  useEffect(()=>{
    if(!spike)return
    const timer=window.setTimeout(()=>surge(false),3000)
    return ()=>window.clearTimeout(timer)
  },[spike])
  const base=settings[mode]
  const state=spike?{...base,size:500,rate:[10,1,15,1,10][mode]}:base
  const {size,rate,enabled}=state
  const {labels,values,badge}=compare(mode,state)
  const update=patch=>set(all=>all.map((item,i)=>i===mode?{...item,...patch}:item))
  const enter=(delay:number)=>({viewport,initial:still?false:{opacity:0,y:18},whileInView:{opacity:1,y:0},transition:{delay,duration:.5}})
  return <section id="lab" onPointerMove={e=>{
    cursor.current={x:e.clientX/innerWidth*2-1,y:e.clientY/innerHeight*2-1}
  }}>
    <motion.div className="labTitle" {...enter(0)}>
      <small>04　 /　 ENGINEERING LAB</small>
      <h2>Engineering <em>playground.</em></h2>
    </motion.div>
    <div ref={palm} className="labPalm" aria-hidden="true">
      <motion.img src={(window as any).localPoses?.gesture||'./gesture.png'} alt=""
        initial={still?false:{x:22,opacity:0}} whileInView={{x:0,opacity:1}} viewport={viewport}/>
      <motion.div className="labField" initial={still?false:{scale:.2,opacity:0}}
        whileInView={{scale:1,opacity:1}} viewport={viewport} transition={{delay:.12,type:'spring',damping:18}}>
        {visible&&<LabSimulation3D {...{mode,state,spike,still,cursor}}/>}
      </motion.div>
    </div>
    <motion.div className="labTabs" {...enter(.1)} role="group" aria-label="Simulation topic">
      {topics.map((name,i)=><button key={name} aria-pressed={mode===i} onClick={()=>{
        if(i!==mode){surge(false);change(i)}
      }}>{name}{mode===i&&<motion.span layoutId="labUnderline" transition={still?{duration:0}:{type:'spring',stiffness:330,damping:32}}/>}</button>)}
    </motion.div>
    <motion.div className="labConsole bg-zinc-950/70 backdrop-blur-xl border border-white/10"
      data-spike={spike} {...enter(.22)}>
      <div className="labTop">
        <span role="status">{spike?'Spike active':'Simulation'}</span>
        <button onClick={()=>surge(true)} disabled={spike}>Simulate Spike ⚡︎</button>
      </div>
      <motion.div key={mode} initial={still?false:{opacity:0,y:6}} animate={{opacity:1,y:0}}>
        <div className="labInputs">
          <Dial label={controls[mode][0]} value={size} min={10} max={500} disabled={spike} update={size=>update({size})}/>
          {controls[mode][1]&&<Dial label={controls[mode][1]} value={rate} min={mode===2?0:1}
            max={mode===2?100:10} unit={mode===2?'%':''} disabled={spike} update={rate=>update({rate})}/>}
          {(mode===1||mode===4)&&<label className="labSwitch">
            <input type="checkbox" checked={enabled} onChange={()=>update({enabled:!enabled})}/>
            {mode===1?'Round-robin routing':'Serialize with a lock'}
          </label>}
        </div>
        <div className="labResults">
          {values.map((value,i)=><div key={labels[i]}>
            <div>{labels[i]}<Counter value={value}/></div>
            <div className="labTrack"><motion.div initial={false}
              animate={{width:value/Math.max(...values)*100+'%'}} transition={{duration:still?0:.35}}/></div>
          </div>)}
        </div>
        <div className="labSummary">
          <div className="labGain" aria-live="polite">{badge}</div>
          <div className="labLegend">{legends[mode].map(([label,color])=>
            <span key={label}><i style={{background:color}}/>{label}</span>)}</div>
        </div>
        <p>{notes[mode]}</p>
      </motion.div>
    </motion.div>
    <span className="labDisclaimer">Educational simulations use simplified models and representative packet counts.</span>
  </section>
}
