const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName:     { type: String },
  booking:      { type: mongoose.Schema.Types.ObjectId, ref: 'TravelBooking' },
  refCode:      { type: String },
  transportType:{ type: String },
  route:        { type: String },
  rating:       { type: Number, min: 1, max: 5 },
  comment:      { type: String },
  operator:     { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Review', ReviewSchema);
