import tailwindcss from '@tailwindcss/vite'
import {createHash} from 'node:crypto'
import {existsSync, readFileSync, writeFileSync} from 'node:fs'
import {defineConfig} from 'vite'

// The repository stores the lossless split of the transparent intro.
const intro = 'public/intro-smooth.webm'
if (!existsSync(intro)) {
  const bytes = Buffer.concat([1, 2].map(i => readFileSync('media/intro.part' + i)))
  const id = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex')
  if (id !== 'b0368b09dfbc85dbe7a61c215756458950d980dd') throw new Error('Incomplete intro video')
  writeFileSync(intro, bytes)
}

export default defineConfig({plugins:[tailwindcss()],assetsInclude:['**/*.glb'],base:'./',build:{rollupOptions:{output:{inlineDynamicImports:true,format:'iife'}},assetsInlineLimit:0,chunkSizeWarningLimit:950,outDir:'release'}})
