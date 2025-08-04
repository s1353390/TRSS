<template>
  <div class="attractions-page">
    <loading-overlay />
    <error-snackbar />

    <!-- Hero Section -->
    <section class="attractions-hero">
      <v-container>
        <v-row align="center" justify="center" class="text-center">
          <v-col cols="12" md="8">
            <v-chip color="white" text-color="primary" size="large" class="mb-6">
              <v-icon start>mdi-compass</v-icon>
              Discover Amazing Places
            </v-chip>
            <h1 class="hero-title mb-6">Explore Unique Attractions</h1>
            <p class="hero-subtitle mb-8">
              Discover hidden gems and popular destinations curated just for your travel style
            </p>
          </v-col>
        </v-row>
      </v-container>
    </section>

    <v-container class="py-8">
      <!-- Personalized Recommendations Section (for authenticated users) -->
      <section v-if="isAuthenticated && personalizedRecommendations.length > 0" class="mb-12">
        <v-row>
          <v-col cols="12" class="text-center mb-8">
            <v-chip color="primary" variant="outlined" size="large" class="mb-4">
              <v-icon start>mdi-account-heart</v-icon>
              Recommended For You
            </v-chip>
            <h2 class="text-h4 font-weight-bold mb-4">Your Personal Picks</h2>
            <p class="text-body-1 text-grey-darken-1 max-width-600 mx-auto">
              Handpicked attractions based on your preferences and travel history
            </p>
          </v-col>
        </v-row>

        <v-row>
          <v-col v-for="attraction in personalizedRecommendations" :key="attraction.attraction_id" cols="12" sm="6" lg="4" xl="3" class="mb-6">
            <attraction-card :attraction="attraction" />
          </v-col>
        </v-row>
      </section>

      <!-- Filter Section -->
      <section class="mb-8">
        <v-card class="filter-card pa-6" elevation="0">
          <div class="d-flex align-center mb-4">
            <v-icon color="primary" class="mr-3" size="28">mdi-filter-variant</v-icon>
            <h3 class="text-h5 font-weight-bold">Find Your Perfect Attraction</h3>
          </div>

          <v-row>
            <v-col cols="12" sm="6" md="2">
              <v-select v-model="filters.region" :items="regionOptions" label="Region" item-title="text" item-value="value" clearable variant="outlined" density="comfortable" class="filter-select" prepend-inner-icon="mdi-map"></v-select>
            </v-col>

            <v-col cols="12" sm="6" md="2">
              <v-select v-model="filters.activityType" :items="activityTypeOptions" label="Activity Type" item-title="text" item-value="value" clearable variant="outlined" density="comfortable" class="filter-select" prepend-inner-icon="mdi-weather-sunny"></v-select>
            </v-col>

            <v-col cols="12" sm="6" md="2">
              <v-select v-model="filters.interest" :items="interestOptions" label="Interest" item-title="text" item-value="value" clearable variant="outlined" density="comfortable" class="filter-select" prepend-inner-icon="mdi-tag"></v-select>
            </v-col>

            <v-col cols="12" sm="6" md="2">
              <v-select v-model="filters.priceRange" :items="priceRangeOptions" label="Price Range" item-title="text" item-value="value" clearable variant="outlined" density="comfortable" class="filter-select" prepend-inner-icon="mdi-currency-usd"></v-select>
            </v-col>

            <v-col cols="12" sm="6" md="2">
              <v-select v-model="filters.duration" :items="durationOptions" label="Duration" item-title="text" item-value="value" clearable variant="outlined" density="comfortable" class="filter-select" prepend-inner-icon="mdi-clock"></v-select>
            </v-col>

            <v-col cols="12" sm="6" md="2">
              <v-text-field v-model="filters.search" label="Search attractions..." variant="outlined" density="comfortable" clearable prepend-inner-icon="mdi-magnify" class="search-field"></v-text-field>
            </v-col>
          </v-row>
        </v-card>
      </section>
      <!-- All Attractions Section -->
      <section>
        <div class="d-flex align-center justify-space-between mb-6">
          <div>
            <h2 class="text-h4 font-weight-bold">All Attractions</h2>
            <p class="text-body-1 text-grey-darken-1 mt-1">
              {{ filteredAttractions.length }} attraction{{ filteredAttractions.length !== 1 ? 's' : '' }} found
            </p>
          </div>

          <v-select v-model="sortBy" :items="sortOptions" label="Sort by" item-title="text" item-value="value" variant="outlined" density="compact" style="min-width: 180px;" hide-details></v-select>
        </div>

        <v-row v-if="paginatedAttractions.length > 0">
          <v-col v-for="attraction in paginatedAttractions" :key="attraction.attraction_id" cols="12" sm="6" lg="4" xl="3" class="mb-6">
            <attraction-card :attraction="attraction" />
          </v-col>
        </v-row>

        <!-- No Results State -->
        <div v-else class="text-center py-12">
          <v-icon size="80" color="grey-lighten-2" class="mb-4">mdi-compass-off</v-icon>
          <h3 class="text-h5 mb-4 text-grey-darken-1">No attractions found</h3>
          <p class="text-body-1 text-grey mb-6">
            Try adjusting your filters or search terms to discover more attractions.
          </p>
          <v-btn color="primary" variant="outlined" @click="clearFilters">
            Clear All Filters
          </v-btn>
        </div>

        <!-- Pagination -->
        <div v-if="pageCount > 1" class="d-flex justify-center mt-8">
          <v-pagination v-model="page" :length="pageCount" :total-visible="7" rounded class="modern-pagination"></v-pagination>
        </div>
      </section>
    </v-container>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue';
