import tailwindcss from '@tailwindcss/vite'
import {createHash} from 'node:crypto'
import {existsSync, readFileSync, writeFileSync} from 'node:fs'
import {defineConfig} from 'vite'

// The repository stores the lossless split of the transparent intro.
const intro = 'public/intro-smooth.webm'
const expected = '1d05692bc39568da9bb6c9d2c90deaa7ae0cf20f'
function blobId(bytes: Buffer) {
  return createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex')
}
if (!existsSync(intro) || blobId(readFileSync(intro)) !== expected) {
  const bytes = Buffer.concat([1, 2].map(i => readFileSync('media/intro.part' + i)))
  if (blobId(bytes) !== expected) throw new Error('Incomplete intro video')
  writeFileSync(intro, bytes)
}

export default defineConfig(({mode})=>({
  plugins:[tailwindcss()],assetsInclude:['**/*.glb'],base:'./',
  build:{
    rollupOptions:mode==='offline'?{output:{inlineDynamicImports:true,format:'iife'}}:undefined,
    assetsInlineLimit:0,chunkSizeWarningLimit:950,outDir:'release'
  }
}))
