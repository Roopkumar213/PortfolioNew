import * as T from 'three'

// Coordinates are in the same head-relative space as the mirrored whiteboard pose.
export function markerTrace(mesh:T.Mesh){
 const group=new T.Group()
 const pivot=new T.Vector3(-75/156,-240/156,0)
 group.position.copy(pivot)
 const tip=new T.Group()
 tip.position.set(-86/156,129/156,.18)
 group.add(tip)
 mesh.add(group)
 const lines:T.Line[]=[]
 const points:T.Mesh[]=[]
 const c=document.createElement('canvas')
 c.width=c.height=96
 const brush=c.getContext('2d')!
 const glow=brush.createRadialGradient(48,48,0,48,48,48)
 glow.addColorStop(0,'#fff4df');glow.addColorStop(.18,'#ff8285c0');glow.addColorStop(1,'#fa254000')
 brush.fillStyle=glow;brush.fillRect(0,0,96,96)
 const lamp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 lamp.scale.setScalar(.28);lamp.renderOrder=3;tip.add(lamp)
 const routes=[[[0,0],[0,.18],[-.32,.5],[-.32,.72]],[[0,0],[0,.18],[.19,.37],[.19,.59]],[[0,0],[0,.18],[0,.63],[-.1,.73],[-.1,.94]]]
 for(const path of routes){
   const curve=new T.CurvePath<T.Vector3>()
   const coords=path.map(([x,y])=>new T.Vector3(x,y,0))
   for(let i=1;i<coords.length;i++)curve.add(new T.LineCurve3(coords[i-1],coords[i]))
   const line=new T.Line(new T.BufferGeometry().setFromPoints(curve.getSpacedPoints(64)),new T.LineBasicMaterial({color:0xffb6aa,transparent:true,depthWrite:false}))
   const node=new T.Mesh(new T.RingGeometry(.021,.032,24),new T.MeshBasicMaterial({color:0xffc3b8,transparent:true,depthWrite:false}))
   line.renderOrder=node.renderOrder=2
   node.position.copy(coords.at(-1)!)
   tip.add(line,node);lines.push(line);points.push(node)
 }
 return (bend:number,age:number,alpha:number)=>{
   group.rotation.set(bend*.45,0,bend,'ZXY')
   lamp.material.opacity=alpha
   lines.forEach((line,i)=>{
     const progress=T.MathUtils.smoothstep(age,.12*i,.85+i*.2)
     line.geometry.setDrawRange(0,Math.floor(65*progress))
     line.material.opacity=alpha*.64
     points[i].material.opacity=alpha*T.MathUtils.smoothstep(progress,.8,1)
   })
 }
}
