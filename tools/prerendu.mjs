// Écrit le HTML de React dans dist/index.html : le texte est lisible sans attendre le JavaScript.
import { readFileSync, writeFileSync } from 'node:fs'
import { build } from 'vite'
await build({ logLevel: 'warn', build: { ssr: 'src/prerendu.tsx', outDir: 'node_modules/.prerendu', copyPublicDir: false } })
const { rendre } = await import('../node_modules/.prerendu/prerendu.js')
const f = 'dist/index.html'
writeFileSync(f, readFileSync(f, 'utf8').replace('<div id="racine"></div>', () => `<div id="racine">${rendre()}</div>`))
