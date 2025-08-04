<template>
  <v-container v-if="attraction">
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
          Back to Attractions
        </v-btn>
      </v-col>
    </v-row>
    
    <!-- Attraction Header -->
    <v-row>
      <v-col cols="12" md="8">
        <h1 class="text-h3 font-weight-bold">{{ attraction.name }}</h1>
        <div class="d-flex align-center my-3">
          <v-chip small :color="getPriceColor(attraction.price_range)" class="mr-3">
            {{ formatPriceRange(attraction.price_range) }}
          </v-chip>
          <v-chip small color="primary" outlined class="mr-3">
            {{ attraction.category }}
          </v-chip>
          <v-rating
            v-model="popularityRating"
            length="5"
            readonly
            dense
            size="18"
            color="amber"
          ></v-rating>
          <span class="ml-2 text-body-2">
            {{ (attraction.popularity_score * 5).toFixed(1) }} popularity
          </span>
        </div>
        <p class="text-subtitle-1 font-weight-medium">
          <v-icon small class="mr-1">mdi-map-marker</v-icon>
          {{ attraction.location }}
        </p>
      </v-col>
      
      <v-col cols="12" md="4" class="text-right">
        <v-btn 
          color="primary" 
          large 
          @click="addToTrip"
          :disabled="!isAuthenticated"
        >
          <v-icon left>mdi-plus</v-icon>
          Add to Trip
        </v-btn>
        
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
                  v-model="selectedDay"
                  :items="tripDays"
                  item-title="text"
                  item-value="value"
                  label="Select Day"
                ></v-select>
                
                <v-text-field
                  v-model="startTime"
                  label="Start Time"
                  type="time"
                ></v-text-field>
                
                <v-text-field
                  v-model="endTime"
                  label="End Time"
                  type="time"
                ></v-text-field>
                
                <v-textarea
                  v-model="notes"
                  label="Notes"
                  rows="2"
                ></v-textarea>
              </div>
            </v-card-text>
            <v-card-actions>
              <v-spacer></v-spacer>
              <v-btn text @click="tripDialog = false">Cancel</v-btn>
              <v-btn 
                color="primary" 
                @click="confirmAddToTrip" 
                :disabled="!selectedTrip || !selectedDay"
              >
                Add
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-col>
    </v-row>
    
    <!-- Attraction Image and Info -->
    <v-row class="mt-4">
      <v-col cols="12" md="6">
        <v-img
          :src="attraction.image_url || 'https://source.unsplash.com/random/600x400/?attraction'"
          height="400"
          class="rounded-lg"
          cover
        ></v-img>
      </v-col>
      
      <v-col cols="12" md="6">
        <v-card flat>
          <v-card-title class="primary--text">Details</v-card-title>
          <v-card-text>
            <p class="text-body-1">{{ attraction.description }}</p>
            
            <v-list dense>
              <v-list-item>
                <v-list-item-icon>
                  <v-icon>mdi-clock-outline</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title>Average Duration</v-list-item-title>
                  <v-list-item-subtitle>
                    {{ formatDuration(attraction.average_duration) }}
                  </v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
              
              <v-list-item v-if="attraction.best_time_to_visit">
                <v-list-item-icon>
                  <v-icon>mdi-calendar-clock</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title>Best Time to Visit</v-list-item-title>
                  <v-list-item-subtitle>{{ attraction.best_time_to_visit }}</v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
              
              <v-list-item v-if="attraction.sub_category">
                <v-list-item-icon>
                  <v-icon>mdi-tag</v-icon>
                </v-list-item-icon>
                <v-list-item-content>
                  <v-list-item-title>Category</v-list-item-title>
                  <v-list-item-subtitle>
                    {{ attraction.category }} / {{ attraction.sub_category }}
                  </v-list-item-subtitle>
                </v-list-item-content>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    
    <!-- Equipment Recommendations -->
    <v-row class="mt-8" v-if="recommendedEquipment.length > 0">
      <v-col cols="12">
        <h2 class="text-h5 font-weight-bold">
          <v-icon class="mr-2">mdi-hiking</v-icon>
          Recommended Equipment
        </h2>
        <p class="text-body-2 text-grey">
          Equipment you should consider for this attraction
        </p>
      </v-col>
      
      <v-col 
        v-for="equipment in recommendedEquipment" 
        :key="equipment.equipment_id" 
        cols="12" sm="6" md="3"
      >
        <v-card 
          :to="'/equipment/' + equipment.equipment_id"
          height="100%"
          hover
        >
          <v-img
            :src="equipment.image_url || 'https://source.unsplash.com/random/300x200/?equipment'"
            height="150"
            cover
          ></v-img>
          
          <v-card-title>{{ equipment.name }}</v-card-title>
          
          <v-card-text>
            <v-chip 
              x-small 
              :color="getEssentialLevelColor(equipment.essential_level)"
            >
              {{ formatEssentialLevel(equipment.essential_level) }}
            </v-chip>
            
            <p class="mt-2 text-body-2 truncate-text">
              {{ equipment.description }}
            </p>
          </v-card-text>
          
          <v-card-actions>
            <v-btn 
              text 
              color="primary" 
              @click.stop="addEquipmentToTrip(equipment)"
              :disabled="!isAuthenticated"
            >
              <v-icon small left>mdi-plus</v-icon>
              Add to Trip
            </v-btn>
          </v-card-actions>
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
import { ref, computed, onMounted, watch } from 'vue';
import { useStore } from 'vuex';
import { useRoute, useRouter } from 'vue-router';
import { format, parseISO } from 'date-fns';
import LoadingOverlay from '@/components/common/LoadingOverlay.vue';
import ErrorSnackbar from '@/components/common/ErrorSnackbar.vue';

