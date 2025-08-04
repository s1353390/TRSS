const express = require('express');
const userController = require('../controllers/user.controller');
const auth = require('../middlewares/auth');

const router = express.Router();

// All routes are protected
router.use(auth);

// Update profile route
router.put('/profile', userController.updateProfile);

// Update preferences route
router.put('/preferences', userController.updatePreferences);

// Record user behavior route
router.post('/behavior', userController.recordBehavior);

// Get user behavior history route
router.get('/behavior', userController.getBehaviorHistory);

// Export all user behavior data (for recommendation system)
router.get('/behavior/export', userController.exportAllUserBehavior);

module.exports = router;
