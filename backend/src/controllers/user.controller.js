const User = require('../models/user.model');
const UserBehavior = require('../models/userBehavior.model');

// Update user profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { username, email, profilePicture } = req.body;
    
    if (username || email) {
      const existingUser = await User.findOne({
        $or: [
          { username, _id: { $ne: req.user._id } },
          { email, _id: { $ne: req.user._id } }
        ]
      });
      
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Username or email already taken'
        });
      }
    }
    
    const updates = {};
    if (username) updates.username = username;
    if (email) updates.email = email;
    if (profilePicture) updates.profilePicture = profilePicture;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true }
    );
    
    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        preferences: user.preferences,
        profilePicture: user.profilePicture
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update user preferences
exports.updatePreferences = async (req, res, next) => {
  try {
    const { 
      preferredRegions, 
      preferredActivityTypes, 
      interests, 
      budgetRange 
    } = req.body;
    
    const updates = { preferences: {} };
    if (preferredRegions) updates.preferences.preferredRegions = preferredRegions;
    if (preferredActivityTypes) updates.preferences.preferredActivityTypes = preferredActivityTypes;
    if (interests) updates.preferences.interests = interests;
    if (budgetRange) updates.preferences.budgetRange = budgetRange;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true }
    );

    console.log(`📋 USER PREFERENCES UPDATED for User ${req.user._id}:`);
    if (preferredRegions) console.log(`  🌍 Preferred Regions: ${preferredRegions.join(', ')}`);
    if (preferredActivityTypes) console.log(`  🏃 Activity Types: ${preferredActivityTypes.join(', ')}`);
    if (interests) console.log(`  ❤️ Interests: ${interests.join(', ')}`);
    if (budgetRange) console.log(`  💰 Budget: ${budgetRange}`);
    console.log('='.repeat(50));
    
    res.status(200).json({
      success: true,
      preferences: user.preferences
    });
  } catch (error) {
    next(error);
  }
};

// Record user behavior
exports.recordBehavior = async (req, res, next) => {
  try {
    const { type, targetId, targetType } = req.body;
    
    let userBehavior = await UserBehavior.findOne({ userId: req.user._id });
    
    if (!userBehavior) {
      userBehavior = new UserBehavior({
        userId: req.user._id,
        behaviors: []
      });
    }
    
    userBehavior.behaviors.push({
      type,
      targetId,
      targetType,
      timestamp: new Date()
    });
    
    await userBehavior.save();
    
    res.status(200).json({
      success: true,
      message: 'Behavior recorded successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Get user behavior history
exports.getBehaviorHistory = async (req, res, next) => {
  try {
    const userBehavior = await UserBehavior.findOne({ userId: req.user._id });
    
    if (!userBehavior) {
      return res.status(200).json({
        success: true,
        behaviors: []
      });
    }
    
    res.status(200).json({
      success: true,
      behaviors: userBehavior.behaviors
    });
  } catch (error) {
    next(error);
  }
};

// Export all user behavior data for recommendation system (admin endpoint)
exports.exportAllUserBehavior = async (req, res, next) => {
  try {
    // Get all user behavior data
    const allUserBehavior = await UserBehavior.find({}).populate('userId', 'username');
    
    // Transform data for recommendation system
    const interactions = [];
    
    for (const userBehavior of allUserBehavior) {
      const userId = userBehavior.userId._id.toString();
      
      for (const behavior of userBehavior.behaviors) {
        interactions.push({
          user_id: userId,
          target_id: behavior.targetId,
          target_type: behavior.targetType,
          behavior_type: behavior.type,
          timestamp: behavior.timestamp
        });
      }
    }
    
    res.status(200).json({
      success: true,
      interactions: interactions,
      total: interactions.length
    });
  } catch (error) {
    next(error);
  }
};
