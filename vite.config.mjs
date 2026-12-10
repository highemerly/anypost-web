import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { THEME_INIT_SCRIPT } from './src/utils/theme.js'

// テーマ（ダーク / ライト）を描画の前に <html> へ付けるスクリプトを <head> の最後に差し込む。
// 中身は src/utils/theme.js にあり、アプリと同じ定数（保存キー・既定値）から作る
const themeInitScript = () => ({
  name: 'theme-init-script',
  transformIndexHtml: () => [{ tag: 'script', children: THEME_INIT_SCRIPT, injectTo: 'head' }]
})

export default defineConfig({
  plugins: [vue(), tailwindcss(), themeInitScript()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 8080
  }
})
