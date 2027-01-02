const dukaan='./dukaan.webp'
const kec='./kec.webp'
const nano='./nano.webp'
import armek from './armek.svg?inline'

export const systems=[
  {image:dukaan,url:'https://dukaansaathi-app-ld6m.netlify.app/',color:'#64efbd',
   tech:['Spring Boot','WebSocket','Sarvam AI','MongoDB'],
   takeaway:'Confirm voice orders before writing to the ledger.',
   design:'MongoDB records the confirmed sale in a transaction. Duplicate payment events are ignored.',
   },
  {image:kec,url:'https://kecbusconnect.netlify.app/',color:'#54d8ff',
   tech:['Java 21','WebSocket','STOMP','MongoDB'],
   takeaway:'One channel per bus replaces repeated location requests.',
   design:'MongoDB stores bus data. STOMP sends updates only to subscribers on the matching bus channel.',
   },
  {image:armek,url:'https://armek-financial-services.netlify.app/',color:'#ff6487',
   tech:['Python','FastAPI','Generative AI'],
   takeaway:'Check eligibility before requesting a bureau report.',
   design:'A coordinator saves session state across workers and stops downstream checks after an early rejection.',
   },
  {image:nano,url:'https://nanourl-wmko.onrender.com/',color:'#bc95ff',
   tech:['Java','Spring Security','MySQL','Docker'],
   takeaway:'Write analytics asynchronously to keep redirects fast.',
   design:'MySQL stores the alias mapping. A separate executor records visits, so counts can lag behind redirects.',
   }
]
