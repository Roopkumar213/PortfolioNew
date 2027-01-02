import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

// Units are centimetres. The hinge is the origin for both the lid and its screen.
export function createCamera(canvas:HTMLCanvasElement,panel:HTMLElement){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(35,1,.1,300)
 const metal=(color:number,metalness=.6,roughness=.32)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const shell=metal(0x42414a),edge=metal(0x74717a),black=metal(0x101016,.2),glass=metal(0x08090c,.4,.16)
 const lid=new T.Group()
 scene.add(lid)
 function box(parent:T.Object3D,material:T.Material,w:number,h:number,d:number,x:number,y:number,z:number,r=.12){
  const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,r),material)
  mesh.position.set(x,y,z);parent.add(mesh);return mesh
 }
 box(scene,shell,32,1.22,22.4,0,-.61,11,.42)
 box(scene,edge,31.9,.11,22.25,0,-.04,11)
 box(scene,black,29,.09,10.7,0,.02,6.7)
 box(scene,black,12.4,.08,7.48,0,.01,17)
 box(scene,shell,12.24,.08,7.32,0,.025,17)
 box(scene,black,5,.2,.12,0,-.21,22.17)
 for(const side of [-1,1]){
  const hinge=new T.Mesh(new T.CylinderGeometry(.37,.37,5,24),shell)
  hinge.rotation.z=Math.PI/2;hinge.position.set(10*side,.1,.22);scene.add(hinge)
  for(let j=0;j<3;j++)box(scene,black,.08,.32,1.14,side*15.99,-.58,3+2*j)
 }
 const keys=new T.InstancedMesh(new RoundedBoxGeometry(1.7,.21,1.48,1,.09),black,80)
 const atlas=document.createElement('canvas');atlas.width=1450;atlas.height=540
 const ctx=atlas.getContext('2d')!
 ctx.fillStyle='#dadbe7';ctx.font='26px monospace';ctx.textAlign='center'
 let count=0
 ;['•1234567890−=⌫','⇥QWERTYUIOP[]|','⇪ASDFGHJKL;’↵','⇧ ZXCVBNM,./ ⇧','fn⌃⌥⌘      ◀▼▶'].forEach((row,j)=>{
  Array.from(row).forEach((key,i)=>{
   const x=(i-(row.length-1)/2)*2,z=2.65+j*1.98
   if(j===4&&i>=5&&i<=10)return
   keys.setMatrixAt(count++,new T.Matrix4().makeTranslation(x,.17,z))
   ctx.fillText(key,725+x*50,270+(z-6.7)*50+8)
  })
 })
 keys.count=count;scene.add(keys)
 box(scene,black,11.65,.21,1.48,1,.17,10.57)
 const legend=new T.CanvasTexture(atlas)
 const print=new T.Mesh(new T.PlaneGeometry(29,10.8),new T.MeshBasicMaterial({map:legend,transparent:true}))
 print.rotation.x=-Math.PI/2;print.position.set(0,.29,6.7);scene.add(print)
 box(lid,shell,32,20.6,.53,0,10.4,0,.24)
 box(lid,glass,31.8,20.4,.09,0,10.4,.27)
 box(lid,black,30.8,19.25,.04,0,10.5,.33)
 const key=new T.DirectionalLight(0xfff3ed,3.1),rim=new T.PointLight(0xff2144,690)
 key.position.set(5,12,9);rim.position.set(-16,14,-6)
 scene.add(key,rim,new T.HemisphereLight(0xf4eaff,0x472131,1.6))
 const light=new T.PointLight(0xdceaff,145)
 light.position.set(0,8,6);scene.add(light)
 const shadow=new T.Mesh(new T.PlaneGeometry(64,52),new T.ShaderMaterial({
  transparent:true,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(0.,0.,0.,.85*(1.-smoothstep(.14,.46,length(v-.5))));}'}))
 shadow.rotation.x=-Math.PI/2;shadow.position.set(0,-1.24,11);scene.add(shadow)
 const smooth=(x:number,a:number,b:number)=>T.MathUtils.smoothstep(x,a,b)
 let w=0,h=0
 function frame(t:number){
  if(w!==innerWidth||h!==innerHeight){
   w=innerWidth;h=innerHeight
   renderer.setPixelRatio(Math.min(devicePixelRatio,w<760?1.15:1.6))
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  const mobile=w<760,orbit=smooth(t,.19,.66),push=smooth(t,.49,.97)
  const angle=(mobile?-1.85:-2.12)*(1-orbit)
  lid.rotation.x=-.22*(1-smooth(t,.53,.9))
  const focus=new T.Vector3(0,8+2.5*push,7-6.63*push)
  const distance=T.MathUtils.lerp(Math.max(64,68/camera.aspect),Math.min(19.25,30.8/camera.aspect)/2/Math.tan(35*Math.PI/360),push)
  const elevation=(.27+.11*Math.sin(orbit*Math.PI))*(1-push)
  camera.position.set(Math.sin(angle)*Math.cos(elevation),Math.sin(elevation),Math.cos(angle)*Math.cos(elevation)).multiplyScalar(distance).add(focus)
  camera.lookAt(focus)
  renderer.render(scene,camera)
  // Keep the live HTML inside the physical panel. Homogeneous coordinates
  // preserve perspective through the orbit, including on portrait viewports.
  const project=(x:number,y:number)=>{
   const p=new T.Vector4(x,y,.37,1).applyMatrix4(lid.matrixWorld).applyMatrix4(camera.matrixWorldInverse).applyMatrix4(camera.projectionMatrix)
   return [(p.x+p.w)*w/2,(p.w-p.y)*h/2,0,p.w]
  }
  const [a,b,c,d]=[project(-15.4,20.125),project(15.4,20.125),project(-15.4,.875),project(15.4,.875)]
  const col=(u:number[],v:number[],span:number)=>u.map((n,i)=>(n-v[i])/span)
  const width=Math.max(w,h*1.6),height=width/1.6
  panel.style.width=width+'px';panel.style.height=height+'px'
  panel.style.transform='matrix3d('+[...col(b,a,width),...col(d,b,height),0,0,1,0,...a].join(',')+')'
  panel.style.visibility=b[0]/b[3]>a[0]/a[3]&&c[3]>0?'visible':'hidden'
 }
 return {frame,dispose(){
  scene.traverse(m=>{if(m instanceof T.Mesh){m.geometry.dispose();m.material.dispose();if(m instanceof T.InstancedMesh)m.dispose()}})
  legend.dispose();renderer.dispose()
 }}
}