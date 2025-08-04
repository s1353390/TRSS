<template>
  <div class="text-center">
    <v-overlay :value="loading" :opacity="0.8">
      <v-progress-circular
        indeterminate
        size="64"
        color="primary"
      ></v-progress-circular>
    </v-overlay>
  </div>
</template>

<script>
import { computed } from 'vue';
import { useStore } from 'vuex';

export default {
  name: 'LoadingOverlay',
  
  setup() {
    const store = useStore();
    const loading = computed(() => store.getters.loading);
    
    return {
      loading
    };
  }
};
</script>
