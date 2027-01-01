import React,{useRef,useEffect,useState} from 'react'
import {Canvas,useFrame} from '@react-three/fiber'
import {Html} from '@react-three/drei/web/Html.js'
import {Sparkles} from '@react-three/drei/core/Sparkles.js'
import {useInView,useReducedMotion} from 'framer-motion'
import * as THREE from 'three'
import {studioPortrait} from './poses'

function Projection({color,metrics,still}){
  const rotor=useRef<THREE.Group>(null!)
  const lines=useRef<THREE.MeshBasicMaterial>(null!)
  const target=React.useMemo(()=>new THREE.Color(color),[color])
  useFrame((_,delta)=>{
    lines.current.color.lerp(target,still?1:1-Math.exp(-delta*5))
    if(!still) rotor.current.rotation.z+=Math.min(delta,.05)*.34
  })
  return <group rotation={[0,-.22,.055]}>
    <group position={[0,-.89,0]} rotation={[-1.36,0,0]}>
      <group ref={rotor}>
        {[1.15,1.46,1.66].map((r,i)=><mesh key={r}>
          <ringGeometry args={[r-.022,r,80,1,i*2,i===1?6.29:4.8]}/>
          <meshBasicMaterial color={color} transparent opacity={.65} side={THREE.DoubleSide}/>
        </mesh>)}
      </group>
      <mesh>
        <planeGeometry args={[2.45,2.45,9,9]}/>
        <meshBasicMaterial ref={lines} wireframe transparent opacity={.24} depthWrite={false}/>
      </mesh>
    </group>
    {!still&&<Sparkles count={42} size={2} speed={.5} scale={[4.4,3,1]} color={color}/>}
    <Html transform position={[0,.43,0]} distanceFactor={7} zIndexRange={[2,1]} pointerEvents="none">
      <div className="readout" style={{color}}>
        {metrics.map(([label,value])=><div key={label}>{label}<b>{value}</b></div>)}
      </div>
    </Html>
  </group>
}

export default function LaptopHologram3D({color,metrics}){
  const sheet=useRef<HTMLCanvasElement>(null)
  const visible=useInView(sheet,{margin:'120px'})
  const still=useReducedMotion()
  const [ready,setReady]=useState(false)
  useEffect(()=>{
    const img=new Image()
    img.onload=()=>{
      const ctx=sheet.current?.getContext('2d')
      if(!ctx)return
      ctx.drawImage(studioPortrait(img),586,0,1086,941,0,0,1086,941)
      setReady(true)
    }
    img.src=(window as any).localPoses?.studio||'./studio.png'
    return ()=>{img.onload=null}
  },[])
  return <div className="studioShot" aria-hidden="true">
    <canvas ref={sheet} width={1086} height={941}/>
    {ready&&visible&&<div className="projection">
      <Canvas dpr={[1,2]} resize={{offsetSize:true}} frameloop={still?'demand':'always'}
        camera={{position:[0,0,5],fov:40}} gl={{alpha:true}}>
        <Projection {...{color,metrics,still}}/>
      </Canvas>
    </div>}
  </div>
}
