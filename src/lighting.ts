import * as T from 'three'

const ramp=T.MathUtils.smoothstep
// Prepare the transparent material once, before uploading it to the GPU.
// Each source was photographed against a different wall and light.
export function lightSurface(ctx:CanvasRenderingContext2D,name:string){
 const {width:w,height:h}=ctx.canvas
 const frame=ctx.getImageData(0,0,w,h),c=frame.data
 const contact=name==='contact',work=name==='studio'
 const seated=name==='profile'
 const mask=new Uint8Array(w*h)
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
   const k=i*4
   if(!c[k+3])continue
   let a=c[k+3],r=c[k],g=c[k+1],b=c[k+2]
   if(contact){
     // Clear green window reflections around the fingers and hair.
     if((x<365&&y<415)||(x<320&&y>482)||(y<130&&x<485)){
       const foliage=ramp(g-b,5,23)*(1-ramp(r-g,1,23))
       a*=1-foliage
     }
     if(x>747&&y>370&&y<640)a*=1-ramp(r-g,16,50)
     if(x>565&&y<320)a*=1-ramp(r-g,15,45)
   }
   if(seated){
     if((x<1040&&y<587)||(y<85)||(x>1300&&y<510))a*=1-ramp(r-g,16,58)
   }
   if(work){
     if(y<394&&g>r+3)a*=1-ramp(b-r,4,22)
     // Fade only the table extension, preserving the lid and shirt.
     if(y>590)a*=ramp(x,642,873)
   }
   mask[i]=a
 }
 const feathered=mask.slice()
 // Feather the silhouette and put a narrow reflected light on its shadow side.
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
   if(!mask[i])continue
   const k=i*4
   if(y<6||y>=h-6||x<6||x>=w-6)continue
   const avg=(mask[i-1]+mask[i+1]+mask[i-w]+mask[i+w])/1020
   const edge=1-(mask[i-6]+mask[i+6]+mask[i-w*6]+mask[i+w*6])/1020
   const rim=Math.min(.85,edge*1.16)*ramp(mask[i],30,200)*(1-ramp(c[k+1],105,220))
   const light=work?1-.55*ramp(y,604,887):1-.28*ramp(y/h,.62,.97)
   const cool=work?ramp(y,405,680):0
   c[k]=light*(c[k]*(1-.16*cool)+rim*72)
   c[k+1]=light*(c[k+1]*(.975-.09*cool)+rim*10)
   c[k+2]=light*(c[k+2]*1.035+rim*32+cool*12)
   feathered[i]=Math.round(mask[i]*(.56+.44*avg))
 }
 for(let i=0;i<mask.length;i++)c[i*4+3]=feathered[i]
 ctx.putImageData(frame,0,0)
}

