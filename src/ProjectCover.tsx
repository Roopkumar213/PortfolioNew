import React from 'react'
import {motion,useReducedMotion} from 'framer-motion'
import './covers.css'
import dukaan from './projects/dukaan.png?inline'
import kec from './projects/kec.png?inline'
import nano from './projects/nano.png?inline'
import armek from './armek.svg?inline'

const projects=[
 ['dukaan',dukaan,'https://dukaansaathi-app-ld6m.netlify.app/','#ffcd70'],
 ['kec',kec,'https://kecbusconnect.netlify.app/','#79aeff'],
 ['armek',armek,'https://armek-financial-services.netlify.app/','#8fe0cb'],
 ['nano',nano,'https://nanourl-wmko.onrender.com/','#b596ff']
]
const demos=import.meta.glob<string>('./demos/*.mp4',{eager:true,import:'default',query:'?inline'})
export default function ProjectCover({index}:{index:number}){
 const [slug,image,link,color]=projects[index]
 const demo=demos['./demos/'+slug+'.mp4']
 const [watch,setWatch]=React.useState(false)
 const still=useReducedMotion()
 return <motion.div className={'cover '+slug} style={{'--tint':color} as React.CSSProperties}
 initial={still?false:{opacity:.5,y:10}} animate={{opacity:1,y:0}}>
 <div className="address"><span>{new URL(link).hostname}</span>
 {demo&&<button onClick={()=>setWatch(!watch)}>{watch?'Show preview':'▶ Watch demo'}</button>}
 <a target="_blank" rel="noopener noreferrer" href={link}>Live site ↗</a></div>
 {watch?<video src={demo} poster={image} controls autoPlay playsInline/>:
 <a className="screen" target="_blank" rel="noopener noreferrer" href={link} aria-label={'Open '+slug+' live site'}>
 <img src={image} alt="" loading="lazy"/></a>}
 </motion.div>
}
