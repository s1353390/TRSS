const express = require('express');
const feedbackController = require('../controllers/feedback.controller');
const auth = require('../middlewares/auth');

const router = express.Router();

// All routes are protected
router.use(auth);

// Feedback routes
router.post('/', feedbackController.createFeedback);
router.get('/user', feedbackController.getUserFeedback);
router.get('/target/:targetType/:targetId', feedbackController.getFeedbackForTarget);
router.put('/:id', feedbackController.updateFeedback);
router.delete('/:id', feedbackController.deleteFeedback);

module.exports = router;
