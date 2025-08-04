const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true
  },
  profilePicture: {
    type: String,
    default: ''
  },
  preferences: {
    preferredRegions: [{
      type: String,
      enum: ['Guangzhou', 'Shenzhen', 'Hong Kong', 'Macau', 'Singapore', 'Japan']
    }],
    preferredActivityTypes: [{
      type: String,
      enum: ['Indoor', 'Outdoor', 'Hybrid (Indoor/Outdoor)']
    }],
    interests: [{
      type: String,
      enum: ['hiking', 'museums', 'food', 'shopping', 'architecture', 'art', 'music', 'sports', 'nature']
    }],
    budgetRange: {
      type: String,
      enum: ['budget', 'mid-range', 'luxury'],
      default: 'mid-range'
    }
  }
}, {
  timestamps: true
});

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.password);
};

const User = mongoose.model('User', userSchema);

module.exports = User;
