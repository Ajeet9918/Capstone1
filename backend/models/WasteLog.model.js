const mongoose = require('mongoose');

const WasteLogSchema = new mongoose.Schema({
  bin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bin',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  wasteType:   {
    type: String,
    enum: ['plastic','organic','metal','paper','ewaste'],
    required: true
  },
  confidence:  { type: Number },
  weight:      { type: Number, default: 0 },
  detectedAt:  { type: Date,   default: Date.now }
});

module.exports = mongoose.model('WasteLog', WasteLogSchema);