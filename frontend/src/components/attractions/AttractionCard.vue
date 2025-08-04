<template>
  <v-card 
    :to="'/attractions/' + attraction.attraction_id"
    class="modern-attraction-card h-100"
    hover
    elevation="0"
  >
    <div class="position-relative card-image-container">
      <v-img
        :src="attraction.image_url || 'https://source.unsplash.com/random/400x300/?attraction'"
        height="240"
        cover
        class="card-image"
      >
        <div class="image-overlay"></div>
        <div class="card-content-overlay">
          <v-chip 
            size="small" 
            :color="getPriceColor(attraction.price_range)"
            class="price-chip"
          >
            {{ formatPriceRange(attraction.price_range) }}
          </v-chip>
        </div>
      </v-img>
    </div>
    
    <v-card-text class="pa-5">
      <div class="d-flex align-center justify-space-between mb-3">
        <h3 class="text-h6 font-weight-bold card-title">{{ attraction.name }}</h3>
        <v-icon size="20" color="grey-darken-1">mdi-heart-outline</v-icon>
      </div>
      
      <div class="d-flex align-center mb-3">
        <v-icon size="16" color="grey-darken-1" class="mr-2">mdi-map-marker</v-icon>
        <span class="text-body-2 text-grey-darken-1">{{ attraction.region }}</span>
      </div>
      
      <div class="d-flex align-center mb-3">
        <v-rating
          :model-value="attraction.popularity_score * 5"
          readonly
          size="18"
          color="amber"
          density="compact"
          class="mr-2"
        ></v-rating>
        <span class="text-body-2 font-weight-medium">
          {{ (attraction.popularity_score * 5).toFixed(1) }}
        </span>
        <span class="text-caption text-grey ml-1">({{ Math.floor(Math.random() * 200) + 50 }} reviews)</span>
      </div>
      
      <p class="text-body-2 text-grey-darken-1 mb-4 description-text">
        {{ attraction.description }}
      </p>
      
      <div class="d-flex align-center justify-space-between">
        <div class="d-flex flex-wrap gap-1">
          <v-chip 
            size="x-small" 
            color="primary"
            variant="outlined"
            class="category-chip"
          >
            {{ attraction.category }}
          </v-chip>
          
          <v-chip 
            v-if="attraction.average_duration" 
            size="x-small" 
            color="secondary"
            variant="outlined"
            class="duration-chip"
          >
            <v-icon start size="12">mdi-clock-outline</v-icon>
            {{ formatDuration(attraction.average_duration) }}
          </v-chip>
        </div>
        
        <v-btn
          size="small"
          color="primary"
          variant="text"
          class="view-details-btn"
          :to="'/attractions/' + attraction.attraction_id"
        >
          Details
          <v-icon size="16" class="ml-1">mdi-arrow-right</v-icon>
        </v-btn>
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
export default {
  name: 'AttractionCard',
  
  props: {
    attraction: {
      type: Object,
      required: true
    }
  },
  
  setup() {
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
      // Format duration
    const formatDuration = (minutes) => {
      if (!minutes) return '';
      
      if (minutes < 60) {
        return `${minutes} min`;
      } else {
        const hours = Math.floor(minutes / 60);
        return `${hours} hr${hours > 1 ? 's' : ''}`;
      }
    };
    
    return {
      formatPriceRange,
      getPriceColor,
      formatDuration
    };
  }
};
</script>

<style scoped>
.modern-attraction-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  transition: all 0.3s ease;
  overflow: hidden;
}

.modern-attraction-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}

.card-image-container {
  overflow: hidden;
}

.card-image {
  transition: transform 0.4s ease;
}

.modern-attraction-card:hover .card-image {
  transform: scale(1.08);
}

.image-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.1) 0%, rgba(0, 0, 0, 0.4) 100%);
}

.card-content-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 16px;
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  z-index: 2;
}

.price-chip {
  background: rgba(255, 255, 255, 0.9) !important;
  backdrop-filter: blur(10px);
  font-weight: 600;
}

.card-title {
  color: #1a202c;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.description-text {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  line-height: 1.5;
}

.category-chip,
.duration-chip {
  font-size: 0.75rem;
  font-weight: 500;
}

.view-details-btn {
  border-radius: 12px;
  font-weight: 600;
  text-transform: none;
}

.view-details-btn:hover {
  background: rgba(102, 126, 234, 0.1);
}

/* Rating stars styling */
.v-rating .v-icon {
  margin-right: 2px;
}

/* Responsive design */
@media (max-width: 600px) {
  .modern-attraction-card .v-card-text {
    padding: 16px;
  }
  
  .card-title {
    font-size: 1.1rem;
  }
    .description-text {
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }
}
</style>
