const express = require('express');
const tripController = require('../controllers/trip.controller');
const auth = require('../middlewares/auth');

const router = express.Router();

// All routes are protected
router.use(auth);

// Trip plan routes
router.post('/', tripController.createTrip);
router.get('/', tripController.getUserTrips);
router.get('/:id', tripController.getTripById);
router.put('/:id', tripController.updateTrip);
router.delete('/:id', tripController.deleteTrip);

// Trip itinerary routes
router.post('/:id/itinerary', tripController.addItineraryItem);
router.put('/:id/itinerary/:day/:activityIndex', tripController.updateItineraryItem);
router.delete('/:id/itinerary/:day/:activityIndex', tripController.deleteItineraryItem);

// Trip equipment routes
router.post('/:id/equipment', tripController.addEquipment);
router.put('/:id/equipment/:equipmentIndex', tripController.updateEquipmentStatus);
router.delete('/:id/equipment/:equipmentIndex', tripController.deleteEquipment);

module.exports = router;
