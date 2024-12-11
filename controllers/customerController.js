const Customer = require('../models/Customer');
const xlsx = require('xlsx');
const excel = require('exceljs');
const moment = require('moment');


const path = require('path');
// Add new customer
exports.addCustomer = async (req, res) => {
  try {
    const customer = new Customer(req.body);
    await customer.save();
    res.redirect(`/preview?id=${customer._id}`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error adding customer');
  }
};



// Get customer data for preview
exports.previewCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.query.id);
    if (customer) {
      res.render('preview', { customer });
    } else {
      res.status(404).send('Customer not found');
    }
  } catch (err) {
    console.error(err);
    res.status(500).send('Error fetching customer');
  }
};


// Controller to search customers by phone number
exports.searchCustomer = async (req, res) => {
  const { mobNumber } = req.query;
  try {
    const customers = await Customer.find({ mobNumber });

    if (customers.length > 0) {
      res.render('customer-list', { customers, mobNumber });
    } else {
      res.render('no-customers', { mobNumber });
    }
  } catch (error) {
    console.error('Error searching customers:', error);
    res.status(500).send('Server Error');
  }
};


// Controller to get details of a specific customer by ID
exports.getCustomerDetails = async (req, res) => {
  const customerId = req.params.id;
  try {
    const customer = await Customer.findById(customerId);
    if (customer) {
      res.render('customer-details', { customer });
    } else {
      res.status(404).send('Customer not found');
    }
  } catch (error) {
    console.error('Error fetching customer details:', error);
    res.status(500).send('Server Error');
  }
};

// Get customer data to edit
exports.getEditCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id); // Find the customer by ID
    if (!customer) {
      return res.status(404).send('Customer not found');
    }
    res.render('edit-customer', { customer });
  } catch (error) {
    console.error(error);
    res.status(500).send('Server Error');
  }
};

// Update customer data after form submission
exports.updateCustomer = async (req, res) => {
  try {
    const updatedCustomer = await Customer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updatedCustomer) {
      return res.status(404).send('Customer not found');
    }
    res.redirect(`/customer-details/${updatedCustomer._id}`); // Redirect to the updated customer's details page
  } catch (error) {
    console.error(error);
    res.status(500).send('Server Error');
  }
};

// Delete a customer by ID, with pin validation
exports.deleteCustomer = async (req, res) => {
  const enteredPin = req.body.pin; // The pin entered by the user
  const correctPin = "9090"; // Replace with your actual pin

  // Check if the entered pin is correct
  if (enteredPin === correctPin) {
    try {
      // If pin is correct, delete the customer by ID
      await Customer.findByIdAndDelete(req.params.id);

      // Check if there are any customers left in the database
      const remainingCustomers = await Customer.find();

      if (remainingCustomers.length === 0) {
        // If no customers are left, redirect to the home page with a success message
        res.redirect('/?deleted=true');
      } else {
        // If customers are still available, redirect to customer list page
        res.redirect('/');
      }
    } catch (error) {
      console.error(error);
      res.status(500).send('Server Error');
    }
  } else {
    // If pin is incorrect, send an error message
    res.status(400).send('Incorrect pin. Customer not deleted.');
  }
};

//Refercne search 



// Search customers by reference name
exports.searchByReference = async (req, res) => {
  const { reference } = req.query;

  try {
    // Find customers matching the reference
    const customers = await Customer.find({ reference: reference });

    if (customers.length === 0) {
      return res.render('searchResults', { customers: [], message: 'No customers found with that reference' });
    }

    res.render('searchResults', { customers, message: null });
  } catch (error) {
    console.error('Error searching customers by reference:', error);
    res.status(500).send('Server Error');
  }
};




const ExcelJS = require('exceljs');

