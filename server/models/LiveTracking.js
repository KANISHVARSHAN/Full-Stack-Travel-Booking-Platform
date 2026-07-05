const mongoose = require('mongoose');

const LiveTrackingSchema = new mongoose.Schema({
  booking:      { type: mongoose.Schema.Types.ObjectId, ref: 'TravelBooking' },
  refCode:      { type: String },
  busNumber:    { type: String },
  currentStop:  { type: String },
  nextStop:     { type: String },
  eta:          { type: String },
  lat:          { type: Number },
  lng:          { type: Number },
  status:       { type: String, enum: ['on_time', 'delayed', 'arrived', 'not_started'], default: 'not_started' },
  delayMinutes: { type: Number, default: 0 },
  updatedAt:    { type: Date, default: Date.now },
});

module.exports = mongoose.model('LiveTracking', LiveTrackingSchema);
