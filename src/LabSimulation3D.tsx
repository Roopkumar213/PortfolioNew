import React,{useMemo,useRef} from 'react'
import {Canvas,useFrame} from '@react-three/fiber'
import {Sparkles} from '@react-three/drei/core/Sparkles.js'
import * as T from 'three'
import {distribute,type Settings} from './labModel'

type Props={
  mode:number,state:Settings,spike:boolean,still:boolean,
  cursor:React.MutableRefObject<{x:number,y:number}>
}
const red='#ff244c',pink='#ff8498',white='#fff3ef',green='#63ffd1',amber='#ffb958',dim='#92253f'
const up=new T.Vector3(0,1,0)
const origin=new T.Vector3()
const workers=[-1,0,1].map(i=>new T.Vector3(i*1.05,-.79,Math.abs(i)*.35))
const gateway=new T.Vector3(0,.94,0)
const tree=Array.from({length:15},(_,i)=>{
  const level=Math.floor(Math.log2(i+1)),width=2**level
  return new T.Vector3(((i+1.5-width)/width-.5)*2.94,1.24-level*.45,level*.16)
})
const grid=Array.from({length:24},(_,i)=>new T.Vector3((i%8-3.5)*.34,-.66-Math.floor(i/8)*.24,.24-Math.floor(i/8)*.2))

