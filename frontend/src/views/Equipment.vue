<template>
  <v-container>
    <loading-overlay />
    <error-snackbar />
    
    <v-row>
      <v-col cols="12" class="text-center">
        <h1 class="text-h3 font-weight-bold mb-6">Travel Equipment</h1>
      </v-col>
    </v-row>
    
    <!-- Personalized Recommendations Section (for authenticated users) -->
    <v-row v-if="isAuthenticated && personalizedRecommendations.length > 0">
      <v-col cols="12">
        <h2 class="text-h5 font-weight-bold">Recommended For You</h2>
        <p class="text-body-2 text-grey">Based on your preferences and planned activities</p>
      </v-col>
      
      <v-col 
        v-for="equipment in personalizedRecommendations" 
        :key="equipment.equipment_id" 
        cols="12" sm="6" md="4" lg="3"
      >
        <equipment-card :equipment="equipment" />
      </v-col>
    </v-row>
    
    <!-- Filter Section -->
    <v-row class="mt-6">
      <v-col cols="12">
        <v-card outlined>
          <v-card-title>
            <v-icon class="mr-2">mdi-filter</v-icon>
            Filter Equipment
          </v-card-title>
          
          <v-card-text>
            <v-row>
              <v-col cols="12" sm="6" md="3">
                <v-select
                  v-model="filters.category"
                  :items="categoryOptions"
                  item-title="text"
                  item-value="value"
                  label="Category"
                  clearable
                  outlined
                  dense
                ></v-select>
              </v-col>
              
              <v-col cols="12" sm="6" md="3">
                <v-select
                  v-model="filters.climate"
                  :items="climateOptions"
                  item-title="text"
                  item-value="value"
                  label="Climate"
                  clearable
                  outlined
                  dense
                ></v-select>
              </v-col>
              
              <v-col cols="12" sm="6" md="3">
                <v-select
                   v-model="filters.essentialLevel"
                  :items="essentialLevelOptions"
                  item-title="text"
                  item-value="value"
                  label="Essential Level"
                  clearable
                  outlined
                  dense
                ></v-select>
              </v-col>
              
              <v-col cols="12" sm="6" md="3">
                <v-text-field
                  v-model="filters.search"
                  label="Search"
                  outlined
                  dense
                  clearable
                  prepend-inner-icon="mdi-magnify"
                ></v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    
    <!-- All Equipment Section -->
    <v-row class="mt-6">
      <v-col cols="12">
        <h2 class="text-h5 font-weight-bold">All Equipment</h2>
      </v-col>
      
      <v-col 
        v-for="equipment in paginatedEquipment" 
        :key="equipment.equipment_id" 
        cols="12" sm="6" md="4" lg="3"
      >
        <equipment-card :equipment="equipment" />
      </v-col>
      
      <v-col v-if="filteredEquipment.length === 0" cols="12" class="text-center">
        <v-alert type="info" outlined>
          No equipment matches your criteria. Try adjusting your filters.
        </v-alert>
      </v-col>
      
      <!-- Pagination Controls -->
      <v-col v-if="filteredEquipment.length > 0" cols="12" class="d-flex justify-center mt-4">
        <v-pagination
          v-model="page"
          :length="pageCount"
          :total-visible="7"
          rounded
        ></v-pagination>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue';
import { useStore } from 'vuex';
import LoadingOverlay from '@/components/common/LoadingOverlay.vue';
import ErrorSnackbar from '@/components/common/ErrorSnackbar.vue';
import EquipmentCard from '@/components/equipment/EquipmentCard.vue';

export default {
  name: 'Equipment',
  
  components: {
    LoadingOverlay,
    ErrorSnackbar,
    EquipmentCard
  },
  
  setup() {
    const store = useStore();
    
    // Filters state
    const filters = ref({
      category: '',
      climate: '',
      essentialLevel: '',
      search: ''
    });
    
    // Pagination state
    const page = ref(1);
    const itemsPerPage = 12;
    
    // Filter options
    const categoryOptions = [
      { text: 'Clothing', value: 'clothing' },
      { text: 'Footwear', value: 'footwear' },
      { text: 'Electronics', value: 'electronics' },
      { text: 'Health & Safety', value: 'health' },
      { text: 'Bags & Luggage', value: 'bags' },
      { text: 'Information', value: 'information' }
    ];
    
    const climateOptions = [
      { text: 'Warm', value: 'warm' },
      { text: 'Cold', value: 'cold' },
      { text: 'Tropical', value: 'tropical' },
      { text: 'Mountains', value: 'mountains' },
      { text: 'Beach', value: 'beach' },
      { text: 'Forest', value: 'forest' }
    ];
    
    const essentialLevelOptions = [
      { text: 'Essential', value: 'essential' },
      { text: 'Recommended', value: 'recommended' },
      { text: 'Optional', value: 'optional' }
    ];
    
    // Computed properties
    const isAuthenticated = computed(() => store.getters['auth/isAuthenticated']);
    const equipment = computed(() => store.getters['equipment/allEquipment']);
    const personalizedRecommendations = computed(() => store.getters['equipment/personalizedRecommendations']);
    
    // Filtered equipment based on selected filters
    const filteredEquipment = computed(() => {
      return equipment.value.filter(item => {
        // Category filter
        if (filters.value.category && item.category !== filters.value.category) {
          return false;
        }
        
        // Climate filter
        if (filters.value.climate && !item.suitable_for_climates?.includes(filters.value.climate)) {
          return false;
        }
        
        // Essential level filter
        if (filters.value.essentialLevel && item.essential_level !== filters.value.essentialLevel) {
          return false;
        }
        
        // Search filter
        if (filters.value.search) {
          const searchTerm = filters.value.search.toLowerCase();
          return (
            (item.name && item.name.toLowerCase().includes(searchTerm)) ||
            (item.description && item.description.toLowerCase().includes(searchTerm)) ||
            (item.category && item.category.toLowerCase().includes(searchTerm))
          );
        }
        
        return true;
      });
    });
    
    // Paginated equipment
    const paginatedEquipment = computed(() => {
      const startIndex = (page.value - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      return filteredEquipment.value.slice(startIndex, endIndex);
    });
    
    // Calculate total number of pages
    const pageCount = computed(() => {
      return Math.ceil(filteredEquipment.value.length / itemsPerPage);
    });
    
    // Reset pagination when filters change
    const resetPagination = () => {
      page.value = 1;
    };
    
    // Watch for filter changes and reset pagination
    watch(filters, () => {
      resetPagination();
    }, { deep: true });
    
    // Load data on component mount
    onMounted(async () => {
      try {
        await store.dispatch('equipment/fetchEquipment');
        
        if (isAuthenticated.value) {
          await store.dispatch('equipment/fetchPersonalizedRecommendations');
        }
      } catch (error) {
        console.error('Error loading equipment', error);
      }
    });
    
    return {
      filters,
      categoryOptions,
      climateOptions,
      essentialLevelOptions,
      isAuthenticated,
      equipment,
      personalizedRecommendations,
      filteredEquipment,
      page,
      paginatedEquipment,
      pageCount
    };
  }
};
</script>
