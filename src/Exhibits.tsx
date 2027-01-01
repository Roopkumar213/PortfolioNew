import React,{useState} from 'react'
export {default as Exhibition} from './ProjectCover'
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

