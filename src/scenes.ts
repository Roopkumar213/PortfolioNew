import {useEffect} from 'react'
export function useScenes(){
 useEffect(()=>{
   if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
   const viewer=new IntersectionObserver(entries=>{
     for(const entry of entries){
       if(!entry.isIntersecting)continue
       const el=entry.target as HTMLElement
       const stagger=el.classList.contains('row')?[...el.parentElement.querySelectorAll('.row')].indexOf(el)*65:0
       el.animate([{opacity:0,transform:'perspective(1000px) translateY(65px) rotateX(-9deg)',filter:'blur(5px)'},{opacity:1,transform:'none',filter:'none'}],{duration:900,easing:'cubic-bezier(.16,1,.3,1)',delay:stagger,fill:'backwards'})
       viewer.unobserve(el)
     }
   },{rootMargin:'0px 0px -5% 0px'})
   document.querySelectorAll('section:not(#stack):not(#work):not(#lab) h2,.glass,.row,.figure,.tabs,footer,#contact>a').forEach(el=>viewer.observe(el))
   const cards=document.querySelectorAll<HTMLElement>('.glass')
   const move=(e:PointerEvent)=>{
     const root=document.documentElement
     root.style.setProperty('--dx',((e.clientX/innerWidth-.5)*26)+'px')
     root.style.setProperty('--dy',((e.clientY/innerHeight-.5)*14)+'px')
     for(const el of cards){
       const r=el.getBoundingClientRect()
       if(r.bottom<0||r.top>innerHeight)continue
       el.style.setProperty('--mx',e.clientX-r.x+'px')
       el.style.setProperty('--my',e.clientY-r.y+'px')
     }
   }
   window.addEventListener('pointermove',move)
   return ()=>{viewer.disconnect();window.removeEventListener('pointermove',move)}
 },[])
}