import { useStore } from 'vuex';
import LoadingOverlay from '@/components/common/LoadingOverlay.vue';
import ErrorSnackbar from '@/components/common/ErrorSnackbar.vue';
import AttractionCard from '@/components/attractions/AttractionCard.vue';

export default {
  name: 'Attractions',

  components: {
    LoadingOverlay,
    ErrorSnackbar,
    AttractionCard
  },

  setup() {
    const store = useStore();

    // Filters state
    const filters = ref({
      region: '',
      activityType: '',
      interest: '',
      priceRange: '',
      duration: '',
      search: ''
    });
    // Pagination state
    const page = ref(1);
    const itemsPerPage = 12;
    const sortBy = ref('name');

    // Filter options
    const regionOptions = [
      { text: 'Guangzhou', value: 'Guangzhou' },
      { text: 'Shenzhen', value: 'Shenzhen' },
      { text: 'Hong Kong', value: 'Hong Kong' },
      { text: 'Macau', value: 'Macau' },
      { text: 'Singapore', value: 'Singapore' },
      { text: 'Japan', value: 'Japan' }
    ];

    const activityTypeOptions = [
      { text: 'Indoor Activities', value: 'Indoor' },
      { text: 'Outdoor Activities', value: 'Outdoor' },
      { text: 'Indoor & Outdoor', value: 'Hybrid (Indoor/Outdoor)' }
    ];

    const interestOptions = [
      { text: 'Hiking', value: 'hiking' },
      { text: 'Museums', value: 'museums' },
      { text: 'Food', value: 'food' },
      { text: 'Shopping', value: 'shopping' },
      { text: 'Architecture', value: 'architecture' },
      { text: 'Art', value: 'art' },
      { text: 'Music', value: 'music' },
      { text: 'Sports', value: 'sports' },
      { text: 'Nature', value: 'nature' }
    ];

    const priceRangeOptions = [
      { text: 'Free', value: 'free' },
      { text: 'Budget', value: 'budget' },
      { text: 'Moderate', value: 'moderate' },
      { text: 'Expensive', value: 'expensive' }
    ];

    const durationOptions = [
      { text: 'Short (< 1 hour)', value: 'short' },
      { text: 'Medium (1-3 hours)', value: 'medium' },
      { text: 'Long (3+ hours)', value: 'long' }
    ];

    const sortOptions = [
      { text: 'Name A-Z', value: 'name' },
      { text: 'Rating (High to Low)', value: 'rating' },
      { text: 'Price (Low to High)', value: 'price' },
      { text: 'Duration (Short to Long)', value: 'duration' }
    ];

    // Computed properties
    const isAuthenticated = computed(() => store.getters['auth/isAuthenticated']);
    const attractions = computed(() => store.getters['attractions/allAttractions']);
    const personalizedRecommendations = computed(() => store.getters['attractions/personalizedRecommendations']);
    // Filtered attractions based on selected filters
    const filteredAttractions = computed(() => {
      let result = attractions.value.filter(attraction => {
        // Region filter
        if (filters.value.region && attraction.region !== filters.value.region) {
          return false;
        }

        // Activity type filter
        if (filters.value.activityType && attraction.activity_type !== filters.value.activityType) {
          return false;
        }

        // Interest filter
        if (filters.value.interest && !attraction.interest?.includes(filters.value.interest)) {
          return false;
        }

        // Price range filter
        if (filters.value.priceRange && attraction.price_range !== filters.value.priceRange) {
          return false;
        }

        // Duration filter
        if (filters.value.duration) {
          const duration = attraction.average_duration || 0;

          if (filters.value.duration === 'short' && duration >= 60) {
            return false;
          } else if (filters.value.duration === 'medium' && (duration < 60 || duration > 180)) {
            return false;
          } else if (filters.value.duration === 'long' && duration <= 180) {
            return false;
          }
        }

        // Search filter
        if (filters.value.search) {
          const searchTerm = filters.value.search.toLowerCase();
          return (
            (attraction.name && attraction.name.toLowerCase().includes(searchTerm)) ||
            (attraction.description && attraction.description.toLowerCase().includes(searchTerm)) ||
            (attraction.location && attraction.location.toLowerCase().includes(searchTerm)) ||
            (attraction.region && attraction.region.toLowerCase().includes(searchTerm))
          );
        }

        return true;
      });

      // Apply sorting
      result.sort((a, b) => {
        switch (sortBy.value) {
          case 'name':
            return a.name.localeCompare(b.name);
          case 'rating':
            return (b.popularity_score || 0) - (a.popularity_score || 0);
          case 'price':
            const priceOrder = { 'free': 0, 'budget': 1, 'moderate': 2, 'expensive': 3 };
            return (priceOrder[a.price_range] || 0) - (priceOrder[b.price_range] || 0);
          case 'duration':
            return (a.average_duration || 0) - (b.average_duration || 0);
          default:
            return 0;
        }
      });

      return result;
    });

    // Paginated attractions
    const paginatedAttractions = computed(() => {
      const startIndex = (page.value - 1) * itemsPerPage;
      const endIndex = startIndex + itemsPerPage;
      return filteredAttractions.value.slice(startIndex, endIndex);
    });

    // Calculate total number of pages
    const pageCount = computed(() => {
      return Math.ceil(filteredAttractions.value.length / itemsPerPage);
    });
    // Reset pagination when filters change
    const resetPagination = () => {
      page.value = 1;
    };

    // Clear all filters
    const clearFilters = () => {
      filters.value = {
        region: '',
        activityType: '',
        interest: '',
        priceRange: '',
        duration: '',
        search: ''
      };
      sortBy.value = 'name';
    };

    // Watch for filter changes and reset pagination
    watch([filters, sortBy], () => {
      resetPagination();
    }, { deep: true });

    // Load data on component mount
    onMounted(async () => {
      try {
        await store.dispatch('attractions/fetchAttractions');

        if (isAuthenticated.value) {
          await store.dispatch('attractions/fetchPersonalizedRecommendations');
        }
      } catch (error) {
        console.error('Error loading attractions', error);
      }
    });
    return {
      filters,
      regionOptions,
      activityTypeOptions,
      interestOptions,
      priceRangeOptions,
      durationOptions,
      sortOptions,
      sortBy,
      isAuthenticated,
      attractions,
      personalizedRecommendations,
      filteredAttractions,
      page,
      paginatedAttractions,
      pageCount,
      clearFilters
    };
  }
};
</script>

