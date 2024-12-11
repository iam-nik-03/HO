const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

// Route to display analytics
router.get('/analytics', analyticsController.getAnalytics);
// Route for Monthly Income Page
router.get('/monthly-income', analyticsController.getMonthlyIncome);



module.exports = router;
