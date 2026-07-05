/* models/Booking.js */
const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  listing:   { type: mongoose.Schema.Types.ObjectId, ref: 'Listing' },
  guest:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  guestName: { type: String, default: '' },
  email:     { type: String, default: '' },
  checkin:   { type: Date, required: true },
  checkout:  { type: Date, required: true },
  guests:    { type: Number, default: 2 },
  pricing: {
    base:       { type: Number, default: 0 },
    tax:        { type: Number, default: 0 },
    serviceFee: { type: Number, default: 0 },
    total:      { type: Number, default: 0 }
  },
  status: {
    type: String,
    enum: ['pending','confirmed','checked_in','completed','cancelled'],
    default: 'pending'
  },
  stripeIntentId:      { type: String, default: null },
  cancellationDeadline:{ type: Date, default: null },
  specialRequests:     { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Booking', BookingSchema);
