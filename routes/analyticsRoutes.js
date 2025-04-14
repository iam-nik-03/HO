const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

// Route to display analytics at /analytics
router.get('/', analyticsController.getAnalytics);

// Route to display monthly income at /analytics/monthly-income
router.get('/monthly-income', analyticsController.getMonthlyIncome);

module.exports = router;
