const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const ejsMate = require('ejs-mate');

const customerRoutes = require('./routes/customerRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const expenseRoutes = require('./routes/expenseRoutes'); // Include expense routes

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.use(express.static('public'));

// Use ejs-mate for layout support
app.engine('ejs', ejsMate);

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/opticalShop', { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error(err));

// Use routes
app.use('/', customerRoutes);
app.use('/analytics', analyticsRoutes);
app.use('/expense', expenseRoutes);  // Expense routes for handling expense operations

// Home route
app.get('/', (req, res) => res.render('index'));

// Start the server
app.listen(4000, () => {
  console.log('Server running on http://localhost:4000');
});
