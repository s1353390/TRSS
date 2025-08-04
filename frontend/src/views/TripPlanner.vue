<template>
  <v-container>
    <loading-overlay />
    <error-snackbar />
    
    <v-row>
      <v-col cols="12" class="d-flex justify-space-between align-center">
        <h1 class="text-h3 font-weight-bold">My Trips</h1>
        <v-btn color="primary" @click="openNewTripDialog">
          <v-icon left>mdi-plus</v-icon>
          New Trip
        </v-btn>
      </v-col>
    </v-row>
    
    <!-- New Trip Dialog -->
    <v-dialog v-model="newTripDialog" max-width="600px">
      <v-card>
        <v-card-title>Create New Trip</v-card-title>
        <v-card-text>
          <v-form @submit.prevent="createTrip" ref="tripForm">
            <v-text-field
              v-model="newTrip.destination"
              label="Destination"
              :rules="[rules.required]"
              required
            ></v-text-field>
            
            <v-row>
              <v-col cols="12" sm="6">
                <v-menu
                  ref="startDateMenu"
                  v-model="startDateMenu"
                  :close-on-content-click="false"
                  transition="scale-transition"
                  offset-y
                  min-width="auto"
                >
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field
                      v-model="formattedStartDate"
                      label="Start Date"
                      prepend-icon="mdi-calendar"
                      readonly
                      v-bind="attrs"
                      v-on="on"
                      :rules="[rules.required]"
                    ></v-text-field>
                  </template>
                  <v-date-picker
                    v-model="newTrip.startDate"
                    @input="startDateMenu = false"
                    :min="new Date().toISOString().substr(0, 10)"
                  ></v-date-picker>
                </v-menu>
              </v-col>
              
              <v-col cols="12" sm="6">
                <v-menu
                  ref="endDateMenu"
                  v-model="endDateMenu"
                  :close-on-content-click="false"
                  transition="scale-transition"
                  offset-y
                  min-width="auto"
                >
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field
                      v-model="formattedEndDate"
                      label="End Date"
                      prepend-icon="mdi-calendar"
                      readonly
                      v-bind="attrs"
                      v-on="on"
                      :rules="[rules.required, rules.endDateAfterStartDate]"
                    ></v-text-field>
                  </template>
                  <v-date-picker
                    v-model="newTrip.endDate"
                    @input="endDateMenu = false"
                    :min="newTrip.startDate || new Date().toISOString().substr(0, 10)"
                  ></v-date-picker>
                </v-menu>
              </v-col>
            </v-row>
            
            <v-text-field
              v-model.number="newTrip.budget"
              label="Budget"
              type="number"
              prefix="$"
              min="0"
              hint="Leave empty if you don't have a specific budget"
              persistent-hint
            ></v-text-field>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="newTripDialog = false">Cancel</v-btn>
          <v-btn 
            color="primary" 
            @click="createTrip"
            :disabled="!newTripFormValid"
          >
            Create
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    
    <!-- Upcoming Trips Section -->
    <v-row class="mt-4">
      <v-col cols="12">
        <h2 class="text-h5 font-weight-bold">
          <v-icon left>mdi-calendar-clock</v-icon>
          Upcoming Trips
        </h2>
      </v-col>
      
      <v-col 
        v-for="trip in upcomingTrips" 
        :key="trip._id" 
        cols="12" sm="6" md="4"
      >
        <trip-card :trip="trip" @delete="confirmDeleteTrip" />
      </v-col>
      
      <v-col v-if="upcomingTrips.length === 0" cols="12" class="text-center">
        <v-alert type="info" outlined>
          You don't have any upcoming trips. Click the "New Trip" button to create one!
        </v-alert>
      </v-col>
    </v-row>
    
    <!-- Past Trips Section -->
    <v-row class="mt-8">
      <v-col cols="12">
        <h2 class="text-h5 font-weight-bold">
          <v-icon left>mdi-calendar-check</v-icon>
          Past Trips
        </h2>
      </v-col>
      
      <v-col 
        v-for="trip in pastTrips" 
        :key="trip._id" 
        cols="12" sm="6" md="4"
      >
        <trip-card :trip="trip" @delete="confirmDeleteTrip" />
      </v-col>
      
      <v-col v-if="pastTrips.length === 0" cols="12" class="text-center">
        <v-alert type="info" outlined>
          You don't have any past trips.
        </v-alert>
      </v-col>
    </v-row>
    
    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="deleteDialog" max-width="400px">
      <v-card>
        <v-card-title class="headline">Delete Trip</v-card-title>
        <v-card-text>
          Are you sure you want to delete this trip? This action cannot be undone.
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" text @click="deleteTrip">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { useStore } from 'vuex';
import { useRouter } from 'vue-router'; 
import { format, parseISO, isAfter } from 'date-fns';
import LoadingOverlay from '@/components/common/LoadingOverlay.vue';
import ErrorSnackbar from '@/components/common/ErrorSnackbar.vue';
import TripCard from '@/components/trips/TripCard.vue';

