import fs from 'node:fs'
const html=fs.readFileSync('release/index.html','utf8')
const media=fs.readFileSync('public/intro.mp4').toString('base64')
const smooth=fs.readFileSync('public/intro-smooth.webm').toString('base64')
const poses=Object.fromEntries(['stand','profile','gesture','studio','contact'].map(name=>[name,'data:image/png;base64,'+fs.readFileSync('public/'+name+'.png').toString('base64')]))
fs.writeFileSync('release/local.html',html.replace('type="module" crossorigin','defer').replace('<head>','<head><script>window.localSmooth="data:video/webm;base64,'+smooth+'";window.localPoses='+JSON.stringify(poses)+';window.localIntro="data:video/mp4;base64,'+media+'"</script>'))

