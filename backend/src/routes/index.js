const express = require('express');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const attractionRoutes = require('./attraction.routes');
const equipmentRoutes = require('./equipment.routes');
const tripRoutes = require('./trip.routes');
const feedbackRoutes = require('./feedback.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/attractions', attractionRoutes);
router.use('/equipment', equipmentRoutes);
router.use('/trips', tripRoutes);
router.use('/feedback', feedbackRoutes);

module.exports = router;
