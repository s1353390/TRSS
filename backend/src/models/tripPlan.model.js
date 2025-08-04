const mongoose = require('mongoose');

const tripPlanSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  destination: {
    type: String,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  budget: {
    type: Number,
    default: 0
  },
  itinerary: [{
    day: {
      type: Number,
      required: true
    },
    activities: [{
      attractionId: {
        type: String,
        required: true
      },
      startTime: String,
      endTime: String,
      notes: String
    }]
  }],
  equipment: [{
    equipmentId: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ['packed', 'to-buy', 'optional'],
      default: 'to-buy'
    }
  }]
}, {
  timestamps: true
});

const TripPlan = mongoose.model('TripPlan', tripPlanSchema);

module.exports = TripPlan;
