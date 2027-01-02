import {Basket,RouteMap} from './WorkspaceArt'
import React,{useEffect,useRef,useState} from 'react'
import {work,github} from './content'
import {systems} from './workspaceData'

const titles=['A shop that listens.','Where’s my bus?','Every decision has a path.','Small links. Big engineering.']
const descriptions=[
 'A voice-first retail platform that helps small merchants manage inventory, billing, sales and customer credit through natural conversations.',
 'A real-time college transport platform connecting students with live bus locations and arrival information.',
 'A conversational underwriting workflow that coordinates applicant onboarding, verification and eligibility assessment.',
 'A URL shortening system exploring identifier generation, concurrency, redirection and asynchronous analytics.'
]
function Order(){
 const [step,set]=useState(0),[stock,update]=useState(12)
 useEffect(()=>{
  if(step<1||step>=4)return
  const id=setTimeout(()=>set(step+1),790)
  return ()=>clearTimeout(id)
 },[step])
 return <div className="ws-order">
  <Basket/>
  <div className="ws-receipt">
   <small>RICE　/　{stock} IN STOCK</small>
   <h3>{['Voice checkout','“Sell two packets of rice.”','Sale · 2 × rice','Checking stock…','Confirm 2 × ₹60?','Receipt · ₹120 paid','Cancelled · Stock unchanged'][step]}</h3>
   {step===4?<><button onClick={()=>{update(stock-2);set(5)}}>Confirm sale</button><button onClick={()=>set(6)}>Cancel</button></>:step>0&&step<4?<div className="ws-wave">▂▅▂▇▃▅▂▆▃▅▂</div>:<button onClick={()=>{if(stock<2)update(12);set(1)}}>Try a voice order</button>}
  </div>
 </div>
}
function Bus(){
 const [running,start]=useState(false),[gps,connect]=useState(true),[x,position]=useState(0),[age,delay]=useState(0)
 useEffect(()=>{
  if(!running)return
  const id=setInterval(()=>gps?position(n=>(n+1)%101):delay(a=>a+10),500)
  return ()=>clearInterval(id)
 },[running,gps])
 return <>
  <RouteMap progress={x} online={gps}/>
  <h3>{!gps?(age>=180?'Offline':age>=30?'Stale location':'GPS disconnected'):running?'Tracking':'Paused'} · GPS age {age}s · ETA {age>=30?'unavailable':Math.ceil((100-x)/5)+' min'}</h3>
  <p>Illustrative clock · 10 seconds per update</p>
  <button onClick={()=>start(!running)}>{running?'Pause tracking':'Start journey'}</button>
  <button onClick={()=>{connect(!gps);if(!gps){delay(0);position(n=>(n+Math.floor(age/10))%101)}start(true)}}>{gps?'Disconnect GPS':'Restore connection'}</button>
 </>
}
function Loan(){
 const [pass,select]=useState(true)
 return <>
  <div className="ws-paper" key={String(pass)}>
   <small>FICTIONAL APPLICANT / {pass?'A':'B'}</small>
   {['Application','Coordinator','Identity verified',pass?'Eligible':'Eligibility failed',pass?'Additional checks':'Additional checks skipped',pass?'Ready for review':'Stopped early'].map((name,i)=>
    <div key={name} style={{animationDelay:i*.19+'s'}}>0{i+1}　{name}</div>)}
  </div>
  <button aria-pressed={pass} onClick={()=>select(true)}>Eligible example</button>
  <button aria-pressed={!pass} onClick={()=>select(false)}>Early exit</button>
 </>
}
function Shortener(){
 const [url,edit]=useState('https://example.org/products/engineering'),[links,save]=useState<string[]>([])
 const [hits,record]=useState(0),[pending,wait]=useState(false)
 const id=links.length+48065
 function encode(n:number):string{
  return (n>=62?encode(Math.floor(n/62)):'')+'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'[n%62]
 }
 useEffect(()=>{
  if(!pending)return
  const timer=setTimeout(()=>{record(n=>n+1);wait(false)},900)
  return ()=>clearTimeout(timer)
 },[pending])
 return <>
  <div className="ws-tunnel" key={id} aria-hidden="true">
   {[0,1,2,3,4,5,6].map(i=><i key={i} style={{transform:'translateZ('+(-i*48)+'px) rotateZ('+(i*7)+'deg)'}}/>)}
   <b>{links.length?encode(id):'62'}</b>
  </div>
  <form onSubmit={e=>{e.preventDefault();save([...links,url]);record(0);wait(false)}}>
   <label>Sample destination<input type="url" pattern="https?://.+" required value={url} onChange={e=>edit(e.target.value)}/></label>
   <button>Shorten locally</button>
  </form>
  {links.length>0&&<div className="ws-link" key={id}>
   <p>ID {id} → Base62 → {encode(id)}</p>
   <h3>short.example/{encode(id)}</h3>
   <p>Stored → {links.at(-1)}</p>
   <button disabled={pending} onClick={()=>wait(true)}>Simulate redirect</button>
   <p>{pending?'Destination resolved · Analytics queued':'Analytics · '+hits+' visits'}</p>
  </div>}
 </>
}
const demos=[Order,Bus,Loan,Shortener]