exports.exportCustomers = async (req, res) => {
  try {
    const customersData = JSON.parse(req.body.customersData);

    // Create a new workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Customers');

    // Define columns
    worksheet.columns = [
      { header: 'Serial Number', key: 'serial', width: 15 },
      { header: 'Customer ID', key: 'id', width: 30 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Mobile Number', key: 'mobNumber', width: 20 },
      { header: 'Specs Type', key: 'specsType', width: 20 },
      { header: 'Lens Type', key: 'lensType', width: 20 },
      { header: 'MRP', key: 'mrp', width: 10 },
      { header: 'Reference', key: 'reference', width: 20 },
      { header: 'RE Dist SPH', key: 're_dist_sph', width: 10 },
      { header: 'RE Dist CYL', key: 're_dist_cyl', width: 10 },
      { header: 'RE Dist Axis', key: 're_dist_axis', width: 10 },
      { header: 'RE Near SPH', key: 're_near_sph', width: 10 },
      { header: 'RE Near CYL', key: 're_near_cyl', width: 10 },
      { header: 'RE Near Axis', key: 're_near_axis', width: 10 },
      { header: 'LE Dist SPH', key: 'le_dist_sph', width: 10 },
      { header: 'LE Dist CYL', key: 'le_dist_cyl', width: 10 },
      { header: 'LE Dist Axis', key: 'le_dist_axis', width: 10 },
      { header: 'LE Near SPH', key: 'le_near_sph', width: 10 },
      { header: 'LE Near CYL', key: 'le_near_cyl', width: 10 },
      { header: 'LE Near Axis', key: 'le_near_axis', width: 10 },
      { header: 'Created At', key: 'createdAt', width: 25 },
      { header: 'Updated At', key: 'updatedAt', width: 25 }
    ];

    // Add data rows
    customersData.forEach((customer, index) => {
      worksheet.addRow({
        serial: index + 1,
        id: customer._id,
        name: customer.name,
        mobNumber: customer.mobNumber,
        specsType: customer.specsType,
        lensType: customer.lensType,
        mrp: customer.mrp,
        reference: customer.reference,
        re_dist_sph: customer.re_dist.sph,
        re_dist_cyl: customer.re_dist.cyl,
        re_dist_axis: customer.re_dist.axis,
        re_near_sph: customer.re_near.sph,
        re_near_cyl: customer.re_near.cyl,
        re_near_axis: customer.re_near.axis,
        le_dist_sph: customer.le_dist.sph,
        le_dist_cyl: customer.le_dist.cyl,
        le_dist_axis: customer.le_dist.axis,
        le_near_sph: customer.le_near.sph,
        le_near_cyl: customer.le_near.cyl,
        le_near_axis: customer.le_near.axis,
        createdAt: new Date(customer.createdAt).toLocaleString(),
        updatedAt: new Date(customer.updatedAt).toLocaleString()
      });
    });

    // Set the response headers for download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=customers.xlsx');

    // Send the Excel file as a response
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Error exporting to Excel:', err);
    res.status(500).send('Error exporting data');
  }
};


exports.exportReducedCustomers = async (req, res) => {
  const ExcelJS = require('exceljs');

  try {
    const customersData = JSON.parse(req.body.reducedCustomersData);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Reduced Customers');

    // Define columns (excluding mobNumber, mrp, updatedAt)
    worksheet.columns = [
      { header: 'Serial Number', key: 'serial', width: 15 },
      { header: 'Customer ID', key: 'id', width: 30 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Specs Type', key: 'specsType', width: 20 },
      { header: 'Lens Type', key: 'lensType', width: 20 },
      { header: 'Reference', key: 'reference', width: 20 },
      { header: 'RE Dist SPH', key: 're_dist_sph', width: 10 },
      { header: 'RE Dist CYL', key: 're_dist_cyl', width: 10 },
      { header: 'RE Dist Axis', key: 're_dist_axis', width: 10 },
      { header: 'RE Near SPH', key: 're_near_sph', width: 10 },
      { header: 'RE Near CYL', key: 're_near_cyl', width: 10 },
      { header: 'RE Near Axis', key: 're_near_axis', width: 10 },
      { header: 'LE Dist SPH', key: 'le_dist_sph', width: 10 },
      { header: 'LE Dist CYL', key: 'le_dist_cyl', width: 10 },
      { header: 'LE Dist Axis', key: 'le_dist_axis', width: 10 },
      { header: 'LE Near SPH', key: 'le_near_sph', width: 10 },
      { header: 'LE Near CYL', key: 'le_near_cyl', width: 10 },
      { header: 'LE Near Axis', key: 'le_near_axis', width: 10 },
      { header: 'Created At', key: 'createdAt', width: 25 }
    ];

    // Add data rows
    customersData.forEach((customer, index) => {
      worksheet.addRow({
        serial: index + 1,
        id: customer._id,
        name: customer.name,
        reference: customer.reference,

        specsType: customer.specsType,
        lensType: customer.lensType,
        re_dist_sph: customer.re_dist.sph,
        re_dist_cyl: customer.re_dist.cyl,
        re_dist_axis: customer.re_dist.axis,
        re_near_sph: customer.re_near.sph,
        re_near_cyl: customer.re_near.cyl,
        re_near_axis: customer.re_near.axis,
        le_dist_sph: customer.le_dist.sph,
        le_dist_cyl: customer.le_dist.cyl,
        le_dist_axis: customer.le_dist.axis,
        le_near_sph: customer.le_near.sph,
        le_near_cyl: customer.le_near.cyl,
        le_near_axis: customer.le_near.axis,
        createdAt: new Date(customer.createdAt).toLocaleString()
      });
    });

    // Set the response headers for download
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=reduced_customers.xlsx');

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Error exporting reduced data:', err);
    res.status(500).send('Error exporting reduced data');
  }
};

// Controller to handle fetching customers by date
exports.getCustomersByDate = async (req, res) => {
  const selectedDate = req.body.date || req.query.date; // Get selected date from form or query
  const formattedDate = moment(selectedDate).startOf('day'); // Start of the selected date
  const endOfDay = moment(formattedDate).endOf('day'); // End of the selected date

  try {
    // Query for customers created on the selected date
    const customers = await Customer.find({
      createdAt: {
        $gte: formattedDate.toDate(), // Greater than or equal to the start of the day
        $lt: endOfDay.toDate(), // Less than the end of the day
      }
    });

    // If customers exist for the selected date, render the page with customer data
    if (customers.length > 0) {
      res.render('customer-data', { customers, date: selectedDate });
    } else {
      // If no customers found, render page with a message
      res.render('customer-data', { message: 'No customers found for this date.', date: selectedDate });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  }
};