/* models/TravelBooking.js */
const mongoose = require('mongoose');

const TravelBookingSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  transportType:{ type: String, enum: ['bus','train','flight'], required: true },
  from:         { type: String, required: true },
  to:           { type: String, required: true },
  date:         { type: Date },
  tClass:       { type: String, default: 'economy' },
  seats:        [String],
  passengers:   { type: Number, default: 1 },
  passengerDetails: [{ firstName: String, lastName: String, passport: String }],
  operator:     { type: String },
  price:        { type: Number, default: 0 },
  status:       { type: String, enum: ['confirmed','cancelled'], default: 'confirmed' },
  refCode:      { type: String },
}, { timestamps: true });

module.exports = mongoose.model('TravelBooking', TravelBookingSchema);
