// routes/expenseRoutes.js
const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');

// Route to render the add expense form
router.get('/add-expense', expenseController.renderAddExpenseForm);

// Route to handle the form submission (POST request)
router.post('/add-expense', expenseController.addExpense);

// Route to manage expenses (optional)
router.get('/manage', expenseController.manageExpenses);

module.exports = router;
