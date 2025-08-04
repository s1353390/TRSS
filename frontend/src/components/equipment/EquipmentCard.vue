<template>
  <v-card 
    :to="'/equipment/' + equipment.equipment_id"
    height="100%"
    hover
  >
    <v-img
      :src="equipment.image_url || 'https://source.unsplash.com/random/400x300/?equipment'"
      height="180"
    >
    </v-img>
    
    <v-card-title>{{ equipment.name }}</v-card-title>
    
    <v-card-subtitle>
      {{ equipment.category }}
    </v-card-subtitle>
    
    <v-card-text>
      <v-chip 
        x-small 
        :color="getEssentialLevelColor(equipment.essential_level)"
        class="mb-2"
      >
        {{ formatEssentialLevel(equipment.essential_level) }}
      </v-chip>
      
      <div class="text-body-2 truncate-text">
        {{ equipment.description }}
      </div>
      
      <div v-if="equipment.suitable_for_activities" class="mt-2">
        <span class="text-caption">Best for: </span>
        <span class="text-caption">{{ formatActivities(equipment.suitable_for_activities) }}</span>
      </div>
    </v-card-text>
      <v-card-actions>
      <v-btn
        text
        color="success"
        @click.stop="buyOnAmazon"
        small
      >
        <v-icon small left>mdi-shopping</v-icon>
        Buy
      </v-btn>
      <v-spacer></v-spacer>
      <v-btn
        text
        color="primary"
        :to="'/equipment/' + equipment.equipment_id"
      >
        View Details
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script>
import { openAmazonSearch, formatEquipmentForAmazonSearch } from '@/utils/amazonUtils';

export default {
  name: 'EquipmentCard',
  
  props: {
    equipment: {
      type: Object,
      required: true
    }
  },
  
  setup(props) {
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
    
    // Format activities
    const formatActivities = (activities) => {
      if (!activities) return '';
      
      if (typeof activities === 'string') {
        // Limit to first 2 activities
        return activities.split(',')
          .map(item => item.trim())
          .slice(0, 2)
          .join(', ');
      }
        return activities.slice(0, 2).join(', ');
    };
    
    // Buy on Amazon
    const buyOnAmazon = () => {
      const formattedName = formatEquipmentForAmazonSearch(
        props.equipment.name, 
        props.equipment.category
      );
      openAmazonSearch(formattedName, props.equipment.category);
    };
    
    return {
      formatEssentialLevel,
      getEssentialLevelColor,
      formatActivities,
      buyOnAmazon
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
