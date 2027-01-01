import React,{useMemo,useRef} from 'react'
import {Canvas,useFrame} from '@react-three/fiber'
import {Sparkles} from '@react-three/drei/core/Sparkles.js'
import type {MotionValue} from 'framer-motion'
import * as T from 'three'

type Props={
  progress:MotionValue<number>
  cursor:React.MutableRefObject<{x:number,y:number}>
  still:boolean
}

// The left edge follows a board grid. The opposite edge fans into a network.
function lattice(){
  const wires:number[]=[],pads:number[]=[],junctions:number[]=[]
  const grid:T.Vector3[][]=[]
  const link=(a:T.Vector3,b:T.Vector3)=>wires.push(...a.toArray(),...b.toArray())
  for(let x=0;x<6;x++){
    grid[x]=[]
    for(let y=0;y<5;y++){
      const f=x/5
      const p=new T.Vector3(
        (x-2.5)*.5+.18*f*Math.sin(y*5+x),
        (y-2)*.49+.25*f*Math.cos(x*4+y),
        f*Math.sin(x*3+y*2)*.92
      )
      grid[x][y]=p
      pads.push(...p.toArray())
      if((x+y*2)%4===0)junctions.push(...p.toArray())
      if(y&&((x+y)%3!==0||x>2))link(p,grid[x][y-1])
      if(x)link(p,grid[x-1][y])
      if(x>=3&&y)link(p,grid[x-1][y-1])
      if(x===0){
        const corner=p.clone().add(new T.Vector3(-.18,.18,0))
        link(p,corner)
        link(corner,corner.clone().add(new T.Vector3(-.26,0,0)))
      }
    }
  }
  return [wires,pads,junctions].map(values=>new Float32Array(values))
}

function Network({progress,cursor,still}:Props){
  const root=useRef<T.Group>(null!)
  const [wires,pads,hubs]=useMemo(lattice,[])
  useFrame(({clock},dt)=>{
    if(still)return
    const group=root.current,t=clock.elapsedTime,p=progress.get()
    const smooth=(from:number,to:number)=>T.MathUtils.damp(from,to,5,Math.min(dt,.08))
    group.rotation.y=smooth(group.rotation.y,-.62+p*1.14+cursor.current.x*.25+Math.sin(t*.34)*.23)
    group.rotation.x=smooth(group.rotation.x,.22-cursor.current.y*.2+Math.cos(t*.3)*.1)
    group.rotation.z=-.36+p*.42+Math.sin(t*.21)*.08
    group.scale.setScalar(.91+.1*p)
    group.position.y=.08*Math.sin(t*.55)
  })
  return <group ref={root} rotation={[.22,-.48,-.35]}>
    <lineSegments>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[wires,3]}/></bufferGeometry>
      <lineBasicMaterial color="#ff7486" transparent opacity={.48} blending={T.AdditiveBlending} depthWrite={false}/>
    </lineSegments>
    {[pads,hubs].map((positions,i)=><points key={i}>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[positions,3]}/></bufferGeometry>
      <pointsMaterial size={i ? .078 : .038} color={i?'#ffdbcb':'#ff6474'} transparent opacity={.93} depthWrite={false}/>
    </points>)}
    {!still&&<Sparkles count={38} size={2.2} speed={.25} scale={[3.6,3,2]} color="#ff9b92"/>}
  </group>
}

export default function JourneyArtifact3D(props:Props){
  return <Canvas dpr={[1,2]} camera={{position:[0,0,5.4],fov:39}} resize={{offsetSize:true}}
    gl={{alpha:true,antialias:true,powerPreference:'low-power'}} frameloop={props.still?'demand':'always'}>
    <Network {...props}/>
  </Canvas>
}
