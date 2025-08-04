const TripPlan = require('../models/tripPlan.model');

// Create a new trip
exports.createTrip = async (req, res, next) => {
  try {
    const { destination, startDate, endDate, budget } = req.body;
    
    const trip = new TripPlan({
      userId: req.user._id,
      destination,
      startDate,
      endDate,
      budget: budget || 0,
      itinerary: [],
      equipment: []
    });
    
    await trip.save();
    
    res.status(201).json({
      success: true,
      data: trip
    });
  } catch (error) {
    next(error);
  }
};

// Get user's trips
exports.getUserTrips = async (req, res, next) => {
  try {
    const trips = await TripPlan.find({ userId: req.user._id });
    
    res.status(200).json({
      success: true,
      data: trips
    });
  } catch (error) {
    next(error);
  }
};

// Get trip by ID
exports.getTripById = async (req, res, next) => {
  try {
    const trip = await TripPlan.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found or not authorized'
      });
    }
    
    res.status(200).json({
      success: true,
      data: trip
    });
  } catch (error) {
    next(error);
  }
};

// Update trip
exports.updateTrip = async (req, res, next) => {
  try {
    const { destination, startDate, endDate, budget } = req.body;
    
    const updates = {};
    if (destination) updates.destination = destination;
    if (startDate) updates.startDate = startDate;
    if (endDate) updates.endDate = endDate;
    if (budget !== undefined) updates.budget = budget;
    
    const trip = await TripPlan.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { $set: updates },
      { new: true }
    );
    
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found or not authorized'
      });
    }
    
    res.status(200).json({
      success: true,
      data: trip
    });
  } catch (error) {
    next(error);
  }
};

// Delete trip
exports.deleteTrip = async (req, res, next) => {
  try {
    const trip = await TripPlan.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found or not authorized'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Trip deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Add itinerary item
exports.addItineraryItem = async (req, res, next) => {
  try {
    const { day, attractionId, startTime, endTime, notes } = req.body;
    
    const trip = await TripPlan.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found or not authorized'
      });
    }
    
    let dayItem = trip.itinerary.find(item => item.day === day);
    
    if (!dayItem) {
      trip.itinerary.push({
        day,
        activities: []
      });
      dayItem = trip.itinerary.find(item => item.day === day);
    }
    
    dayItem.activities.push({
      attractionId,
      startTime,
      endTime,
      notes
    });
    
    trip.itinerary.sort((a, b) => a.day - b.day);
    
    await trip.save();
    
    res.status(200).json({
      success: true,
      data: trip
    });
  } catch (error) {
    next(error);
  }
};

// Update itinerary item
exports.updateItineraryItem = async (req, res, next) => {
  try {
    const { attractionId, startTime, endTime, notes } = req.body;
    const { day, activityIndex } = req.params;
    
    const trip = await TripPlan.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found or not authorized'
      });
    }
    
    const dayItem = trip.itinerary.find(item => item.day === parseInt(day));
    
    if (!dayItem || !dayItem.activities[activityIndex]) {
      return res.status(404).json({
        success: false,
        message: 'Itinerary item not found'
      });
    }
    
    if (attractionId) dayItem.activities[activityIndex].attractionId = attractionId;
    if (startTime) dayItem.activities[activityIndex].startTime = startTime;
    if (endTime) dayItem.activities[activityIndex].endTime = endTime;
    if (notes !== undefined) dayItem.activities[activityIndex].notes = notes;
    
    await trip.save();
    
    res.status(200).json({
      success: true,
      data: trip
    });
  } catch (error) {
    next(error);
  }
};

// Delete itinerary item
exports.deleteItineraryItem = async (req, res, next) => {
  try {
    const { day, activityIndex } = req.params;
    
    const trip = await TripPlan.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found or not authorized'
      });
    }
    
    const dayItemIndex = trip.itinerary.findIndex(item => item.day === parseInt(day));
    
    if (dayItemIndex === -1 || !trip.itinerary[dayItemIndex].activities[activityIndex]) {
      return res.status(404).json({
        success: false,
        message: 'Itinerary item not found'
      });
    }
    
    trip.itinerary[dayItemIndex].activities.splice(activityIndex, 1);
    
    if (trip.itinerary[dayItemIndex].activities.length === 0) {
      trip.itinerary.splice(dayItemIndex, 1);
    }
    
    await trip.save();
    
    res.status(200).json({
      success: true,
      data: trip
    });
  } catch (error) {
    next(error);
  }
};

// Add equipment to trip
exports.addEquipment = async (req, res, next) => {
  try {
    const { equipmentId, status } = req.body;
    
    const trip = await TripPlan.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found or not authorized'
      });
    }
    
    const equipmentExists = trip.equipment.find(item => item.equipmentId === equipmentId);
    
    if (equipmentExists) {
      return res.status(400).json({
        success: false,
        message: 'Equipment already added to trip'
      });
    }
    
    trip.equipment.push({
      equipmentId,
      status: status || 'to-buy'
    });
    
    await trip.save();
    
    res.status(200).json({
      success: true,
      data: trip
    });
  } catch (error) {
    next(error);
  }
};

// Update equipment status
exports.updateEquipmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const { equipmentIndex } = req.params;
    
    const trip = await TripPlan.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found or not authorized'
      });
    }
    
    if (!trip.equipment[equipmentIndex]) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }
    
    trip.equipment[equipmentIndex].status = status;
    
    await trip.save();
    
    res.status(200).json({
      success: true,
      data: trip
    });
  } catch (error) {
    next(error);
  }
};

// Delete equipment
exports.deleteEquipment = async (req, res, next) => {
  try {
    const { equipmentIndex } = req.params;
    
    const trip = await TripPlan.findOne({
      _id: req.params.id,
      userId: req.user._id
    });
    
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: 'Trip not found or not authorized'
      });
    }
    
    if (!trip.equipment[equipmentIndex]) {
      return res.status(404).json({
        success: false,
        message: 'Equipment not found'
      });
    }
    
    trip.equipment.splice(equipmentIndex, 1);
    
    await trip.save();
    
    res.status(200).json({
      success: true,
      data: trip
    });
  } catch (error) {
    next(error);
  }
};
