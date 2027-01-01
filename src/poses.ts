import {lightSurface} from './lighting'
import * as T from 'three'

// Optical anchor (between the eyes), framing and projected depth for each pose.
// Contours in local source coordinates, translated to full resolution on load.
const seated={x:736,y:16,path:'M44 925 L44 758 Q36 717 54 704 Q14 692 35 636 Q35 618 44 606 Q40 585 55 576 Q50 543 74 543 L89 518 Q79 490 104 488 L132 435 Q135 413 187 373 L205 356 Q236 342 253 345 Q275 321 319 322 L350 294 Q328 262 325 205 Q285 172 307 113 Q293 72 337 37 Q361 7 462 27 Q505 26 524 83 L545 101 L545 122 Q558 149 538 191 L530 237 L513 282 L545 312 L594 326 L666 325 Q740 329 736 425 Q758 483 763 550 Q781 574 766 639 Q772 668 750 688 Q794 732 742 750 L731 925Z'}
const coding={x:726,y:56,path:'M-140 890 L-140 551 L92 569 Q87 568 85 558 L24 351 Q23 344 29 344 L164 346 Q174 346 177 358 L228 530 L232 530 Q237 507 248 504 L276 487 Q297 483 341 487 Q356 464 389 451 Q399 436 427 420 L445 392 L458 381 L472 357 L500 338 Q510 320 569 309 L542 274 Q530 254 529 216 L518 196 L514 153 Q481 114 508 83 Q555 31 611 24 Q667 20 697 75 Q743 111 719 172 L714 197 L721 236 L724 251 L763 251 L786 287 Q836 302 882 341 Q912 366 907 429 Q918 460 901 498 L906 546 L898 602 L902 672 L917 704 L883 891Z'}
const wave={x:76,y:21,path:'M241 920 L228 496 Q188 534 136 542 Q67 559 48 538 L28 484 Q24 455 49 430 L82 355 L92 316 Q94 282 110 254 L119 218 L127 203 Q137 193 141 205 L130 253 L137 252 L165 193 Q176 177 182 193 L158 252 L162 252 L193 186 Q204 177 208 191 L177 259 L182 261 L220 210 Q234 200 232 217 L191 283 L188 308 L215 286 Q237 275 237 290 L223 300 L193 334 L163 351 L149 355 L136 414 Q145 392 161 391 Q164 373 177 373 L204 342 L232 324 Q249 301 297 302 L329 269 Q290 236 287 174 Q247 148 271 101 Q246 65 302 34 Q342 7 411 32 Q461 47 464 94 L476 129 L466 151 L460 196 L450 217 L454 236 Q475 233 488 258 L501 269 Q602 289 635 324 Q679 384 691 467 L706 526 Q722 549 710 564 Q721 583 712 605 Q721 634 678 659 Q649 762 595 857 L587 920Z'}
const poses=[
 {name:'stand',x:490,y:155,unit:254,zoom:1,side:.792},
 {name:'profile',x:1160,y:201,unit:318,zoom:1.03,side:.807,mask:seated},
 {name:'gesture',x:574,y:166,unit:266,zoom:.82,side:.832},
 {name:'studio',x:1298,y:261,unit:287,zoom:.765,side:.853,mask:coding},
 {name:'gesture',x:574,y:166,unit:266,zoom:.74,side:.84},
 {name:'stand',x:490,y:155,unit:254,zoom:.81,side:.80},
 {name:'contact',x:437,y:182,unit:265,zoom:1.00,side:.797,mask:wave}
]

const bounds=[[265,761],[768,1530],[85,850],[690,1668],[85,850],[250,776],[103,820]]

function portraitSheet(p:typeof poses[number],img:HTMLImageElement){
 const w=img.naturalWidth,h=img.naturalHeight
 const sheet=document.createElement('canvas')
 sheet.width=w;sheet.height=h
 const ctx=sheet.getContext('2d')!
 ctx.drawImage(img,0,0)
 if(p.mask){
   ctx.globalCompositeOperation='destination-in'
   ctx.filter='blur(.75px)'
   ctx.save()
   ctx.translate(p.mask.x,p.mask.y)
   ctx.fill(new Path2D(p.mask.path))
   ctx.restore()
 }
 ctx.filter="none";ctx.globalCompositeOperation="source-over"
 lightSurface(ctx,p.name)
 // The lower edge dissolves into the shared stage, including on tall screens.
 const fade=ctx.createLinearGradient(0,0,0,h)
 const lower=p.name==='studio'?.75:p.mask ? .70 : .78
 for(let i=0;i<=16;i++){
   const blend=T.MathUtils.smoothstep(i/16,0,1)
   fade.addColorStop(lower+(1-lower)*i/16,'rgba(255,255,255,'+(1-blend)+')')
 }
 ctx.filter='none';ctx.globalCompositeOperation='destination-in';ctx.fillStyle=fade;ctx.fillRect(0,0,w,h)
 return sheet
}

