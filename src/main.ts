import { createApp } from 'vue'
import { loadOrder } from './data/loadOrder'
import App from './ui/App.vue'
import './ui/base.css'

createApp(App, { order: loadOrder() }).mount('#app')
