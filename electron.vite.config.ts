import react from '@vitejs/plugin-react'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import { resolve } from 'path'

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    server: {
      watch: {
        ignored: ['**/prisma/dev.db-journal']
      }
    },
    resolve: {
      alias: {
        '@/lib': resolve('src/main/lib'),
        '@shared': resolve('src/shared')
      }
    },
    build: {
      rollupOptions: {
        external: [
          // Keep Prisma engines out of bundle but present on disk
          '@prisma/client',
          '.prisma'
        ]
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    server: {
      watch: {
        ignored: ['**/prisma/dev.db-journal']
      }
    }
  },
  renderer: {
    assetsInclude: 'src/renderer/assets/**',
    server: {
      watch: {
        ignored: ['**/prisma/dev.db-journal']
      }
    },
    resolve: {
      alias: {
        '@renderer': resolve('src/renderer/src'),
        '@shared': resolve('src/shared'),
        '@/hooks': resolve('src/renderer/src/hooks'),
        '@/assets': resolve('src/renderer/src/assets'),
        '@/store': resolve('src/renderer/src/store'),
        '@/components': resolve('src/renderer/src/components'),
        '@/mocks': resolve('src/renderer/src/mocks')
      }
    },
    plugins: [react()]
  }
})
