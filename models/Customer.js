const mongoose = require('mongoose');
const customerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  mobNumber: { type: String},
  specsType: { type: String },
  lensType: { type: String},
  re_dist: {
    sph: { type: Number, },
    cyl: { type: Number, },
    axis: { type: Number,  }
  },
  re_near: {
    sph: { type: Number,  },
    cyl: { type: Number, },
    axis: { type: Number, }
  },
  le_dist: {
    sph: { type: Number, },
    cyl: { type: Number, },
    axis: { type: Number, }
  },
  le_near: {
    sph: { type: Number, },
    cyl: { type: Number, },
    axis: { type: Number, }
  },
  mrp: { type: Number, required: true },
  
  // Payment breakdown
  payments: {
    cash: { type: Number, default: 0 },
    upi: { type: Number, default: 0 },
    card: { type: Number, default: 0 }
  },
  
  // ... rest of your schema ...

  
  // Added gender field
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'], // Valid values for gender
    required: true
  },

  // String reference instead of ObjectId
  reference: {
    type: String,
    required: false // Set to true if this reference is mandatory
  }
}, { timestamps: true });

const Customer = mongoose.model('Customer', customerSchema);

module.exports = Customer;
