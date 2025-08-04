<template>
  <v-footer app class="gradient-bg mt-8">
    <v-container>
      <v-row align="center" justify="center" class="text-white">
        <v-col cols="12" md="4" class="text-center text-md-left">
          <div class="d-flex align-center justify-center justify-md-start mb-4 mb-md-0">
            <v-icon size="32" class="mr-3">mdi-compass</v-icon>
            <div>
              <div class="text-h6 font-weight-bold">Travel Buddy</div>
              <div class="text-caption opacity-80">Your personalized travel companion</div>
            </div>
          </div>
        </v-col>
        
        <v-col cols="12" md="4" class="text-center">
          <div class="mb-4">
            <v-btn
              v-for="icon in icons"
              :key="icon.icon"
              :href="icon.link"
              target="_blank"
              icon
              size="large"
              class="mx-2 glass-dark"
              color="white"
            >
              <v-icon>{{ icon.icon }}</v-icon>
            </v-btn>
          </div>
        </v-col>
        
        <v-col cols="12" md="4" class="text-center text-md-right">
          <div class="text-body-2 opacity-80">
            © {{ new Date().getFullYear() }} Travel Buddy
          </div>
          <div class="text-caption opacity-60">
            Made with ❤️ for travelers
          </div>
        </v-col>
      </v-row>
    </v-container>
  </v-footer>
</template>

<script>
export default {
  name: 'AppFooter',
  
  data: () => ({
    icons: [
      { icon: 'mdi-facebook', link: 'https://facebook.com' },
      { icon: 'mdi-twitter', link: 'https://twitter.com' },
      { icon: 'mdi-instagram', link: 'https://instagram.com' },
      { icon: 'mdi-pinterest', link: 'https://pinterest.com' }
    ]
  })
};
</script>

<style scoped>
.v-footer {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  margin-top: 0 !important;
}

.glass-dark {
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
}

.glass-dark:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
}
</style>
