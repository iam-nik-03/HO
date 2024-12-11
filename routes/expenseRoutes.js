const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');

// Display the expense form
router.get('/expense', expenseController.showExpenseForm);

// Submit expense data
router.post('/expense', expenseController.addExpense);

module.exports = router;
