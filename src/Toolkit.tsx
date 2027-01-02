import React,{Suspense,lazy,useEffect,useRef,useState} from 'react'
import {useInView} from 'framer-motion'
import {groups,path} from './stackData'
import {github,work} from './content'

const Core=lazy(()=>import('./GyroCore3D'))
const tau=Math.PI*2
class MechanicalFallback extends React.Component<{children:React.ReactNode},{failed:boolean}>{
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed?null:this.props.children}
}

function position(theta:number){
 const x=Math.cos(theta)*.354,y=Math.sin(theta)*.279
 return {x,y,z:.043*Math.sin(theta+.48)}
}

export default function Toolkit(){
 const section=useRef<HTMLElement>(null),space=useRef<HTMLDivElement>(null)
 const plane=useRef<HTMLDivElement>(null),line=useRef<SVGLineElement>(null)
 const visible=useInView(section,{amount:.03})
 const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches)
 useEffect(()=>{
   const mq=matchMedia('(prefers-reduced-motion: reduce)')
   const update=()=>setReduced(mq.matches)
   mq.addEventListener('change',update)
   return ()=>mq.removeEventListener('change',update)
 },[])
 const [paused,pause]=useState(false),[small,phone]=useState(false)
 const [ready,show]=useState(false),[supported,support]=useState(false)
 const [category,change]=useState(0),[index,select]=useState(0)
 const [flow,toggle]=useState(false),[hidden,hide]=useState(document.hidden)
 const cursor=useRef({x:0,y:0}),phase=useRef(0),drag=useRef<number|null>(null)
 const redraw=useRef<(dt:number)=>void>(()=>{}),speed=useRef(1),focus=useRef(false),orientation=useRef(0)
 const group=groups[category],tool=group.tools[index]
 const running=visible&&!hidden&&!paused&&!reduced
 useEffect(()=>{
   const box=space.current!
   const resize=()=>{
     phone(innerWidth<=940)
     // Full 1024 × 1536 source, palm centre (191, 526), no object-fit crop.
     const img=box.querySelector('img')!
     box.style.setProperty('--hand-x',img.offsetLeft+img.offsetWidth*191/1024+'px')
     box.style.setProperty('--hand-y',img.offsetTop+img.offsetHeight*526/1536+'px')
   }
   const observer=new ResizeObserver(()=>{resize();redraw.current(0)})
   observer.observe(box);observer.observe(box.querySelector('img')!);resize()
   const track=()=>hide(document.hidden)
   document.addEventListener('visibilitychange',track)
   return ()=>{observer.disconnect();document.removeEventListener('visibilitychange',track)}
 },[])
 useEffect(()=>{
   if(!visible||supported)return
   const temp=document.createElement('canvas')
   const gl=temp.getContext('webgl2')
   if(gl){gl.getExtension('WEBGL_lose_context')?.loseContext();support(true)}
 },[visible,supported])
 function switchTo(n:number){
   if(n===category)return
   const parent=plane.current?.parentElement
   if(!reduced&&parent&&plane.current){
     parent.querySelector('[data-retiring]')?.remove()
     const old=plane.current.cloneNode(true) as HTMLElement
     old.inert=true;old.dataset.retiring='';old.setAttribute('aria-hidden','true')
     old.style.animation='none';old.style.pointerEvents='none'
     parent.appendChild(old)
     const exit=old.animate([{transform:'scale(1)',opacity:1},{transform:'scale(.15)',opacity:0}],{duration:215,easing:'ease-in'})
     exit.onfinish=()=>old.remove()
   }
   change(n);select(0);toggle(false);phase.current=0;orientation.current=0;focus.current=false
 }
 function pick(n:number){
   select(n);toggle(false)
   orientation.current=1.24-phase.current-tau*n/group.tools.length
 }
 // The WebGL frame drives the HTML medallions too. No React updates per frame.
 function tick(dt:number){
   const box=plane.current
   if(!box)return
   const ease=1-Math.exp(-dt*6)
   speed.current+=((focus.current ? .05 : .65)-speed.current)*ease
   if(running&&drag.current===null){
     phase.current+=dt*.095*speed.current
     const delta=orientation.current
     const movement=Math.atan2(Math.sin(delta),Math.cos(delta))*ease
     phase.current+=movement;orientation.current-=movement
   }
   const size=box.offsetWidth
   Array.from(box.children).forEach((node,n)=>{
     const el=node as HTMLElement
     const {x,y,z}=position(phase.current+tau*n/group.tools.length)
     const depth=z+(n===index ? .034 : 0)
     el.dataset.low=String(y>.17)
     el.style.transform='translate3d('+size*x+'px,'+size*y+'px,'+size*depth+'px)'
     if(n===index&&line.current){
       line.current.setAttribute('x2',String(x*100))
       line.current.setAttribute('y2',String(y*100))
     }
   })
 }
 redraw.current=tick
 useEffect(()=>{tick(0)},[index,category,small,ready])
 return <section id="stack" ref={section} aria-label="Technology stack"
  data-enter={visible} data-moving={running} onPointerMove={e=>{
   if(!running||e.pointerType!=='mouse')return
   const r=e.currentTarget.getBoundingClientRect()
   cursor.current={x:(e.clientX-r.left)/r.width*2-1,y:(e.clientY-r.top)/r.height*2-1}
  }}>
  <div className="ou-heading">
   <small>02　/　TECHNOLOGY STACK</small>
   <h2><span>EVERYTHING</span><em>IN ORBIT.</em></h2>
   <p>From real-time communication to intelligent workflows, these are the technologies behind the systems I build.</p>
  </div>
  <div className="ou-stage" ref={space}>
    <img className="ou-person" alt="" src="./gesture.webp" width="1024" height="1536" loading="lazy"/>
    <div className="ou-light" aria-hidden="true"/>
    <div className="ou-system" style={{'--count':group.tools.length} as React.CSSProperties}>
     <svg viewBox="-50 -50 100 100" className="ou-tracks" aria-hidden="true">
      <ellipse rx="35.4" ry="27.9"/><ellipse rx="39" ry="31" strokeDasharray=".25 1.7"/>
      <ellipse rx="40" ry="23" transform="rotate(-24)"/>
      <ellipse rx="38" ry="20" transform="rotate(29)"/>
      <line ref={line} x1="0" y1="0" x2="35" y2="0"/>
     </svg>
     <div className="ou-machine" aria-hidden="true">
      {!ready&&<div className="ou-dial"><i/><i/><i/></div>}
      {supported&&<MechanicalFallback><Suspense fallback={null}>
       <Core target={category*1.57+index*.85} {...{running,reduced,small,cursor,tick}} onReady={()=>show(true)}/>
      </Suspense></MechanicalFallback>}
     </div>
     <div className="ou-plane" ref={plane} key={category}
      onPointerDown={e=>{drag.current=e.clientX}}
      onPointerMove={e=>{
        if(drag.current===null||e.pointerType==='mouse'&&!e.buttons)return
        const dx=e.clientX-drag.current
        if(Math.abs(dx)<3)return
        drag.current=e.clientX;orientation.current=0;phase.current+=dx*.009;tick(0)
      }} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null} onPointerLeave={()=>drag.current=null}>
      {group.tools.map(({name,icon},n)=>{
        const {x,y}=position(tau*n/group.tools.length)
        return <button type="button" key={name} aria-label={name} aria-pressed={n===index}
         style={{left:'50%',top:'50%',transform:'translate3d('+x*100+'cqw,'+y*100+'cqw,0)'}}
         onFocus={()=>focus.current=true} onBlur={()=>focus.current=false}
         onPointerEnter={e=>{if(e.pointerType==='mouse')focus.current=true}} onPointerLeave={()=>focus.current=false}
         onClick={()=>pick(n)}>
          <span className="ou-medal">{/^[a-z]/.test(icon)?<img src={'./orbit/'+icon+'.svg'} alt=""/> :icon==='⇄'||icon==='↳'?<svg viewBox="0 0 24 24" width="58%" fill="none" stroke={icon==='⇄'?'#6fdada':'#ffb379'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon==='⇄'?<path d="M4 8h16l-4-4M20 16H4l4 4"/>:<><path d="M12 6v4M4 16v-6h16v6M12 10v6"/>{[[12,4],[4,18],[12,18],[20,18]].map(([x,y])=><circle key={x+'-'+y} cx={x} cy={y} r="2"/>)}</>}</svg>:icon}</span>
          <span className="ou-label">{name}</span>
        </button>
      })}
     </div>
    </div>
    {ready&&!reduced&&<button className="ou-pause" onClick={()=>pause(!paused)}>{paused?'▷ Resume orbit':'Ⅱ  Pause orbit'}</button>}
  </div>
  <div className="ou-copy">
    <div role="group" aria-label="Skill categories" className="ou-categories">
      {groups.map(({title},i)=><button key={title} aria-pressed={i===category} onClick={()=>switchTo(i)}>
        <span>0{i+1}</span>{title}
      </button>)}
    </div>
    <div className="ou-details" aria-live="polite" aria-atomic="true">
      <div key={tool.name}><h3>{tool.name}</h3><p>{tool.description}</p>
      {!!tool.projects.length&&<div className="ou-projects"><small>Used in</small>{tool.projects.map(p=>
       <a href={github+'/'+p.repo} key={p.name} target="_blank" rel="noreferrer">{p.name} ↗</a>)}</div>}
      </div>
    </div>
    <div className="ou-actions">
      <button aria-expanded={flow} onClick={()=>toggle(!flow)}>See it in action {flow?'−':'↗'}</button>
      <details><summary>All skills</summary>
        {groups.map(g=><p key={g.title}><b>{g.title}</b>　{g.tools.map(t=>t.name).join(' · ')}</p>)}
      </details>
    </div>
    {flow&&<div className="ou-flow">
      <a href={github+'/'+work[0].repo}>DukaanSaathi · Voice order ↗</a>
      <ol>{path.map((label,n)=><li key={label} style={{animationDelay:n*.85+'s'}}>{label}</li>)}</ol>
      <p>The server checks stock and prices. The merchant confirms before the sale updates inventory.</p>
    </div>}
  </div>
 </section>
}
