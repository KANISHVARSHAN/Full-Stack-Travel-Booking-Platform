const mongoose = require('mongoose');

const BusScheduleSchema = new mongoose.Schema({
  busNumber:    { type: String, required: true },
  operator:     { type: String, required: true },
  from:         { type: String, required: true },
  to:           { type: String, required: true },
  departure:    { type: String, required: true },  // "08:30"
  arrival:      { type: String, required: true },  // "12:00"
  duration:     { type: String },
  price:        { type: Number, required: true },
  totalSeats:   { type: Number, default: 40 },
  busType:      { type: String, enum: ['AC Sleeper', 'AC Seater', 'Non-AC', 'Volvo', 'Mini Bus'], default: 'AC Seater' },
  amenities:    [String],
  status:       { type: String, enum: ['active', 'cancelled', 'delayed'], default: 'active' },
  daysOfWeek:   [String],  // ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]
}, { timestamps: true });

module.exports = mongoose.model('BusSchedule', BusScheduleSchema);
