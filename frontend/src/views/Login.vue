<template>
  <v-container fluid class="fill-height">
    <loading-overlay />
    <error-snackbar />
    
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="6" lg="4">
        <v-card class="elevation-12">
          <v-toolbar color="primary" dark flat>
            <v-toolbar-title>Login</v-toolbar-title>
          </v-toolbar>
          
          <v-card-text>
            <v-form @submit.prevent="login" ref="loginForm">
              <v-text-field
                v-model="email"
                label="Email"
                name="email"
                prepend-icon="mdi-email"
                type="email"
                :rules="[rules.required, rules.email]"
                autocomplete="email"
              ></v-text-field>
              
              <v-text-field
                v-model="password"
                label="Password"
                name="password"
                prepend-icon="mdi-lock"
                :rules="[rules.required]"
                :type="showPassword ? 'text' : 'password'"
                :append-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                @click:append="showPassword = !showPassword"
                autocomplete="current-password"
              ></v-text-field>
            </v-form>
          </v-card-text>
          
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn 
              color="primary" 
              @click="login" 
              :disabled="!formIsValid"
            >
              Login
            </v-btn>
          </v-card-actions>
          
          <v-card-text class="text-center">
            Don't have an account? 
            <router-link to="/register">Register here</router-link>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { ref, computed } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router';
import LoadingOverlay from '@/components/common/LoadingOverlay.vue';
import ErrorSnackbar from '@/components/common/ErrorSnackbar.vue';

export default {
  name: 'Login',
  
  components: {
    LoadingOverlay,
    ErrorSnackbar
  },
  
  setup() {
    const store = useStore();
    const router = useRouter();
    const loginForm = ref(null);
    
    const email = ref('');
    const password = ref('');
    const showPassword = ref(false);
    
    const rules = {
      required: value => !!value || 'Required',
      email: value => {
        const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return pattern.test(value) || 'Invalid e-mail';
      }
    };
    
    const formIsValid = computed(() => {
      return email.value && password.value && rules.email(email.value) === true;
    });
    
    const login = async () => {
      if (!formIsValid.value) {
        return;
      }
      
      try {
        await store.dispatch('auth/login', {
          email: email.value,
          password: password.value
        });
        
        // Navigate to home page after successful login
        router.push('/');
      } catch (error) {
        // Error handling is already done in the store
        console.log('Login failed');
      }
    };
    
    return {
      email,
      password,
      showPassword,
      rules,
      loginForm,
      formIsValid,
      login
    };
  }
};
</script>
