const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['Antibiotic', 'Antidiabetic', 'Antihypertensive', 'Analgesic', 'Antacid', 'Antihistamine', 'Vitamin / Supplement', 'Cardiovascular', 'Respiratory', 'Other']
  },
  unit: {
    type: String,
    required: true,
    enum: ['Tablets', 'Capsules', 'mL', 'Vials', 'Strips', 'Sachets', 'Bottles', 'Units']
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  threshold: {
    type: Number,
    required: true,
    min: 1
  },
  expiry: {
    type: Date,
    required: true
  },
  batch: {
    type: String,
    trim: true
  },
  supplier: {
    type: String,
    trim: true
  },
  reorder: {
    type: Number,
    min: 1
  }
}, {
  timestamps: true
});

// Index for better query performance
medicineSchema.index({ user: 1, name: 1 });
medicineSchema.index({ user: 1, expiry: 1 });

module.exports = mongoose.model('Medicine', medicineSchema);