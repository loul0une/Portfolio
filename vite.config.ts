import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Chemins relatifs : le dossier dist marche à la racine d'un domaine comme dans un sous-dossier.
export default defineConfig({ base: './', plugins: [react()], build: { chunkSizeWarningLimit: 900 } })