export default {
  name: 'AttractionDetail',
  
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
    
    // Attraction data
    const attraction = computed(() => store.getters['attractions/currentAttraction']);
    const popularityRating = computed(() => 
      attraction.value ? attraction.value.popularity_score * 5 : 0
    );
    
    // User authentication
    const isAuthenticated = computed(() => store.getters['auth/isAuthenticated']);
    
    // Equipment recommendations
    const recommendedEquipment = ref([]);
    
    // Feedback/reviews
    const targetFeedback = ref(null);
    const userReview = ref({
      rating: 0,
      review: ''
    });
    
    // Trip planning
    const tripDialog = ref(false);
    const selectedTrip = ref(null);
    const selectedDay = ref(null);
    const startTime = ref('');
    const endTime = ref('');
    const notes = ref('');
    const userTrips = computed(() => store.getters['trips/allTrips']);
    
    // Generate trip days based on selected trip
    const tripDays = computed(() => {
      if (!selectedTrip.value) return [];
      
      const days = [];
      const startDate = new Date(selectedTrip.value.startDate);
      const endDate = new Date(selectedTrip.value.endDate);
      
      let currentDate = new Date(startDate);
      let day = 1;
      
      while (currentDate <= endDate) {
        days.push({
          text: `Day ${day} - ${format(currentDate, 'MMM dd, yyyy')}`,
          value: day
        });
        
        currentDate.setDate(currentDate.getDate() + 1);
        day++;
      }
      
      return days;
    });
    
    // Load attraction data
    onMounted(async () => {
      try {
        await store.dispatch('attractions/fetchAttractionById', props.id);
        
        // Load trips for authenticated users
        if (isAuthenticated.value) {
          await store.dispatch('trips/fetchTrips');
        }
        
        // Load feedback
        await fetchFeedback();
        
        // Load equipment recommendations
        await fetchEquipmentRecommendations();
      } catch (error) {
        console.error('Error loading attraction details', error);
      }
    });
    
    // Fetch feedback for this attraction
    const fetchFeedback = async () => {
      try {
        const response = await store.dispatch('feedback/fetchFeedbackForTarget', {
          targetType: 'attraction',
          targetId: props.id
        });
        
        targetFeedback.value = response;
      } catch (error) {
        console.error('Error loading feedback', error);
      }
    };
    
    // Fetch equipment recommendations
    const fetchEquipmentRecommendations = async () => {
      try {
        const response = await store.dispatch('equipment/fetchEquipmentForAttraction', props.id);
        recommendedEquipment.value = response;
      } catch (error) {
        console.error('Error loading equipment recommendations', error);
      }
    };
    
    // Submit a review
    const submitReview = async () => {
      if (!userReview.value.rating) return;
      
      try {
        await store.dispatch('feedback/createFeedback', {
          targetId: props.id,
          targetType: 'attraction',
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
      if (!selectedTrip.value || !selectedDay.value) return;
      
      try {
        await store.dispatch('trips/addItineraryItem', {
          tripId: selectedTrip.value._id,
          itemData: {
            day: selectedDay.value,
            attractionId: props.id,
            startTime: startTime.value,
            endTime: endTime.value,
            notes: notes.value
          }
        });
        
        // Reset form and close dialog
        tripDialog.value = false;
        selectedDay.value = null;
        startTime.value = '';
        endTime.value = '';
        notes.value = '';
        
        // Show success message
        store.dispatch('setError', 'Added to trip successfully');
      } catch (error) {
        console.error('Error adding to trip', error);
      }
    };
    
    // Add equipment to trip
    const addEquipmentToTrip = async (equipment) => {
      if (!isAuthenticated.value) {
        router.push('/login');
        return;
      }
      
      // Open dialog to select trip
      tripDialog.value = true;
      
      // Watch for trip selection and then add equipment
      watch(selectedTrip, async (newTrip) => {
        if (newTrip && equipment) {
          try {
            await store.dispatch('trips/addEquipment', {
              tripId: newTrip._id,
              equipmentData: {
                equipmentId: equipment.equipment_id,
                status: 'to-buy'
              }
            });
            
            // Show success message
            store.dispatch('setError', 'Equipment added to trip successfully');
          } catch (error) {
            console.error('Error adding equipment to trip', error);
          }
        }
      });
    };
    
    // Format price range
    const formatPriceRange = (priceRange) => {
      switch (priceRange) {
        case 'free':
          return 'Free';
        case 'budget':
          return 'Budget';
        case 'moderate':
          return 'Moderate';
        case 'expensive':
          return 'Expensive';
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
    
    // Format duration
    const formatDuration = (minutes) => {
      if (!minutes) return 'Not specified';
      
      if (minutes < 60) {
        return `${minutes} minutes`;
      } else {
        const hours = Math.floor(minutes / 60);
        const remainingMinutes = minutes % 60;
        
        if (remainingMinutes === 0) {
          return `${hours} hour${hours > 1 ? 's' : ''}`;
        } else {
          return `${hours} hour${hours > 1 ? 's' : ''} ${remainingMinutes} minutes`;
        }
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
    
    // Format date
    const formatDate = (dateString) => {
      if (!dateString) return '';
      return format(parseISO(dateString), 'MMM d, yyyy');
    };
    
    return {
      attraction,
      popularityRating,
      isAuthenticated,
      recommendedEquipment,
      targetFeedback,
      userReview,
      tripDialog,
      selectedTrip,
      selectedDay,
      startTime,
      endTime,
      notes,
      userTrips,
      tripDays,
      submitReview,
      addToTrip,
      confirmAddToTrip,
      addEquipmentToTrip,
      formatPriceRange,
      getPriceColor,
      formatDuration,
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
</style>
