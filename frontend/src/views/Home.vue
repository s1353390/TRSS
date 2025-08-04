<template>
  <div>
    <loading-overlay />
    <error-snackbar />
    
    <!-- Hero Section -->
    <v-parallax
      src="https://source.unsplash.com/random/1600x900/?travel,landscape"
      height="500"
    >
      <v-row align="center" justify="center" class="fill-height">
        <v-col class="text-center" cols="12">
          <h1 class="text-h2 font-weight-bold white--text mb-4">
            Discover Your Perfect Trip
          </h1>
          <h2 class="text-h5 white--text mb-6">
            Personalized travel recommendations tailored just for you
          </h2>
          <v-btn
            v-if="!isAuthenticated"
            to="/register"
            color="primary"
            x-large
            class="mr-4"
          >
            Start Planning
          </v-btn>
          <v-btn
            v-else
            to="/trips"
            color="primary"
            x-large
            class="mr-4"
          >
            My Trips
          </v-btn>
          <v-btn
            to="/attractions"
            color="secondary"
            x-large
            outlined
          >
            Explore Attractions
          </v-btn>
        </v-col>
      </v-row>
    </v-parallax>
    
    <!-- Features Section -->
    <v-container class="py-12">
      <v-row>
        <v-col cols="12" class="text-center mb-6">
          <h2 class="text-h4 font-weight-bold">Our Unique Features</h2>
          <p class="text-body-1 mt-2">What makes Travel Buddy different from other travel apps</p>
        </v-col>
      </v-row>
      
      <v-row>
        <v-col cols="12" md="4">
          <v-card class="mx-auto" height="100%">
            <v-card-title class="headline primary--text">
              <v-icon large color="primary" class="mr-2">mdi-map-marker-path</v-icon>
              Personalized Recommendations
            </v-card-title>
            <v-card-text class="text-body-1">
              Our advanced algorithm analyzes your preferences and behaviors to recommend attractions that suit your unique travel style, not just the popular tourist spots everyone visits.
            </v-card-text>
          </v-card>
        </v-col>
        
        <v-col cols="12" md="4">
          <v-card class="mx-auto" height="100%">
            <v-card-title class="headline primary--text">
              <v-icon large color="primary" class="mr-2">mdi-hiking</v-icon>
              Equipment Recommendations
            </v-card-title>
            <v-card-text class="text-body-1">
              Never forget your essentials again. Based on your destination and activities, we'll recommend the right equipment to pack, ensuring you're fully prepared for your adventure.
            </v-card-text>
          </v-card>
        </v-col>
        
        <v-col cols="12" md="4">
          <v-card class="mx-auto" height="100%">
            <v-card-title class="headline primary--text">
              <v-icon large color="primary" class="mr-2">mdi-calendar-check</v-icon>
              Smart Trip Planning
            </v-card-title>
            <v-card-text class="text-body-1">
              Create detailed itineraries with our intuitive trip planner. Organize your activities by day, manage your packing list, and keep all your travel plans in one place.
            </v-card-text>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
    
    <!-- Personalized Recommendations Section (for authenticated users) -->
    <v-container v-if="isAuthenticated && personalizedAttractions.length > 0" class="py-8">
      <v-row>
        <v-col cols="12">
          <h2 class="text-h4 font-weight-bold">Recommended For You</h2>
          <p class="text-body-1 mt-2">Based on your preferences and behavior</p>
        </v-col>
      </v-row>
      
      <v-row>
        <v-col 
          v-for="attraction in personalizedAttractions.slice(0, 4)" 
          :key="attraction.attraction_id" 
          cols="12" sm="6" md="3"
        >
          <v-card 
            class="mx-auto" 
            :to="'/attractions/' + attraction.attraction_id"
            height="100%"
          >
            <v-img
              :src="attraction.image_url || 'https://source.unsplash.com/random/400x300/?attraction'"
              height="180"
              class="white--text align-end"
            >
              <v-card-title>{{ attraction.name }}</v-card-title>
            </v-img>
            
            <v-card-subtitle>
              {{ attraction.location }}
            </v-card-subtitle>
            
            <v-card-text>
              <div class="text-body-2 truncate-text">
                {{ attraction.description }}
              </div>
              <div class="d-flex align-center mt-2">
                <v-icon small color="amber">mdi-star</v-icon>
                <span class="ml-1">{{ attraction.popularity_score * 5 }}</span>
                <v-chip 
                  x-small 
                  class="ml-2" 
                  :color="getPriceColor(attraction.price_range)"
                >
                  {{ formatPriceRange(attraction.price_range) }}
                </v-chip>
              </div>
            </v-card-text>
            
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn text color="primary" :to="'/attractions/' + attraction.attraction_id">
                View Details
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
      
      <v-row class="mt-4">
        <v-col cols="12" class="text-center">
          <v-btn color="primary" to="/attractions">
            See All Attractions
          </v-btn>
        </v-col>
      </v-row>
    </v-container>
    
    <!-- Equipment Highlights Section -->
    <v-container v-if="isAuthenticated && personalizedEquipment.length > 0" class="py-8">
      <v-row>
        <v-col cols="12">
          <h2 class="text-h4 font-weight-bold">Recommended Equipment</h2>
          <p class="text-body-1 mt-2">Essential gear for your travels</p>
        </v-col>
      </v-row>
      
      <v-row>
        <v-col 
          v-for="equipment in personalizedEquipment.slice(0, 4)" 
          :key="equipment.equipment_id" 
          cols="12" sm="6" md="3"
        >
          <v-card 
            class="mx-auto" 
            :to="'/equipment/' + equipment.equipment_id"
            height="100%"
          >
            <v-img
              :src="equipment.image_url || 'https://source.unsplash.com/random/400x300/?travel,equipment'"
              height="180"
              class="white--text align-end"
            >
              <v-card-title>{{ equipment.name }}</v-card-title>
            </v-img>
            
            <v-card-subtitle>
              {{ equipment.category }}
            </v-card-subtitle>
            
            <v-card-text>
              <div class="text-body-2 truncate-text">
                {{ equipment.description }}
              </div>
              <v-chip 
                x-small 
                class="mt-2" 
                :color="getEssentialLevelColor(equipment.essential_level)"
              >
                {{ formatEssentialLevel(equipment.essential_level) }}
              </v-chip>
            </v-card-text>
            
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn text color="primary" :to="'/equipment/' + equipment.equipment_id">
                View Details
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
      
      <v-row class="mt-4">
        <v-col cols="12" class="text-center">
          <v-btn color="primary" to="/equipment">
            See All Equipment
          </v-btn>
        </v-col>
      </v-row>
    </v-container>
    
    <!-- CTA Section -->
    <v-container fluid class="py-12 grey lighten-4">
      <v-row align="center" justify="center">
        <v-col cols="12" md="8" class="text-center">
          <h2 class="text-h4 font-weight-bold mb-4">Ready to Start Your Journey?</h2>
          <p class="text-body-1 mb-6">
            Sign up now and discover personalized travel recommendations tailored just for you.
          </p>
          <v-btn
            v-if="!isAuthenticated"
            to="/register"
            color="primary"
            x-large
          >
            Get Started
          </v-btn>
          <v-btn
            v-else
            to="/trips"
            color="primary"
            x-large
          >
            Plan Your Trip
          </v-btn>
        </v-col>
      </v-row>
    </v-container>
  </div>
