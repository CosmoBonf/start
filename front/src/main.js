import { createApp } from 'vue';
import App from './App.vue';
import router from './router';

import './assets/base.css';

const app = createApp(App);
app.use(router);
app.mount('#app');

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js');
  });
}
