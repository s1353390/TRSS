<template>
  <v-container v-if="equipment">
    <loading-overlay />
    <error-snackbar />
    
    <!-- Back Button -->
    <v-row>
      <v-col cols="12">
        <v-btn
          text
          color="primary"
          @click="$router.back()"
          class="mb-4"
        >
          <v-icon left>mdi-arrow-left</v-icon>
          Back to Equipment
        </v-btn>
      </v-col>
    </v-row>
    
    <!-- Equipment Header -->
    <v-row>
      <v-col cols="12" md="8">
        <h1 class="text-h3 font-weight-bold">{{ equipment.name }}</h1>
        <div class="d-flex align-center my-3">
          <v-chip small :color="getEssentialLevelColor(equipment.essential_level)" class="mr-3">
            {{ formatEssentialLevel(equipment.essential_level) }}
          </v-chip>
          <v-chip small color="primary" outlined>
            {{ equipment.category }}
          </v-chip>
        </div>
      </v-col>
        <v-col cols="12" md="4" class="text-right">
        <div class="d-flex flex-column flex-md-row gap-3 justify-end">
          <v-btn 
            color="success" 
            large 
            @click="buyOnAmazon"
            outlined
          >
            <v-icon left>mdi-shopping</v-icon>
            Buy on Amazon
          </v-btn>
          
          <v-btn 
            color="primary" 
            large 
            @click="addToTrip"
            :disabled="!isAuthenticated"
          >
            <v-icon left>mdi-plus</v-icon>
            Add to Trip
          </v-btn>
        </div>
        
        <v-dialog v-model="tripDialog" max-width="500px" persistent>
          <v-card>
            <v-card-title>Add to Trip</v-card-title>
            <v-card-text>
              <v-select
                v-model="selectedTrip"
                :items="userTrips"
                item-title="destination"
                item-value="_id"
                label="Select Trip"
                return-object
                :disabled="userTrips.length === 0"
              ></v-select>
              
              <v-alert v-if="userTrips.length === 0" type="info" text outlined>
                You don't have any trips yet. 
                <router-link to="/trips">Create a trip</router-link> first.
              </v-alert>
              
              <div v-if="selectedTrip">
                <v-select
                  v-model="status"
                  :items="statusOptions"
                  item-title="text"
                  item-value="value"
                  label="Status"
                ></v-select>
              </div>
            </v-card-text>
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn text @click="tripDialog = false">Cancel</v-btn>
              <v-btn 
                color="primary" 
                @click="confirmAddToTrip" 
                :disabled="!selectedTrip"
              >
                Add
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-col>
    </v-row>
    
    <!-- Equipment Image and Info -->
    <v-row class="mt-4">
      <v-col cols="12" md="6">
        <v-img
          :src="equipment.image_url || 'https://source.unsplash.com/random/600x400/?equipment'"
          height="400"
          class="rounded-lg"
          cover
        ></v-img>
      </v-col>
      
      <v-col cols="12" md="6">
        <v-card flat>
          <v-card-title class="primary--text">Details</v-card-title>
          <v-card-text>
            <p class="text-body-1">{{ equipment.description }}</p>
            
            <v-list dense>
              <v-list-item v-if="equipment.suitable_for_activities">
                <v-list-item-icon>
                  <v-icon>mdi-snowboard</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title>Suitable Activities</v-list-item-title>
                  <v-list-item-subtitle>
                    {{ formatList(equipment.suitable_for_activities) }}
                  </v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
              
              <v-list-item v-if="equipment.suitable_for_climates">
                <v-list-item-icon>
                  <v-icon>mdi-weather-partly-cloudy</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title>Suitable Climates</v-list-item-title>
                  <v-list-item-subtitle>
                    {{ formatList(equipment.suitable_for_climates) }}
                  </v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
              
              <v-list-item>
                <v-list-item-icon>
                  <v-icon>mdi-alert-circle</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title>Essential Level</v-list-item-title>
                  <v-list-item-subtitle>
                    {{ formatEssentialLevel(equipment.essential_level) }}
                  </v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    
    <!-- Related Attractions -->
    <v-row class="mt-8" v-if="relatedAttractions.length > 0">
      <v-col cols="12">
        <h2 class="text-h5 font-weight-bold">
          <v-icon class="mr-2">mdi-map-marker</v-icon>
          Related Attractions
        </h2>
        <p class="text-body-2 text-grey">
          Attractions where this equipment is recommended
        </p>
      </v-col>
      
      <v-col 
        v-for="attraction in relatedAttractions" 
        :key="attraction.attraction_id" 
        cols="12" sm="6" md="3"
      >
        <v-card 
          :to="'/attractions/' + attraction.attraction_id"
          height="100%"
          hover
        >
          <v-img
            :src="attraction.image_url || 'https://source.unsplash.com/random/300x200/?attraction'"
            height="150"
            cover
          ></v-img>
          
          <v-card-title>{{ attraction.name }}</v-card-title>
          
          <v-card-subtitle>
            <v-icon small class="mr-1">mdi-map-marker</v-icon>
            {{ attraction.location }}
          </v-card-subtitle>
          
          <v-card-text>
            <div class="text-body-2 truncate-text">
              {{ attraction.description }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    
    <!-- Reviews Section -->
    <v-row class="mt-8">
      <v-col cols="12">
        <h2 class="text-h5 font-weight-bold">
          <v-icon class="mr-2">mdi-comment-text-multiple</v-icon>
          Reviews
        </h2>
        
        <v-card flat outlined class="mt-4">
          <v-card-text v-if="isAuthenticated">
            <h3 class="text-h6 mb-4">Write a Review</h3>
            
            <v-form @submit.prevent="submitReview">
              <v-rating
                v-model="userReview.rating"
                length="5"
                size="36"
                color="amber"
              ></v-rating>
              
              <v-textarea
                v-model="userReview.review"
                label="Your review"
                rows="3"
                counter
                maxlength="500"
                class="mt-3"
              ></v-textarea>
              
              <v-btn 
                color="primary" 
                @click="submitReview"
                :disabled="!userReview.rating"
              >
                Submit Review
              </v-btn>
            </v-form>
          </v-card-text>
          
          <v-card-text v-else>
            <v-alert type="info" text>
              <router-link to="/login">Login</router-link> or 
              <router-link to="/register">register</router-link> 
              to write a review.
            </v-alert>
          </v-card-text>
        </v-card>
        
        <div v-if="targetFeedback && targetFeedback.feedback.length > 0" class="mt-6">
          <v-card
            v-for="review in targetFeedback.feedback"
            :key="review._id"
            outlined
            class="mb-4"
          >
            <v-card-text>
              <div class="d-flex justify-space-between">
                <div>
                  <v-rating
                    :value="review.rating"
                    readonly
                    dense
                    size="16"
                    color="amber"
                  ></v-rating>
                  <span class="text-body-2 text-grey">Anonymous User</span>
                </div>
                <div class="text-caption text-grey">
                  {{ formatDate(review.createdAt) }}
                </div>
              </div>
              
              <p class="mt-3 text-body-1">{{ review.review }}</p>
            </v-card-text>
          </v-card>
        </div>
        
        <div v-else class="text-center mt-6">
          <p class="text-body-1">No reviews yet. Be the first to review!</p>
        </div>
      </v-col>
    </v-row>
  </v-container>
  
  <v-container v-else>
    <v-row>
      <v-col cols="12" class="text-center">
        <v-skeleton-loader
          class="mx-auto"
          type="card"
        ></v-skeleton-loader>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import { useRoute, useRouter } from 'vue-router';
import { format, parseISO } from 'date-fns';
import LoadingOverlay from '@/components/common/LoadingOverlay.vue';
import ErrorSnackbar from '@/components/common/ErrorSnackbar.vue';
import { openAmazonSearch, formatEquipmentForAmazonSearch } from '@/utils/amazonUtils';

export default {
  name: 'EquipmentDetail',
  
  components: {
    LoadingOverlay,
    ErrorSnackbar
  },
  
  props: {
    id: {
      type: String,
      required: true
    }
  },
  
  setup(props) {
    const store = useStore();
    const route = useRoute();
    const router = useRouter();
    
    // Equipment data
    const equipment = computed(() => store.getters['equipment/currentEquipment']);
    
    // User authentication
    const isAuthenticated = computed(() => store.getters['auth/isAuthenticated']);
    
    // Related attractions
    const relatedAttractions = ref([]);
    
    // Feedback/reviews
    const targetFeedback = ref(null);
    const userReview = ref({
      rating: 0,
      review: ''
    });
    
    // Trip planning
    const tripDialog = ref(false);
    const selectedTrip = ref(null);
    const status = ref('to-buy');
    const userTrips = computed(() => store.getters['trips/allTrips']);
    
    const statusOptions = [
      { text: 'Need to Buy', value: 'to-buy' },
      { text: 'Already Packed', value: 'packed' },
      { text: 'Optional', value: 'optional' }
    ];
    
    // Load equipment data
    onMounted(async () => {
      try {
        await store.dispatch('equipment/fetchEquipmentById', props.id);
        
        // Load trips for authenticated users
        if (isAuthenticated.value) {
          await store.dispatch('trips/fetchTrips');
        }
        
        // Load feedback
        await fetchFeedback();
        
        // For a real app, we would load related attractions here
        // This is just a placeholder for demonstration
        relatedAttractions.value = [];
      } catch (error) {
        console.error('Error loading equipment details', error);
      }
    });
    
    // Fetch feedback for this equipment
    const fetchFeedback = async () => {
      try {
        const response = await store.dispatch('feedback/fetchFeedbackForTarget', {
          targetType: 'equipment',
          targetId: props.id
        });
        
        targetFeedback.value = response;
      } catch (error) {
        console.error('Error loading feedback', error);
      }
    };
    
    // Submit a review
    const submitReview = async () => {
      if (!userReview.value.rating) return;
      
      try {
        await store.dispatch('feedback/createFeedback', {
          targetId: props.id,
          targetType: 'equipment',
          rating: userReview.value.rating,
          review: userReview.value.review
        });
        
        // Reset form and refresh feedback
        userReview.value = { rating: 0, review: '' };
        await fetchFeedback();
        
        // Show success message
        store.dispatch('setError', 'Review submitted successfully');
      } catch (error) {
        console.error('Error submitting review', error);
      }
    };
    
    // Add to trip
    const addToTrip = async () => {
      if (!isAuthenticated.value) {
        router.push('/login');
        return;
      }
      
      tripDialog.value = true;
    };
      // Confirm adding to trip
    const confirmAddToTrip = async () => {
      if (!selectedTrip.value) return;
      
      try {
        await store.dispatch('trips/addEquipment', {
          tripId: selectedTrip.value._id,
          equipmentData: {
            equipmentId: props.id,
            status: status.value
          }
        });
        
        // Reset form and close dialog
        tripDialog.value = false;
        status.value = 'to-buy';
        
        // Show success message
        store.dispatch('setError', 'Added to trip successfully');
      } catch (error) {
        console.error('Error adding to trip', error);
      }
    };
    
    // Buy on Amazon
    const buyOnAmazon = () => {
      if (equipment.value) {
        const formattedName = formatEquipmentForAmazonSearch(
          equipment.value.name, 
          equipment.value.category
        );
        openAmazonSearch(formattedName, equipment.value.category);
      }
    };
    
    // Format list of items
    const formatList = (list) => {
      if (!list) return 'Not specified';
      
      if (typeof list === 'string') {
        return list.split(',').map(item => item.trim()).join(', ');
      }
      
      return list.join(', ');
    };
    
    // Format essential level
    const formatEssentialLevel = (level) => {
      switch (level) {
        case 'essential':
          return 'Essential (Must Have)';
        case 'recommended':
          return 'Recommended';
        case 'optional':
          return 'Optional (Nice to Have)';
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
    
    // Format date
    const formatDate = (dateString) => {
      if (!dateString) return '';
      return format(parseISO(dateString), 'MMM d, yyyy');
    };
      return {
      equipment,
      isAuthenticated,
      relatedAttractions,
      targetFeedback,
      userReview,
      tripDialog,
      selectedTrip,
      status,
      userTrips,
      statusOptions,
      submitReview,
      addToTrip,
      confirmAddToTrip,
      buyOnAmazon,
      formatList,
      formatEssentialLevel,
      getEssentialLevelColor,
      formatDate
    };
  }
};
</script>

<style scoped>
.truncate-text {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;  
  overflow: hidden;
}

.gap-3 {
  gap: 12px;
}

@media (max-width: 959px) {
  .gap-3 {
    gap: 8px;
  }
}
</style>
