const express = require('express');
const router = express.Router();

const USERNAME = "admin"; // You can use DB here
const PASSWORD = "1234";  // Use hashed passwords in real apps

// Show login page
router.get('/login', (req, res) => {
  res.render('login', { error: null });
});

// Handle login
router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === USERNAME && password === PASSWORD) {
    req.session.user = username;
    res.redirect('/'); // Redirect to home or index page
  } else {
    res.render('login', { error: 'Invalid credentials' });
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy(err => {
    res.redirect('/login');
  });
});

module.exports = router;