export const studioPortrait=(img:HTMLImageElement)=>portraitSheet(poses[3],img)

function surface(p:typeof poses[number],img:HTMLImageElement){
 const sheet=portraitSheet(p,img)
 const {width:w,height:h}=sheet
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace
 map.anisotropy=4
 const geo=new T.PlaneGeometry(w,h,156,156)
 const pos=geo.attributes.position
 // Build a shallow relief in local head units. Turning the camera gives different
 // parallax to the nose, shoulders, extended hand and laptop.
 for(let i=0;i<pos.count;i++){
   const x=(pos.getX(i)+w/2-p.x)/p.unit,y=(h/2-pos.getY(i)-p.y)/p.unit
   const dome=(cx,cy,rx,ry)=>Math.exp(-(((x-cx)/rx)**2+((y-cy)/ry)**2))
   let z=.36*dome(0,0,.38,.5)+.15*dome(0,.09,.10,.16)+.24*dome(0,1.15,1,1.2)
   if(p.name==='gesture')z+=.38*dome(-1.42,1.3,.55,.35)
   if(p.name==='contact')z+=.44*dome(-.8,.4,.3,.47)
   if(p.name==='studio')z+=.7*dome(-1.25,1.1,.86,.72)
   pos.setXYZ(i,x,-y,z-.25)
 }
 const material=new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true})
 const mesh=new T.Mesh(geo,material)
 // Rotate the forearm about the elbow or wrist with a soft joint boundary.
 const hinge={contact:[193,365],gesture:[356,587]}[p.name]
 if(hinge){
   const mask=new Float32Array(pos.count)
   for(let i=0;i<pos.count;i++){
     const x=geo.attributes.uv.getX(i)*w,y=(1-geo.attributes.uv.getY(i))*h
     const ramp=T.MathUtils.smoothstep
     mask[i]=p.name==='contact'?(1-ramp(y,335,408))*(1-ramp(x,309,346)):
       (1-ramp(x,317,393))*ramp(y,370,446)*(1-ramp(y,633,683))
   }
   geo.setAttribute('influence',new T.BufferAttribute(mask,1))
   const pivot=new T.Vector3((hinge[0]-p.x)/p.unit,(p.y-hinge[1])/p.unit,0)
   const bend={value:0}
   mesh.userData.bend=bend
   material.onBeforeCompile=shader=>{
     shader.uniforms.pivot={value:pivot};shader.uniforms.bend=bend
     shader.vertexShader='attribute float influence;uniform vec3 pivot;uniform float bend;\n'+shader.vertexShader.replace('#include <begin_vertex>',
       'vec3 local=position-pivot; float a=influence*bend; float b=a*.45; local.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*local.yz; local.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*local.xy; vec3 transformed=pivot+local;')
   }
 }
 return mesh
}

