import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// Относительный base: сборка одинаково работает в корне домена и в подпапке GitHub Pages.
export default defineConfig({ base: './', plugins: [vue()] })
