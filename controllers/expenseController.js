const Expense = require('../models/Expense');
const Customer = require('../models/Customer');

exports.showExpenseForm = async (req, res) => {
    try {
        // Get the total income from the financial data
        const financialData = await Customer.aggregate([
            { $group: { _id: null, totalIncome: { $sum: "$mrp" } } }
        ]);
        const totalIncome = financialData[0]?.totalIncome || 0;

        // Get total expenses so far
        const totalExpensesData = await Expense.aggregate([
            { $group: { _id: null, totalExpenses: { $sum: "$amount" } } }
        ]);
        const totalExpenses = totalExpensesData[0]?.totalExpenses || 0;

        // Calculate remaining income after expenses
        const remainingIncome = totalIncome - totalExpenses;

        res.render('expense', {
            totalIncome: totalIncome.toFixed(2),
            totalExpenses: totalExpenses.toFixed(2),
            remainingIncome: remainingIncome.toFixed(2)
        });
    } catch (err) {
        console.error(err);
        res.status(500).send("Error fetching financial data");
    }
};

exports.addExpense = async (req, res) => {
    try {
        const { expenseType, amount } = req.body;

        // Create and save new expense
        const newExpense = new Expense({ expenseType, amount });
        await newExpense.save();

        // Redirect back to the expense page
        res.redirect('/expense');
    } catch (err) {
        console.error(err);
        res.status(500).send("Error adding expense");
    }
};
