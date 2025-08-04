<template>
  <v-card height="100%">
    <v-img
      :src="`https://source.unsplash.com/random/600x300/?${trip.destination.toLowerCase().replace(/\s/g, ',')}`"
      height="150"
      class="white--text"
      gradient="to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.5)"
    >
      <v-card-title class="white--text">
        {{ trip.destination }}
      </v-card-title>
    </v-img>
    
    <v-card-text>
      <div class="d-flex align-center my-2">
        <v-icon small class="mr-2">mdi-calendar-range</v-icon>
        <span class="text-body-2">
          {{ formatDate(trip.startDate) }} - {{ formatDate(trip.endDate) }}
        </span>
      </div>
      
      <div v-if="trip.budget > 0" class="d-flex align-center my-2">
        <v-icon small class="mr-2">mdi-cash</v-icon>
        <span class="text-body-2">Budget: ${{ trip.budget.toLocaleString() }}</span>
      </div>
      
      <div class="d-flex align-center my-2">
        <v-icon small class="mr-2">mdi-calendar-text</v-icon>
        <span class="text-body-2">
          {{ getActivityCount() }} activities planned
        </span>
      </div>
      
      <div class="d-flex align-center my-2">
        <v-icon small class="mr-2">mdi-hiking</v-icon>
        <span class="text-body-2">
          {{ trip.equipment?.length || 0 }} items in packing list
        </span>
      </div>
    </v-card-text>
    
    <v-card-actions>
      <v-chip 
        small 
        :color="isPastTrip ? 'grey lighten-1' : 'primary'"
        text-color="white"
      >
        {{ isPastTrip ? 'Past Trip' : formatTimeUntil() }}
      </v-chip>
      
      <v-spacer></v-spacer>
      
      <v-btn icon color="error" @click.stop="$emit('delete', trip)">
        <v-icon>mdi-delete</v-icon>
      </v-btn>
      
      <v-btn 
        color="primary" 
        text 
        :to="`/trips/${trip._id}`"
      >
        View Details
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { computed } from 'vue';
import { format, parseISO, isPast, differenceInDays } from 'date-fns';

export default {
  name: 'TripCard',
  
  props: {
    trip: {
      type: Object,
      required: true
    }
  },
  
  emits: ['delete'],
  
  setup(props) {
    // Format date
    const formatDate = (dateString) => {
      if (!dateString) return '';
      return format(parseISO(dateString), 'MMM dd, yyyy');
    };
    
    // Check if trip is in the past
    const isPastTrip = computed(() => {
      return isPast(parseISO(props.trip.endDate));
    });
    
    // Format time until trip
    const formatTimeUntil = () => {
      const now = new Date();
      const startDate = parseISO(props.trip.startDate);
      
      if (isPast(startDate)) {
        return 'In Progress';
      }
      
      const daysUntil = differenceInDays(startDate, now);
      
      if (daysUntil === 0) {
        return 'Today';
      } else if (daysUntil === 1) {
        return 'Tomorrow';
      } else if (daysUntil < 30) {
        return `${daysUntil} days away`;
      } else {
        const months = Math.floor(daysUntil / 30);
        return `${months} month${months > 1 ? 's' : ''} away`;
      }
    };
    
    // Get activity count
    const getActivityCount = () => {
      if (!props.trip.itinerary) return 0;
      
      return props.trip.itinerary.reduce((total, day) => {
        return total + (day.activities?.length || 0);
      }, 0);
    };
    
    return {
      formatDate,
      isPastTrip,
      formatTimeUntil,
      getActivityCount
    };
  }
};
</script>
