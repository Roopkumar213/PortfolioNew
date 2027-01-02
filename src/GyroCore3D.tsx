import React,{useLayoutEffect,useRef} from 'react'
import {Canvas,useFrame} from '@react-three/fiber'
import * as T from 'three'

type Props={tick:(dt:number)=>void,target:number, running:boolean, reduced:boolean, small:boolean,
 cursor:React.MutableRefObject<{x:number,y:number}>, onReady:()=>void}
const tau=2*Math.PI
const silver='#c7c6ce'
function Teeth({count,radius,depth,color,width=.026}:{count:number,radius:number,depth:number,color:string,width?:number}){
 const ref=useRef<T.InstancedMesh>(null!)
 useLayoutEffect(()=>{
  const obj=new T.Object3D()
  for(let i=0;i<count;i++){
   const angle=tau*i/count
   obj.position.set(Math.cos(angle)*radius,Math.sin(angle)*radius,0)
   obj.rotation.z=angle
   obj.scale.set(i%5===0?1.55:1,1,1)
   obj.updateMatrix()
   ref.current.setMatrixAt(i,obj.matrix)
  }
  ref.current.instanceMatrix.needsUpdate=true
 },[count,radius])
 return <instancedMesh ref={ref} args={[undefined,undefined,count]}>
  <boxGeometry args={[depth,width,.034]}/>
  <meshStandardMaterial color={color} roughness={.3} metalness={.5}/>
 </instancedMesh>
}
function Mechanism({tick,target,running,reduced,small,cursor,onReady}:Props){
 const body=useRef<T.Group>(null!),rotor=useRef<T.Group>(null!)
 const rings=useRef<T.Group[]>([])
 const time=useRef(0), intro=useRef(reduced?1:0),ready=useRef(false)
 const segments=small?52:96
 useFrame((_,delta)=>{
  const dt=Math.min(.05,delta)
  if(!ready.current){ready.current=true;onReady()}
  if(running)time.current+=dt
  intro.current=running?Math.min(1,intro.current+dt*1.1):1
  const a=1-(1-intro.current)**3,t=time.current
  const blend=running?1-Math.exp(-dt*6):1
  const turn=rotor.current.rotation
  turn.z+=Math.atan2(Math.sin(target-turn.z),Math.cos(target-turn.z))*blend
  body.current.rotation.x=T.MathUtils.lerp(body.current.rotation.x,.24+cursor.current.y*.066,blend)
  body.current.rotation.y=T.MathUtils.lerp(body.current.rotation.y,-.31+cursor.current.x*.066,blend)
  rotor.current.position.z=(1-a)*.68
  rings.current.forEach((ring,i)=>{
   const open=Math.max(.01,Math.min(1,a*1.5-i*.23))
   ring.scale.setScalar(open)
   ring.rotation.set([.89,.16,-.56][i]+.29*Math.sin(t*.41+i),[.24,1.05,.43][i]+.19*Math.cos(t*.62+i),i*1.85+turn.z*.28+t*[.16,-.23,.12][i])
  })
  tick(dt)
 })
 return <group ref={body}>
  {[1.07,1.28,1.49].map((r,i)=><group key={r} ref={el=>{if(el)rings.current[i]=el}}>
    <mesh><torusGeometry args={[r,.047,10,segments]}/><meshStandardMaterial color={silver} metalness={.72} roughness={.24}/></mesh>
    <mesh position-z={.048}><torusGeometry args={[r,.011,6,segments]}/><meshBasicMaterial color={i===1?'#ffbbc0':'#ff314e'}/></mesh>
    <Teeth count={small?24:48} radius={r-.048} depth={.072} color="#bebac3"/>
    {[-1,1].map(side=><mesh key={side} position-x={side*r} rotation-z={Math.PI/2}>
      <cylinderGeometry args={[.08,.08,.14,12]}/><meshStandardMaterial color="#ff667a" emissive="#891027"/>
    </mesh>)}
    <mesh position-y={r} position-z={.055}><sphereGeometry args={[.044,10,8]}/><meshBasicMaterial color="#fff0df"/></mesh>
  </group>)}
  <group ref={rotor}>
   {[.89,.79,.69,.54,.38].map((radius,i)=><group key={radius} position-z={i*.115-.2}>
    <mesh rotation-x={Math.PI/2}><cylinderGeometry args={[radius-.04,radius,.22,i===4?8:segments]}/>
      <meshStandardMaterial color={i%2?'#62616c':'#191922'} metalness={.63} roughness={.34}/></mesh>
    <mesh position-z={.11}><torusGeometry args={[radius-.045,.019,8,segments]}/>
      <meshStandardMaterial color={silver} emissive={i%2?'#d40a27':'#20151a'} metalness={.56}/></mesh>
   </group>)}
   <group position-z={.16}><Teeth count={small?36:72} radius={.74} depth={.077} color={silver}/></group>
   <group position-z={.34}><Teeth count={16} radius={.46} depth={.122} color="#ff8a81" width={.038}/></group>
   <group position-z={.26}>
    <Teeth count={8} radius={.603} depth={.168} width={.014} color="#ff304c"/>
    <mesh><torusGeometry args={[.56,.009,5,segments]}/><meshBasicMaterial color="#ff1941"/></mesh>
   </group>
   <mesh position-z={.39}><icosahedronGeometry args={[.29,0]}/><meshStandardMaterial flatShading color="#ff4764" emissive="#c10b25"/></mesh>
   <mesh position-z={.35}><sphereGeometry args={[.35,24,12,0,tau,0,Math.PI]} />
    <meshPhysicalMaterial transparent opacity={.25} color="#ffafb2" clearcoat={1} roughness={.08} depthWrite={false}/></mesh>
  </group>
 </group>
}
export default function GyroCore3D(props:Props){
 return <Canvas dpr={[1,props.small?1.4:1.75]} camera={{position:[0,0,5.7],fov:36}}
   frameloop={props.running?'always':'demand'} gl={{alpha:true,antialias:true,powerPreference:'low-power'}}>
   <hemisphereLight intensity={1.25} color="#fffaff" groundColor="#ac3746"/>
   <directionalLight position={[3,5,4]} intensity={3.4}/>
   <directionalLight position={[-4,1,2]} intensity={3.6} color="#a7c5ff"/>
   <pointLight position={[1,-1,1.2]} color="#ff2041" intensity={3.6}/>
   <Mechanism {...props}/>
 </Canvas>
}
