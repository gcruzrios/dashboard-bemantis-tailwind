import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cpSync, existsSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-html-template-assets',
      closeBundle() {
        const from = resolve('html')
        const to = resolve('dist/html')
        if (!existsSync(from)) return
        rmSync(to, { force: true, recursive: true })
        cpSync(from, to, { recursive: true })
      },
    },
  ],
})
