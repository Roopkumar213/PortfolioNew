export const topics=['WebSocket','Load balancing','Cache','Indexing','Race condition']
export const controls=[
  ['Connected riders','GPS updates per minute'],
  ['Incoming requests',''],
  ['Read requests','Cache hit rate'],
  ['Sorted records',''],
  ['Increments','Concurrent workers']
]
export const notes=[
  'Each rider polls every 5 seconds or receives one message per GPS update. The animation compresses one minute into 6 seconds.',
  'Three workers process equal-cost requests. Compare round-robin routing with sending 80% of traffic to one worker.',
  'Green hits return from the cache. Amber misses require one database read. Hits round down to whole requests.',
  'Worst-case comparisons for one lookup in sorted data. The tree and scan show a sample of the search space.',
  'Workers read the same counter before writing. Without a lock, only one increment survives each batch.'
]
export type Settings={size:number,rate:number,enabled:boolean}
export function distribute(size:number,balanced:boolean){
  if(!balanced){
    const first=Math.round(size*.8)
    return [first,Math.ceil((size-first)/2),Math.floor((size-first)/2)]
  }
  return [0,1,2].map(i=>Math.floor((size+2-i)/3))
}
export function compare(mode:number,{size,rate,enabled}:Settings){
  const workers=distribute(size,enabled)
  const values=[
    [size*12,size*rate],
    workers,
    [size,size-Math.floor(size*rate/100)],
    [size,Math.floor(Math.log2(size))+1],
    [size,enabled?size:Math.ceil(size/rate)]
  ][mode]
  const labels=[
    ['Polling responses / min','WebSocket messages / min'],
    ['Worker 01','Worker 02','Worker 03'],
    ['Uncached reads','Database reads with cache'],
    ['Linear scan','Binary search'],
    ['Expected increments','Recorded increments']
  ][mode]
  const reduction=((1-values[1]/values[0])*100).toFixed(1)
  const badge=[
    reduction+'% fewer messages',
    (Math.max(...workers)-Math.min(...workers))+' request gap',
    reduction+'% fewer database reads',
    reduction+'% fewer comparisons',
    (size-values[1])+' lost increments'
  ][mode]
  return {values,labels,badge}
}