<style scoped>
.attractions-page {
  min-height: 100vh;
}

/* Hero Section */
.attractions-hero {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 120px 0 80px 0;
  position: relative;
  overflow: hidden;
}

.attractions-hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('https://source.unsplash.com/1920x800/?travel,attractions,landscape') center/cover;
  opacity: 0.1;
}

.hero-title {
  font-size: clamp(2.5rem, 4vw, 3.5rem);
  font-weight: 800;
  line-height: 1.1;
  position: relative;
  z-index: 2;
}

.hero-subtitle {
  font-size: clamp(1.1rem, 2vw, 1.3rem);
  font-weight: 400;
  opacity: 0.9;
  line-height: 1.4;
  position: relative;
  z-index: 2;
}

/* Filter Card */
.filter-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 20px;
}

.filter-select,
.search-field {
  border-radius: 12px;
}

.filter-select .v-field,
.search-field .v-field {
  border-radius: 12px;
}

/* Pagination */
.modern-pagination .v-pagination__item {
  border-radius: 12px;
  margin: 0 4px;
}

.modern-pagination .v-pagination__item--is-active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

/* Utility Classes */
.max-width-600 {
  max-width: 600px;
}

/* Responsive Design */
@media (max-width: 960px) {
  .attractions-hero {
    padding: 80px 0 60px 0;
  }

  .filter-card {
    padding: 1.5rem;
  }
}

@media (max-width: 600px) {
  .attractions-hero {
    padding: 60px 0 40px 0;
  }

  .filter-card {
    padding: 1rem;
  }

  .hero-title {
    margin-bottom: 1.5rem;
  }

  .hero-subtitle {
    margin-bottom: 2rem;
  }
}
</style>
