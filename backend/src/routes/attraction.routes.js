const express = require('express');
const attractionController = require('../controllers/attraction.controller');
const auth = require('../middlewares/auth');

const router = express.Router();

// Public routes
router.get('/', attractionController.getAllAttractions);
router.get('/:id', attractionController.getAttractionById);

// Protected routes
router.use(auth);
router.get('/recommendations/personalized', attractionController.getPersonalizedRecommendations);

module.exports = router;
