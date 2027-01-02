import React,{useLayoutEffect,useEffect,useRef,useState,lazy,Suspense} from 'react'
import {useInView} from 'framer-motion'
import {studioPortrait} from './poses'
import {work,github} from './content'
import {systems} from './workspaceData'

const workspace=()=>import('./ProjectWorkspace')
const Workspace=lazy(workspace)
const camera=()=>import('./StudioCamera')
type Stage='studio'|'list'|'enter'|'exit'|'workspace'

export default function Exhibition(){
 const section=useRef<HTMLElement>(null),photo=useRef<HTMLCanvasElement>(null)
 const modal=useRef<HTMLDialogElement>(null),screen=useRef<HTMLDivElement>(null)
 const canvas=useRef<HTMLCanvasElement>(null),panel=useRef<HTMLDivElement>(null)
 const [stage,setStage]=useState<Stage>('studio'),[index,pick]=useState(0)
 const [fallback,setFallback]=useState(false)
 const active=useInView(section,{margin:'300px',once:true})
 const seen=useRef(false),instant=useRef(false)
 const trigger=useRef<HTMLElement|null>(null)
 const move=stage==='enter'||stage==='exit'
 useEffect(()=>{
  if(!active)return
  const img=new Image()
  img.onload=()=>{
   const ctx=photo.current?.getContext('2d')
   if(ctx)ctx.drawImage(studioPortrait(img),586,0,1086,941,0,0,1086,941)
  }
  img.onerror=()=>setFallback(true)
  img.src='./studio.png'
  void camera().catch(()=>{})
  void workspace().catch(()=>{})
  return ()=>{img.onload=null;img.onerror=null}
 },[active])
 function open(list:boolean){
  if(modal.current?.open)return
  trigger.current=document.activeElement as HTMLElement
  instant.current=list||matchMedia('(prefers-reduced-motion: reduce)').matches
  history.pushState({...history.state,roopWorkspace:true},'',location.href)
  modal.current!.showModal()
  setStage(list?'list':instant.current?'workspace':'enter')
 }
 function close(){
  if(stage==='exit'||stage==='studio')return
  if(history.state?.roopWorkspace)history.back()
  else setStage('studio')
 }
 useEffect(()=>{
  function back(){
   if(history.state?.roopWorkspace){modal.current?.showModal();setStage('workspace');return}
   setStage(s=>s==='workspace'&&!instant.current?'exit':'studio')
  }
  addEventListener('popstate',back)
  return ()=>removeEventListener('popstate',back)
 },[])
 useLayoutEffect(()=>{
  if(stage==='studio'){
   modal.current?.close();trigger.current?.focus({preventScroll:true})
   section.current?.style.removeProperty('--fade')
   section.current?.style.removeProperty('--focus')
   return
  }
  modal.current?.querySelector<HTMLElement>(move?'.ws-skip':'[data-first]')?.focus({preventScroll:true})
  if(!move){panel.current?.removeAttribute('style');screen.current?.removeAttribute('style');return}
  const dlg=modal.current!,surface=canvas.current!,display=panel.current!,container=section.current!
  const reverse=stage==='exit',mq=matchMedia('(prefers-reduced-motion: reduce)')
  let disposed=false,id=0,model:ReturnType<typeof import('./StudioCamera').createCamera>|undefined
  const finish=()=>{
   if(disposed)return
   seen.current=true
   setStage(reverse?'studio':'workspace')
  }
  const fail=()=>{instant.current=true;finish()}
  surface.addEventListener('webglcontextlost',fail)
  mq.addEventListener('change',fail)
  const timeout=setTimeout(fail,1800)
  if(mq.matches)fail()
  else camera().then(mod=>{
   if(disposed)return
   model=mod.createCamera(surface,display)
   clearTimeout(timeout)
   const start=performance.now(),duration=reverse?1500:innerWidth<760?1800:seen.current?1550:2650
   const clamp=(n:number)=>Math.min(1,Math.max(0,n))
   function draw(){
    if(disposed)return
    const elapsed=clamp((performance.now()-start)/duration)
    const t=reverse?1-elapsed:elapsed
    container.style.setProperty('--fade',String(1-clamp((t-.07)*5)))
    container.style.setProperty('--focus',String(clamp(t*3)))
    dlg.style.setProperty('--shade',String(clamp((t-.13)*7)))
    screen.current!.style.opacity=String(clamp((t-.216)*10))
    try{model!.frame(t)}catch{fail();return}
    if(elapsed===1)finish()
    else id=requestAnimationFrame(draw)
   }
   draw()
  }).catch(fail)
  return ()=>{
   disposed=true;clearTimeout(timeout);cancelAnimationFrame(id);model?.dispose()
   mq.removeEventListener('change',fail);surface.removeEventListener('webglcontextlost',fail)
   dlg.style.removeProperty('--shade')
  }
 },[stage])
 return <section id="work" ref={section}>
  <div className="ws-copy">
   <small>03 &nbsp; / &nbsp; SELECTED PROJECTS</small>
   <h2>Built by me.<br/><em>Explore it yourself.</em></h2>
   <p>Four projects. Four different engineering challenges. Explore the products and the systems behind them.</p>
  </div>
  <div className="ws-portrait">{fallback?<img alt="" src="./stand.webp"/>:<canvas ref={photo} width="1086" height="941" aria-hidden="true"/>}</div>
  <div className="ws-actions">
   <button onClick={()=>open(false)}>Explore Projects <span>↗</span></button>
   <button onClick={()=>open(true)}>View project list</button>
   <small>04 PROJECTS</small>
  </div>
  <dialog ref={modal} className={'ws-dialog ws-'+stage} aria-label="Project workspace" onCancel={e=>{e.preventDefault();close()}}>
   {(move||stage==='workspace')&&<div className="ws-flight" ref={screen}>
    {move&&<canvas ref={canvas}/>}
    <div className="ws-panel" ref={panel} inert={move}>
     <div className="ws-snapshot">
      <Suspense fallback={<button onClick={close}>Back to Portfolio</button>}>
       <Workspace {...{index,pick,close}}/>
      </Suspense>
     </div>
    </div>
   </div>}
   {move&&<>
    <button data-first className="ws-skip" onClick={()=>{instant.current=true;setStage(stage==='exit'?'studio':'workspace')}}>Skip animation →</button>
    {stage==='enter'&&<button className="ws-cancel" onClick={close}>Back to Portfolio ×</button>}
   </>}
   {stage==='list'&&<div className="ws-directory">
    <button data-first onClick={close}>← Back to Portfolio</button>
    <h2>Project list</h2>
    {work.map((p,i)=><article key={p.repo}>
     <button onClick={()=>{pick(i);setStage('workspace')}}>0{i+1}　{p.name} ↗</button>
     <a href={systems[i].url} target="_blank" rel="noreferrer">Live website ↗</a>
     <a href={github+'/'+p.repo} target="_blank" rel="noreferrer">GitHub ↗</a>
    </article>)}
   </div>}

  </dialog>
 </section>
}