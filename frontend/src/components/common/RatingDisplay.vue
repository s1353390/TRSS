<template>
  <div class="rating-display">
    <v-rating
      :value="value"
      color="amber"
      background-color="grey lighten-1"
      half-increments
      readonly
      :dense="dense"
      :size="size"
    ></v-rating>
    <span v-if="showValue" class="ml-2">{{ value.toFixed(1) }}</span>
  </div>
</template>

<script>
export default {
  name: 'RatingDisplay',
  
  props: {
    value: {
      type: Number,
      required: true
    },
    dense: {
      type: Boolean,
      default: false
    },
    size: {
      type: Number,
      default: 24
    },
    showValue: {
      type: Boolean,
      default: true
    }
  }
};
</script>
