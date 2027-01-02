import React from 'react'

// Orthographic building faces and bus route share a single viewBox.
export function RouteMap({progress,online}:{progress:number,online:boolean}){
 const color=online?'#60edff':'#b8bac7'
 return <svg viewBox="0 0 540 228" className="ws-map" aria-hidden="true">
  <defs><linearGradient id="cityFront" x2="0" y2="1"><stop stopColor="#366590"/><stop offset="1" stopColor="#0c2445"/></linearGradient></defs>
  <g transform="translate(24 34) skewY(-5)">
   <rect width="486" height="184" rx="8" fill="#12334a"/>
   {[0,1,2,3,4,5,6].map(i=><path key={i} stroke="#091d34" strokeWidth="12" d={'M'+(i*76+16)+' 0v184'}/>)}
   {[0,1,2,3,4,5].map(i=>{
    const h=30+(i*21)%47
    return <g transform={'translate('+(28+76*i)+' '+(72-h)+')'} key={i}>
     <rect width="43" height={h} fill="url(#cityFront)"/>
     <path d={'M43 0l12 -10v'+h+'l-12 10Z'} fill="#0b1c35"/>
     <path d="M0 0l12 -10h43L43 0Z" fill="#659cbc"/>
     {Array.from({length:Math.floor(h/11)},(_,j)=><path key={j} d={'M6 '+(6+j*11)+'h31'} stroke="#7ab3cf" strokeDasharray="5 4" strokeWidth="3"/>)}
    </g>
   })}
   <path d="M0 105H486" stroke="#061930" strokeWidth="37"/>
   <path d="M0 105H486" stroke="white" opacity=".6" strokeDasharray="10 12"/>
   <path d="M22 119H464" stroke={color} strokeWidth="3"/>
   {[22,167,315,464].map(x=><circle key={x} cx={x} cy={119} r="6" fill="#10253f" stroke={color} strokeWidth="3"/>)}
   <g className="ws-bus" style={{transform:'translate('+(progress*4.18)+'px,0)'}}>
    <rect x="4" y="80" width="57" height="26" rx="5" fill="#ffb640"/>
    <path d="M6 81l9 -6h45l8 7 -8 3H6Z" fill="#ffe4a4"/>
    <path d="M60 84l8 -2v19l-8 5Z" fill="#ca6a21"/>
    <path d="M10 90h46" stroke="#14263e" strokeWidth="9" strokeDasharray="9 3"/>
    <circle cx="17" cy="105" r="6" fill="#101328"/><circle cx="49" cy="105" r="6" fill="#101328"/>
    <path d="M34 71Q10 45 34 43Q58 45 34 71" fill={color}/><circle cx="34" cy="54" r="5" fill="#07162d"/>
   </g>
  </g>
  <g fill="white" fontSize="16" fontFamily="monospace"><text x="26" y="195">START</text><text x="422" y="160">CAMPUS</text></g>
 </svg>
}

export function Basket(){
 return <div className="ws-basket" aria-hidden="true">
  <div className="ws-packages"><b>RICE</b><b>RICE</b></div>
  <svg viewBox="0 0 260 110" width="260">
   <path d="M19 16h219l-22 75H41Z" fill="#175340"/>
   <path d="M19 16H205L189 95H40Z" fill="#07795e"/>
   <path d="M45 37h143M50 57h134M56 77h123" stroke="#013e33" strokeWidth="11" strokeDasharray="16 9"/>
   <path d="M18 16H236" stroke="#ffbc47" strokeWidth="13" strokeLinecap="round"/>
   <rect x="91" y="26" width="48" height="56" rx="13" fill="#fffbe9"/>
   <rect x="110" y="35" width="10" height="21" rx="5" fill="#075743"/>
   <path d="M103 48v3a12 12 0 0 0 24 0v-3M115 63v10" stroke="#075743" strokeWidth="4" fill="none"/>
  </svg>
 </div>
}