export default {
  name: 'TripPlanner',
  
  components: {
    LoadingOverlay,
    ErrorSnackbar,
    TripCard
  },
  
  setup() {
    const store = useStore();
    const router = useRouter(); 
    const tripForm = ref(null);
    
    // Trip lists
    const upcomingTrips = computed(() => store.getters['trips/upcomingTrips']);
    const pastTrips = computed(() => store.getters['trips/pastTrips']);
    
    // New trip dialog
    const newTripDialog = ref(false);
    const startDateMenu = ref(false);
    const endDateMenu = ref(false);
    const newTrip = ref({
      destination: '',
      startDate: null,
      endDate: null,
      budget: null
    });
    
    // Delete trip dialog
    const deleteDialog = ref(false);
    const tripToDelete = ref(null);
    
    // Form validation rules
    const rules = {
      required: value => !!value || 'Required',
      endDateAfterStartDate: value => {
        if (!value || !newTrip.value.startDate) return true;

        // More robust date parsing that works with multiple formats
        const start = new Date(newTrip.value.startDate);
        const end = new Date(value);

        // Make sure both are valid dates
        if (isNaN(start.getTime()) || isNaN(end.getTime())) return 'Invalid date format';

        return end > start || 'End date must be after start date';
      }
    };
    
    // Helper function for date formatting
    const formatDate = (dateString) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      return date.toISOString().substr(0, 10); // Returns YYYY-MM-DD format
    };
    
    // Date format computed properties
    const formattedStartDate = computed(() => {
      if (!newTrip.value.startDate) return '';
      try {
        // Ensure we're working with a valid date
        const dateValue = new Date(newTrip.value.startDate);
        if (isNaN(dateValue.getTime())) return '';
        return format(dateValue, 'MMM dd, yyyy');
      } catch (error) {
        console.error('Error formatting start date:', error);
        return '';
      }
    });

    const formattedEndDate = computed(() => {
      if (!newTrip.value.endDate) return '';
      try {
        // Ensure we're working with a valid date
        const dateValue = new Date(newTrip.value.endDate);
        if (isNaN(dateValue.getTime())) return '';
        return format(dateValue, 'MMM dd, yyyy');
      } catch (error) {
        console.error('Error formatting end date:', error);
        return '';
      }
    });
    
    // Computed for form validation
    const newTripFormValid = computed(() => {
      if (!newTrip.value.destination || !newTrip.value.startDate || !newTrip.value.endDate) {
        return false;
      }
      
      const start = new Date(newTrip.value.startDate);
      const end = new Date(newTrip.value.endDate);
      
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return false;
      }
      
      return end > start;
    });
    
    // Load trips on mount
    onMounted(async () => {
      try {
        await store.dispatch('trips/fetchTrips');
      } catch (error) {
        console.error('Error loading trips', error);
      }
    });
    
    // Open new trip dialog
    const openNewTripDialog = () => {
      const today = new Date().toISOString().substr(0, 10);
      newTrip.value = {
        destination: '',
        startDate: today,
        endDate: today, // Initialize with today, user will change it
        budget: null
      };
      newTripDialog.value = true;
    };
    
    // Create a new trip
    const createTrip = async () => {
      if (!newTripFormValid.value) return;
      
      try {
        const newTripData = await store.dispatch('trips/createTrip', {
          destination: newTrip.value.destination,
          startDate: newTrip.value.startDate,
          endDate: newTrip.value.endDate,
          budget: newTrip.value.budget || 0
        });
        
        // Close dialog and reset form
        newTripDialog.value = false;
        newTrip.value = {
          destination: '',
          startDate: null,
          endDate: null,
          budget: null
        };
        
        // Show success message
        store.dispatch('setError', 'Trip created successfully');
        
        // Navigate to attractions page
        router.push('/attractions');
      } catch (error) {
        console.error('Error creating trip', error);
      }
    };
    
    // Confirm delete trip
    const confirmDeleteTrip = (trip) => {
      tripToDelete.value = trip;
      deleteDialog.value = true;
    };
    
    // Delete trip
    const deleteTrip = async () => {
      if (!tripToDelete.value) return;
      
      try {
        await store.dispatch('trips/deleteTrip', tripToDelete.value._id);
        
        // Close dialog
        deleteDialog.value = false;
        tripToDelete.value = null;
        
        // Show success message
        store.dispatch('setError', 'Trip deleted successfully');
      } catch (error) {
        console.error('Error deleting trip', error);
      }
    };
    
    return {
      upcomingTrips,
      pastTrips,
      newTripDialog,
      startDateMenu,
      endDateMenu,
      newTrip,
      deleteDialog,
      tripForm,
      rules,
      newTripFormValid,
      formattedStartDate,
      formattedEndDate,
      formatDate,
      openNewTripDialog,
      createTrip,
      confirmDeleteTrip,
      deleteTrip
    };
  }
};
</script>
