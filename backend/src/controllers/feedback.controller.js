const Feedback = require('../models/feedback.model');

// Create feedback
exports.createFeedback = async (req, res, next) => {
  try {
    const { targetId, targetType, rating, review } = req.body;
    
    const existingFeedback = await Feedback.findOne({
      userId: req.user._id,
      targetId,
      targetType
    });
    
    if (existingFeedback) {
      return res.status(400).json({
        success: false,
        message: 'Feedback already exists. Please update existing feedback.'
      });
    }
    
    const feedback = new Feedback({
      userId: req.user._id,
      targetId,
      targetType,
      rating,
      review: review || ''
    });
    
    await feedback.save();
    
    res.status(201).json({
      success: true,
      data: feedback
    });
  } catch (error) {
    next(error);
  }
};

// Get user's feedback
exports.getUserFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.find({ userId: req.user._id });
    
    res.status(200).json({
      success: true,
      data: feedback
    });
  } catch (error) {
    next(error);
  }
};

// Get feedback for a specific target
exports.getFeedbackForTarget = async (req, res, next) => {
  try {
    const { targetType, targetId } = req.params;
    
    const feedback = await Feedback.find({ targetType, targetId });
    
    const averageRating = feedback.reduce((acc, item) => acc + item.rating, 0) / (feedback.length || 1);
    
    res.status(200).json({
      success: true,
      data: {
        feedback,
        averageRating,
        totalReviews: feedback.length
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update feedback
exports.updateFeedback = async (req, res, next) => {
  try {
    const { rating, review } = req.body;
    
    const feedback = await Feedback.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: { rating, review } },
      { new: true }
    );
    
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found or not authorized'
      });
    }
    
    res.status(200).json({
      success: true,
      data: feedback
    });
  } catch (error) {
    next(error);
  }
};

// Delete feedback
exports.deleteFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback not found or not authorized'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Feedback deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
