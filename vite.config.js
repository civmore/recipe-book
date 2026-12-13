import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// Локально сайт открывается на 127.0.0.1:5173 (strictPort: явная ошибка
// вместо тихого переезда на другой порт). При сборке (pnpm build) сайт
// рассчитан на GitHub Pages: он живёт по адресу /recipe-book/, поэтому
// base задаёт этот префикс для путей к скриптам и стилям.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/recipe-book/' : '/',
  plugins: [react(), tailwindcss()],
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
  },
}))
