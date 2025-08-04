import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import store from './store';
import { createVuetify } from 'vuetify';
import * as components from 'vuetify/components';
import * as directives from 'vuetify/directives';
import 'vuetify/styles';
import '@mdi/font/css/materialdesignicons.css';

const vuetify = createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: '#667eea',
          secondary: '#764ba2',
          accent: '#f093fb',
          error: '#ff4757',
          info: '#3742fa',
          success: '#2ed573',
          warning: '#ffa502',
          background: '#f8fafc',
          surface: '#ffffff',
          'primary-darken-1': '#5a67d8',
          'secondary-darken-1': '#6b46c1',
        }
      },
      dark: {
        dark: true,
        colors: {
          primary: '#667eea',
          secondary: '#764ba2',
          accent: '#f093fb',
          error: '#ff4757',
          info: '#3742fa',
          success: '#2ed573',
          warning: '#ffa502',
          background: '#1a202c',
          surface: '#2d3748',
          'primary-darken-1': '#5a67d8',
          'secondary-darken-1': '#6b46c1',
        }
      }
    }
  }
});

createApp(App)
  .use(store)
  .use(router)
  .use(vuetify)
  .mount('#app');