export function mountPoses(canvas:HTMLCanvasElement,stage:HTMLElement,still:boolean){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,5000)
 camera.position.z=2100
 const sections=Array.from(document.querySelectorAll<HTMLElement>('main section'))
 // Match the inline portrait coordinates to the shared camera's eye anchor.
 const overlays=[
   {node:document.querySelector<HTMLElement>(".labPalm"),index:4,width:1024,offset:0},
   {node:document.querySelector<HTMLElement>('.kitPortrait'),index:2,width:1024,offset:0},
   {node:document.querySelector<HTMLElement>('.studioColumn'),index:3,width:1086,offset:586}
 ]
 let journeyShift=0
 const stacked=matchMedia('(max-width:940px)')
 const models=new Map<string,ReturnType<typeof surface>>()
 const glints=new T.Group()
 const orbit=new T.Group()
 scene.add(glints,orbit)
 
 for(let j=0;j<3;j++){
   const pts=Array.from({length:140},(_,i)=>{
     const a=i/139*Math.PI*(j===0?2:1.22)+j*2.1
     return new T.Vector3(Math.cos(a),Math.sin(a),0)
   })
   const line=new T.Line(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:j===1?0xff8b86:0xf63f59,transparent:true,opacity:j===0?.22:.42,depthWrite:false}))
   line.scale.setScalar(1+j*.062)
   line.renderOrder=-2
   orbit.add(line)
 }
 const dust=new T.BufferGeometry()
 const xyz=[]
 for(let i=0;i<84;i++)xyz.push(Math.sin(i*173)*1.43,Math.sin(i*791.3)*1.42,Math.cos(i*37.1)*.94)
 dust.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 glints.add(new T.Points(dust,new T.PointsMaterial({size:1.55,color:0xff9091,opacity:.51,transparent:true,depthWrite:false})))
 let disposed=false,raf=0,prev=0,w=0,h=0,small=false
 let age=3,active=0,target=0,phase=0,desired=0,turn=0,swapping=false,dir=1
 let cursor=0,goal=0,scroll=window.scrollY,aim=0,mouse=0
 const limit=(v:number)=>Math.min(1,Math.max(0,v))
 function queue(){if(!disposed&&!raf)raf=requestAnimationFrame(render)}
 function measure(){
   const rect=canvas.getBoundingClientRect()
   w=rect.width;h=rect.height;small=innerWidth<=760
   renderer.setPixelRatio(Math.max(1,Math.min(devicePixelRatio,1.65)))
   renderer.setSize(w,h,false)
   Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2})
   camera.updateProjectionMatrix();track()
 }
 function track(){
   scroll=window.scrollY
   const line=innerHeight*(small?.47:.54)
   const journey=sections[5].getBoundingClientRect()
   journeyShift=still||stacked.matches?0:32*(.5-limit((innerHeight-journey.top)/(innerHeight+journey.height)))
   desired=0
   for(let i=1;i<sections.length;i++){
     const t=limit((line-sections[i].getBoundingClientRect().top)/(.58*innerHeight)+.5)
     desired+=t*t*(3-2*t)
   }
   if(scroll+innerHeight>=document.documentElement.scrollHeight-3)desired=6
   target=Math.round(desired)
   goal=scroll/innerHeight
   queue()
 }
 function pointer(e:PointerEvent){if(!still){aim=e.clientX/innerWidth-.5;queue()}}
 function render(t:number){
   raf=0
   const dt=Math.min(.05,(t-prev)/1000||.016);prev=t
   const ease=still?1:1-Math.exp(-dt*10)
   phase+=(desired-phase)*ease
   mouse+=(aim-mouse)*ease
   cursor+=(goal-cursor)*ease
   const next=models.get(poses[target].name)
   if(next)stage.dataset.pose=poses[target].name
   if(!swapping&&target!==active&&next){
     if(still)active=target
     else{swapping=true;dir=Math.sign(target-active);turn=0}
   }
   if(swapping){
     turn+=dt/.55
     if(turn>=.5&&next&&active!==target){active=target;age=0}
     if(turn>=1){turn=0;swapping=false}
   }
   age+=dt
   const p=poses[active],mesh=models.get(p.name)
   const lo=Math.min(5,Math.floor(phase)),fraction=phase-lo
   const interpolate=(key:"zoom"|"side")=>T.MathUtils.lerp(poses[lo][key],poses[lo+1][key],fraction)
   const cut=Math.sin(Math.PI*turn)**4
   const angle=dir*cut*(turn<.5?1:-1)
   const intro=1-limit(phase*2.25)
   const drift=still?0:Math.sin(phase*Math.PI)*.65+.35*Math.sin(cursor*3.65)
   const travel=still?0:Math.min(1,scroll/innerHeight)
   const start=Math.min(h*1.46,innerWidth*(small?1.34:1.18))
   const homeX=innerWidth*(small?.702:.787)-start*22/1536
   let eyeX=homeX*intro+(1-intro)*(innerWidth*(small?.754:interpolate("side"))+drift*innerWidth*.021)
   const journeyWeight=limit(1-Math.abs(phase-5)*1.6)
   stage.style.setProperty('--journey',String(journeyWeight))
   const eyeY=journeyShift*journeyWeight+(h*(small?.153:.136)+start*155/1536)*intro+(1-intro)*(h*(small?.176:.32)+h*drift*.032+(small?0:h*.077*Math.max(0,1-Math.abs(phase-3))))
   let scale=start*254/1536*intro+(1-intro)*Math.min(h*(small?.153:.28),innerWidth*(small?.29:.174))*interpolate("zoom")*(1+drift*.085)
   // Fit the extended hand, laptop and shoulders, even during pointer drift.
   if(active!==0){
     const [left,right]=bounds[active]
     const safeLeft=innerWidth*(small?.25:active===2||active===3||active===4?.658:.609)
     const safeRight=innerWidth*.976
     scale=Math.min(scale,(safeRight-safeLeft)*p.unit/(right-left))
     eyeX=T.MathUtils.clamp(eyeX,safeLeft+scale*(p.x-left)/p.unit,safeRight-scale*(right-p.x)/p.unit)
   }
   const x=eyeX-innerWidth+w/2,y=h/2-eyeY
   const radius=Math.min(w*.391,h*(small?.27:.345))*(1+travel*.09)
   orbit.position.set(x,y-radius*.38,-210)
   glints.position.copy(orbit.position)
   glints.scale.setScalar(radius)
   orbit.scale.setScalar(radius)
   orbit.rotation.set(.14+phase*.18,.25+phase*.17+mouse*.22,.38+phase*.54+cursor*.21)
   glints.rotation.set(mouse*.13,cursor*.37,phase*.32)
   const show=mesh&&!renderer.getContext().isContextLost()?limit(phase*6):0
   // On phones the portrait scrolls with its section. Fade out only the
   // shared foreground, leaving the continuous lighting and backdrop intact.
   const inline=stacked.matches ? limit(Math.min(phase-1,6-phase)*2) : 0
   canvas.style.opacity=String(1-inline)
   for(const {node,index,width,offset} of overlays){
     if(!node||stacked.matches)continue
     const strength=active===index ? show*limit(1-Math.abs(phase-index)*2)*(1-cut) : 0
     node.style.setProperty('--strength',String(strength))
     if(!strength){
       node.style.removeProperty('--anchor')
       continue
     }
     const pixel=scale/p.unit
     const left=eyeX-(p.x-offset)*pixel,top=eyeY-p.y*pixel
     node.style.setProperty('--anchor','translate3d('+left+'px,'+top+'px,0) scale('+pixel*width/520+')')
   }
   stage.style.setProperty('--intro',String(1-show))
   stage.style.setProperty('--travel',String(limit(phase*1.55)))
   stage.style.setProperty('--glow-x',eyeX+'px')
   stage.style.setProperty('--glow-y',eyeY+radius*.55+'px')
   stage.style.setProperty('--tone',String(Math.sin(phase*1.45)*16))
   models.forEach(m=>m.visible=false)
   if(mesh){
     mesh.visible=show>0
     mesh.material.opacity=show*(1-cut*.2)
     if(mesh.userData.bend&&!still){
       const swing=Math.sin(6.4*age)*Math.max(0,1-age/2.7)
       mesh.userData.bend.value=p.name==='contact'?swing*.21+drift*.085:
         p.name==='gesture'?-.2*Math.exp(-age*3)+.11*drift:
         swing*.075+.085*Math.sin(cursor*9)
     }
     mesh.position.set(x+angle*scale*.09,y-cut*scale*.04,0)
     mesh.scale.setScalar(scale*(1-cut*.09))
     mesh.rotation.y=angle*.28+mouse*.115+drift*.105
     mesh.rotation.x=drift*.031
     mesh.rotation.z=drift*.018
   }
   canvas.style.filter=cut>.01?'blur('+cut*3+'px)':'none'
   renderer.render(scene,camera)
   if((mesh?.userData.bend&&!still&&age<2.7)||swapping||Math.abs(desired-phase)>.0005||Math.abs(aim-mouse)>.002||Math.abs(goal-cursor)>.001)queue()
 }
 const loaded=new Set<string>()
 for(const pose of poses){
   if(loaded.has(pose.name))continue
   loaded.add(pose.name)
   const img=new Image()
   img.onload=()=>{
     if(disposed)return
     const mesh=surface(pose,img)
     models.set(pose.name,mesh);scene.add(mesh);queue()
   }
   img.src=(window as any).localPoses?.[pose.name]||'./'+pose.name+'.png'
 }
 function lost(){ stage.style.setProperty('--intro','1');canvas.style.visibility='hidden' }
 function restored(){canvas.style.visibility='';queue()}
 canvas.addEventListener('webglcontextlost',lost)
 canvas.addEventListener('webglcontextrestored',restored)
 const resize=new ResizeObserver(measure)
 resize.observe(canvas);sections.forEach(s=>resize.observe(s))
 window.addEventListener('scroll',track,{passive:true});window.addEventListener('pointermove',pointer)
 measure()
 return ()=>{
   canvas.removeEventListener('webglcontextlost',lost)
   canvas.removeEventListener('webglcontextrestored',restored)
   disposed=true;cancelAnimationFrame(raf);resize.disconnect()
   window.removeEventListener('scroll',track);window.removeEventListener('pointermove',pointer)
   scene.traverse((m:any)=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose()})
   renderer.dispose()
 }
}


