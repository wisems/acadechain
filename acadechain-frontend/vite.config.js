import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // Auf GitHub Pages wird die App unter https://<user>.github.io/acadechain/ ausgeliefert,
  // daher braucht der Production-Build diesen Unterpfad als Basis.
  base: command === 'build' ? '/acadechain/' : '/',
  plugins: [react()],
  server: {
    port: 3000,
    strictPort: true
  }
}))
