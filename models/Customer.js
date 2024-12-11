const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  mobNumber: { type: String, required: true },
  specsType: { type: String, required: true },
  lensType: { type: String, required: true },
  re_dist: {
    sph: { type: Number, default: 0 },
    cyl: { type: Number, default: 0 },
    axis: { type: Number, default: 0 }
  },
  re_near: {
    sph: { type: Number, default: 0 },
    cyl: { type: Number, default: 0 },
    axis: { type: Number, default: 0 }
  },
  le_dist: {
    sph: { type: Number, default: 0 },
    cyl: { type: Number, default: 0 },
    axis: { type: Number, default: 0 }
  },
  le_near: {
    sph: { type: Number, default: 0 },
    cyl: { type: Number, default: 0 },
    axis: { type: Number, default: 0 }
  },
  mrp: { type: Number, required: true },
  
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
