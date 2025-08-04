<template>
  <v-app-bar app flat color="transparent" class="glass">
    <div class="d-flex align-center w-100">
      <v-app-bar-nav-icon 
        @click="toggleDrawer"
        class="rounded-lg"
        color="primary"
      ></v-app-bar-nav-icon>
      
      <v-toolbar-title class="ml-4">
        <router-link to="/" class="text-decoration-none d-flex align-center">
          <v-icon size="32" color="primary" class="mr-2">mdi-compass</v-icon>
          <span class="text-h5 font-weight-bold gradient-text">Travel Buddy</span>
        </router-link>
      </v-toolbar-title>
      
      <v-spacer></v-spacer>
      
      <div class="d-flex align-center">
        <v-btn 
          v-if="isAuthenticated"
          icon
          to="/trips"
          class="mx-1 rounded-xl"
          color="primary"
          variant="text"
          size="large"
        >
          <v-icon>mdi-bag-suitcase</v-icon>
          <v-tooltip activator="parent" location="bottom">My Trips</v-tooltip>
        </v-btn>
        
        <v-btn 
          v-if="isAuthenticated"
          icon
          to="/profile"
          class="mx-1 rounded-xl"
          color="primary"
          variant="text"
          size="large"
        >
          <v-icon>mdi-account-circle</v-icon>
          <v-tooltip activator="parent" location="bottom">My Profile</v-tooltip>
        </v-btn>
        
        <v-btn 
          v-if="isAuthenticated"
          @click="logout"
          prepend-icon="mdi-logout"
          color="error"
          variant="outlined"
          class="ml-3 rounded-xl"
          size="small"
        >
          Logout
        </v-btn>
        
        <template v-else>
          <v-btn 
            to="/login"
            prepend-icon="mdi-login"
            color="primary"
            variant="outlined"
            class="mx-2 rounded-xl"
            size="small"
          >
            Login
          </v-btn>
          
          <v-btn 
            to="/register"
            prepend-icon="mdi-account-plus"
            color="primary"
            variant="flat"
            class="gradient-bg rounded-xl"
            size="small"
          >
            Register
          </v-btn>
        </template>
      </div>
    </div>
  </v-app-bar>
  
  <v-navigation-drawer
    v-model="drawer"
    app
    temporary
    class="rounded-r-xl"
    width="320"
  >
    <div class="pa-6 gradient-bg text-white">
      <div class="d-flex align-center">
        <v-avatar v-if="isAuthenticated && user?.profilePicture" size="64" class="mr-4">
          <v-img :src="user.profilePicture"></v-img>
        </v-avatar>
        
        <v-avatar v-else-if="isAuthenticated" size="64" class="mr-4 glass-dark">
          <v-icon size="32" color="white">mdi-account-circle</v-icon>
        </v-avatar>
        
        <div>
          <div class="text-h6 font-weight-bold" v-if="isAuthenticated">
            {{ user?.username || 'User' }}
          </div>
          <div class="text-body-2 opacity-80" v-if="isAuthenticated">
            {{ user?.email || '' }}
          </div>
          <div class="text-h6 font-weight-bold" v-else>
            Welcome Guest
          </div>
        </div>
      </div>
    </div>
    
    <v-list class="py-4" density="comfortable">
      <v-list-item 
        to="/" 
        link
        class="mx-3 mb-2 rounded-xl"
        prepend-icon="mdi-home"
        title="Home"
      ></v-list-item>
      
      <v-list-item 
        to="/attractions" 
        link
        class="mx-3 mb-2 rounded-xl"
        prepend-icon="mdi-map-marker"
        title="Attractions"
      ></v-list-item>
      
      <v-list-item 
        to="/equipment" 
        link
        class="mx-3 mb-2 rounded-xl"
        prepend-icon="mdi-hiking"
        title="Equipment"
      ></v-list-item>
      
      <template v-if="isAuthenticated">
        <v-divider class="my-4"></v-divider>
        
        <v-list-item 
          to="/trips" 
          link
          class="mx-3 mb-2 rounded-xl"
          prepend-icon="mdi-bag-suitcase"
          title="My Trips"
        ></v-list-item>
        
        <v-list-item 
          to="/profile" 
          link
          class="mx-3 mb-2 rounded-xl"
          prepend-icon="mdi-account-settings"
          title="My Profile"
        ></v-list-item>
        
        <v-list-item 
          @click="logout" 
          link
          class="mx-3 mb-2 rounded-xl text-error"
          prepend-icon="mdi-logout"
          title="Logout"
        ></v-list-item>
      </template>
      
      <template v-else>
        <v-divider class="my-4"></v-divider>
        
        <v-list-item 
          to="/login" 
          link
          class="mx-3 mb-2 rounded-xl"
          prepend-icon="mdi-login"
          title="Login"
        ></v-list-item>
        
        <v-list-item 
          to="/register" 
          link
          class="mx-3 mb-2 rounded-xl"
          prepend-icon="mdi-account-plus"
          title="Register"
        ></v-list-item>
      </template>
    </v-list>
  </v-navigation-drawer>
</template>

<script>
import { ref, computed } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';

export default {
  name: 'AppHeader',
  
  setup() {
    const store = useStore();
    const router = useRouter();
    const drawer = ref(false);
    
    const isAuthenticated = computed(() => store.getters['auth/isAuthenticated']);
    const user = computed(() => store.getters['auth/currentUser']);
    
    const toggleDrawer = () => {
      drawer.value = !drawer.value;
    };
    
    const logout = () => {
      store.dispatch('auth/logout');
      router.push('/login');
    };
    
    return {
      drawer,
      isAuthenticated,
      user,
      toggleDrawer,
      logout
    };
  }
};
</script>

<style scoped>
.gradient-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.v-app-bar {
  backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.v-navigation-drawer {
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.v-list-item {
  transition: all 0.3s ease;
}

.v-list-item:hover {
  transform: translateX(8px);
  background: rgba(102, 126, 234, 0.1);
}

.v-list-item.v-list-item--active {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%);
  border-left: 4px solid #667eea;
}
</style>
