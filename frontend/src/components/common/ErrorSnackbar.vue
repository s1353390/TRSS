<template>
  <v-snackbar
    v-model="showError"
    :timeout="5000"
    :color="error && (error.includes('success') || error.includes('Success')) ? 'success' : 'error'"
    top
  >
    {{ error }}
    <template v-slot:action="{ attrs }">
      <v-btn
        text
        v-bind="attrs"
        @click="clearError"
      >
        Close
      </v-btn>
    </template>
  </v-snackbar>
</template>

<script>
import { computed } from 'vue';
import { useStore } from 'vuex';

export default {
  name: 'ErrorSnackbar',
  
  setup() {
    const store = useStore();
    
    const error = computed(() => store.getters.error);
    const showError = computed({
      get: () => !!error.value,
      set: (value) => {
        if (!value) {
          store.dispatch('clearError');
        }
      }
    });
    
    const clearError = () => {
      store.dispatch('clearError');
    };
    
    return {
      error,
      showError,
      clearError
    };
  }
};
</script>
