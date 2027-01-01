const {chromium}=require('playwright-core'),fs=require('fs')
const cat=(...xs)=>Buffer.concat(xs)
const hex=x=>Buffer.from(x,'hex')
const num=(n,len=1)=>{while(n>=256**len)len++;const b=Buffer.alloc(len);b.writeUIntBE(n,0,len);return b}
const size=n=>{let k=1;while(n>=2**(7*k)-1)k++;return num(n+2**(7*k),k)}
const tag=(id,...items)=>{const b=cat(...items.map(v=>typeof v==='number'?num(v):typeof v==='string'?Buffer.from(v):v));return cat(hex(id),size(b.length),b)}
const dbl=n=>{let b=Buffer.alloc(8);b.writeDoubleBE(n);return b}
function mux([video,alpha,audio]){
 if(video.length!==600||alpha.length!==600)throw Error('Missing frames '+video.length+' '+alpha.length)
 const header=tag('1a45dfa3',tag('4286',1),tag('42f7',1),tag('42f2',4),tag('42f3',8),tag('4282','webm'),tag('4287',4),tag('4285',2))
 const info=tag('1549a966',tag('2ad7b1',1000000),tag('4489',dbl(12000)),tag('4d80','Portfolio'),tag('5741','WebCodecs'))
 const tracks=tag('1654ae6b',tag('ae',tag('d7',1),tag('73c5',1),tag('83',1),tag('86','V_VP9'),tag('23e383',20000000),tag('55ee',1),tag('e0',tag('b0',768),tag('ba',1024),tag('53c0',1))),tag('ae',tag('d7',2),tag('73c5',2),tag('83',2),tag('86','A_OPUS'),tag('63a2',hex('4f707573486561640102380180bb0000000000')),tag('56aa',6500000),tag('56bb',80000000),tag('e1',tag('b5',dbl(48000)),tag('9f',2))))
 const clusters=[],cues=[]
 let pos=info.length+tracks.length
 const bytes=o=>Buffer.from(o.data,'base64')
 for(let i=0;i<600;i+=50){
  const blocks=[]
  for(let j=i;j<i+50;j++){
   const time=num((j-i)*20,2)
   const block=tag('a1',num(129),time,num(0),bytes(video[j]))
   const extra=tag('75a1',tag('a6',tag('ee',1),tag('a5',bytes(alpha[j]))))
   blocks.push(tag('a0',block,extra,...(video[j].key?[]:[tag('fb',num(236))])))
   if(audio[j])blocks.push(tag('a3',num(130),time,num(128),bytes(audio[j])))
  }
  const cluster=tag('1f43b675',tag('e7',i*20),...blocks)
  cues.push(tag('bb',tag('b3',i*20),tag('b7',tag('f7',1),tag('f1',pos))))
  pos+=cluster.length;clusters.push(cluster)
 }
 fs.writeFileSync('public/intro-smooth.webm',cat(header,tag('18538067',info,tracks,...clusters,tag('1c53bb6b',...cues))))
}
;(async()=>{
 const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
 try{
 const p=await b.newPage()
 await p.route('**/*',route=>{
  const file=new URL(route.request().url()).pathname.slice(1)
  return file==='index'?route.fulfill({contentType:'text/html',body:'<title>Local encode</title>'}):route.fulfill({path:file==='audio'?'public/intro.mp4':'.intro-cache/'+file+'.bin',contentType:'application/octet-stream'})
 })
 await p.goto('https://local.invalid/index')
 p.on('console',msg=>console.log(msg.text()))
 const result=await p.evaluate(async()=>{
  let streams=[[],[],[]],err
  const sink=i=>({error:e=>{err=e;console.error(e.message)},output:c=>{
   const data=new Uint8Array(c.byteLength);c.copyTo(data)
   let s='';for(let j=0;j<data.length;j+=16384)s+=String.fromCharCode(...data.subarray(j,j+16384))
   streams[i].push({key:c.type==='key',data:btoa(s)})
  }})
  const audio=await new OfflineAudioContext(2,576000,48000).decodeAudioData(await (await fetch('audio')).arrayBuffer())
  const ae=new AudioEncoder(sink(2))
  ae.configure({codec:'opus',numberOfChannels:2,sampleRate:48000,bitrate:144000})
  for(let i=0;i<600;i++){
   const data=new Float32Array(1920)
   for(let c=0;c<2;c++)data.set(audio.getChannelData(c%audio.numberOfChannels).subarray(i*960,i*960+960),960*c)
   const a=new AudioData({format:'f32-planar',numberOfFrames:960,numberOfChannels:2,sampleRate:48000,data,timestamp:i*20000})
   ae.encode(a);a.close()
  }
  await ae.flush();ae.close()
  const n=768*1024,mask=new Uint8Array(n*1.5).fill(128)
  const enc=[0,1].map(i=>{const v=new VideoEncoder(sink(i));v.configure({codec:'vp09.00.40.08',width:768,height:1024,bitrate:i?3000000:12500000,framerate:50,latencyMode:'realtime',hardwareAcceleration:'prefer-software'});return v})
  for(let k=0;k<30;k++){
   const raw=new Uint8Array(await (await fetch(String(k))).arrayBuffer())
   if(raw.length!==n*50)throw Error('Bad chunk '+k)
   for(let j=0;j<20;j++){
    const i=k*20+j,off=j*n*2.5
    mask.set(raw.subarray(off+n*1.5,off+n*2.5))
    for(let t=0;t<2;t++){
     const frame=new VideoFrame(t?mask:raw.subarray(off,off+n*1.5),{format:'I420',codedWidth:768,codedHeight:1024,timestamp:i*20000,duration:20000})
     enc[t].encode(frame,{keyFrame:i%50===0});frame.close()
    }
    if(err)throw err
   }
   await Promise.all(enc.map(e=>e.flush()))
   if(k%5===0)console.log(streams.map(s=>s.length).join(' '))
  }
  enc.forEach(e=>e.close())
  return streams
 })
 console.log(result.map(s=>s.length));mux(result)
 }finally{await b.close()}
})()
