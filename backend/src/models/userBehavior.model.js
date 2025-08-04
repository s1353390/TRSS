const mongoose = require('mongoose');

const userBehaviorSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  behaviors: [{
    type: {
      type: String,
      required: true,
      enum: ['view', 'click', 'search', 'bookmark']
    },
    targetId: {
      type: String,
      required: true
    },
    targetType: {
      type: String,
      required: true,
      enum: ['attraction', 'equipment']
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

const UserBehavior = mongoose.model('UserBehavior', userBehaviorSchema);

module.exports = UserBehavior;
