<template>
  <v-container v-if="trip">
    <loading-overlay />
    <error-snackbar />

    <!-- Back Button -->
    <v-row>
      <v-col cols="12">
        <v-btn text color="primary" to="/trips" class="mb-4">
          <v-icon left>mdi-arrow-left</v-icon>
          Back to Trips
        </v-btn>
      </v-col>
    </v-row>

    <!-- Trip Header -->
    <v-row class="mb-8">
      <v-col cols="12" md="8">
        <div class="d-flex align-center">
          <h1 class="text-h3 font-weight-bold mr-4">{{ trip.destination }}</h1>
          <v-btn icon @click="showEditTripDialog">
            <v-icon>mdi-pencil</v-icon>
          </v-btn>
        </div>

        <div class="d-flex align-center mt-2">
          <v-icon small class="mr-2">mdi-calendar-range</v-icon>
          <span class="text-subtitle-1">
            {{ formatDate(trip.startDate) }} - {{ formatDate(trip.endDate) }}
            ({{ tripDuration }} days)
          </span>
        </div>

        <div v-if="trip.budget > 0" class="d-flex align-center mt-2">
          <v-icon small class="mr-2">mdi-cash</v-icon>
          <span class="text-subtitle-1">Budget: ${{ trip.budget.toLocaleString() }}</span>
        </div>
      </v-col>

      <v-col cols="12" md="4" class="text-right"> <v-btn color="primary" class="mr-2" @click="showAddAttractionDialog()">
          <v-icon left>mdi-map-marker-plus</v-icon>
          Add Attraction
        </v-btn>

        <v-btn color="secondary" @click="showAddEquipmentDialog">
          <v-icon left>mdi-hiking</v-icon>
          Add Equipment
        </v-btn>
      </v-col>
    </v-row>

    <!-- Trip Tabs -->
    <v-tabs v-model="activeTab" grow background-color="primary" dark>
      <v-tab value="itinerary">
        <v-icon left>mdi-calendar-text</v-icon>
        Itinerary
      </v-tab>
      <v-tab value="equipment">
        <v-icon left>mdi-hiking</v-icon>
        Equipment
      </v-tab>
    </v-tabs>

    <v-window v-model="activeTab" class="mt-4">
      <!-- Itinerary Tab -->
      <v-window-item value="itinerary">
        <div v-if="trip.itinerary && trip.itinerary.length > 0">
          <v-expansion-panels>
            <v-expansion-panel v-for="dayItem in sortedItinerary" :key="dayItem.day">
              <v-expansion-panel-header>
                <div class="d-flex align-center">
                  <div class="mr-4">
                    <strong>Day {{ dayItem.day }}</strong>: {{ getDayDate(dayItem.day) }}
                  </div>
                  <v-chip small>{{ dayItem.activities.length }} activities</v-chip>
                </div>
              </v-expansion-panel-header>

              <v-expansion-panel-content>
                <v-timeline dense>
                  <v-timeline-item v-for="(activity, index) in dayItem.activities" :key="index" small>
                    <div class="d-flex justify-space-between">
                      <div>
                        <div class="font-weight-bold">{{ getAttractionName(activity.attractionId) }}</div>
                        <div v-if="activity.startTime || activity.endTime" class="text-caption">
                          {{ activity.startTime || '??:??' }} - {{ activity.endTime || '??:??' }}
                        </div>
                        <div v-if="activity.notes" class="text-body-2 mt-1">
                          {{ activity.notes }}
                        </div>
                      </div>

                      <div>
                        <v-btn icon x-small @click="showEditActivityDialog(dayItem.day, index, activity)">
                          <v-icon>mdi-pencil</v-icon>
                        </v-btn>
                        <v-btn icon x-small color="error" @click="confirmDeleteActivity(dayItem.day, index)">
                          <v-icon>mdi-delete</v-icon>
                        </v-btn>
                      </div>
                    </div>
                  </v-timeline-item>
                </v-timeline>

                <div class="text-center mt-4">
                  <v-btn text color="primary" @click="showAddAttractionDialog(dayItem.day)">
                    <v-icon left>mdi-plus</v-icon>
                    Add Activity
                  </v-btn>
                </div>
              </v-expansion-panel-content>
            </v-expansion-panel>
          </v-expansion-panels>
        </div>

        <v-card v-else class="text-center pa-6" outlined>
          <v-icon size="64" color="grey lighten-1">mdi-calendar-blank</v-icon>
          <h3 class="text-h5 font-weight-bold mt-4">No Activities Planned Yet</h3>
          <p class="text-body-1 mt-2">
            Start planning your trip by adding attractions to your itinerary.
          </p>
          <v-btn color="primary" class="mt-4" @click="showAddAttractionDialog()">
            <v-icon left>mdi-plus</v-icon>
            Add Attraction
          </v-btn>
        </v-card>
      </v-window-item>

      <!-- Equipment Tab -->
      <v-window-item value="equipment">
        <div v-if="trip.equipment && trip.equipment.length > 0">
          <v-card outlined>
            <v-data-table :headers="equipmentHeaders" :items="equipmentItems" item-key="index" :items-per-page="10" class="elevation-0">
              <template v-slot:item.status="{ item }">
                <v-chip :color="getStatusColor(item.status)" small>
                  {{ formatStatus(item.status) }}
                </v-chip>
              </template>

              <template v-slot:item.actions="{ item }">
                <v-btn icon x-small @click="showEditEquipmentDialog(item.index, item)">
                  <v-icon>mdi-pencil</v-icon>
                </v-btn>
                <v-btn icon x-small color="error" @click="confirmDeleteEquipment(item.index)">
                  <v-icon>mdi-delete</v-icon>
                </v-btn>
              </template>
            </v-data-table>
          </v-card>
        </div>

        <v-card v-else class="text-center pa-6" outlined>
          <v-icon size="64" color="grey lighten-1">mdi-hiking</v-icon>
          <h3 class="text-h5 font-weight-bold mt-4">No Equipment Added Yet</h3>
          <p class="text-body-1 mt-2">
            Make sure you're prepared for your trip by adding essential equipment.
          </p>
          <v-btn color="primary" class="mt-4" @click="showAddEquipmentDialog">
            <v-icon left>mdi-plus</v-icon>
            Add Equipment
          </v-btn>
        </v-card>
      </v-window-item>
    </v-window> <!-- Edit Trip Dialog -->
    <v-dialog v-model="editTripDialog" max-width="600px" persistent>
      <v-card>
        <v-card-title>Edit Trip</v-card-title>
        <v-card-text>
          <v-form @submit.prevent="updateTrip" ref="editTripForm">
            <v-text-field v-model="editedTrip.destination" label="Destination" :rules="[rules.required]" required></v-text-field>

            <v-row>
              <v-col cols="12" sm="6">
                <v-menu ref="editStartDateMenu" v-model="editStartDateMenu" :close-on-content-click="false" transition="scale-transition" offset-y min-width="auto">
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field v-model="editedTrip.startDate" label="Start Date" prepend-icon="mdi-calendar" readonly v-bind="attrs" v-on="on" :rules="[rules.required]"></v-text-field>
                  </template>
                  <v-date-picker v-model="editedTrip.startDate" @input="editStartDateMenu = false"></v-date-picker>
                </v-menu>
              </v-col>

              <v-col cols="12" sm="6">
                <v-menu ref="editEndDateMenu" v-model="editEndDateMenu" :close-on-content-click="false" transition="scale-transition" offset-y min-width="auto">
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field v-model="editedTrip.endDate" label="End Date" prepend-icon="mdi-calendar" readonly v-bind="attrs" v-on="on" :rules="[rules.required, rules.endDateAfterStartDate]"></v-text-field>
                  </template>
                  <v-date-picker v-model="editedTrip.endDate" @input="editEndDateMenu = false" :min="editedTrip.startDate"></v-date-picker>
                </v-menu>
              </v-col>
            </v-row>

            <v-text-field v-model.number="editedTrip.budget" label="Budget" type="number" prefix="$" min="0"></v-text-field>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="editTripDialog = false">Cancel</v-btn>
          <v-btn color="primary" @click="updateTrip" :disabled="!editTripFormValid">
            Update
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog><!-- Add Attraction Dialog -->
    <v-dialog v-model="addAttractionDialog" max-width="600px" persistent>
      <v-card>
        <v-card-title>Add Attraction</v-card-title>
        <v-card-text>
          <v-form @submit.prevent="addAttraction" ref="addAttractionForm">
            <v-autocomplete v-model="newActivity.attractionId" :items="attractionsForSelect" item-title="name" item-value="attraction_id" label="Select Attraction" :rules="[rules.required]" required return-object clearable>
              <template v-slot:item="{ props, item }">
                <v-list-item v-bind="props" :title="item.raw.name" :subtitle="item.raw.location">
                  <template v-slot:prepend>
                    <v-avatar>
                      <v-img :src="item.raw.image_url || 'https://source.unsplash.com/random/40x40/?attraction'"></v-img>
                    </v-avatar>
                  </template>
                </v-list-item>
              </template>
            </v-autocomplete>

            <v-select v-model="newActivity.day" :items="tripDays" item-title="text" item-value="value" label="Select Day" :rules="[rules.required]" required></v-select>

            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field v-model="newActivity.startTime" label="Start Time" type="time"></v-text-field>
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field v-model="newActivity.endTime" label="End Time" type="time"></v-text-field>
              </v-col>
            </v-row>

            <v-textarea v-model="newActivity.notes" label="Notes" rows="3" counter maxlength="200" hint="Optional notes about this activity" persistent-hint></v-textarea>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="addAttractionDialog = false">Cancel</v-btn>
          <v-btn color="primary" @click="addAttraction" :disabled="!newActivity.attractionId || !newActivity.day">
            Add
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog> <!-- Edit Activity Dialog -->
    <v-dialog v-model="editActivityDialog" max-width="600px" persistent>
      <v-card>
        <v-card-title>Edit Activity</v-card-title>
        <v-card-text>
          <v-form @submit.prevent="updateActivity" ref="editActivityForm">
            <v-select v-model="editedActivity.day" :items="tripDays" item-title="text" item-value="value" label="Day" :rules="[rules.required]" required></v-select>

            <v-row>
              <v-col cols="12" sm="6">
                <v-text-field v-model="editedActivity.startTime" label="Start Time" type="time"></v-text-field>
              </v-col>

              <v-col cols="12" sm="6">
                <v-text-field v-model="editedActivity.endTime" label="End Time" type="time"></v-text-field>
              </v-col>
            </v-row>

            <v-textarea v-model="editedActivity.notes" label="Notes" rows="3" counter maxlength="200"></v-textarea>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="editActivityDialog = false">Cancel</v-btn>
          <v-btn color="primary" @click="updateActivity" :disabled="!editedActivity.day">
            Update
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog> <!-- Add Equipment Dialog -->
    <v-dialog v-model="addEquipmentDialog" max-width="600px" persistent>
      <v-card>
        <v-card-title>Add Equipment</v-card-title>
        <v-card-text>
          <v-form @submit.prevent="addEquipment" ref="addEquipmentForm"> <v-autocomplete v-model="newEquipment.equipmentId" :items="equipmentForSelect" item-title="name" item-value="equipment_id" label="Select Equipment" :rules="[rules.required]" required return-object clearable>
              <template v-slot:item="{ props, item }">
                <v-list-item v-bind="props" :title="item.raw.name" :subtitle="item.raw.category">
                  <template v-slot:prepend>
                    <v-avatar>
                      <v-img :src="item.raw.image_url || 'https://source.unsplash.com/random/40x40/?equipment'"></v-img>
                    </v-avatar>
                  </template>
                </v-list-item>
              </template>
            </v-autocomplete>

            <v-select v-model="newEquipment.status" :items="statusOptions" item-title="text" item-value="value" label="Status" :rules="[rules.required]" required></v-select>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="addEquipmentDialog = false">Cancel</v-btn>
          <v-btn color="primary" @click="addEquipment" :disabled="!newEquipment.equipmentId">
            Add
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog><!-- Edit Equipment Dialog -->
    <v-dialog v-model="editEquipmentDialog" max-width="400px" persistent>
      <v-card>
        <v-card-title>Update Equipment Status</v-card-title>
        <v-card-text>
          <v-form @submit.prevent="updateEquipmentStatus" ref="editEquipmentForm">
            <v-select v-model="editedEquipment.status" :items="statusOptions" item-title="text" item-value="value" label="Status" :rules="[rules.required]" required></v-select>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="editEquipmentDialog = false">Cancel</v-btn>
          <v-btn color="primary" @click="updateEquipmentStatus" :disabled="!editedEquipment.status">
            Update
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Delete Confirmation Dialog -->
    <v-dialog v-model="deleteDialog" max-width="400px" persistent>
      <v-card>
        <v-card-title class="headline">{{ deleteDialogTitle }}</v-card-title>
        <v-card-text>
          {{ deleteDialogText }}
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="deleteDialog = false">Cancel</v-btn>
          <v-btn color="error" text @click="confirmDelete">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>

  <v-container v-else>
    <v-row>
      <v-col cols="12" class="text-center">
        <v-skeleton-loader class="mx-auto" type="card"></v-skeleton-loader>
      </v-col>
    </v-row>
  </v-container>
