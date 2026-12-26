import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
export default defineConfig({ plugins: [react(), tailwind()],
  // Bibliothèques à part : gardées en cache par le navigateur entre deux mises en ligne.
  build: { rolldownOptions: { output: { codeSplitting: { groups: [
    { name: 'supabase', test: /node_modules[\\/]@supabase/ },
    { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/ },
  ] } } } } })
