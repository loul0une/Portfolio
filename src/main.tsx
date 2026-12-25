import '@fontsource/caprasimo/latin-400.css'
import '@fontsource-variable/hanken-grotesk/index.css'
import '@fontsource-variable/climate-crisis/index.css'
import './style.css'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'

const racine = document.getElementById('racine')!
// En production la page est déjà écrite dans le HTML (tools/prerendu.mjs), React la reprend.
if (racine.firstElementChild) hydrateRoot(racine, <App />)
else createRoot(racine).render(<App />)
