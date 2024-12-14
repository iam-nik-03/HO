// controllers/expenseController.js
const Expense = require('../models/Expense');

// Render the add expense form
exports.renderAddExpenseForm = (req, res) => {
  res.render('add-expense');  // Render the add-expense.ejs view
};

// Handle the POST request to add an expense
exports.addExpense = (req, res) => {
  const { month, year, type, amount } = req.body;

  // Create a new expense
  const newExpense = new Expense({
    month,
    year,
    type,
    amount,
  });

  // Save to the database
  newExpense.save()
    .then(() => {
      // Redirect to manage expenses page or show a success message
      res.redirect('/expense/manage');
    })
    .catch((err) => {
      console.error(err);
      res.status(500).send('Error adding expense');
    });
};

// Render the manage expenses page (optional)
exports.manageExpenses = (req, res) => {
  Expense.find()
    .then((expenses) => {
      res.render('manage-expenses', { expenses });  // Render a list of expenses
    })
    .catch((err) => {
      console.error(err);
      res.status(500).send('Error fetching expenses');
    });
};
