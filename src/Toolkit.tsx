import React,{useState} from 'react'
import {skills,work,github} from './content'
import './toolkit.css'

const symbols=['</>','DB','AI','{ }']
export default function Toolkit(){
 const [index,select]=useState(0)
 const project=work[index]
 return <>
  <div id="palm" aria-hidden="true">
   <div className="atom">
    {[0,60,120].map(angle=><i key={angle} style={{transform:'rotate('+angle+'deg)'}}/>)}
    <b key={index}>{symbols[index]}</b>
   </div>
  </div>
  <div className="kit">
   <div className="disciplines" aria-label="Engineering skills" role="group">
    {skills.map(([name,list],i)=><button key={name} aria-pressed={index===i} onClick={()=>select(i)}>
     <span>{symbols[i]}</span><strong>{name}</strong><span>{list}</span>
    </button>)}
   </div>
   <div className="caseStudy" aria-live="polite">
    <div key={index}>
     <a href={github+'/'+project.repo} target="_blank" rel="noopener noreferrer">{project.name} ↗</a>
     <ol>{project.flow.map((step,i)=><li key={step} style={{animationDelay:i*.24+'s'}}>{step}</li>)}</ol>
     <p>{project.decision}</p>
    </div>
   </div>
   <details><summary>180+ problems solved · 3 certifications · Quiz winner</summary>
    <p>180+ problems on LeetCode and GeeksforGeeks. My team won first place at the Data Storm national technical quiz.</p>
    <ul><li>Java (Basic) · HackerRank</li><li>Cyber Security · Cisco</li><li>AI: Search Methods for Problem Solving · NPTEL</li></ul>
   </details>
  </div>
 </>
}