</template>

<script>
import { ref, computed, onMounted, watch } from 'vue';
import { useStore } from 'vuex';
import { useRoute, useRouter } from 'vue-router';
import { format, parseISO, addDays, differenceInDays } from 'date-fns';
import LoadingOverlay from '@/components/common/LoadingOverlay.vue';
import ErrorSnackbar from '@/components/common/ErrorSnackbar.vue';

export default {
  name: 'TripDetail',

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

    // Trip data
    const trip = computed(() => store.getters['trips/currentTrip']);

    // Computed values
    const tripDuration = computed(() => {
      if (!trip.value) return 0;

      const start = parseISO(trip.value.startDate);
      const end = parseISO(trip.value.endDate);

      return differenceInDays(end, start) + 1;
    });

    // Generate days array for select inputs
    const tripDays = computed(() => {
      if (!trip.value) return [];

      const days = [];
      const startDate = parseISO(trip.value.startDate);
      const endDate = parseISO(trip.value.endDate);

      let currentDate = new Date(startDate);
      let day = 1;

      while (currentDate <= endDate) {
        days.push({
          text: `Day ${day} - ${format(currentDate, 'MMM dd, yyyy')}`,
          value: day
        });

        currentDate = addDays(currentDate, 1);
        day++;
      }

      return days;
    });

    // Get date for a specific day
    const getDayDate = (day) => {
      if (!trip.value) return '';

      const startDate = parseISO(trip.value.startDate);
      const dayDate = addDays(startDate, day - 1);

      return format(dayDate, 'EEE, MMM dd, yyyy');
    };

    // Sort itinerary by day
    const sortedItinerary = computed(() => {
      if (!trip.value || !trip.value.itinerary) return [];

      return [...trip.value.itinerary].sort((a, b) => a.day - b.day);
    });

    // Equipment data table
    const equipmentHeaders = [
      { text: 'Equipment', value: 'name', sortable: true },
      { text: 'Category', value: 'category', sortable: true },
      { text: 'Status', value: 'status', sortable: true },
      { text: 'Actions', value: 'actions', sortable: false, align: 'end' }
    ];

    // Format equipment data for table
    const equipmentItems = computed(() => {
      if (!trip.value || !trip.value.equipment) return [];

      return trip.value.equipment.map((item, index) => {
        const equipmentDetails = getEquipmentDetails(item.equipmentId);

        return {
          index,
          equipmentId: item.equipmentId,
          name: equipmentDetails?.name || 'Unknown Equipment',
          category: equipmentDetails?.category || '',
          status: item.status
        };
      });
    });

    // Status options for equipment
    const statusOptions = [
      { text: 'Need to Buy', value: 'to-buy' },
      { text: 'Already Packed', value: 'packed' },
      { text: 'Optional', value: 'optional' }
    ];

    // Format status text
    const formatStatus = (status) => {
      switch (status) {
        case 'to-buy':
          return 'Need to Buy';
        case 'packed':
          return 'Packed';
        case 'optional':
          return 'Optional';
        default:
          return status;
      }
    };

    // Get status color
    const getStatusColor = (status) => {
      switch (status) {
        case 'to-buy':
          return 'warning';
        case 'packed':
          return 'success';
        case 'optional':
          return 'info';
        default:
          return 'grey';
      }
    };

    // UI state
    const activeTab = ref('itinerary');

    // Dialog state
    const editTripDialog = ref(false);
    const addAttractionDialog = ref(false);
    const editActivityDialog = ref(false);
    const addEquipmentDialog = ref(false);
    const editEquipmentDialog = ref(false);
    const deleteDialog = ref(false);

    // Date picker menus
    const editStartDateMenu = ref(false);
    const editEndDateMenu = ref(false);

    // Edit data
    const editedTrip = ref({
      destination: '',
      startDate: '',
      endDate: '',
      budget: 0
    });

    // New activity
    const newActivity = ref({
      day: null,
      attractionId: '',
      startTime: '',
      endTime: '',
      notes: ''
    });

    // Edited activity
    const editedActivity = ref({
      originalDay: null,
      originalIndex: null,
      day: null,
      attractionId: '',
      startTime: '',
      endTime: '',
      notes: ''
    });

    // New equipment
    const newEquipment = ref({
      equipmentId: '',
      status: 'to-buy'
    });

    // Edited equipment
    const editedEquipment = ref({
      index: null,
      equipmentId: '',
      status: ''
    });

    // Delete state
    const deleteType = ref(''); // 'activity' or 'equipment'
    const deleteDay = ref(null);
    const deleteIndex = ref(null);

    // Delete dialog text
    const deleteDialogTitle = computed(() => {
      if (deleteType.value === 'activity') {
        return 'Delete Activity';
      } else if (deleteType.value === 'equipment') {
        return 'Remove Equipment';
      }
      return 'Confirm Delete';
    });

    const deleteDialogText = computed(() => {
      if (deleteType.value === 'activity') {
        return 'Are you sure you want to delete this activity from your itinerary?';
      } else if (deleteType.value === 'equipment') {
        return 'Are you sure you want to remove this equipment from your trip?';
      }
      return 'Are you sure you want to delete this item?';
    });

    // Form validation rules
    const rules = {
      required: value => !!value || 'Required',
      endDateAfterStartDate: value => {
        if (!value || !editedTrip.value.startDate) return true;

        // More robust date parsing that works with multiple formats
        const start = new Date(editedTrip.value.startDate);
        const end = new Date(value);

        // Make sure both are valid dates
        if (isNaN(start.getTime()) || isNaN(end.getTime())) return 'Invalid date format';

        return end >= start || 'End date must be after or equal to start date';
      }
    };

    // Computed for form validation
    const editTripFormValid = computed(() => {
      return (
        editedTrip.value.destination &&
        editedTrip.value.startDate &&
        editedTrip.value.endDate &&
        parseISO(editedTrip.value.endDate) >= parseISO(editedTrip.value.startDate)
      );
    });

    // Load attractions and equipment for select inputs
    const attractions = computed(() => store.getters['attractions/allAttractions']);
    const equipment = computed(() => store.getters['equipment/allEquipment']);

    // Format attractions for select
    const attractionsForSelect = computed(() => {
      return attractions.value.map(attraction => ({
        attraction_id: attraction.attraction_id,
        name: attraction.name,
        location: attraction.location,
        image_url: attraction.image_url
      }));
    });

    // Format equipment for select
    const equipmentForSelect = computed(() => {
      return equipment.value.map(item => ({
        equipment_id: item.equipment_id,
        name: item.name,
        category: item.category,
        image_url: item.image_url
      }));
    });

    // Load trip data and dependencies
    onMounted(async () => {
      try {
        // Load trip
        await store.dispatch('trips/fetchTripById', props.id);

        // Load attractions and equipment for select inputs
        await Promise.all([
          store.dispatch('attractions/fetchAttractions'),
          store.dispatch('equipment/fetchEquipment')
        ]);
      } catch (error) {
        console.error('Error loading trip details', error);
        router.push('/trips');
      }
    });

    // Helper functions

    // Get attraction name by ID
    const getAttractionName = (attractionId) => {
      const attraction = attractions.value.find(a => a.attraction_id === attractionId);
      return attraction ? attraction.name : 'Unknown Attraction';
    };

    // Get equipment details by ID
    const getEquipmentDetails = (equipmentId) => {
      return equipment.value.find(e => e.equipment_id === equipmentId);
    };

    // Format date
    const formatDate = (dateString) => {
      if (!dateString) return '';
      return format(parseISO(dateString), 'MMM dd, yyyy');
    };

    // Trip Actions

    // Show edit trip dialog
    const showEditTripDialog = () => {
      if (!trip.value) return;

      editedTrip.value = {
        destination: trip.value.destination,
        startDate: trip.value.startDate,
        endDate: trip.value.endDate,
        budget: trip.value.budget
      };

      editTripDialog.value = true;
    };

    // Update trip
    const updateTrip = async () => {
      if (!editTripFormValid.value) return;

      try {
        await store.dispatch('trips/updateTrip', {
          id: props.id,
          tripData: editedTrip.value
        });

        // Close dialog
        editTripDialog.value = false;        // Show success message
        store.dispatch('setError', 'Trip updated successfully');
      } catch (error) {
        console.error('Error updating trip', error);
      }
    };

    // Activity Actions

    // Show add attraction dialog
    const showAddAttractionDialog = (defaultDay = null) => {
      newActivity.value = {
        day: defaultDay || (tripDays.value.length > 0 ? tripDays.value[0].value : null),
        attractionId: '',
        startTime: '',
        endTime: '',
        notes: ''
      };

      addAttractionDialog.value = true;
    };    // Add attraction to itinerary
    const addAttraction = async () => {
      if (!newActivity.value.attractionId || !newActivity.value.day) return;

      try {
        // Extract the ID if it's an object, otherwise use as-is
        const attractionId = typeof newActivity.value.attractionId === 'object'
          ? newActivity.value.attractionId.attraction_id
          : newActivity.value.attractionId;

        await store.dispatch('trips/addItineraryItem', {
          tripId: props.id,
          itemData: {
            ...newActivity.value,
            attractionId: attractionId
          }
        });

        // Close dialog and reset form
        addAttractionDialog.value = false;
        newActivity.value = {
          day: null,
          attractionId: '',
          startTime: '',
          endTime: '',
          notes: ''
        };        // Show success message
        store.dispatch('setError', 'Activity added to itinerary successfully');
      } catch (error) {
        console.error('Error adding activity', error);
      }
    };

    // Show edit activity dialog
    const showEditActivityDialog = (day, index, activity) => {
      editedActivity.value = {
        originalDay: day,
        originalIndex: index,
        day: day,
        attractionId: activity.attractionId,
        startTime: activity.startTime || '',
        endTime: activity.endTime || '',
        notes: activity.notes || ''
      };

      editActivityDialog.value = true;
    };

    // Update activity
    const updateActivity = async () => {
      if (!editedActivity.value.day) return;

      try {
        // If day changed, we need to delete from original and add to new day
        if (editedActivity.value.originalDay !== editedActivity.value.day) {
          // First, delete from original day
          await store.dispatch('trips/deleteItineraryItem', {
            tripId: props.id,
            day: editedActivity.value.originalDay,
            activityIndex: editedActivity.value.originalIndex
          });

          // Then add to new day
          await store.dispatch('trips/addItineraryItem', {
            tripId: props.id,
            itemData: {
              day: editedActivity.value.day,
              attractionId: editedActivity.value.attractionId,
              startTime: editedActivity.value.startTime,
              endTime: editedActivity.value.endTime,
              notes: editedActivity.value.notes
            }
          });
        } else {
          // Just update in place
          await store.dispatch('trips/updateItineraryItem', {
            tripId: props.id,
            day: editedActivity.value.originalDay,
            activityIndex: editedActivity.value.originalIndex,
            itemData: {
              startTime: editedActivity.value.startTime,
              endTime: editedActivity.value.endTime,
              notes: editedActivity.value.notes
            }
          });
        }

        // Close dialog
        editActivityDialog.value = false;        // Show success message
        store.dispatch('setError', 'Activity updated successfully');
      } catch (error) {
        console.error('Error updating activity', error);
      }
    };

    // Confirm delete activity
    const confirmDeleteActivity = (day, index) => {
      deleteType.value = 'activity';
      deleteDay.value = day;
      deleteIndex.value = index;
      deleteDialog.value = true;
    };

    // Equipment Actions

    // Show add equipment dialog
    const showAddEquipmentDialog = () => {
      newEquipment.value = {
        equipmentId: '',
        status: 'to-buy'
      };

      addEquipmentDialog.value = true;
    };    // Add equipment to trip
    const addEquipment = async () => {
      if (!newEquipment.value.equipmentId) return;

      try {
        // Extract the ID if it's an object, otherwise use as-is
        const equipmentId = typeof newEquipment.value.equipmentId === 'object'
          ? newEquipment.value.equipmentId.equipment_id
          : newEquipment.value.equipmentId;

        await store.dispatch('trips/addEquipment', {
          tripId: props.id,
          equipmentData: {
            ...newEquipment.value,
            equipmentId: equipmentId
          }
        });

        // Close dialog and reset form
        addEquipmentDialog.value = false;
        newEquipment.value = {
          equipmentId: '',
          status: 'to-buy'
        };        // Show success message
        store.dispatch('setError', 'Equipment added to trip successfully');
      } catch (error) {
        console.error('Error adding equipment', error);
      }
    };

    // Show edit equipment dialog
    const showEditEquipmentDialog = (index, item) => {
      editedEquipment.value = {
        index: index,
        equipmentId: item.equipmentId,
        status: item.status
      };

      editEquipmentDialog.value = true;
    };

    // Update equipment status
    const updateEquipmentStatus = async () => {
      if (editedEquipment.value.index === null) return;

      try {
        await store.dispatch('trips/updateEquipmentStatus', {
          tripId: props.id,
          equipmentIndex: editedEquipment.value.index,
          status: editedEquipment.value.status
        });

        // Close dialog
        editEquipmentDialog.value = false;        // Show success message
        store.dispatch('setError', 'Equipment status updated successfully');
      } catch (error) {
        console.error('Error updating equipment status', error);
      }
    };

    // Confirm delete equipment
    const confirmDeleteEquipment = (index) => {
      deleteType.value = 'equipment';
      deleteIndex.value = index;
      deleteDialog.value = true;
    };

    // Confirm delete (generic)
    const confirmDelete = async () => {
      try {
        if (deleteType.value === 'activity') {
          await store.dispatch('trips/deleteItineraryItem', {
            tripId: props.id,
            day: deleteDay.value,
            activityIndex: deleteIndex.value
          });
        } else if (deleteType.value === 'equipment') {
          await store.dispatch('trips/deleteEquipment', {
            tripId: props.id,
            equipmentIndex: deleteIndex.value
          });
        }

        // Close dialog and reset state
        deleteDialog.value = false;
        deleteType.value = '';
        deleteDay.value = null;
        deleteIndex.value = null;        // Show success message
        store.dispatch('setError', 'Item deleted successfully');
      } catch (error) {
        console.error('Error deleting item', error);
      }
    };

    return {
      trip,
      tripDuration,
      tripDays,
      sortedItinerary,
      equipmentHeaders,
      equipmentItems,
      statusOptions,
      activeTab,
      editTripDialog,
      addAttractionDialog,
      editActivityDialog,
      addEquipmentDialog,
      editEquipmentDialog,
      deleteDialog,
      editStartDateMenu,
      editEndDateMenu,
      editedTrip,
      newActivity,
      editedActivity,
      newEquipment,
      editedEquipment,
      deleteDialogTitle,
      deleteDialogText,
      rules,
      editTripFormValid,
      attractionsForSelect,
      equipmentForSelect,
      getDayDate,
      getAttractionName,
      formatDate,
      formatStatus,
      getStatusColor,
      showEditTripDialog,
      updateTrip,
      showAddAttractionDialog,
      addAttraction,
      showEditActivityDialog,
      updateActivity,
      confirmDeleteActivity,
      showAddEquipmentDialog,
      addEquipment,
      showEditEquipmentDialog,
      updateEquipmentStatus,
      confirmDeleteEquipment,
      confirmDelete
    };
  }
};
</script>

<style scoped>
/* Ensure dialogs are properly centered */
:deep(.v-dialog) {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

:deep(.v-dialog > .v-card) {
  margin: 0 !important;
}

/* Ensure autocomplete dropdowns appear correctly */
:deep(.v-autocomplete .v-field__append-inner) {
  align-items: center;
}

/* Ensure proper positioning of autocomplete menus */
:deep(.v-overlay--active) {
  position: fixed !important;
}

/* Ensure list items in autocomplete are properly styled */
:deep(.v-list-item) {
  min-height: 48px !important;
}

:deep(.v-list-item__prepend) {
  margin-right: 12px !important;
}

/* Ensure autocomplete menus have proper max height */
:deep(.v-autocomplete .v-overlay__content) {
  max-height: 300px !important;
}

:deep(.v-autocomplete .v-list) {
  max-height: 300px !important;
  overflow-y: auto !important;
}
</style>
