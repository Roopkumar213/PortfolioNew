import ProjectCover from './ProjectCover'
import Diagram from './Diagram'
import React,{useState,useEffect} from 'react'
import {work,github} from './content'
import Sculpture from './Sculpture'
import {motion,useReducedMotion} from 'framer-motion'

export function Exhibition(){
 const drag=React.useRef<[number,number]>([0,0])
 const [i,pick]=useState(0),[step,go]=useState(0),[play,run]=useState(false)
 const item=work[i],still=useReducedMotion()
 useEffect(()=>{if(!play)return;const id=setTimeout(()=>step===4?run(false):go(step+1),2200);return()=>clearTimeout(id)},[play,step])
 function select(n){pick(n);go(0);run(false)}
 function focus(n){go(n);run(false)}
 return <section id="work"><small>03　 /　 SELECTED SYSTEMS</small>
 <div className="heading"><h2>Selected <em>work.</em></h2><div><button aria-label="Previous project" onClick={()=>select((i+3)%4)}>←</button> 0{i+1} / 04 <button aria-label="Next project" onClick={()=>select((i+1)%4)}>→</button></div></div>
 <div className="tabs">{work.map((w,n)=><button key={n} aria-pressed={n===i} onClick={()=>select(n)}>{w.name}</button>)}</div>
 <div className="exhibit glass" onTouchStart={e=>{drag.current=[e.touches[0].clientX,e.touches[0].clientY]}} onTouchEnd={e=>{
   if((e.target as HTMLElement).closest('input,button,canvas,a,video'))return
   const touch=e.changedTouches[0],dx=touch.clientX-drag.current[0],dy=touch.clientY-drag.current[1]
   if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy))select((i+(dx<0?1:3))%4)
 }}>
 <ProjectCover key={'cover-'+i} index={i}/>
 <motion.article key={item.name} initial={still?false:{opacity:0,x:60,rotateY:22}} animate={{opacity:1,x:0,rotateY:0}} transition={{duration:.5}}>
 <small>{item.type}</small><h3>{item.name}</h3><strong>{item.stack}</strong><p>{item.problem}</p><p>{item.decision}</p><p className="result">{item.result}</p>
 <a target="_blank" rel="noopener noreferrer" href={github+'/'+item.repo}>View repository ↗</a></motion.article>
 <div className="visual"><div className="model">{i===1||i===2?<Diagram i={i} step={step} focus={focus}/>:<Sculpture stage={step} onStage={focus} still={still}/>}</div>
 <div className="flow">{item.flow.map((name,n)=><button key={n} aria-pressed={step===n} onClick={()=>focus(n)}>{name}</button>)}</div>
 <p aria-live="polite">{item.notes[step]}</p>
 <button className="trace" onClick={()=>{if(step===4)go(0);run(!play)}}>{play?'Ⅱ Pause':'▶ Trace request'}</button>
 </div></div></section>
}
export function Lab(){
 const [mode,change]=useState(0),[size,set]=useState(120),[factor,tune]=useState(4)
 const [locked,lock]=useState(false)
 const servers=Array.from({length:factor},(_,i)=>Math.floor((size+factor-1-i)/factor))
 const pairs=[['Polling responses',size*12],['WebSocket messages',size*factor]]
 const data=[pairs,servers.map((n,i)=>['Worker '+(i+1),n]),[['Database reads without cache',size],['Reads after cache hits',size-Math.floor(size*factor/10)]],[['Linear scan',size],['Binary search',Math.floor(Math.log2(size))+1]],[['Expected increments',size],['Recorded increments',locked?size:Math.ceil(size/factor)]]][mode]
 const max=Math.max(...data.map(x=>Number(x[1])))
 return <section id="lab"><small>04　 /　 ENGINEERING LAB</small><h2>Engineering <em>playground.</em></h2>
 <p>Educational simulations using simplified assumptions. These are not production benchmarks.</p>
 <div className="tabs">{['WebSocket','Load balancing','Cache','Indexing','Race condition'].map((m,i)=><button key={m} aria-pressed={mode===i} onClick={()=>change(i)}>{m}</button>)}</div>
 <div className="labbox glass"><div className="labgrid labresult" key={mode}><div>
 <label>{['Connected riders','Requests','Reads','Sorted records','Increments'][mode]} <b>{size}</b><input type="range" min="10" max="500" value={size} onChange={e=>set(+e.target.value)}/></label>
 <label>{['GPS updates per minute','Workers','Cache hit rate','Search keys','Concurrent workers'][mode]} <b>{mode===2?factor*10+'%':mode===3?1:factor}</b>
 {mode!==3&&<input type="range" min="1" max="10" value={factor} onChange={e=>tune(+e.target.value)}/>}</label>
 {mode===4&&<label><input type="checkbox" checked={locked} onChange={()=>lock(!locked)}/> Serialize updates with a lock</label>}
 <p>{['Each rider polls every five seconds or receives one message per GPS update. Counts exclude handshakes and heartbeats.','Round-robin assignment sends each request to the next worker. All jobs have equal cost.','Every cache miss makes one database read. The requested hit rate is rounded down to whole hits.','Worst-case comparisons for one key in a sorted array. A real database index has additional storage and write costs.','Each batch reads the same counter before writing. Only one increment survives per batch unless the updates run serially.'][mode]}</p></div>
 <div aria-live="polite">{data.map(([k,v])=><div className="bar" key={k}>{k}<b>{v}</b><div style={{width:Number(v)/max*100+'%'}}/></div>)}</div></div></div></section>
}

