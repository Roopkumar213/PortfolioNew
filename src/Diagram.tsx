import React,{useState} from 'react'
import {motion,useReducedMotion} from 'framer-motion'
const stops=[[42,185],[138,110],[238,158],[342,68],[452,105]]
function Route({step,focus}){
 const still=useReducedMotion()
 const [x,y]=stops[step]
 const route='M42 185 L138 110 L238 158 L342 68 L452 105'
 return <svg viewBox="0 0 500 275" aria-label="Illustrative bus route" className="route">
 <defs><pattern id="city" width="75" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)"><rect x="2" y="2" width="49" height="42" fill="#1e1e20"/><rect x="55" y="2" width="16" height="42" fill="#171719"/></pattern></defs>
 <rect width="500" height="275" fill="url(#city)"/>
 <path d={route} stroke="#070707" strokeWidth="16" fill="none"/>
 <path d={route} stroke="#ff5243" strokeWidth="3" fill="none" strokeDasharray="8 4"/>
 {stops.map(([a,b],n)=><g key={a} onClick={()=>focus(n)} style={{cursor:'pointer'}}><circle cx={a} cy={b} r={8} fill={n<=step?'#ff4936':'#bbb'}/><text x={a} y={b+29} textAnchor="middle" fill="white" fontSize="12">0{n+1}</text></g>)}
 <motion.g animate={{x,y}} transition={{duration:still?0:.9,ease:"easeInOut"}}>
 <circle r="28" fill="#ff362c33" stroke="#ff5944"/>
 <path fill="#fff" d="M-18 -14h35v16h-35z"/>
 <path fill="#101010" d="M-15 -12h8v7h-8zm10 0h8v7h-8zm10 0h9v7h-9z"/>
 <circle cx="-11" cy="2" r="4"/><circle cx="10" cy="2" r="4"/>
 </motion.g><text x="15" y="257" fill="#bdbdbd" fontSize="11">SIMULATED ROUTE / NO LIVE GPS</text></svg>
}
export default function Diagram({i,step,focus}){
 const [pass,set]=useState(true)
 if(i===1)return <Route step={step} focus={focus}/>
 if(i===2)return <div className="decision">
 <small>Illustrative workflow</small><h4>Application → Master</h4>
 <div>Identity worker　 /　 Eligibility worker</div>
 <label><input type="checkbox" checked={pass} onChange={e=>{set(e.target.checked);focus(3)}}/> Pass early eligibility check</label>
 <strong>{pass?'Continue to assessment':'Stop here · skip bureau check'}</strong>
 </div>
 return null
}
