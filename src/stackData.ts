import {skills,work} from './content'

type Entry = [string, string, number[]]
const entries:Entry[][]=[
 [
  ['java','Java 21 powers the services that process voice orders and live bus locations.',[0,1,3]],
  ['springboot','Build REST endpoints and enforce stock and pricing rules on the server.',[0]],
  ['springsecurity','Control access to protected operations in the URL shortener.',[3]],
  ['REST','Expose predictable request and response contracts for bus locations and payments.',[1,0]],
  ['⇄','Keep a connection open for live bus positions and voice-assisted checkout.',[1,0]],
  ['↳','Route trip updates to riders subscribed to a specific bus channel.',[1]]
 ],[
  ['mysql','Store confirmed sales and inventory changes together in a transaction.',[0,3]],
  ['mongodb','Store bus data for the live transport service.',[1]],
  ['JPA','Define repository queries and group related writes into service transactions.',[]],
  ['hibernate','Map Java objects to relational tables and control when related records load.',[]]
 ],[
  ['spring','Connect model responses to typed Java services for voice orders.',[0]],
  ['✦','Extract the item and quantity from speech while keeping prices under server control.',[0]],
  ['MCP','Expose tools with explicit inputs so a model can request structured operations.',[]],
  ['python','Model application checks and compare eligibility workflows on synthetic data.',[2]],
  ['fastapi','Coordinate onboarding and verification workers through an application API.',[2]]
 ],[
  ['react','Let merchants review an interpreted voice order before confirming a sale.',[0]],
  ['docker','Package the URL shortening service with a repeatable runtime.',[3]],
  ['linux','Trace service failures using process status, network ports and logs.',[]],
  ['githubactions','Run repeatable build and test checks on changes to a repository.',[]],
  ['postman','Exercise API contracts with valid, missing and expired credentials.',[]]
 ]
]
export const groups=skills.map(([title,list],i)=>({
 title,
 tools:list.split(', ').map((name,j)=>{
   const [icon,description,projects]=entries[i][j]
   return {name:({'REST':'REST APIs','LLM integration':'LLM Integration','MCP servers':'MCP Servers'} as Record<string,string>)[name]||name,
     icon,description,projects:projects.map(n=>work[n])}
 })
}))
export const path=['Merchant','WebSocket','AI intent','Stock validation','Checkout']
