const mongoose = require('mongoose');

const BinSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name:     { type: String, default: 'My Nova Bin' },
  location: { type: String, default: 'Home' },
  fillLevels: {
    plastic: { type: Number, default: 0, min: 0, max: 100 },
    organic: { type: Number, default: 0, min: 0, max: 100 },
    metal:   { type: Number, default: 0, min: 0, max: 100 },
    paper:   { type: Number, default: 0, min: 0, max: 100 },
    ewaste:  { type: Number, default: 0, min: 0, max: 100 }
  },
  totalSorted: { type: Number, default: 0 },
  ecoScore:    { type: String,  default: 'A+' },
  isActive:    { type: Boolean, default: true },
  lastActivity:{ type: Date,    default: Date.now },
  createdAt:   { type: Date,    default: Date.now }
});

module.exports = mongoose.model('Bin', BinSchema);