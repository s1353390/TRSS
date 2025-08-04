<template>
  <v-container fluid class="fill-height">
    <loading-overlay />
    <error-snackbar />
    
    <v-row align="center" justify="center">
      <v-col cols="12" sm="8" md="6" lg="4">
        <v-card class="elevation-12">
          <v-toolbar color="primary" dark flat>
            <v-toolbar-title>Register</v-toolbar-title>
          </v-toolbar>
          
          <v-card-text>
            <v-form @submit.prevent="register" ref="registerForm">
              <v-text-field
                v-model="username"
                label="Username"
                name="username"
                prepend-icon="mdi-account"
                :rules="[rules.required, rules.minLength(3)]"
                autocomplete="username"
              ></v-text-field>
              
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
                :rules="[rules.required, rules.minLength(6)]"
                :type="showPassword ? 'text' : 'password'"
                :append-icon="showPassword ? 'mdi-eye' : 'mdi-eye-off'"
                @click:append="showPassword = !showPassword"
                autocomplete="new-password"
              ></v-text-field>
              
              <v-text-field
                v-model="confirmPassword"
                label="Confirm Password"
                name="confirmPassword"
                prepend-icon="mdi-lock-check"
                :rules="[rules.required, rules.passwordMatch]"
                :type="showPassword ? 'text' : 'password'"
                autocomplete="new-password"
              ></v-text-field>
            </v-form>
          </v-card-text>
          
          <v-card-actions>
            <v-spacer></v-spacer>
            <v-btn 
              color="primary" 
              @click="register" 
              :disabled="!formIsValid"
            >
              Register
            </v-btn>
          </v-card-actions>
          
          <v-card-text class="text-center">
            Already have an account? 
            <router-link to="/login">Login here</router-link>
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
  name: 'Register',
  
  components: {
    LoadingOverlay,
    ErrorSnackbar
  },
  
  setup() {
    const store = useStore();
    const router = useRouter();
    const registerForm = ref(null);
    
    const username = ref('');
    const email = ref('');
    const password = ref('');
    const confirmPassword = ref('');
    const showPassword = ref(false);
    
    const rules = {
      required: value => !!value || 'Required',
      minLength: min => value => value.length >= min || `Min ${min} characters`,
      email: value => {
        const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
        return pattern.test(value) || 'Invalid e-mail';
      },
      passwordMatch: value => value === password.value || 'Passwords do not match'
    };
    
    const formIsValid = computed(() => {
      return username.value && 
             email.value && 
             password.value && 
             confirmPassword.value &&
             password.value === confirmPassword.value &&
             password.value.length >= 6 &&
             username.value.length >= 3 &&
             rules.email(email.value) === true;
    });
    
    const register = async () => {
      if (!formIsValid.value) {
        return;
      }
      
      try {
        await store.dispatch('auth/register', {
          username: username.value,
          email: email.value,
          password: password.value
        });
        
        // Navigate to home page after successful registration
        router.push('/');
      } catch (error) {
        // Error handling is already done in the store
        console.log('Registration failed');
      }
    };
    
    return {
      username,
      email,
      password,
      confirmPassword,
      showPassword,
      rules,
      registerForm,
      formIsValid,
      register
    };
  }
};
</script>
