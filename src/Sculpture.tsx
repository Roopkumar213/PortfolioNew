import React,{useMemo,useRef,useState} from 'react'
import {useFrame,useLoader,Canvas} from '@react-three/fiber'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as T from 'three'
import asset from './gallery.glb?inline'

function Model({stage,onStage,film,still}){
 const {scene}=useLoader(GLTFLoader,asset)
 const model=useMemo(()=>scene.clone(true),[scene])
 const ref=useRef<T.Group>(null)
 const [hover,set]=useState(-1)
 const ring=useMemo(()=>model.getObjectByName("Aperture")!,[model])
 const layers=useMemo(()=>model.children.filter(c=>c.name.startsWith('layer')).map(c=>({c,i:Number(c.name[5]),y:c.position.y})),[model])
 useFrame(({clock,camera,pointer},delta)=>{
  const time=film?film.current:still?0:clock.elapsedTime
  const g=ref.current!
  const target=film?time*.36:stage*.52+.55
  g.rotation.y=T.MathUtils.damp(g.rotation.y,target+(still?0:pointer.x*.28),still?1000:4,delta)
  g.rotation.x=.24+(still?0:.06*Math.sin(time*.65))
  g.position.y=still?0:Math.sin(time*1.2)*.08
  for(const {c,i,y} of layers){
   const active=i===(hover<0?stage:hover)
   c.position.y=y*(film?1+.27*Math.sin(time*.55):1)
   c.scale.x=c.scale.z=T.MathUtils.damp(c.scale.x,active&&!film?1.19:1,still?1000:6,delta)
  }
  if(film){
   camera.position.z=6+4.6*(1-Math.exp(-time*.38))+1.25*Math.sin(time*.6)
   camera.position.y=1.6*Math.cos(time*.37)
   camera.lookAt(0,0,0)
  }
 })
 const hit=e=>Number(e.object.name[5])
 return <><ambientLight intensity={1.25}/><directionalLight position={[2,6,3]} intensity={4}/><directionalLight position={[-5,-1,3]} color="#ff4232" intensity={4}/>
 <primitive object={ring}/>
 <group ref={ref} onPointerOver={e=>set(hit(e))} onPointerOut={()=>set(-1)} onClick={e=>{e.stopPropagation();onStage?.(hit(e))}}>
 {layers.map(({c})=><primitive key={c.uuid} object={c}/>)}</group></>
}
export default function Sculpture(props){
 const host=useRef<HTMLDivElement>(null)
 const [visible,setVisible]=useState(false)
 React.useEffect(()=>{
   const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting))
   observer.observe(host.current!)
   return ()=>observer.disconnect()
 },[])
 return <div style={{height:'100%'}} ref={host}><Canvas frameloop={props.still||!visible?"demand":"always"} camera={{position:[0,0,11],fov:33}} dpr={[1.5,2]} gl={{antialias:true,alpha:true,preserveDrawingBuffer:!!props.film}} fallback={<span/>}><Model {...props}/></Canvas></div>
}

