import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// На GitHub Pages сайт лежит в подпапке, поэтому пути относительные
export default defineConfig({ base: './', plugins: [vue()] })