function Architecture({index}:{index:number}){
 const {flow,notes}=work[index]
 const [step,set]=useState(0),[running,play]=useState(false)
 useEffect(()=>{
  if(!running)return
  if(step===flow.length-1){play(false);return}
  const timer=setTimeout(()=>set(step+1),1550)
  return ()=>clearTimeout(timer)
 },[step,running,flow])
 return <>
  <div className="ws-stack" data-running={running}>
   {flow.map((name,i)=><button key={name} aria-pressed={step===i} onClick={()=>{play(false);set(i)}}>0{i+1}　{name}</button>)}
  </div>
  <p aria-live="polite">{notes[step]}</p>
  <button onClick={()=>{if(step===flow.length-1){set(0);play(true)}else play(!running)}}>{running?'Pause':step===flow.length-1?'Replay':step?'Resume':'Trace request'}</button>
  <button onClick={()=>{play(false);set(0)}}>Reset view</button>
  <details><summary>Architecture transcript</summary>{notes.map((note,i)=><p key={note}>{flow[i]} — {note}</p>)}</details>
 </>
}
type Props={index:number,pick:(n:number)=>void,close:()=>void}
export default function ProjectWorkspace({index,pick,close}:Props){
 const [mode,set]=useState<'preview'|'demo'|'architecture'>('preview')
 const [failed,fail]=useState(false)
 const body=useRef<HTMLDivElement>(null),touch=useRef([0,0])
 const item=work[index],system=systems[index],Demo=demos[index]
 function change(n:number){pick((n+4)%4);set('preview');fail(false);body.current?.scrollTo(0,0)}
 useEffect(()=>{
  function key(e:KeyboardEvent){
   if(document.querySelector('.ws-flight [inert]'))return
   if(e.altKey||e.metaKey||e.ctrlKey||(e.target as Element).closest('input,video,textarea'))return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();change(index+(e.key==='ArrowRight'?1:-1))}
  }
  window.addEventListener('keydown',key)
  return ()=>window.removeEventListener('keydown',key)
 },[index])
 useEffect(()=>{body.current?.scrollTo(0,0)},[mode])
 return <div className={'ws-room theme'+index} style={{'--tint':system.color} as React.CSSProperties}
  onTouchStart={e=>{touch.current=[e.touches[0].clientX,e.touches[0].clientY]}}
  onTouchEnd={e=>{
   const dx=e.changedTouches[0].clientX-touch.current[0]
   if(Math.abs(dx)>72&&Math.abs(dx)>2*Math.abs(e.changedTouches[0].clientY-touch.current[1])&&!(e.target as Element).closest('input,video'))change(index+(dx<0?1:-1))
  }}>
  <div className="ws-bar"><strong aria-live="polite">0{index+1}　/　{item.name}</strong>
   <button data-first onClick={close} aria-label="Back to Portfolio"><span>Back to Portfolio　</span>✕</button></div>
  <div className="ws-body" ref={body}>
   <div className="ws-product" key={index}>
    <div className={'ws-visual '+mode}>
     {mode==='preview'&&!failed?<button className="ws-shot" aria-label="Open interactive demo" onClick={()=>set('demo')}><img src={system.image} alt={item.name+' website preview'} onError={()=>fail(true)}/></button>:
      <div className="ws-sim"><small>{mode==='architecture'?'REQUEST FLOW':'INTERACTIVE DEMO · SIMULATED'}</small>{mode==='architecture'?<Architecture index={index}/>:<Demo/>}</div>}
    </div>
    <div className="ws-story">
     <small>{item.type}</small><h2>{titles[index]}</h2>
     <p>{descriptions[index]}</p>
     <p><strong>Engineering decision</strong><br/>{item.decision}</p>
     <p className="ws-tech">{system.tech.join('　/　')}</p>
     <button onClick={()=>set(mode==='demo'?'preview':'demo')}>{mode==='demo'?'Product preview':'Interactive demo ↗'}</button>
     <button onClick={()=>set(mode==='architecture'?'preview':'architecture')}>{mode==='architecture'?'Return to product':'Under the Hood'}</button>
     <div><a href={system.url} target="_blank" rel="noreferrer">Live website ↗</a><a href={github+'/'+item.repo} target="_blank" rel="noreferrer">GitHub ↗</a></div>
     <details><summary>Engineering notes</summary>
      <p>{item.problem}</p><p>{system.design}</p><p>{item.result.replace(/�/g,'·')}</p>
      {index<2&&<><p>{index===0?'Test plan — Replay a payment twice and verify one sale and one stock deduction. Cancel a draft and verify no change.':'Test plan — Send readings around each freshness threshold and verify that subscribers receive only their own bus updates.'}</p>
       <video controls playsInline preload="none" muted poster={system.image} src={index===0?'./dukaan.webm':'./kec.webm'} aria-label={item.name+' illustrated walkthrough'}/></>}
     </details>
    </div>
   </div>
  </div>
  <div className="ws-dock">
   <button aria-label="Previous project" onClick={()=>change(index-1)}>←</button>
   {work.map((p,i)=><button key={p.repo} aria-label={p.name} aria-pressed={index===i} onClick={()=>change(i)}>0{i+1}<span>　{p.name}</span></button>)}
   <button aria-label="Next project" onClick={()=>change(index+1)}>→</button>
  </div>
 </div>
}