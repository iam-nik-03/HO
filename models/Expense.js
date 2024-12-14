const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  month: { type: Number, required: true },  // Month (1-12)
  year: { type: Number, required: true },   // Year
  type: { type: String, required: true },    // Type of expense (e.g., "Rent", "Salaries")
  amount: { type: Number, required: true },  // Amount spent
  createdAt: { type: Date, default: Date.now },  // Timestamp
});

const Expense = mongoose.model('Expense', expenseSchema);
module.exports = Expense;