</template>

<script>
import { computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import LoadingOverlay from '@/components/common/LoadingOverlay.vue';
import ErrorSnackbar from '@/components/common/ErrorSnackbar.vue';

export default {
  name: 'Home',
  
  components: {
    LoadingOverlay,
    ErrorSnackbar
  },
  
  setup() {
    const store = useStore();
    
    const isAuthenticated = computed(() => store.getters['auth/isAuthenticated']);
    const personalizedAttractions = computed(() => store.getters['attractions/personalizedRecommendations']);
    const personalizedEquipment = computed(() => store.getters['equipment/personalizedRecommendations']);
    
    // Load data for authenticated users
    onMounted(async () => {
      if (isAuthenticated.value) {
        try {
          // Load recommendations in parallel
          await Promise.all([
            store.dispatch('attractions/fetchPersonalizedRecommendations'),
            store.dispatch('equipment/fetchPersonalizedRecommendations')
          ]);
        } catch (error) {
          console.error('Error loading recommendations', error);
        }
      }
    });
    
    // Format price range
    const formatPriceRange = (priceRange) => {
      switch (priceRange) {
        case 'free':
          return 'Free';
        case 'budget':
          return '$';
        case 'moderate':
          return '$$';
        case 'expensive':
          return '$$$';
        default:
          return priceRange;
      }
    };
    
    // Get price range color
    const getPriceColor = (priceRange) => {
      switch (priceRange) {
        case 'free':
          return 'success';
        case 'budget':
          return 'teal';
        case 'moderate':
          return 'amber';
        case 'expensive':
          return 'deep-orange';
        default:
          return 'grey';
      }
    };
    
    // Format essential level
    const formatEssentialLevel = (level) => {
      switch (level) {
        case 'essential':
          return 'Essential';
        case 'recommended':
          return 'Recommended';
        case 'optional':
          return 'Optional';
        default:
          return level;
      }
    };
    
    // Get essential level color
    const getEssentialLevelColor = (level) => {
      switch (level) {
        case 'essential':
          return 'error';
        case 'recommended':
          return 'warning';
        case 'optional':
          return 'info';
        default:
          return 'grey';
      }
    };
    
    return {
      isAuthenticated,
      personalizedAttractions,
      personalizedEquipment,
      formatPriceRange,
      getPriceColor,
      formatEssentialLevel,
      getEssentialLevelColor
    };
  }
};
</script>

<style scoped>
.truncate-text {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;  
  overflow: hidden;
}
</style>
