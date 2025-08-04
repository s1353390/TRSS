const express = require('express');
const equipmentController = require('../controllers/equipment.controller');
const auth = require('../middlewares/auth');

const router = express.Router();

// Public routes
router.get('/', equipmentController.getAllEquipment);
router.get('/:id', equipmentController.getEquipmentById);

// Protected routes
router.use(auth);
router.get('/recommendations/personalized', equipmentController.getPersonalizedRecommendations);
router.get('/recommendations/for-attraction/:attractionId', equipmentController.getEquipmentForAttraction);

module.exports = router;
