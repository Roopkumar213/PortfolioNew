import React, {useRef} from 'react'
import {Canvas, useFrame} from '@react-three/fiber'
import {Float} from '@react-three/drei/core/Float.js'
import {Sparkles} from '@react-three/drei/core/Sparkles.js'
import * as T from 'three'

function Orbit({index, active, still}) {
  const track = useRef<T.Group>(null!)
  const glow = useRef<T.MeshBasicMaterial>(null!)
  const strength = useRef(0)
  const radius = 1 + index * .095
  useFrame(({clock}, delta) => {
    const dt = Math.min(delta,.05)
    const power = strength.current = T.MathUtils.damp(strength.current, Number(active), 8, dt)
    if (!still) {
      track.current.rotation.z += dt * (.35 + index*.14 + power*1.6)
      track.current.rotation.y += dt * (.13 + index*.05 + power*.45)
    }
    const pulse = still ? 0 : Math.sin(clock.elapsedTime*5)
    glow.current.opacity = .08 + power*(.44 + pulse*.16)
    track.current.scale.setScalar(1 + power*(.04 + pulse*.025))
  })
  return <group rotation={[0,0,index*Math.PI/4]}>
    <group ref={track} rotation={[1.13,index*.35,index]}>
      <mesh>
        <torusGeometry args={[radius,active?.021:.009,8,112]}/>
        <meshBasicMaterial color={active?'#ff375b':'#ff96a5'} transparent opacity={active?1:.7}/>
      </mesh>
      <mesh>
        <torusGeometry args={[radius,.048,8,112]}/>
        <meshBasicMaterial ref={glow} color="#ff002b" transparent blending={T.AdditiveBlending} depthWrite={false}/>
      </mesh>
      <mesh position={[radius,0,0]}>
        <sphereGeometry args={[.041,12,8]}/><meshBasicMaterial color="white"/>
      </mesh>
    </group>
  </group>
}

function Engine({activeCategory, still, cursor}) {
  const body = useRef<T.Group>(null!)
  const core = useRef<T.Group>(null!)
  useFrame(({clock},dt)=>{
    if(still) return
    body.current.rotation.x = T.MathUtils.damp(body.current.rotation.x,-cursor.current.y*.42,6,dt)
    body.current.rotation.y = T.MathUtils.damp(body.current.rotation.y,cursor.current.x*.52,6,dt)
    core.current.scale.setScalar(1 + .09*Math.sin(clock.elapsedTime*3))
  })
  return <Float enabled={!still} speed={2} floatIntensity={.35} rotationIntensity={.4}>
    <group ref={body}>
      <group ref={core}>
        <mesh><sphereGeometry args={[.245,32,24]}/><meshBasicMaterial color="#fffafa"/></mesh>
        {[.29,.36,.46,.62].map((r,i)=><mesh key={r}>
          <sphereGeometry args={[r,32,24]}/>
          <meshBasicMaterial color="#ff002a" transparent opacity={.85/(i+1)} depthWrite={false} blending={T.AdditiveBlending}/>
        </mesh>)}
      </group>
      {[0,1,2,3].map(i=><Orbit key={i} index={i} active={activeCategory===i} still={still}/>)}
      {!still && <Sparkles count={56} scale={2.9} size={2.8} speed={.5} color="#ff6480"/>}
    </group>
  </Float>
}

export default function GyroCore3D({activeCategory, still, cursor, visible}) {
  return <Canvas resize={{offsetSize:true}} dpr={[1,2]} camera={{position:[0,0,5], fov:37}}
    gl={{alpha:true,antialias:true}} frameloop={visible && !still?'always':'demand'}>
    <Engine {...{activeCategory,still,cursor}}/>
  </Canvas>
}