// Two instance buffers hold all nodes, moving packets and links.
function Network({mode,state,spike,still,cursor}:Props){
  const dots=useRef<T.InstancedMesh>(null!),links=useRef<T.InstancedMesh>(null!)
  const scene=useRef<T.Group>(null!)
  const time=useRef(0),traffic=useRef(0),gps=useRef(0)
  const {size,rate,enabled}=state
  const split=useMemo(()=>distribute(size,enabled),[size,enabled])
  const scratch=useMemo(()=>({
    obj:new T.Object3D(),color:new T.Color(),delta:new T.Vector3(),
    a:new T.Vector3(),b:new T.Vector3(),c:new T.Vector3()
  }),[])
  useFrame(({camera},dt)=>{
    const {obj,color,delta,a,b,c}=scratch
    const step=Math.min(dt,.055)
    if(!still)time.current+=step
    const t=still ? .73 :time.current
    const pressure=size/500
    const speed=.6+pressure*1.6+(spike ? .65 :0)
    if(!still){
      traffic.current+=step*speed
      gps.current+=step*rate/6
    }
    const flow=still ? .73 :traffic.current
    const ease=still?1:1-Math.exp(-step*7)
    camera.position.z=T.MathUtils.lerp(camera.position.z,spike?4.86:5.16+Math.max(0,.42-t),ease)
    scene.current.scale.setScalar(still?1:Math.min(1,.55+t*2))
    scene.current.rotation.set(still?0:-cursor.current.y*.19,still?0:cursor.current.x*.32+(1-scene.current.scale.x)*1.6,0)
    let nodes=0,edges=0
    function dot(point:T.Vector3,r:number,tint:string){
      obj.position.copy(point);obj.scale.setScalar(r);obj.quaternion.identity();obj.updateMatrix()
      dots.current.setMatrixAt(nodes,obj.matrix)
      dots.current.setColorAt(nodes++,color.set(tint))
    }
    function wire(from:T.Vector3,to:T.Vector3,tint:string,r=.009){
      delta.subVectors(to,from)
      const length=delta.length()
      if(length<.001)return
      obj.position.lerpVectors(from,to,.5)
      obj.scale.set(r,length,r)
      obj.quaternion.setFromUnitVectors(up,delta.normalize())
      obj.updateMatrix()
      links.current.setMatrixAt(edges,obj.matrix)
      links.current.setColorAt(edges++,color.set(tint))
    }
    if(mode===0){
      const n=5+Math.ceil(pressure*31),pulse=still ? .48 :gps.current%1
      dot(origin,.2+.045*Math.sin(pulse*Math.PI*2),white)
      for(let i=0;i<n;i++){
        const angle=i*2.4+t*.28, y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y)
        a.set(Math.cos(angle)*r*1.32,y*1.25,Math.sin(angle)*r*.87)
        b.copy(a).multiplyScalar(.54)
        b.x+=Math.sin(i*8+t*18)*.085
        wire(origin,b,dim);wire(b,a,dim)
        dot(a,.055,pink)
        dot(c.copy(a).multiplyScalar(1-(t*2+i*.31)%1),.026,red)
        dot(c.copy(a).multiplyScalar(pulse),.042,white)
      }
    }else if(mode===1){
      dot(gateway,.16,white)
      workers.forEach((worker,i)=>{
        wire(gateway,worker,dim,.016)
        dot(worker,.09+.26*split[i]/size,i===0&&!enabled?amber:pink)
      })
      for(let i=0;i<Math.ceil(size/24)+4;i++){
        const k=flow+i*.618,phase=k%1
        const job=(Math.floor(k)+i*7)%size
        const dest=enabled?job%3:job<split[0]?0:job<split[0]+split[1]?1:2
        if(phase<.25)a.set(0,1.5-phase*2.24,0)
        else a.lerpVectors(gateway,workers[dest],(phase-.25)/.75)
        dot(a,.046,white)
      }
    }else if(mode===2){
      dot(b.set(0,-.94,-.4),.22,amber)
      const hits=Math.floor(size*rate/100)
      for(let i=0;i<6+Math.ceil(pressure*18);i++){
        const hit=((i+.5)*.61803398875%1)<hits/size
        const p=(flow*(hit?1:.55)+i*.618)%1
        const x=Math.sin(i*2.4)*.94
        if(p<.5)a.set(x,1.3-p*2.4,Math.cos(i)*.32)
        else if(hit)a.set(x+(p-.5)*.5,.1+(p-.5)*2.8,.22)
        else a.lerpVectors(c.set(x,.1,0),b,2*p-1)
        dot(a,.052,hit?green:amber)
      }
    }else if(mode===3){
      const cycle=(flow*.42)%1
      const scan=Math.floor(cycle*grid.length)
      const path=[0,2,5,12]
      tree.forEach((point,i)=>{
        const lit=path.includes(i)
        if(i)wire(tree[Math.floor((i-1)/2)],point,lit?green:dim,lit ? .018 :.009)
        dot(point,.062,lit?green:pink)
      })
      const depth=cycle*3,j=Math.floor(depth)
      dot(a.lerpVectors(tree[path[j]],tree[path[j+1]],depth-j),.091,white)
      grid.forEach((point,i)=>dot(point,.05,i<=scan?red:dim))
      wire(a.copy(grid[scan]).add(b.set(0,.23,0)),grid[scan],white,.022)
    }else{
      const conflict=!enabled&&rate>1
      const phase=flow*(1+rate*.12)%1
      dot(origin,.2+(conflict ? .22 *Math.exp(-phase*9):0),conflict?red:green)
      for(const sign of rate===1?[1]:[-1,1]){
        const p=conflict?phase:(phase+(sign===1 ? .5 :0))%1
        a.set(sign*1.22,.62,sign*.33)
        wire(a,origin,conflict?red:green,.018)
        dot(a,.115,pink)
        for(let i=0;i<4;i++)dot(b.lerpVectors(a,origin,Math.max(0,p-i*.05)),.078-i*.014,white)
      }
      wire(origin,a.set(0,-1,0),dim)
      dot(a,.16,conflict?red:green)
    }
    for(const mesh of [dots.current,links.current]){
      mesh.count=mesh===dots.current?nodes:edges
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
    }
  })
  return <group ref={scene}>
    <instancedMesh ref={dots} args={[undefined,undefined,128]} frustumCulled={false}>
      <sphereGeometry args={[1,12,8]}/><meshBasicMaterial/>
    </instancedMesh>
    <instancedMesh ref={links} args={[undefined,undefined,80]} frustumCulled={false}>
      <cylinderGeometry args={[1,1,1,5]}/><meshBasicMaterial/>
    </instancedMesh>
    {mode===0&&<mesh><sphereGeometry args={[.31,24,16]}/><meshBasicMaterial color={red} transparent opacity={.54} blending={T.AdditiveBlending} depthWrite={false}/></mesh>}
    {mode===2&&<group rotation={[1.25,0,0]} position={[0,.1,0]}>
      <mesh><ringGeometry args={[.05,1.21,64]}/><meshBasicMaterial color={green} side={T.DoubleSide} transparent opacity={.2}/></mesh>
      <mesh><torusGeometry args={[1.21,.021,8,64]}/><meshBasicMaterial color={green}/></mesh>
    </group>}
    {!still&&<Sparkles count={spike?60:22} scale={3} size={2} color={pink}/>}
  </group>
}

export default function LabSimulation3D(props:Props){
  return <Canvas dpr={[1,2]} resize={{offsetSize:true}} gl={{alpha:true,antialias:true}}
    camera={{position:[0,0,5.65],fov:38}} frameloop={props.still?'demand':'always'}>
    <Network key={props.mode} {...props}/>
  </Canvas>
}
