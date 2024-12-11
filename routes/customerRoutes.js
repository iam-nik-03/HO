const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');

// Add Customer Page
router.get('/add-customer', (req, res) => {
  res.render('addCustomer');
});

// Add Customer
router.post('/add-customer', customerController.addCustomer);

// Search for Customers by Phone Number
router.get('/search-customer', customerController.searchCustomer);

// Show Individual Customer Details by ID
router.get('/customer-details/:id', customerController.getCustomerDetails);

// Preview Customer
router.get('/preview', customerController.previewCustomer);

// Edit Customer Form
router.get('/edit-customer/:id', customerController.getEditCustomer);

// Update Customer
router.post('/edit-customer/:id', customerController.updateCustomer);

// Delete Customer by ID
router.post('/delete-customer/:id', customerController.deleteCustomer);

// Search Customers by Reference
router.get('/search-by-reference', customerController.searchByReference);

// Export Customers to Excel
router.post('/export', customerController.exportCustomers);

// Export Reduced Customer Data to Excel
router.post('/exportReduced', customerController.exportReducedCustomers);

// Route for selecting date
router.get('/select-date', (req, res) => {
  res.render('select-date'); // This page will have a date picker
});

// Route for fetching customers by selected date
router.post('/view-customers', customerController.getCustomersByDate);

module.exports = router;
